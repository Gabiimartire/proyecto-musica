# OUT-04: Dashboard de cruces y progreso

## Resultado esperado
Vista analítica en `app/` que reemplaza dinámicamente las hojas `Resumen` y `Progreso_Metas` del Excel con métricas y cruces en tiempo real desde PostgreSQL.

## Criterio de verificación (DoD)
- Muestra KPIs generales (total encuestas, dedicatorias, canciones únicas, % de `Key` y letras completadas, avance hacia la meta de 300 dedicatorias).
- Muestra frecuencias por dimensión (`VIN`, `MOT`, `INT`, `REL`, `CON`, `NIV`, `DEC`).
- Permite ver al menos 2 matrices de cruce clave (ej. `Vínculo × Correspondencia` y `Conocimiento × Profundidad`).