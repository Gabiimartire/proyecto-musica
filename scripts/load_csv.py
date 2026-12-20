"""ETL: Carga de CSVs de data/raw/ en PostgreSQL (OUT-02).

Uso:
    python3 scripts/load_csv.py

Requiere la variable de entorno DATABASE_URL (o un archivo .env en la raíz).
"""

from __future__ import annotations

import csv
import os
import re
from pathlib import Path
from typing import Optional

try:
    import psycopg

    def connect(dsn: str):
        return psycopg.connect(dsn)

except ImportError:
    try:
        import psycopg2

        def connect(dsn: str):
            return psycopg2.connect(dsn)

    except ImportError as exc:
        raise SystemExit(
            "Falta driver PostgreSQL: instalá 'psycopg' (recomendado) o 'psycopg2'."
        ) from exc


ROOT_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT_DIR / "data" / "raw"


def load_env(env_path: Path) -> None:
    """Carga variables desde .env sin sobrescribir las ya definidas en el entorno."""
    if not env_path.is_file():
        return
    with env_path.open("r", encoding="utf-8") as fh:
        for raw_line in fh:
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, value = line.split("=", 1)
            key = key.strip()
            value = value.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = value


def clean_str(value: Optional[str]) -> Optional[str]:
    if value is None:
        return None
    text = value.strip()
    return text if text else None


def clean_int(value: Optional[str]) -> Optional[int]:
    text = clean_str(value)
    if text is None:
        return None
    return int(text)


def clean_code(value: Optional[str]) -> Optional[str]:
    text = clean_str(value)
    if text is None or text.lower() == "(no aplica en tally)":
        return None
    return text


def clean_date(value: Optional[str]) -> Optional[str]:
    text = clean_str(value)
    if text is None:
        return None
    if re.fullmatch(r"\d{4}", text):
        return f"{text}-01-01"
    if re.fullmatch(r"\d{4}-\d{2}", text):
        return f"{text}-01"
    return text


def parse_prefixed_id(value: Optional[str], label: str) -> int:
    text = clean_str(value)
    if text is None:
        raise ValueError(f"{label} vacío")
    match = re.search(r"\d+", text)
    if not match:
        raise ValueError(f"{label} inválido: {text!r}")
    return int(match.group())


def parse_encuesta_id(value: str) -> int:
    return parse_prefixed_id(value, "ID_Encuesta")


def first_present(row: dict[str, str], *keys: str) -> Optional[str]:
    for key in keys:
        if key in row:
            return row.get(key)
    return None


def read_csv_rows(path: Path) -> list[dict[str, str]]:
    with path.open("r", encoding="utf-8-sig", newline="") as fh:
        return list(csv.DictReader(fh))


def load_diccionario_codigos(cur, csv_path: Path) -> int:
    rows = read_csv_rows(csv_path)
    sql = """
        INSERT INTO diccionario_codigos (
            codigo, dimension, etiqueta, definicion_operativa
        ) VALUES (%s, %s, %s, %s)
    """
    params = []
    for row in rows:
        dimension = clean_str(row.get("Dimension"))
        codigo = clean_str(row.get("Codigo"))
        etiqueta = clean_str(row.get("Etiqueta"))
        definicion = clean_str(row.get("Definicion_Operativa"))
        if not codigo or not dimension or not etiqueta:
            raise ValueError(f"Fila incompleta en diccionario_codigos.csv: {row}")
        params.append((codigo, dimension.lower(), etiqueta, definicion))

    cur.executemany(sql, params)
    return len(params)


