export const NODE_TYPES = Object.freeze({
  CANCION: 'cancion',
  VINCULO: 'vinculo',
  MOTIVO: 'motivo',
  INTENCION: 'intencion',
  KEY: 'key',
});

export const NODE_COLORS = Object.freeze({
  [NODE_TYPES.CANCION]: '#22d3ee', // cyan-400
  [NODE_TYPES.VINCULO]: '#a78bfa', // violet-400
  [NODE_TYPES.MOTIVO]: '#fbbf24', // amber-400
  [NODE_TYPES.INTENCION]: '#34d399', // emerald-400
  [NODE_TYPES.KEY]: '#f472b6', // pink-400
});

export const NODE_TYPE_META = Object.freeze({
  [NODE_TYPES.CANCION]: { label: 'Canciones', shortLabel: 'Canción', color: NODE_COLORS.cancion },
  [NODE_TYPES.VINCULO]: { label: 'Vínculos', shortLabel: 'VIN', color: NODE_COLORS.vinculo },
  [NODE_TYPES.MOTIVO]: { label: 'Motivos', shortLabel: 'MOT', color: NODE_COLORS.motivo },
  [NODE_TYPES.INTENCION]: { label: 'Intenciones', shortLabel: 'INT', color: NODE_COLORS.intencion },
  [NODE_TYPES.KEY]: { label: 'Keys', shortLabel: 'Key', color: NODE_COLORS.key },
});

export const DEFAULT_ACTIVE_LAYERS = Object.freeze({
  [NODE_TYPES.CANCION]: true,
  [NODE_TYPES.VINCULO]: true,
  [NODE_TYPES.MOTIVO]: true,
  [NODE_TYPES.INTENCION]: true,
  [NODE_TYPES.KEY]: true,
});

function resolveCodigoLabel(codigo, fallbackEtiqueta, codigosByCodigo) {
  if (!codigo) return null;
  return codigosByCodigo?.[codigo]?.etiqueta ?? fallbackEtiqueta ?? codigo;
}

function makeLinkKey(idA, idB) {
  return idA < idB ? `${idA}__${idB}` : `${idB}__${idA}`;
}

/**
 * Transforma las dedicatorias filtradas en una estructura de grafo `{ nodes, links, adjacency, nodeMap }`
 * lista para `react-force-graph-2d` e inspección de vecindarios.
 *
 * @param {Array<object>} dedicatorias - Lista de dedicatorias enriquecidas del explorador.
 * @param {object} [options]
 * @param {object} [options.activeLayers] - Mapa booleano de capas activas (`cancion`, `vinculo`, `motivo`, `intencion`, `key`).
 * @param {object} [options.codigosByCodigo] - Diccionario opcional `{ [codigo]: { etiqueta, definicion_operativa } }`.
 * @returns {{ nodes: Array<object>, links: Array<object>, adjacency: Map<string, Set<string>>, nodeMap: Map<string, object> }}
 */
