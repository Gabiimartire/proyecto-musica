export const HIGH_CORRESPONDENCE_CODES = Object.freeze(['REL-01', 'REL-02']);
export const MISUNDERSTANDING_CODES = Object.freeze(['REL-03', 'REL-04']);
export const MODO_OPTIONS = Object.freeze(['Todos', 'Mayor', 'Menor']);

export const SCORING_WEIGHTS = Object.freeze({
  VIN_MATCH: 35,
  VIN_EXTRA_PER_DEDICATION: 5,
  VIN_EXTRA_CAP: 10,
  INT_PRIMARY_MATCH: 35,
  INT_SECONDARY_MATCH: 20,
  COMBO_VIN_INT_BONUS: 15,
  HIGH_CORRESPONDENCE: 15,
  REL_01_BONUS: 5,
  MISUNDERSTANDING_BASE_PENALTY: -25,
  MISUNDERSTANDING_EXTRA_PENALTY: -10,
  MISUNDERSTANDING_PENALTY_CAP: -45,
  MENTION_BONUS_STEP: 2,
  MENTION_BONUS_CAP: 6,
});

const INTENTION_CATEGORY_DEFS = Object.freeze([
  {
    key: 'romantica',
    label: 'Románticas',
    keywords: [
      'amor',
      'romant',
      'enamor',
      'declar',
      'carin',
      'afect',
      'seduc',
      'pasion',
      'pareja',
      'querer',
    ],
  },
  {
    key: 'apoyo',
    label: 'Apoyo',
    keywords: [
      'apoy',
      'anim',
      'alient',
      'consuel',
      'acompan',
      'fuerz',
      'gratitud',
      'agradec',
      'amistad',
      'celebr',
      'felicit',
      'esperanz',
      'motiv',
    ],
  },
  {
    key: 'despedida',
    label: 'Despedida',
    keywords: [
      'desped',
      'duel',
      'cierre',
      'ruptur',
      'extran',
      'nostalg',
      'perdon',
      'reproch',
      'desamor',
      'trist',
      'olvido',
      'adios',
    ],
  },
]);

