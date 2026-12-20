import { assertDbConfigured, dbConfig, supabase } from '../lib/dbClient.js';

const PROGRESO_COLUMNS = [
  'total_encuestas',
  'total_dedicatorias',
  'meta_dedicatorias',
  'dedicatorias_restantes',
  'pct_avance_meta',
  'total_canciones',
  'canciones_con_key',
  'canciones_pendientes_key',
  'pct_canciones_con_key',
  'canciones_letra_completa',
  'canciones_pendientes_letra',
  'pct_letras_completas',
].join(', ');

const FRECUENCIAS_COLUMNS = 'dimension, codigo, etiqueta, conteo, porcentaje';

const CRUCE_VIN_REL_COLUMNS = [
  'cod_vinculo',
  'etiqueta_vinculo',
  'cod_correspondencia',
  'etiqueta_correspondencia',
  'conteo',
  'pct_fila',
  'pct_total',
].join(', ');

const CRUCE_CON_NIV_COLUMNS = [
  'cod_conocimiento',
  'etiqueta_conocimiento',
  'cod_profundidad',
  'etiqueta_profundidad',
  'conteo',
  'pct_fila',
  'pct_total',
].join(', ');

export const DIMENSIONES_DASHBOARD = [
  { key: 'vinculo', sigla: 'VIN', label: 'Vínculo' },
  { key: 'motivo', sigla: 'MOT', label: 'Motivo' },
  { key: 'intencion', sigla: 'INT', label: 'Intención' },
  { key: 'correspondencia', sigla: 'REL', label: 'Correspondencia lírica' },
  { key: 'conocimiento', sigla: 'CON', label: 'Conocimiento de la canción' },
  { key: 'profundidad', sigla: 'NIV', label: 'Profundidad' },
  { key: 'decision', sigla: 'DEC', label: 'Decisión' },
];

export const EMPTY_PROGRESO = {
  total_encuestas: 0,
  total_dedicatorias: 0,
  meta_dedicatorias: 300,
  dedicatorias_restantes: 300,
  pct_avance_meta: 0,
  total_canciones: 0,
  canciones_con_key: 0,
  canciones_pendientes_key: 0,
  pct_canciones_con_key: 0,
  canciones_letra_completa: 0,
  canciones_pendientes_letra: 0,
  pct_letras_completas: 0,
};

function toNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

function normalizeProgreso(row) {
  if (!row) return { ...EMPTY_PROGRESO };
  return {
    total_encuestas: toNumber(row.total_encuestas),
    total_dedicatorias: toNumber(row.total_dedicatorias),
    meta_dedicatorias: toNumber(row.meta_dedicatorias, 300),
    dedicatorias_restantes: toNumber(row.dedicatorias_restantes),
    pct_avance_meta: toNumber(row.pct_avance_meta),
    total_canciones: toNumber(row.total_canciones),
    canciones_con_key: toNumber(row.canciones_con_key),
    canciones_pendientes_key: toNumber(row.canciones_pendientes_key),
    pct_canciones_con_key: toNumber(row.pct_canciones_con_key),
    canciones_letra_completa: toNumber(row.canciones_letra_completa),
    canciones_pendientes_letra: toNumber(row.canciones_pendientes_letra),
    pct_letras_completas: toNumber(row.pct_letras_completas),
  };
}

function normalizeFrecuencia(row) {
  return {
    dimension: row.dimension,
    codigo: row.codigo,
    etiqueta: row.etiqueta,
    conteo: toNumber(row.conteo),
    porcentaje: toNumber(row.porcentaje),
  };
}

function normalizeCruce(row, rowKey, rowLabelKey, colKey, colLabelKey) {
  return {
    [rowKey]: row[rowKey],
    [rowLabelKey]: row[rowLabelKey],
    [colKey]: row[colKey],
    [colLabelKey]: row[colLabelKey],
    conteo: toNumber(row.conteo),
    pct_fila: toNumber(row.pct_fila),
    pct_total: toNumber(row.pct_total),
  };
}

