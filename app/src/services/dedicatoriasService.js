import { assertDbConfigured, dbConfig, supabase } from '../lib/dbClient.js';

const DEDICATORIAS_COLUMNS = [
  'id_dedicatoria',
  'id_encuesta',
  'id_cancion',
  'cod_vinculo',
  'texto_motivo',
  'cod_motivo_principal',
  'cod_motivo_secundario',
  'texto_intencion',
  'cod_intencion_principal',
  'cod_intencion_secundaria',
  'cod_conocimiento',
  'cod_profundidad',
  'texto_correspondencia',
  'cod_correspondencia',
  'cod_decision',
  'observaciones',
].join(', ');

const CANCIONES_VIEW_COLUMNS = [
  'id_cancion',
  'nombre_cancion',
  'artista',
  'genero_musical',
  'significado_cancion',
  'autor_original',
  'fecha_publicacion',
  'precision_fecha',
  'key_nombre',
  'acordes_key',
  'menciones_calc',
].join(', ');

const DICCIONARIO_COLUMNS = 'codigo, dimension, etiqueta, definicion_operativa';
const KEYS_COLUMNS = 'key_nombre, modo, armadura, acordes_diatonicos, relativa';

function buildExploradorPayload({ dedicatoriasRaw, cancionesRaw, diccionarioRaw, keysRaw }) {
  const cancionesById = new Map(
    (cancionesRaw ?? []).map((cancion) => [cancion.id_cancion, cancion])
  );

  const codigosByCodigo = Object.fromEntries(
    (diccionarioRaw ?? []).map((item) => [item.codigo, item])
  );

  const getEtiqueta = (codigo) => (codigo ? codigosByCodigo[codigo]?.etiqueta ?? codigo : null);

  const dedicatorias = (dedicatoriasRaw ?? []).map((row) => {
    const cancion = cancionesById.get(row.id_cancion) ?? {};
    return {
      ...row,
      nombre_cancion: cancion.nombre_cancion ?? null,
      artista: cancion.artista ?? null,
      genero_musical: cancion.genero_musical ?? null,
      significado_cancion: cancion.significado_cancion ?? null,
      autor_original: cancion.autor_original ?? null,
      fecha_publicacion: cancion.fecha_publicacion ?? null,
      precision_fecha: cancion.precision_fecha ?? null,
      key_nombre: cancion.key_nombre ?? null,
      acordes_key: cancion.acordes_key ?? null,
      menciones_calc: cancion.menciones_calc ?? 0,
      etiquetas: {
        vinculo: getEtiqueta(row.cod_vinculo),
        motivo_principal: getEtiqueta(row.cod_motivo_principal),
        motivo_secundario: getEtiqueta(row.cod_motivo_secundario),
        intencion_principal: getEtiqueta(row.cod_intencion_principal),
        intencion_secundaria: getEtiqueta(row.cod_intencion_secundaria),
        correspondencia: getEtiqueta(row.cod_correspondencia),
        conocimiento: getEtiqueta(row.cod_conocimiento),
        profundidad: getEtiqueta(row.cod_profundidad),
        decision: getEtiqueta(row.cod_decision),
      },
    };
  });

  const byDimension = (dimension) =>
    (diccionarioRaw ?? []).filter((item) => item.dimension === dimension);

  const generosMusicales = Array.from(
    new Set(
      (cancionesRaw ?? [])
        .map((c) => c.genero_musical?.trim())
        .filter(Boolean)
    )
  ).sort((a, b) => a.localeCompare(b, 'es'));

  const catalogos = {
    vinculos: byDimension('vinculo'),
    motivos: byDimension('motivo'),
    intenciones: byDimension('intencion'),
    correspondencias: byDimension('correspondencia'),
    generosMusicales,
    keys: keysRaw ?? [],
    codigosByCodigo,
  };

  return { dedicatorias, catalogos };
}

async function fetchFromSupabase() {
  const [dedicatoriasRes, cancionesRes, diccionarioRes, keysRes] = await Promise.all([
    supabase
      .from('dedicatorias')
      .select(DEDICATORIAS_COLUMNS)
      .order('id_dedicatoria', { ascending: true }),
    supabase
      .from('v_canciones_menciones')
      .select(CANCIONES_VIEW_COLUMNS),
    supabase
      .from('diccionario_codigos')
      .select(DICCIONARIO_COLUMNS)
      .order('dimension', { ascending: true })
      .order('codigo', { ascending: true }),
    supabase
      .from('keys_acordes')
      .select(KEYS_COLUMNS)
      .order('key_nombre', { ascending: true }),
  ]);

  const firstError =
    dedicatoriasRes.error ||
    cancionesRes.error ||
    diccionarioRes.error ||
    keysRes.error;

  if (firstError) {
    throw new Error(`Error al consultar la base de datos: ${firstError.message}`);
  }

  return buildExploradorPayload({
    dedicatoriasRaw: dedicatoriasRes.data,
    cancionesRaw: cancionesRes.data,
    diccionarioRaw: diccionarioRes.data,
    keysRaw: keysRes.data,
  });
}

async function fetchFromApi() {
  const response = await fetch(`${dbConfig.apiUrl}/explorador`);
  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} al consultar la API local.`);
  }
  const payload = await response.json();
  if (payload.dedicatorias && payload.catalogos) {
    return payload;
  }
  return buildExploradorPayload({
    dedicatoriasRaw: payload.dedicatoriasRaw ?? [],
    cancionesRaw: payload.cancionesRaw ?? [],
    diccionarioRaw: payload.diccionarioRaw ?? [],
    keysRaw: payload.keysRaw ?? [],
  });
}

export async function fetchExploradorData() {
  assertDbConfigured();
  if (dbConfig.mode === 'supabase') {
    return fetchFromSupabase();
  }
  return fetchFromApi();
}

export const INITIAL_FILTROS = {
  vinculo: '',
  motivo: '',
  intencion: '',
  correspondencia: '',
  genero_musical: '',
  key_nombre: '',
};

export function filterDedicatorias(dedicatorias, filtros) {
  return dedicatorias.filter((item) => {
    if (filtros.vinculo && item.cod_vinculo !== filtros.vinculo) {
      return false;
    }
    if (
      filtros.motivo &&
      item.cod_motivo_principal !== filtros.motivo &&
      item.cod_motivo_secundario !== filtros.motivo
    ) {
      return false;
    }
    if (
      filtros.intencion &&
      item.cod_intencion_principal !== filtros.intencion &&
      item.cod_intencion_secundaria !== filtros.intencion
    ) {
      return false;
    }
    if (filtros.correspondencia && item.cod_correspondencia !== filtros.correspondencia) {
      return false;
    }
    if (filtros.genero_musical && item.genero_musical !== filtros.genero_musical) {
      return false;
    }
    if (filtros.key_nombre && item.key_nombre !== filtros.key_nombre) {
      return false;
    }
    return true;
  });
}
