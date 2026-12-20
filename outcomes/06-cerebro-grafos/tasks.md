# Tasks — OUT-06

- [x] **T6.1:** Instalar `react-force-graph-2d` en `app/` y crear `app/src/utils/buildGraphData.js` para transformar las dedicatorias filtradas en `{ nodes, links }` con pesos y adyacencias.
- [x] **T6.2:** Crear el componente `app/src/components/BrainGraphView.jsx` con canvas responsive, colores por tipo de nodo, tamaño por grado, resaltado de vecindario al seleccionar/hover y botón de centrar vista.
- [x] **T6.3:** Construir el panel lateral de inspección (`app/src/components/GraphNodePanel.jsx`) que muestra el resumen del nodo seleccionado, sus conexiones más fuertes y las dedicatorias vinculadas (abriendo el modal de detalle existente).
- [x] **T6.4:** Integrar `BrainGraphView` como vista por defecto en `/` con barra de capas (`Canciones`, `VIN`, `MOT`, `INT`, `Key`), buscador con foco automático y toggle `Grafo | Tabla`.