def load_keys_acordes(cur, csv_path: Path) -> int:
    rows = read_csv_rows(csv_path)
    sql = """
        INSERT INTO keys_acordes (
            key_nombre, modo, armadura,
            grado_i, grado_ii, grado_iii, grado_iv, grado_v, grado_vi, grado_vii,
            acordes_diatonicos, relativa
        ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
    """
    params = []
    for row in rows:
        key_nombre = clean_str(row.get("Key"))
        modo = clean_str(row.get("Modo"))
        if not key_nombre or not modo:
            raise ValueError(f"Fila incompleta en keys_acordes.csv: {row}")

        relativa = clean_str(row.get("Relativa"))
        if relativa == "-":
            relativa = None

        params.append(
            (
                key_nombre,
                modo,
                clean_str(row.get("Armadura")),
                clean_str(row.get("Grado_I")),
                clean_str(row.get("Grado_II")),
                clean_str(row.get("Grado_III")),
                clean_str(row.get("Grado_IV")),
                clean_str(row.get("Grado_V")),
                clean_str(row.get("Grado_VI")),
                clean_str(row.get("Grado_VII")),
                clean_str(row.get("Acordes_Diatonicos")),
                relativa,
            )
        )

    cur.executemany(sql, params)
    return len(params)


def load_encuestas(cur, csv_path: Path) -> int:
    rows = read_csv_rows(csv_path)
    sql = """
        INSERT INTO encuestas (
            id_encuesta, origen, fecha, edad,
            cod_edad, cod_genero, cod_reflexion, observaciones
        ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
    """
    params = []
    for row in rows:
        id_encuesta = parse_encuesta_id(row["ID_Encuesta"])
        params.append(
            (
                id_encuesta,
                clean_str(row.get("Origen")),
                clean_str(row.get("Fecha")),
                clean_int(row.get("Edad")),
                clean_str(row.get("Cod_Edad")),
                clean_str(row.get("Cod_Genero")),
                clean_str(row.get("Cod_Reflexion")),
                clean_str(row.get("Observaciones")),
            )
        )

    cur.executemany(sql, params)
    cur.execute(
        """
        SELECT setval(
            pg_get_serial_sequence('encuestas', 'id_encuesta'),
            COALESCE((SELECT MAX(id_encuesta) FROM encuestas), 1)
        )
        """
    )
    return len(params)


def load_canciones(
    cur, csv_path: Path
) -> tuple[int, dict[tuple[str, str], int], dict[tuple[str, str], int]]:
    rows = read_csv_rows(csv_path)
    sql = """
        INSERT INTO canciones (
            nombre_cancion, artista, genero_musical, significado_cancion,
            autor_original, fecha_publicacion, precision_fecha, key_nombre
        ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING id_cancion, nombre_cancion, artista
    """
    exact_map: dict[tuple[str, str], int] = {}
    lower_map: dict[tuple[str, str], int] = {}

    for row in rows:
        nombre = clean_str(first_present(row, "Nombre_Cancion", "Cancion"))
        artista = clean_artista(row.get("Artista"))
        if not nombre:
            raise ValueError(f"Fila incompleta en canciones.csv: {row}")

        cur.execute(
            sql,
            (
                nombre,
                artista,
                clean_str(first_present(row, "Genero", "Genero_Musical")),
                clean_str(row.get("Significado_Cancion")),
                clean_str(row.get("Autor_Original")),
                clean_date(row.get("Fecha_Publicacion")),
                clean_str(row.get("Precision_Fecha")),
                clean_str(first_present(row, "Key", "Key_Nombre")),
            ),
        )
        id_cancion, db_nombre, db_artista = cur.fetchone()
        exact_map[(db_nombre, db_artista)] = id_cancion
        lower_map[(db_nombre.lower(), db_artista.lower())] = id_cancion

    return len(rows), exact_map, lower_map


DEFAULT_ARTISTA = "No especificado"


def clean_artista(value: Optional[str]) -> str:
    return clean_str(value) or DEFAULT_ARTISTA


def resolve_cancion_id(
    nombre: Optional[str],
    artista: Optional[str],
    exact_map: dict[tuple[str, str], int],
    lower_map: dict[tuple[str, str], int],
    context: str,
) -> int:
    artista = clean_artista(artista)
    if not nombre:
        raise ValueError(f"Canción vacía en {context}")
    id_cancion = exact_map.get((nombre, artista))
    if id_cancion is None:
        id_cancion = lower_map.get((nombre.lower(), artista.lower()))
    if id_cancion is None:
        raise ValueError(
            f"No se encontró id_cancion para ({nombre!r}, {artista!r}) en {context}"
        )
    return id_cancion