export function groupFrecuenciasByDimension(frecuencias) {
  const grouped = Object.fromEntries(
    DIMENSIONES_DASHBOARD.map((dim) => [dim.key, []])
  );

  for (const item of frecuencias ?? []) {
    if (!grouped[item.dimension]) {
      grouped[item.dimension] = [];
    }
    grouped[item.dimension].push(item);
  }

  return grouped;
}

function buildDashboardPayload({
  progresoRaw,
  frecuenciasRaw,
  cruceVinculoCorrespondenciaRaw,
  cruceConocimientoProfundidadRaw,
}) {
  const progresoRow = Array.isArray(progresoRaw) ? progresoRaw[0] : progresoRaw;
  const progreso = normalizeProgreso(progresoRow);
  const frecuencias = (frecuenciasRaw ?? []).map(normalizeFrecuencia);
  const frecuenciasPorDimension = groupFrecuenciasByDimension(frecuencias);

  const cruceVinculoCorrespondencia = (cruceVinculoCorrespondenciaRaw ?? []).map((row) =>
    normalizeCruce(
      row,
      'cod_vinculo',
      'etiqueta_vinculo',
      'cod_correspondencia',
      'etiqueta_correspondencia'
    )
  );

  const cruceConocimientoProfundidad = (cruceConocimientoProfundidadRaw ?? []).map((row) =>
    normalizeCruce(
      row,
      'cod_conocimiento',
      'etiqueta_conocimiento',
      'cod_profundidad',
      'etiqueta_profundidad'
    )
  );

  return {
    progreso,
    frecuencias,
    frecuenciasPorDimension,
    cruceVinculoCorrespondencia,
    cruceConocimientoProfundidad,
  };
}

async function fetchFromSupabase() {
  const [progresoRes, frecuenciasRes, cruceVinRelRes, cruceConNivRes] = await Promise.all([
    supabase.from('v_progreso_metas').select(PROGRESO_COLUMNS).limit(1),
    supabase
      .from('v_frecuencias_codigos')
      .select(FRECUENCIAS_COLUMNS)
      .order('dimension', { ascending: true })
      .order('conteo', { ascending: false })
      .order('codigo', { ascending: true }),
    supabase
      .from('v_cruce_vinculo_correspondencia')
      .select(CRUCE_VIN_REL_COLUMNS)
      .order('cod_vinculo', { ascending: true })
      .order('cod_correspondencia', { ascending: true }),
    supabase
      .from('v_cruce_conocimiento_profundidad')
      .select(CRUCE_CON_NIV_COLUMNS)
      .order('cod_conocimiento', { ascending: true })
      .order('cod_profundidad', { ascending: true }),
  ]);

  const firstError =
    progresoRes.error ||
    frecuenciasRes.error ||
    cruceVinRelRes.error ||
    cruceConNivRes.error;

  if (firstError) {
    throw new Error(`Error al consultar vistas del dashboard: ${firstError.message}`);
  }

  return buildDashboardPayload({
    progresoRaw: progresoRes.data,
    frecuenciasRaw: frecuenciasRes.data,
    cruceVinculoCorrespondenciaRaw: cruceVinRelRes.data,
    cruceConocimientoProfundidadRaw: cruceConNivRes.data,
  });
}

async function fetchFromApi() {
  const response = await fetch(`${dbConfig.apiUrl}/dashboard`);
  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} al consultar el dashboard en la API local.`);
  }
  const payload = await response.json();
  return buildDashboardPayload({
    progresoRaw: payload.progreso ?? payload.progresoRaw ?? null,
    frecuenciasRaw: payload.frecuencias ?? payload.frecuenciasRaw ?? [],
    cruceVinculoCorrespondenciaRaw:
      payload.cruceVinculoCorrespondencia ?? payload.cruceVinculoCorrespondenciaRaw ?? [],
    cruceConocimientoProfundidadRaw:
      payload.cruceConocimientoProfundidad ?? payload.cruceConocimientoProfundidadRaw ?? [],
  });
}

export async function fetchDashboardData() {
  assertDbConfigured();
  if (dbConfig.mode === 'supabase') {
    return fetchFromSupabase();
  }
  return fetchFromApi();
}
