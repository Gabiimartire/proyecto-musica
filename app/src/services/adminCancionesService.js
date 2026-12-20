import { assertDbConfigured, dbConfig, supabase } from '../lib/dbClient.js';

const CANCIONES_ADMIN_COLUMNS = [
  'id_cancion',
  'nombre_cancion',
  'artista',
  'genero_musical',
  'key_nombre',
  'acordes_key',
  'menciones_calc',
].join(', ');

const LETRAS_COLUMNS = [
  'id_letra',
  'id_cancion',
  'idioma',
  'estado_letra',
  'letra_completa',
  'notas_letra',
].join(', ');

const KEYS_COLUMNS = 'key_nombre, modo, armadura, acordes_diatonicos, relativa';

export const ESTADOS_LETRA = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'parcial', label: 'Parcial' },
  { value: 'completa', label: 'Completa' },
  { value: 'instrumental', label: 'Instrumental' },
  { value: 'no_disponible', label: 'No disponible' },
];

export function isKeyPendiente(cancion) {
  return !cancion?.key_nombre;
}

export function isLetraPendiente(cancion) {
  return (cancion?.estado_letra ?? 'pendiente').toLowerCase() === 'pendiente';
}

function buildAdminPayload({ cancionesRaw, letrasRaw, keysRaw }) {
  const letrasByCancionId = new Map(
    (letrasRaw ?? []).map((letra) => [letra.id_cancion, letra])
  );

  const canciones = (cancionesRaw ?? []).map((cancion) => {
    const letra = letrasByCancionId.get(cancion.id_cancion);
    return {
      ...cancion,
      key_nombre: cancion.key_nombre ?? null,
      acordes_key: cancion.acordes_key ?? null,
      menciones_calc: cancion.menciones_calc ?? 0,
      id_letra: letra?.id_letra ?? null,
      idioma: letra?.idioma ?? '',
      estado_letra: letra?.estado_letra ?? 'pendiente',
      letra_completa: letra?.letra_completa ?? '',
      notas_letra: letra?.notas_letra ?? '',
    };
  });

  return {
    canciones,
    keys: keysRaw ?? [],
  };
}

export async function fetchAdminCancionesData() {
  assertDbConfigured();

  if (dbConfig.mode === 'supabase') {
    const [cancionesRes, letrasRes, keysRes] = await Promise.all([
      supabase
        .from('v_canciones_menciones')
        .select(CANCIONES_ADMIN_COLUMNS)
        .order('id_cancion', { ascending: true }),
      supabase.from('letras_canciones').select(LETRAS_COLUMNS),
      supabase
        .from('keys_acordes')
        .select(KEYS_COLUMNS)
        .order('key_nombre', { ascending: true }),
    ]);

    const firstError = cancionesRes.error || letrasRes.error || keysRes.error;
    if (firstError) {
      throw new Error(`Error al consultar datos de gestión interna: ${firstError.message}`);
    }

    return buildAdminPayload({
      cancionesRaw: cancionesRes.data,
      letrasRaw: letrasRes.data,
      keysRaw: keysRes.data,
    });
  }

  const response = await fetch(`${dbConfig.apiUrl}/admin/canciones`);
  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} al consultar canciones internas.`);
  }
  const payload = await response.json();
  if (Array.isArray(payload.canciones) && Array.isArray(payload.keys)) {
    return payload;
  }
  return buildAdminPayload({
    cancionesRaw: payload.cancionesRaw ?? [],
    letrasRaw: payload.letrasRaw ?? [],
    keysRaw: payload.keysRaw ?? [],
  });
}

export async function updateCancionKey(idCancion, keyNombre) {
  assertDbConfigured();

  const normalizedKey = keyNombre?.trim() || null;

  if (dbConfig.mode === 'supabase') {
    const { data, error } = await supabase
      .from('canciones')
      .update({ key_nombre: normalizedKey })
      .eq('id_cancion', idCancion)
      .select('id_cancion, key_nombre')
      .single();

    if (error) {
      throw new Error(`Error al guardar tonalidad: ${error.message}`);
    }
    return data;
  }

  const response = await fetch(`${dbConfig.apiUrl}/admin/canciones/${idCancion}/key`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key_nombre: normalizedKey }),
  });
  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} al guardar tonalidad.`);
  }
  return response.json();
}

export async function updateCancionLetra(idCancion, letraInput) {
  assertDbConfigured();

  const payload = {
    id_cancion: idCancion,
    idioma: letraInput.idioma?.trim() || null,
    estado_letra: (letraInput.estado_letra || 'pendiente').trim().toLowerCase(),
    letra_completa: letraInput.letra_completa?.trim() ? letraInput.letra_completa : null,
    notas_letra: letraInput.notas_letra?.trim() || null,
  };

  if (dbConfig.mode === 'supabase') {
    const { data, error } = await supabase
      .from('letras_canciones')
      .upsert(payload, { onConflict: 'id_cancion' })
      .select(LETRAS_COLUMNS)
      .single();

    if (error) {
      throw new Error(`Error al guardar letra: ${error.message}`);
    }
    return data;
  }

  const response = await fetch(`${dbConfig.apiUrl}/admin/canciones/${idCancion}/letra`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    throw new Error(`Error HTTP ${response.status} al guardar letra.`);
  }
  return response.json();
}