def load_letras_canciones(
    cur,
    csv_path: Path,
    exact_map: dict[tuple[str, str], int],
    lower_map: dict[tuple[str, str], int],
) -> int:
    rows = read_csv_rows(csv_path)
    sql = """
        INSERT INTO letras_canciones (
            id_cancion, idioma, estado_letra, letra_completa, notas_letra
        ) VALUES (%s, %s, %s, %s, %s)
    """
    params = []
    for idx, row in enumerate(rows, start=1):
        nombre = clean_str(first_present(row, "Nombre_Cancion", "Cancion"))
        artista = clean_artista(row.get("Artista"))
        id_cancion = resolve_cancion_id(
            nombre, artista, exact_map, lower_map, f"letras_canciones.csv fila {idx}"
        )
        estado = clean_str(row.get("Estado_Letra"))
        estado = estado.lower() if estado else "pendiente"
        params.append(
            (
                id_cancion,
                clean_str(row.get("Idioma")),
                estado,
                clean_str(row.get("Letra_Completa")),
                clean_str(row.get("Notas_Letra")),
            )
        )

    cur.executemany(sql, params)
    return len(params)


def load_dedicatorias(
    cur,
    csv_path: Path,
    exact_map: dict[tuple[str, str], int],
    lower_map: dict[tuple[str, str], int],
) -> int:
    rows = read_csv_rows(csv_path)
    sql = """
        INSERT INTO dedicatorias (
            id_dedicatoria, id_encuesta, id_cancion,
            cod_vinculo, texto_motivo, cod_motivo_principal, cod_motivo_secundario,
            texto_intencion, cod_intencion_principal, cod_intencion_secundaria,
            cod_conocimiento, cod_profundidad, texto_correspondencia,
            cod_correspondencia, cod_decision, observaciones
        ) VALUES (
            %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s
        )
    """
    params = []
    for idx, row in enumerate(rows, start=1):
        id_dedicatoria = parse_prefixed_id(row.get("ID_Dedicatoria"), "ID_Dedicatoria")
        id_encuesta = parse_encuesta_id(row["ID_Encuesta"])
        nombre = clean_str(first_present(row, "Cancion", "Nombre_Cancion"))
        artista = clean_artista(row.get("Artista"))
        id_cancion = resolve_cancion_id(
            nombre, artista, exact_map, lower_map, f"dedicatorias.csv fila {idx}"
        )
        params.append(
            (
                id_dedicatoria,
                id_encuesta,
                id_cancion,
                clean_code(row.get("Cod_Vinculo")),
                clean_str(first_present(row, "Disparador_Texto", "Texto_Motivo")),
                clean_code(row.get("Cod_Motivo_Principal")),
                clean_code(row.get("Cod_Motivo_Secundario")),
                clean_str(first_present(row, "Mensaje_Texto", "Texto_Intencion")),
                clean_code(row.get("Cod_Intencion_Principal")),
                clean_code(row.get("Cod_Intencion_Secundaria")),
                clean_code(row.get("Cod_Conocimiento")),
                clean_code(first_present(row, "Cod_Profundidad_NIV", "Cod_Profundidad")),
                clean_str(row.get("Texto_Correspondencia")),
                clean_code(
                    first_present(row, "Cod_Correspondencia_REL", "Cod_Correspondencia")
                ),
                clean_code(first_present(row, "Cod_Decision_DEC", "Cod_Decision")),
                clean_str(first_present(row, "Notas_Analisis", "Observaciones")),
            )
        )

    cur.executemany(sql, params)
    cur.execute(
        """
        SELECT setval(
            pg_get_serial_sequence('dedicatorias', 'id_dedicatoria'),
            COALESCE((SELECT MAX(id_dedicatoria) FROM dedicatorias), 1)
        )
        """
    )
    return len(params)


