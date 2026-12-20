# Spec — OUT-06

- Librería: `react-force-graph-2d` (instalada en `app/`).
- Construcción del grafo (`app/src/utils/buildGraphData.js`):
  - Transforma los datos del servicio del explorador (dedicatorias + `v_canciones_menciones` + `diccionario_codigos`) en `{ nodes, links }`.
  - **Tipos de nodos y paleta (modo oscuro alto contraste):**
    - `cancion`: cyan/celeste (tamaño según menciones).
    - `vinculo` (`VIN`): violeta/púrpura.
    - `motivo` (`MOT`): ámbar/naranja.
    - `intencion` (`INT`): esmeralda/verde.
    - `key` (`Key`): rosa/magenta (solo canciones con tonalidad cargada).
  - **Enlaces (`links`):** cada dedicatoria genera conexiones entre la canción y sus nodos activos (`VIN`, `MOT`, `INT`, `Key`). Los enlaces repetidos se agrupan acumulando `weight` (grosor de línea) y guardando los `dedicatoriaIds` asociados.
- Interacción y UX:
  - Canvas a pantalla completa (ocupando el alto disponible) con zoom, pan y botón "Centrar grafo".
  - Barra superior compacta: switch `Grafo | Tabla`, chips para prender/apagar capas de nodos, filtro por `REL` y buscador rápido que enfoca/hace zoom al nodo encontrado.
  - Panel lateral deslizable (derecha) al seleccionar un nodo: nombre, categoría, cantidad de conexiones, top nodos relacionados y lista clickeable de dedicatorias asociadas (reutilizando el modal de detalle existente).
- Regla de privacidad: NO consultar ni exponer `letras_canciones.letra_completa`.