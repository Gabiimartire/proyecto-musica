# Spec — OUT-04

- Datos: crear vistas SQL en `db/04_dashboard_views.sql` (o consultas agregadas en el servicio) para evitar lógica pesada en el frontend:
  - `v_progreso_metas`: totales actuales vs. meta (300 dedicatorias) y pendientes de `key_nombre` / `estado_letra`.
  - `v_frecuencias_codigos`: conteo y porcentaje por dimensión y código (usando etiquetas de `diccionario_codigos`).
  - `v_cruce_vinculo_correspondencia`: matriz `VIN` × `REL`.
  - `v_cruce_conocimiento_profundidad`: matriz `CON` × `NIV`.
- UI (`app/`):
  - Pestaña o ruta `/dashboard` integrada en la navegación existente (modo oscuro alto contraste).
  - Tarjetas de KPI + barra de progreso hacia la meta.
  - Gráficos o barras horizontales simples para frecuencias y tablas limpias para las matrices de cruce.
- Privacidad: solo datos agregados; no exponer `letra_completa` ni textos libres sin anonimizar.