function normalizeText(value) {
  if (typeof value !== 'string') return '';
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function roundPct(numerator, denominator) {
  if (!denominator) return 0;
  return Math.round((numerator / denominator) * 1000) / 10;
}

function buildDiccionarioMap(diccionario) {
  if (!diccionario) return {};
  if (Array.isArray(diccionario)) {
    const map = {};
    for (const item of diccionario) {
      if (item?.codigo) {
        map[item.codigo] = item;
      }
    }
    return map;
  }
  return diccionario;
}

function buildKeysMap(keys) {
  const map = new Map();
  if (!keys) return map;

  if (keys instanceof Map) {
    for (const [k, v] of keys.entries()) {
      if (k) map.set(String(k).trim().toLowerCase(), v);
    }
    return map;
  }

  if (Array.isArray(keys)) {
    for (const item of keys) {
      if (item?.key_nombre) {
        map.set(String(item.key_nombre).trim().toLowerCase(), item);
      }
    }
    return map;
  }

  for (const [k, v] of Object.entries(keys)) {
    map.set(String(k).trim().toLowerCase(), v);
  }
  return map;
}

export function normalizeModo(value) {
  const norm = normalizeText(value);
  if (!norm) return null;
  if (norm.includes('menor') || norm.includes('minor') || norm === 'min' || norm === 'm') {
    return 'Menor';
  }
  if (norm.includes('mayor') || norm.includes('major') || norm === 'maj') {
    return 'Mayor';
  }
  return null;
}

export function resolveKeyModo(keyNombre, keysMap) {
  const trimmed = typeof keyNombre === 'string' ? keyNombre.trim() : '';
  if (!trimmed) return null;

  const lookup = keysMap?.get(trimmed.toLowerCase());
  if (lookup?.modo) {
    const fromTable = normalizeModo(lookup.modo);
    if (fromTable) return fromTable;
  }

  const fromName = normalizeModo(trimmed);
  if (fromName) return fromName;

  if (/^[A-G][#b]?m(\b|$)/i.test(trimmed)) {
    return 'Menor';
  }
  if (/^[A-G][#b]?(\b|$)/i.test(trimmed)) {
    return 'Mayor';
  }
  return null;
}

export function resolveAcordesForKey(keyNombre, acordesKey, keysMap) {
  if (typeof acordesKey === 'string' && acordesKey.trim()) {
    return acordesKey.trim();
  }
  const trimmed = typeof keyNombre === 'string' ? keyNombre.trim() : '';
  if (!trimmed) return null;
  const lookup = keysMap?.get(trimmed.toLowerCase());
  return lookup?.acordes_diatonicos ?? null;
}

export function classifyCorrespondencia(codigo, diccionarioMap = {}) {
  if (!codigo) return 'desconocida';
  const normalizedCode = String(codigo).trim().toUpperCase();

  if (HIGH_CORRESPONDENCE_CODES.includes(normalizedCode)) {
    return 'alta';
  }
  if (MISUNDERSTANDING_CODES.includes(normalizedCode)) {
    return 'malentendido';
  }

  const entry = diccionarioMap[codigo] ?? diccionarioMap[normalizedCode];
  const text = normalizeText(
    `${entry?.etiqueta ?? ''} ${entry?.definicion_operativa ?? ''}`
  );

  if (
    text &&
    /(contradic|baja|nula|desajuste|no corresponde|opuest|invers|ninguna|incongruen|malentendido)/.test(
      text
    )
  ) {
    return 'malentendido';
  }

  if (text && /(alta|total|plena|directa|coincide|corresponde)/.test(text)) {
    return 'alta';
  }

  return 'otra';
}

function resolveEtiqueta(codigo, fallback, diccionarioMap) {
  if (!codigo) return null;
  return diccionarioMap?.[codigo]?.etiqueta ?? fallback ?? codigo;
}

function hydrateDataset({ dedicatorias = [], canciones = [], diccionario = [], keys = [] } = {}) {
  const diccionarioMap = buildDiccionarioMap(diccionario);
  const keysMap = buildKeysMap(keys);

  const cancionesById = new Map();
  for (const cancion of canciones ?? []) {
    if (cancion?.id_cancion !== undefined && cancion?.id_cancion !== null) {
      const keyNombre = cancion.key_nombre ?? null;
      cancionesById.set(cancion.id_cancion, {
        id_cancion: cancion.id_cancion,
        nombre_cancion: cancion.nombre_cancion ?? null,
        artista: cancion.artista ?? null,
        genero_musical: cancion.genero_musical ?? null,
        significado_cancion: cancion.significado_cancion ?? null,
        autor_original: cancion.autor_original ?? null,
        fecha_publicacion: cancion.fecha_publicacion ?? null,
        precision_fecha: cancion.precision_fecha ?? null,
        key_nombre: keyNombre,
        modo: resolveKeyModo(keyNombre, keysMap),
        acordes_key: resolveAcordesForKey(keyNombre, cancion.acordes_key, keysMap),
        menciones_calc: Number(cancion.menciones_calc) || 0,
      });
    }
  }

  const hydratedDedicatorias = (dedicatorias ?? [])
    .filter(Boolean)
    .map((row) => {
      const cancion = cancionesById.get(row.id_cancion) ?? {};
      const keyNombre = row.key_nombre ?? cancion.key_nombre ?? null;
      const modo = resolveKeyModo(keyNombre, keysMap);
      const acordesKey = resolveAcordesForKey(
        keyNombre,
        row.acordes_key ?? cancion.acordes_key,
        keysMap
      );

      if (
        row.id_cancion !== undefined &&
        row.id_cancion !== null &&
        !cancionesById.has(row.id_cancion)
      ) {
        cancionesById.set(row.id_cancion, {
          id_cancion: row.id_cancion,
          nombre_cancion: row.nombre_cancion ?? `Canción #${row.id_cancion}`,
          artista: row.artista ?? null,
          genero_musical: row.genero_musical ?? null,
          significado_cancion: row.significado_cancion ?? null,
          autor_original: row.autor_original ?? null,
          fecha_publicacion: row.fecha_publicacion ?? null,
          precision_fecha: row.precision_fecha ?? null,
          key_nombre: keyNombre,
          modo,
          acordes_key: acordesKey,
          menciones_calc: Number(row.menciones_calc) || 0,
        });
      }

      return {
        ...row,
        nombre_cancion: row.nombre_cancion ?? cancion.nombre_cancion ?? null,
        artista: row.artista ?? cancion.artista ?? null,
        genero_musical: row.genero_musical ?? cancion.genero_musical ?? null,
        significado_cancion: row.significado_cancion ?? cancion.significado_cancion ?? null,
        key_nombre: keyNombre,
        modo,
        acordes_key: acordesKey,
        menciones_calc: Number(row.menciones_calc ?? cancion.menciones_calc) || 0,
        correspondencia_clase: classifyCorrespondencia(row.cod_correspondencia, diccionarioMap),
        etiquetas: {
          vinculo: resolveEtiqueta(row.cod_vinculo, row.etiquetas?.vinculo, diccionarioMap),
          motivo_principal: resolveEtiqueta(
            row.cod_motivo_principal,
            row.etiquetas?.motivo_principal,
            diccionarioMap
          ),
          motivo_secundario: resolveEtiqueta(
            row.cod_motivo_secundario,
            row.etiquetas?.motivo_secundario,
            diccionarioMap
          ),
          intencion_principal: resolveEtiqueta(
            row.cod_intencion_principal,
            row.etiquetas?.intencion_principal,
            diccionarioMap
          ),
          intencion_secundaria: resolveEtiqueta(
            row.cod_intencion_secundaria,
            row.etiquetas?.intencion_secundaria,
            diccionarioMap
          ),
          correspondencia: resolveEtiqueta(
            row.cod_correspondencia,
            row.etiquetas?.correspondencia,
            diccionarioMap
          ),
        },
      };
    });

  return {
    diccionarioMap,
    keysMap,
    cancionesById,
    dedicatorias: hydratedDedicatorias,
  };
}

function matchIntentionCategories(dedicatoria, diccionarioMap) {
  const codes = [
    dedicatoria.cod_intencion_principal,
    dedicatoria.cod_intencion_secundaria,
  ].filter(Boolean);

  const textParts = [dedicatoria.texto_intencion ?? ''];
  for (const code of codes) {
    const entry = diccionarioMap[code];
    if (entry?.etiqueta) textParts.push(entry.etiqueta);
    if (entry?.definicion_operativa) textParts.push(entry.definicion_operativa);
  }
  const haystack = normalizeText(textParts.join(' '));
  if (!haystack) return [];

  const matched = [];
  for (const def of INTENTION_CATEGORY_DEFS) {
    if (def.keywords.some((kw) => haystack.includes(kw))) {
      matched.push(def.key);
    }
  }
  return matched;
}

function summarizeModeBucket(key, label, items) {
  let mayorCount = 0;
  let menorCount = 0;
  const keyCounts = new Map();

  for (const item of items) {
    if (item.modo === 'Mayor') mayorCount += 1;
    if (item.modo === 'Menor') menorCount += 1;
    if (item.key_nombre) {
      keyCounts.set(item.key_nombre, (keyCounts.get(item.key_nombre) ?? 0) + 1);
    }
  }

  const totalConKey = mayorCount + menorCount;
  let modoDominante = null;
  if (totalConKey > 0) {
    if (mayorCount > menorCount) modoDominante = 'Mayor';
    else if (menorCount > mayorCount) modoDominante = 'Menor';
    else modoDominante = 'Empate';
  }

  const topKeys = Array.from(keyCounts.entries())
    .map(([key_nombre, conteo]) => ({ key_nombre, conteo }))
    .sort((a, b) => b.conteo - a.conteo || a.key_nombre.localeCompare(b.key_nombre, 'es'))
    .slice(0, 3);

  return {
    key,
    label,
    totalConKey,
    mayorCount,
    menorCount,
    mayorPct: roundPct(mayorCount, totalConKey),
    menorPct: roundPct(menorCount, totalConKey),
    modoDominante,
    topKeys,
  };
}

/**
 * Módulo 1 — Calcula los hallazgos automáticos (tasa de correspondencia,
 * tonalidad/modo dominante por intención y canciones comodín).
 *
 * @param {object} data
 * @param {Array<object>} data.dedicatorias
 * @param {Array<object>} [data.canciones]
 * @param {Array<object>|object} [data.diccionario]
 * @param {Array<object>|Map|object} [data.keys]
 */
export function computeAutomaticInsights(data = {}) {
  const { diccionarioMap, cancionesById, dedicatorias } = hydrateDataset(data);

  // 1. Tasa de correspondencia real
  let totalEvaluadas = 0;
  let altaCount = 0;
  let desajusteCount = 0;
  let otrosCount = 0;

  for (const row of dedicatorias) {
    if (!row.cod_correspondencia) continue;
    totalEvaluadas += 1;
    if (row.correspondencia_clase === 'alta') {
      altaCount += 1;
    } else if (row.correspondencia_clase === 'malentendido') {
      desajusteCount += 1;
    } else {
      otrosCount += 1;
    }
  }

  const correspondencia = {
    totalDedicatorias: dedicatorias.length,
    totalEvaluadas,
    altaCount,
    desajusteCount,
    otrosCount,
    tasaCorrespondenciaPct: roundPct(altaCount, totalEvaluadas),
    tasaDesajustePct: roundPct(desajusteCount, totalEvaluadas),
  };

  // 2. Tonalidad/Modo dominante para intenciones románticas, de apoyo o despedida
  const dedicatoriasConModo = dedicatorias.filter(
    (row) => row.modo === 'Mayor' || row.modo === 'Menor'
  );

  const buckets = Object.fromEntries(INTENTION_CATEGORY_DEFS.map((def) => [def.key, []]));
  for (const row of dedicatoriasConModo) {
    const categories = matchIntentionCategories(row, diccionarioMap);
    for (const catKey of categories) {
      buckets[catKey].push(row);
    }
  }

  const categorias = INTENTION_CATEGORY_DEFS.map((def) =>
    summarizeModeBucket(def.key, def.label, buckets[def.key])
  );
  const general = summarizeModeBucket('general', 'General', dedicatoriasConModo);

  const tonalidad = {
    general,
    categorias,
    totalConKey: general.totalConKey,
    modoDominanteGeneral: general.modoDominante,
  };

  // 3. Canciones comodín (dedicadas en >1 vínculo o con múltiples menciones)
  const songStats = new Map();
  for (const [id, cancion] of cancionesById.entries()) {
    songStats.set(id, {
      ...cancion,
      dedicatoriasCount: 0,
      vinculosSet: new Set(),
    });
  }

  for (const row of dedicatorias) {
    if (row.id_cancion === undefined || row.id_cancion === null) continue;
    let entry = songStats.get(row.id_cancion);
    if (!entry) {
      entry = {
        id_cancion: row.id_cancion,
        nombre_cancion: row.nombre_cancion ?? `Canción #${row.id_cancion}`,
        artista: row.artista ?? null,
        genero_musical: row.genero_musical ?? null,
        significado_cancion: row.significado_cancion ?? null,
        key_nombre: row.key_nombre ?? null,
        modo: row.modo ?? null,
        acordes_key: row.acordes_key ?? null,
        menciones_calc: Number(row.menciones_calc) || 0,
        dedicatoriasCount: 0,
        vinculosSet: new Set(),
      };
      songStats.set(row.id_cancion, entry);
    }
    entry.dedicatoriasCount += 1;
    if (row.cod_vinculo) {
      entry.vinculosSet.add(row.cod_vinculo);
    }
  }

  const cancionesComodin = Array.from(songStats.values())
    .map((item) => {
      const menciones = Math.max(item.menciones_calc, item.dedicatoriasCount);
      const vinculos = Array.from(item.vinculosSet)
        .sort((a, b) => a.localeCompare(b, 'es'))
        .map((codigo) => ({
          codigo,
          etiqueta: resolveEtiqueta(codigo, null, diccionarioMap),
        }));
      const vinculosDistintos = vinculos.length;
      const esMultiVinculo = vinculosDistintos > 1;
      const esMultiMencion = menciones > 1;

      return {
        id_cancion: item.id_cancion,
        nombre_cancion: item.nombre_cancion ?? `Canción #${item.id_cancion}`,
        artista: item.artista ?? null,
        genero_musical: item.genero_musical ?? null,
        key_nombre: item.key_nombre ?? null,
        modo: item.modo ?? null,
        menciones,
        vinculosDistintos,
        vinculos,
        esMultiVinculo,
        esMultiMencion,
      };
    })
    .filter((item) => item.esMultiVinculo || item.esMultiMencion)
    .sort(
      (a, b) =>
        b.vinculosDistintos - a.vinculosDistintos ||
        b.menciones - a.menciones ||
        a.nombre_cancion.localeCompare(b.nombre_cancion, 'es')
    );

  const comodines = {
    totalComodines: cancionesComodin.length,
    topComodines: cancionesComodin.slice(0, 5),
    lista: cancionesComodin,
  };

  // Tarjetas resumen listas para UI
  const categoriaPrincipal =
    categorias.find((c) => c.totalConKey > 0) ?? general;

  const cards = [
    {
      id: 'correspondencia',
      title: 'Tasa de correspondencia real',
      metric: `${correspondencia.tasaCorrespondenciaPct}%`,
      subtitle: `${correspondencia.altaCount} de ${correspondencia.totalEvaluadas} dedicatorias coinciden con la letra`,
      detail: `${correspondencia.desajusteCount} desajustes (${correspondencia.tasaDesajustePct}%)`,
    },
    {
      id: 'tonalidad',
      title: 'Tonalidad dominante',
      metric: tonalidad.modoDominanteGeneral ?? 'Sin datos',
      subtitle:
        tonalidad.totalConKey > 0
          ? `${general.mayorPct}% Mayor vs ${general.menorPct}% Menor (${tonalidad.totalConKey} con Key)`
          : 'Aún no hay canciones con tonalidad cargada',
      detail:
        categoriaPrincipal.totalConKey > 0
          ? `${categoriaPrincipal.label}: ${categoriaPrincipal.modoDominante} (${Math.max(
              categoriaPrincipal.mayorPct,
              categoriaPrincipal.menorPct
            )}%)`
          : 'Sin cruces de intención con Key',
    },
    {
      id: 'comodines',
      title: 'Canciones comodín',
      metric: String(comodines.totalComodines),
      subtitle:
        comodines.topComodines[0]
          ? `Líder: ${comodines.topComodines[0].nombre_cancion}`
          : 'Sin canciones repetidas o multi-vínculo',
      detail: comodines.topComodines[0]
        ? `${comodines.topComodines[0].menciones} menciones · ${comodines.topComodines[0].vinculosDistintos} vínculos`
        : 'Se detectan con >1 vínculo o >1 mención',
    },
  ];

  return {
    correspondencia,
    tonalidad,
    comodines,
    cards,
  };
}

/**
 * Módulo 2 — Extrae las dedicatorias con correspondencia baja o contradictoria
 * (`REL-03`, `REL-04` o códigos equivalentes) para el Radar de Malentendidos.
 *
 * @param {object} data
 * @param {Array<object>} data.dedicatorias
 * @param {Array<object>} [data.canciones]
 * @param {Array<object>|object} [data.diccionario]
 * @param {Array<object>|Map|object} [data.keys]
 */
export function extractMisunderstandingsRadar(data = {}) {
  const { diccionarioMap, dedicatorias } = hydrateDataset(data);

  return dedicatorias
    .filter((row) => row.correspondencia_clase === 'malentendido')
    .map((row) => {
      const codeUpper = String(row.cod_correspondencia ?? '').trim().toUpperCase();
      const entry = diccionarioMap[row.cod_correspondencia] ?? diccionarioMap[codeUpper];
      const defText = normalizeText(
        `${entry?.etiqueta ?? ''} ${entry?.definicion_operativa ?? ''}`
      );
      const severidad =
        codeUpper === 'REL-04' || /(contradic|opuest|invers|nula)/.test(defText)
          ? 'contradictoria'
          : 'baja';

      const intencionesTexto = [
        row.etiquetas.intencion_principal,
        row.etiquetas.intencion_secundaria,
      ]
        .filter(Boolean)
        .join(' · ');

      const queQuisoDecir =
        row.texto_intencion?.trim() ||
        row.texto_motivo?.trim() ||
        intencionesTexto ||
        'Sin intención registrada';

      const queDiceLaCancion =
        row.significado_cancion?.trim() ||
        'Significado de la canción pendiente de carga';

      return {
        id_dedicatoria: row.id_dedicatoria,
        id_encuesta: row.id_encuesta ?? null,
        id_cancion: row.id_cancion,
        nombre_cancion: row.nombre_cancion ?? `Canción #${row.id_cancion}`,
        artista: row.artista ?? null,
        genero_musical: row.genero_musical ?? null,
        key_nombre: row.key_nombre ?? null,
        modo: row.modo ?? null,
        acordes_key: row.acordes_key ?? null,
        cod_vinculo: row.cod_vinculo ?? null,
        etiqueta_vinculo: row.etiquetas.vinculo ?? null,
        cod_intencion_principal: row.cod_intencion_principal ?? null,
        etiqueta_intencion_principal: row.etiquetas.intencion_principal ?? null,
        cod_intencion_secundaria: row.cod_intencion_secundaria ?? null,
        etiqueta_intencion_secundaria: row.etiquetas.intencion_secundaria ?? null,
        cod_correspondencia: row.cod_correspondencia,
        etiqueta_correspondencia: row.etiquetas.correspondencia ?? row.cod_correspondencia,
        definicion_correspondencia: entry?.definicion_operativa ?? null,
        severidad,
        texto_intencion: row.texto_intencion ?? null,
        texto_motivo: row.texto_motivo ?? null,
        texto_correspondencia: row.texto_correspondencia ?? null,
        queQuisoDecir,
        queDiceLaCancion,
      };
    })
    .sort((a, b) => {
      if (a.severidad !== b.severidad) {
        return a.severidad === 'contradictoria' ? -1 : 1;
      }
      const codeCmp = String(b.cod_correspondencia ?? '').localeCompare(
        String(a.cod_correspondencia ?? ''),
        'es'
      );
      if (codeCmp !== 0) return codeCmp;
      return (Number(a.id_dedicatoria) || 0) - (Number(b.id_dedicatoria) || 0);
    });
}

/**
 * Módulo 3 — Algoritmo determinístico de recomendación de canciones según
 * Vínculo (`VIN`), Intención (`INT`) y filtro opcional de Modo (`Todos`, `Mayor`, `Menor`).
 *
 * @param {object} data
 * @param {Array<object>} data.dedicatorias
 * @param {Array<object>} [data.canciones]
 * @param {Array<object>|object} [data.diccionario]
 * @param {Array<object>|Map|object} [data.keys]
 * @param {object} [criteria]
 * @param {string} [criteria.codVinculo]
 * @param {string} [criteria.codIntencion]
 * @param {'Todos'|'Mayor'|'Menor'} [criteria.modo='Todos']
 * @param {number} [criteria.limit=5]
 */
export function recommendSongs(data = {}, criteria = {}) {
  const { cancionesById, dedicatorias } = hydrateDataset(data);

  const codVinculo = (criteria.codVinculo ?? criteria.vinculo ?? '').trim();
  const codIntencion = (criteria.codIntencion ?? criteria.intencion ?? '').trim();
  const modoFilterRaw = criteria.modo ?? 'Todos';
  const modoFilter =
    normalizeText(modoFilterRaw) === 'todos' ? 'Todos' : normalizeModo(modoFilterRaw) ?? 'Todos';
  const limit = Number.isInteger(criteria.limit) && criteria.limit > 0 ? criteria.limit : 5;

  const dedicatoriasByCancion = new Map();
  for (const row of dedicatorias) {
    if (row.id_cancion === undefined || row.id_cancion === null) continue;
    if (!dedicatoriasByCancion.has(row.id_cancion)) {
      dedicatoriasByCancion.set(row.id_cancion, []);
    }
    dedicatoriasByCancion.get(row.id_cancion).push(row);
  }

  let maxPossibleScore =
    SCORING_WEIGHTS.HIGH_CORRESPONDENCE +
    SCORING_WEIGHTS.REL_01_BONUS +
    SCORING_WEIGHTS.MENTION_BONUS_CAP;
  if (codVinculo) {
    maxPossibleScore += SCORING_WEIGHTS.VIN_MATCH + SCORING_WEIGHTS.VIN_EXTRA_CAP;
  }
  if (codIntencion) {
    maxPossibleScore += SCORING_WEIGHTS.INT_PRIMARY_MATCH;
  }
  if (codVinculo && codIntencion) {
    maxPossibleScore += SCORING_WEIGHTS.COMBO_VIN_INT_BONUS;
  }

  const scoredSongs = [];

  for (const cancion of cancionesById.values()) {
    if (modoFilter !== 'Todos' && cancion.modo !== modoFilter) {
      continue;
    }

    const songDeds = dedicatoriasByCancion.get(cancion.id_cancion) ?? [];
    const menciones = Math.max(cancion.menciones_calc, songDeds.length);

    let coincidenciasVinculo = 0;
    let coincidenciasIntencionPrincipal = 0;
    let coincidenciasIntencionSecundaria = 0;
    let coincidenciasCombo = 0;
    let altaCorrespondenciaCount = 0;
    let rel01Count = 0;
    let malentendidosCount = 0;

    for (const d of songDeds) {
      const vinMatch = Boolean(codVinculo) && d.cod_vinculo === codVinculo;
      const intPrimMatch = Boolean(codIntencion) && d.cod_intencion_principal === codIntencion;
      const intSecMatch = Boolean(codIntencion) && d.cod_intencion_secundaria === codIntencion;

      if (vinMatch) coincidenciasVinculo += 1;
      if (intPrimMatch) coincidenciasIntencionPrincipal += 1;
      if (intSecMatch) coincidenciasIntencionSecundaria += 1;
      if (vinMatch && (intPrimMatch || intSecMatch)) coincidenciasCombo += 1;

      if (d.correspondencia_clase === 'alta') {
        altaCorrespondenciaCount += 1;
        if (String(d.cod_correspondencia ?? '').trim().toUpperCase() === 'REL-01') {
          rel01Count += 1;
        }
      } else if (d.correspondencia_clase === 'malentendido') {
        malentendidosCount += 1;
      }
    }

    const breakdown = {
      vinculo: 0,
      intencion: 0,
      combo: 0,
      correspondencia: 0,
      penalizacion: 0,
      menciones: 0,
    };
    const razones = [];

    if (codVinculo && coincidenciasVinculo > 0) {
      const extra = Math.min(
        SCORING_WEIGHTS.VIN_EXTRA_CAP,
        Math.max(0, coincidenciasVinculo - 1) * SCORING_WEIGHTS.VIN_EXTRA_PER_DEDICATION
      );
      breakdown.vinculo = SCORING_WEIGHTS.VIN_MATCH + extra;
      razones.push(
        coincidenciasVinculo > 1
          ? `Coincidencia exacta de vínculo (${coincidenciasVinculo} veces)`
          : 'Coincidencia exacta de vínculo'
      );
    }

    if (codIntencion) {
      if (coincidenciasIntencionPrincipal > 0) {
        breakdown.intencion = SCORING_WEIGHTS.INT_PRIMARY_MATCH;
        razones.push('Coincide con la intención principal');
      } else if (coincidenciasIntencionSecundaria > 0) {
        breakdown.intencion = SCORING_WEIGHTS.INT_SECONDARY_MATCH;
        razones.push('Coincide con la intención secundaria');
      }
    }

    if (codVinculo && codIntencion && coincidenciasCombo > 0) {
      breakdown.combo = SCORING_WEIGHTS.COMBO_VIN_INT_BONUS;
      razones.push('Combina vínculo e intención en la misma dedicatoria');
    }

    if (altaCorrespondenciaCount > 0) {
      breakdown.correspondencia =
        SCORING_WEIGHTS.HIGH_CORRESPONDENCE +
        (rel01Count > 0 ? SCORING_WEIGHTS.REL_01_BONUS : 0);
      razones.push('Alta correspondencia lírica comprobada');
    }

    if (malentendidosCount > 0) {
      const rawPenalty =
        SCORING_WEIGHTS.MISUNDERSTANDING_BASE_PENALTY +
        Math.max(0, malentendidosCount - 1) * SCORING_WEIGHTS.MISUNDERSTANDING_EXTRA_PENALTY;
      breakdown.penalizacion = Math.max(SCORING_WEIGHTS.MISUNDERSTANDING_PENALTY_CAP, rawPenalty);
      razones.push(
        malentendidosCount > 1
          ? `Historial de ${malentendidosCount} malentendidos líricos`
          : 'Historial de malentendido lírico'
      );
    }

    if (menciones > 0) {
      breakdown.menciones = Math.min(
        SCORING_WEIGHTS.MENTION_BONUS_CAP,
        menciones * SCORING_WEIGHTS.MENTION_BONUS_STEP
      );
    }

    const score =
      breakdown.vinculo +
      breakdown.intencion +
      breakdown.combo +
      breakdown.correspondencia +
      breakdown.penalizacion +
      breakdown.menciones;

    const afinidad = Math.max(
      0,
      Math.min(100, Math.round((Math.max(0, score) / maxPossibleScore) * 100))
    );

    const esSegura = malentendidosCount === 0;
    const riesgo = esSegura ? 'Segura' : 'Revisar letra';

    scoredSongs.push({
      id_cancion: cancion.id_cancion,
      nombre_cancion: cancion.nombre_cancion ?? `Canción #${cancion.id_cancion}`,
      artista: cancion.artista ?? null,
      genero_musical: cancion.genero_musical ?? null,
      key_nombre: cancion.key_nombre ?? null,
      modo: cancion.modo ?? null,
      acordes_key: cancion.acordes_key ?? null,
      significado_cancion: cancion.significado_cancion ?? null,
      menciones,
      score,
      afinidad,
      riesgo,
      esSegura,
      coincidenciasVinculo,
      coincidenciasIntencion:
        coincidenciasIntencionPrincipal + coincidenciasIntencionSecundaria,
      altaCorrespondenciaCount,
      malentendidosCount,
      razones,
      breakdown,
    });
  }

  return scoredSongs
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.afinidad - a.afinidad ||
        Number(b.esSegura) - Number(a.esSegura) ||
        b.menciones - a.menciones ||
        a.nombre_cancion.localeCompare(b.nombre_cancion, 'es')
    )
    .slice(0, limit);
}
