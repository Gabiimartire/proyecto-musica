# Spec — OUT-07

- Ruta: `/motor` integrada en la navegación principal (`Explorador | Dashboard | Motor | Admin`), con estética modo oscuro de alto contraste.
- Lógica analítica (`app/src/utils/musicIntelligence.js`):
  - Consume los datos ya disponibles desde Supabase (dedicatorias + `v_canciones_menciones` + `diccionario_codigos` + `keys_acordes`), sin necesidad de backend externo ni APIs pagas.
  - **Módulo 1 — Hallazgos automáticos (Cards de Insights):**
    - Tasa de correspondencia real (`%` de `REL-01`/`REL-02` vs desajustes).
    - Tonalidad/Modo dominante (`Mayor` vs `Menor`) para intenciones románticas, de apoyo o despedida (usando las canciones que ya tienen `key_nombre`).
    - Canciones "comodín" (dedicadas en más de un vínculo o con múltiples menciones).
  - **Módulo 2 — Radar de Malentendidos:**
    - Filtra dedicatorias con correspondencia baja/contradictoria (`REL-03`, `REL-04` o códigos equivalentes del diccionario) y las presenta como tarjetas comparativas: *Qué quiso decir* vs *Qué dice realmente la canción*.
  - **Módulo 3 — Recomendador / Simulador:**
    - Selectores: `Vínculo (VIN)`, `Intención (INT)` y filtro opcional de `Modo` (`Todos`, `Mayor`, `Menor`).
    - Algoritmo de scoring determinístico: suma puntos por coincidencia exacta de `VIN`, coincidencia de `INT` (principal o secundaria), alta correspondencia (`REL-01`/`REL-02`) y penaliza si tiene historial de malentendido (`REL-03`/`REL-04`).
    - Muestra Top 5 canciones sugeridas con barra de afinidad, `Key`, `Acordes`, `Significado_Cancion` y badge de riesgo (`Segura` / `Revisar letra`).
- Privacidad: prohibido consultar o renderizar `letras_canciones.letra_completa`.