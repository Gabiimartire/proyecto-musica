# Reglas de Dominio

## Estructura de encuestas y dedicatorias
- Una encuesta (`ENC-xxx`) puede tener de 1 a N dedicatorias (`DED-xxx`).
- Cada dedicatoria vincula exactamente 1 encuesta + 1 canción + 1 vínculo (`VIN-`).
- `cod_reflexion` (`REF-`) pertenece a `encuestas` (se responde una vez por encuestado).
- Motivos (`MOT-`) e intenciones (`INT-`) soportan `principal` y `secundario` (opcional, distinto al principal).

## Canciones, tonalidades y letras
- `canciones.genero_musical` identifica el género de la canción (no confundir con `encuestas.cod_genero`).
- `keys_acordes` es catálogo fijo (26 tonalidades); `relativa` es FK autorreferenciada (usar `NULL` en filas sin relativa, no `'-'`).
- `letras_canciones` tiene relación 1:1 con `canciones`. Estados válidos: `Pendiente`, `Completa`, `Revisada`.

## Privacidad y derechos de autor
- Prohibido publicar `letra_completa` (derechos de autor).
- Los textos libres (`disparador_texto`, `mensaje_texto`) deben anonimizarse si se muestran ejemplos públicos.