def verify_load(cur, expected: dict[str, int]) -> None:
    tables = (
        "diccionario_codigos",
        "keys_acordes",
        "encuestas",
        "canciones",
        "letras_canciones",
        "dedicatorias",
    )
    actual: dict[str, int] = {}
    discrepancies: list[str] = []

    print("\n=== Verificación final ===")
    for table in tables:
        cur.execute(f"SELECT COUNT(*) FROM {table}")
        count = int(cur.fetchone()[0])
        actual[table] = count
        exp = expected[table]
        status = "OK" if count == exp else f"DIFERENCIA (esperado {exp})"
        print(f"  {table:<22} {count:>4}  [{status}]")
        if count != exp:
            discrepancies.append(f"{table}: {count} != {exp}")

    cur.execute(
        """
        SELECT
            COUNT(*) AS total_canciones,
            COALESCE(SUM(menciones_calc), 0) AS total_menciones,
            COUNT(*) FILTER (
                WHERE key_nombre IS NOT NULL AND acordes_key IS NULL
            ) AS keys_sin_acordes
        FROM v_canciones_menciones
        """
    )
    v_canciones, v_menciones, keys_sin_acordes = cur.fetchone()
    v_canciones = int(v_canciones)
    v_menciones = int(v_menciones)
    keys_sin_acordes = int(keys_sin_acordes)

    print(
        f"  v_canciones_menciones  filas={v_canciones}, "
        f"menciones={v_menciones}, keys_sin_acordes={keys_sin_acordes}"
    )

    if v_canciones != actual["canciones"]:
        discrepancies.append(
            f"v_canciones_menciones filas ({v_canciones}) != canciones ({actual['canciones']})"
        )
    if v_menciones != actual["dedicatorias"]:
        discrepancies.append(
            f"v_canciones_menciones menciones ({v_menciones}) != dedicatorias ({actual['dedicatorias']})"
        )
    if keys_sin_acordes != 0:
        discrepancies.append(
            f"v_canciones_menciones tiene {keys_sin_acordes} canciones con key_nombre sin acordes_key"
        )

    if discrepancies:
        raise RuntimeError(
            "Discrepancias en verificación final: " + "; ".join(discrepancies)
        )
    print("Verificación OK: sin discrepancias.")


def main() -> None:
    load_env(ROOT_DIR / ".env")
    database_url = os.environ.get("DATABASE_URL")
    if not database_url:
        raise SystemExit(
            "DATABASE_URL no está definida. Configurala en .env o en el entorno."
        )

    conn = connect(database_url)
    try:
        with conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    TRUNCATE TABLE
                        dedicatorias,
                        letras_canciones,
                        canciones,
                        encuestas,
                        keys_acordes,
                        diccionario_codigos
                    RESTART IDENTITY CASCADE
                    """
                )
                loaded = {
                    "diccionario_codigos": load_diccionario_codigos(
                        cur, DATA_DIR / "diccionario_codigos.csv"
                    ),
                    "keys_acordes": load_keys_acordes(
                        cur, DATA_DIR / "keys_acordes.csv"
                    ),
                    "encuestas": load_encuestas(cur, DATA_DIR / "encuestas.csv"),
                }
                n_canciones, exact_map, lower_map = load_canciones(
                    cur, DATA_DIR / "canciones.csv"
                )
                loaded["canciones"] = n_canciones
                loaded["letras_canciones"] = load_letras_canciones(
                    cur, DATA_DIR / "letras_canciones.csv", exact_map, lower_map
                )
                loaded["dedicatorias"] = load_dedicatorias(
                    cur, DATA_DIR / "dedicatorias.csv", exact_map, lower_map
                )
                conn.commit()
                verify_load(cur, loaded)
    finally:
        if not conn.closed:
            conn.close()


if __name__ == "__main__":
    main()
