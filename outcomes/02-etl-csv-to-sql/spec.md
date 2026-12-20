# Spec — OUT-02

- Entrada: CSVs ubicados en `data/raw/` (ignorado en `.gitignore`).
- Orden obligatorio de carga:
  1. `diccionario_codigos`
  2. `keys_acordes` (en transacción; convertir `'-'` en `relativa` a `NULL`)
  3. `encuestas`
  4. `canciones` (normalizar vacíos a `NULL`; `key_nombre` vacío → `NULL`)
  5. `letras_canciones` (resolver `id_cancion` por `(nombre_cancion, artista)`)
  6. `dedicatorias` (resolver `id_cancion`; convertir `'(No aplica en Tally)'` o vacíos a `NULL`)
- Script idempotente (`TRUNCATE ... RESTART IDENTITY CASCADE` o `ON CONFLICT DO NOTHING`) en `scripts/load_csv.py`.