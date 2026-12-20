import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  fetchExploradorData,
  filterDedicatorias,
  INITIAL_FILTROS,
} from '../services/dedicatoriasService.js';

const EMPTY_CATALOGOS = {
  vinculos: [],
  motivos: [],
  intenciones: [],
  correspondencias: [],
  generosMusicales: [],
  keys: [],
  codigosByCodigo: {},
};

export function useDedicatorias() {
  const [dedicatorias, setDedicatorias] = useState([]);
  const [catalogos, setCatalogos] = useState(EMPTY_CATALOGOS);
  const [filtros, setFiltros] = useState(INITIAL_FILTROS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchExploradorData();
      setDedicatorias(data.dedicatorias);
      setCatalogos(data.catalogos);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado al cargar dedicatorias.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchExploradorData()
      .then((data) => {
        if (!active) return;
        setDedicatorias(data.dedicatorias);
        setCatalogos(data.catalogos);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Error inesperado al cargar dedicatorias.');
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
    setFiltros(INITIAL_FILTROS);
  }, []);

  const filteredDedicatorias = useMemo(
    () => filterDedicatorias(dedicatorias, filtros),
    [dedicatorias, filtros]
  );

  return {
    dedicatorias,
    filteredDedicatorias,
    catalogos,
    filtros,
    setFiltro,
    resetFiltros,
    loading,
    error,
    reload: load,
  };
}
