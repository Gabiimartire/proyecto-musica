# OUT-01: Base relacional operativa

## Resultado esperado
Esquema PostgreSQL desplegado y validado con integridad referencial por dimensión, listo para recibir la migración desde CSV.

## Criterio de verificación (DoD)
- `db/01_schema.sql` y `db/02_views_indexes.sql` ejecutan de cero sin errores.
- `db/03_test_constraints.sql` confirma que la DB rechaza códigos de dimensión cruzada, motivos duplicados y estados de letra inválidos.