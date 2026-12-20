# OUT-06: Cerebro Visual — Explorador de Grafos Interactivos

## Resultado esperado
Convertir la vista principal (`/`) en un grafo interactivo tipo red neuronal que conecta canciones, vínculos (`VIN`), motivos (`MOT`), intenciones (`INT`) y tonalidades (`Key`) en tiempo real desde Supabase, manteniendo la vista tabla como modo alternativo.

## Criterio de verificación (DoD)
- Al abrir `/`, se renderiza el grafo interactivo completo con nodos diferenciados por color según categoría y tamaño proporcional a su cantidad de conexiones.
- Permite encender/apagar capas de nodos (`Canciones`, `Vínculos`, `Motivos`, `Intenciones`, `Keys`) y filtrar por correspondencia (`REL`) o buscador de canción/artista.
- Al hacer clic en un nodo, se ilumina únicamente su red directa (vecinos y enlaces) atenuando el resto, y se abre un panel lateral con sus métricas y las dedicatorias conectadas.
- Al hacer clic en una dedicatoria dentro del panel lateral, se muestra su detalle completo (`disparador_texto`, `mensaje_texto`, `notas_analisis`, `acordes_key`), nunca `letra_completa`.
- Incluye un toggle rápido `Grafo | Tabla` en la cabecera de `/` para alternar sin perder los filtros.