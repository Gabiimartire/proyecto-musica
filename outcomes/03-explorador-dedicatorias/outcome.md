# OUT-03: Explorador de dedicatorias

## Resultado esperado
Interfaz web funcional para consultar, filtrar y leer dedicatorias desde PostgreSQL sin exponer letras completas.

## Criterio de verificación (DoD)
- Lista las 69 dedicatorias con canción, artista, género musical, tonalidad (`Key`) y códigos principales.
- Permite filtrar en simultáneo por `VIN`, `MOT`, `INT`, `REL`, `genero_musical` y `Key`.
- Al seleccionar una fila, muestra el detalle (`disparador_texto`, `mensaje_texto`, `notas_analisis` y `acordes_key`), nunca `letra_completa`.