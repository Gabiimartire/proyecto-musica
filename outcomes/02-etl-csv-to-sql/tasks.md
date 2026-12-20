# Tasks — OUT-02

- [ ] **T2.1:** Agregar `data/raw/` al `.gitignore` y crear plantilla `.env.example` con `DATABASE_URL`.
- [ ] **T2.2:** Crear `scripts/load_csv.py` para cargar catálogos (`diccionario_codigos`, `keys_acordes`) y `encuestas`.
- [ ] **T2.3:** Extender `scripts/load_csv.py` para cargar `canciones`, `letras_canciones` y `dedicatorias` resolviendo `id_cancion`.
- [ ] **T2.4:** Agregar bloque de verificación final que imprima conteos por tabla y valide `v_canciones_menciones`.