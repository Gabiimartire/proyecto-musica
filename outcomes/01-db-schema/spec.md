# Spec — OUT-01

- Crear carpeta `db/`.
- `db/01_schema.sql`: definir las 6 tablas exactas según `docs/architecture.md`.
  - `keys_acordes.relativa` como FK `DEFERRABLE INITIALLY DEFERRED`.
  - Columnas generadas `STORED` (`dim_edad`, `dim_genero`, `dim_reflexion`, `dim_vinculo`, `dim_motivo`, `dim_intencion`, `dim_conocimiento`, `dim_profundidad`, `dim_correspondencia`, `dim_decision`) para FK compuestas.
  - `ck_motivos`, `ck_intenciones`, `ck_estado_letra`.
- `db/02_views_indexes.sql`:
  - Índices en `dedicatorias(id_encuesta, id_cancion, cod_vinculo, cod_motivo_principal, cod_intencion_principal)`.
  - Vista `v_canciones_menciones`.
- `db/03_test_constraints.sql`: 3 `INSERT` de prueba negativa envueltos en transacciones con `ROLLBACK`.