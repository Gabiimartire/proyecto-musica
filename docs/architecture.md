# Arquitectura de Datos

## Tablas núcleo (PostgreSQL)
1. `diccionario_codigos` (`codigo` PK, `dimension`, `etiqueta`, `definicion_operativa`) — `UNIQUE(codigo, dimension)`.
2. `keys_acordes` (`key_nombre` PK, `modo`, `armadura`, `grado_i..vii`, `acordes_diatonicos`, `relativa` FK diferible).
3. `encuestas` (`id_encuesta` PK, `origen`, `fecha`, `edad`, `cod_edad`, `cod_genero`, `cod_reflexion`, `observaciones`).
4. `canciones` (`id_cancion` PK, `nombre_cancion`, `artista`, `genero_musical`, `significado_cancion`, `autor_original`, `fecha_publicacion`, `precision_fecha`, `key_nombre` FK) — `UNIQUE(nombre_cancion, artista)`.
5. `letras_canciones` (`id_letra` PK, `id_cancion` UNIQUE FK, `idioma`, `estado_letra`, `letra_completa`, `notas_letra`).
6. `dedicatorias` (`id_dedicatoria` PK, `id_encuesta` FK, `id_cancion` FK, `cod_vinculo`, textos y códigos analíticos con FK compuesta por dimensión).

## Vistas clave
- `v_canciones_menciones`: expone `canciones` + `acordes_key` (vía `keys_acordes`) + `menciones_calc` (`COUNT` dinámico).

## Validaciones en DB
- Columnas generadas `dim_*` para forzar FK compuesta contra `diccionario_codigos(codigo, dimension)`.
- `CHECK` en `dedicatorias` para evitar secundario sin principal o duplicado.
- `CHECK` en `letras_canciones.estado_letra`.