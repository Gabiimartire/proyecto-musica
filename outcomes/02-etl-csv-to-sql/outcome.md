# OUT-02: Migración CSV → SQL limpia

## Resultado esperado
Script reproducible que carga los CSV actuales de la planilla en PostgreSQL respetando todas las constraints y sin perder registros.

## Criterio de verificación (DoD)
- Carga completa: 60 códigos, 26 keys, 51 encuestas, 67 canciones, 67 letras y 69 dedicatorias.
- 0 errores de FK/CHECK y consulta de control sin discrepancias.