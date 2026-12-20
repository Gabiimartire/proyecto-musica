# Spec — OUT-03

- Stack sugerido: React + Vite + Tailwind CSS (o el stack definido en `AGENTS.md`) conectado a Supabase / API local.
- Consulta principal: unir `dedicatorias` + `v_canciones_menciones` + etiquetas de `diccionario_codigos`.
- Regla de privacidad: NO consultar ni renderizar `letras_canciones.letra_completa`.
- UI:
  - Modo oscuro de alto contraste, layout limpio y sin ruido visual.
  - Barra de filtros combinables (dropdowns alimentados desde `diccionario_codigos` y `keys_acordes`).
  - Tabla/listado con contador de resultados filtrados.
  - Panel o modal de detalle por dedicatoria.