export function buildGraphData(dedicatorias = [], options = {}) {
  const activeLayers = {
    ...DEFAULT_ACTIVE_LAYERS,
    ...(options.activeLayers ?? {}),
  };
  const codigosByCodigo = options.codigosByCodigo ?? {};

  const nodeMap = new Map();
  const linkMap = new Map();
  const adjacency = new Map();

  function upsertNode(nodeInput, dedicatoriaId) {
    let existing = nodeMap.get(nodeInput.id);
    if (!existing) {
      existing = {
        ...nodeInput,
        color: NODE_COLORS[nodeInput.type],
        dedicatoriaIdSet: new Set(),
        degree: 0,
        totalWeight: 0,
        val: 1,
      };
      nodeMap.set(nodeInput.id, existing);
      adjacency.set(nodeInput.id, new Set());
    }

    if (dedicatoriaId !== undefined && dedicatoriaId !== null) {
      existing.dedicatoriaIdSet.add(dedicatoriaId);
    }

    return existing;
  }

  function upsertLink(sourceId, targetId, dedicatoriaId) {
    if (!sourceId || !targetId || sourceId === targetId) return;

    const key = makeLinkKey(sourceId, targetId);
    let existing = linkMap.get(key);
    if (!existing) {
      const [canonicalSource, canonicalTarget] =
        sourceId < targetId ? [sourceId, targetId] : [targetId, sourceId];
      existing = {
        id: key,
        source: canonicalSource,
        target: canonicalTarget,
        weight: 0,
        dedicatoriaIdSet: new Set(),
      };
      linkMap.set(key, existing);
    }

    if (dedicatoriaId !== undefined && dedicatoriaId !== null) {
      if (!existing.dedicatoriaIdSet.has(dedicatoriaId)) {
        existing.dedicatoriaIdSet.add(dedicatoriaId);
        existing.weight += 1;
      }
    } else {
      existing.weight += 1;
    }

    adjacency.get(sourceId)?.add(targetId);
    adjacency.get(targetId)?.add(sourceId);
  }

  for (const row of dedicatorias) {
    if (!row) continue;

    const dedId = row.id_dedicatoria;
    const etiquetas = row.etiquetas ?? {};

    let songNodeId = null;
    if (activeLayers[NODE_TYPES.CANCION] && row.id_cancion !== undefined && row.id_cancion !== null) {
      songNodeId = `${NODE_TYPES.CANCION}:${row.id_cancion}`;
      const menciones = Number(row.menciones_calc) || 0;
      upsertNode(
        {
          id: songNodeId,
          type: NODE_TYPES.CANCION,
          label: row.nombre_cancion || `Canción #${row.id_cancion}`,
          sublabel: row.artista || 'Artista desconocido',
          cancionId: row.id_cancion,
          artista: row.artista ?? null,
          genero_musical: row.genero_musical ?? null,
          key_nombre: row.key_nombre ?? null,
          acordes_key: row.acordes_key ?? null,
          menciones,
        },
        dedId
      );
    }

    const attributeNodeIds = [];

    if (activeLayers[NODE_TYPES.VINCULO] && row.cod_vinculo) {
      const id = `${NODE_TYPES.VINCULO}:${row.cod_vinculo}`;
      upsertNode(
        {
          id,
          type: NODE_TYPES.VINCULO,
          label: resolveCodigoLabel(row.cod_vinculo, etiquetas.vinculo, codigosByCodigo),
          sublabel: row.cod_vinculo,
          code: row.cod_vinculo,
          definicion: codigosByCodigo[row.cod_vinculo]?.definicion_operativa ?? null,
        },
        dedId
      );
      attributeNodeIds.push(id);
    }

    if (activeLayers[NODE_TYPES.MOTIVO]) {
      const motivos = [
        { code: row.cod_motivo_principal, fallback: etiquetas.motivo_principal },
        { code: row.cod_motivo_secundario, fallback: etiquetas.motivo_secundario },
      ];
      const seenMotivos = new Set();
      for (const { code, fallback } of motivos) {
        if (!code || seenMotivos.has(code)) continue;
        seenMotivos.add(code);
        const id = `${NODE_TYPES.MOTIVO}:${code}`;
        upsertNode(
          {
            id,
            type: NODE_TYPES.MOTIVO,
            label: resolveCodigoLabel(code, fallback, codigosByCodigo),
            sublabel: code,
            code,
            definicion: codigosByCodigo[code]?.definicion_operativa ?? null,
          },
          dedId
        );
        attributeNodeIds.push(id);
      }
    }

    if (activeLayers[NODE_TYPES.INTENCION]) {
      const intenciones = [
        { code: row.cod_intencion_principal, fallback: etiquetas.intencion_principal },
        { code: row.cod_intencion_secundaria, fallback: etiquetas.intencion_secundaria },
      ];
      const seenIntenciones = new Set();
      for (const { code, fallback } of intenciones) {
        if (!code || seenIntenciones.has(code)) continue;
        seenIntenciones.add(code);
        const id = `${NODE_TYPES.INTENCION}:${code}`;
        upsertNode(
          {
            id,
            type: NODE_TYPES.INTENCION,
            label: resolveCodigoLabel(code, fallback, codigosByCodigo),
            sublabel: code,
            code,
            definicion: codigosByCodigo[code]?.definicion_operativa ?? null,
          },
          dedId
        );
        attributeNodeIds.push(id);
      }
    }

    const keyTrimmed = typeof row.key_nombre === 'string' ? row.key_nombre.trim() : '';
    if (activeLayers[NODE_TYPES.KEY] && keyTrimmed) {
      const id = `${NODE_TYPES.KEY}:${keyTrimmed}`;
      upsertNode(
        {
          id,
          type: NODE_TYPES.KEY,
          label: keyTrimmed,
          sublabel: 'Tonalidad',
          key_nombre: keyTrimmed,
          acordes_key: row.acordes_key ?? null,
        },
        dedId
      );
      attributeNodeIds.push(id);
    }

    if (songNodeId) {
      for (const attrId of attributeNodeIds) {
        upsertLink(songNodeId, attrId, dedId);
      }
    } else if (attributeNodeIds.length > 1) {
      for (let i = 0; i < attributeNodeIds.length; i += 1) {
        for (let j = i + 1; j < attributeNodeIds.length; j += 1) {
          upsertLink(attributeNodeIds[i], attributeNodeIds[j], dedId);
        }
      }
    }
  }

  const links = Array.from(linkMap.values()).map(({ dedicatoriaIdSet, ...rest }) => ({
    ...rest,
    dedicatoriaIds: Array.from(dedicatoriaIdSet),
  }));

  for (const link of links) {
    const sourceNode = nodeMap.get(link.source);
    const targetNode = nodeMap.get(link.target);
    if (sourceNode) sourceNode.totalWeight += link.weight;
    if (targetNode) targetNode.totalWeight += link.weight;
  }

  const nodes = Array.from(nodeMap.values()).map(({ dedicatoriaIdSet, ...rest }) => {
    const dedicatoriaIds = Array.from(dedicatoriaIdSet);
    const neighbors = Array.from(adjacency.get(rest.id) ?? []);
    const degree = neighbors.length;
    const count = dedicatoriaIds.length;
    const val =
      rest.type === NODE_TYPES.CANCION
        ? Math.max(1, rest.menciones || count)
        : Math.max(1, degree || count);

    const finalized = {
      ...rest,
      dedicatoriaIds,
      count,
      degree,
      neighbors,
      val,
    };
    nodeMap.set(finalized.id, finalized);
    return finalized;
  });

  return {
    nodes,
    links,
    adjacency,
    nodeMap,
  };
}
