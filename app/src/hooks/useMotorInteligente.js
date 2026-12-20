import { useCallback, useEffect, useMemo, useState } from 'react';
import { assertDbConfigured, dbConfig, supabase } from '../lib/dbClient.js';
import {
  computeAutomaticInsights,
  extractMisunderstandingsRadar,
  MODO_OPTIONS,
  recommendSongs,
} from '../utils/musicIntelligence.js';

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

const EMPTY_DATASET = {
  dedicatorias: [],
  canciones: [],
  diccionario: [],
  keys: [],
};

export const INITIAL_RECOMENDADOR_FILTROS = Object.freeze({
  codVinculo: '',
  codIntencion: '',
  modo: 'Todos',
});

async function fetchFromSupabase() {
  const [dedicatoriasRes, cancionesRes, diccionarioRes, keysRes] = await Promise.all([
    supabase
      .from('dedicatorias')
      .select(DEDICATORIAS_COLUMNS)
      .order('id_dedicatoria', { ascending: true }),
    supabase
      .from('v_canciones_menciones')
      .select(CANCIONES_VIEW_COLUMNS)
      .order('id_cancion', { ascending: true }),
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
    throw new Error(`Error al consultar datos del motor inteligente: ${firstError.message}`);
  }

  return {
    dedicatorias: dedicatoriasRes.data ?? [],
    canciones: cancionesRes.data ?? [],
    diccionario: diccionarioRes.data ?? [],
    keys: keysRes.data ?? [],
  };
}

async function fetchFromApi() {
  const response = await fetch(`${dbConfig.apiUrl}/explorador`);
  if (!response.ok) {
    throw new Error(
      `Error HTTP ${response.status} al consultar los datos del motor en la API local.`
    );
  }
  const payload = await response.json();

  if (payload.dedicatorias && payload.catalogos) {
    const diccionario = Object.values(payload.catalogos.codigosByCodigo ?? {});
    return {
      dedicatorias: payload.dedicatorias ?? [],
      canciones: payload.canciones ?? payload.cancionesRaw ?? [],
      diccionario,
      keys: payload.catalogos.keys ?? [],
    };
  }

  return {
    dedicatorias: payload.dedicatoriasRaw ?? [],
    canciones: payload.cancionesRaw ?? [],
    diccionario: payload.diccionarioRaw ?? [],
    keys: payload.keysRaw ?? [],
  };
}

export async function fetchMotorInteligenteData() {
  assertDbConfigured();
  if (dbConfig.mode === 'supabase') {
    return fetchFromSupabase();
  }
  return fetchFromApi();
}

export function useMotorInteligente() {
  const [dataset, setDataset] = useState(EMPTY_DATASET);
  const [filtros, setFiltros] = useState(INITIAL_RECOMENDADOR_FILTROS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMotorInteligenteData();
      setDataset(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Error inesperado al cargar los datos del motor inteligente.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchMotorInteligenteData()
      .then((data) => {
        if (!active) return;
        setDataset(data);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Error inesperado al cargar los datos del motor inteligente.'
        );
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const setFiltro = useCallback((campo, valor) => {
    setFiltros((prev) => ({ ...prev, [campo]: valor }));
  }, []);

  const resetFiltros = useCallback(() => {
    setFiltros(INITIAL_RECOMENDADOR_FILTROS);
  }, []);

  const catalogos = useMemo(() => {
    const byDimension = (dimension) =>
      (dataset.diccionario ?? []).filter((item) => item.dimension === dimension);

    const codigosByCodigo = Object.fromEntries(
      (dataset.diccionario ?? []).map((item) => [item.codigo, item])
    );

    return {
      vinculos: byDimension('vinculo'),
      intenciones: byDimension('intencion'),
      correspondencias: byDimension('correspondencia'),
      modos: MODO_OPTIONS,
      keys: dataset.keys ?? [],
      codigosByCodigo,
    };
  }, [dataset.diccionario, dataset.keys]);

  const insights = useMemo(() => computeAutomaticInsights(dataset), [dataset]);

  const malentendidos = useMemo(
    () => extractMisunderstandingsRadar(dataset),
    [dataset]
  );

  const recomendaciones = useMemo(
    () =>
      recommendSongs(dataset, {
        codVinculo: filtros.codVinculo,
        codIntencion: filtros.codIntencion,
        modo: filtros.modo,
        limit: 5,
      }),
    [dataset, filtros.codVinculo, filtros.codIntencion, filtros.modo]
  );

  return {
    insights,
    malentendidos,
    recomendaciones,
    catalogos,
    filtros,
    setFiltro,
    resetFiltros,
    totalDedicatorias: dataset.dedicatorias.length,
    totalCanciones: dataset.canciones.length,
    loading,
    error,
    reload: load,
  };
}
