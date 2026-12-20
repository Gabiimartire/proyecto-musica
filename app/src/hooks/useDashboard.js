import { useCallback, useEffect, useState } from 'react';
import {
  EMPTY_PROGRESO,
  fetchDashboardData,
  groupFrecuenciasByDimension,
} from '../services/dashboardService.js';

const EMPTY_FRECUENCIAS_POR_DIMENSION = groupFrecuenciasByDimension([]);

export function useDashboard() {
  const [progreso, setProgreso] = useState(EMPTY_PROGRESO);
  const [frecuencias, setFrecuencias] = useState([]);
  const [frecuenciasPorDimension, setFrecuenciasPorDimension] = useState(
    EMPTY_FRECUENCIAS_POR_DIMENSION
  );
  const [cruceVinculoCorrespondencia, setCruceVinculoCorrespondencia] = useState([]);
  const [cruceConocimientoProfundidad, setCruceConocimientoProfundidad] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const applyData = useCallback((data) => {
    setProgreso(data.progreso);
    setFrecuencias(data.frecuencias);
    setFrecuenciasPorDimension(data.frecuenciasPorDimension);
    setCruceVinculoCorrespondencia(data.cruceVinculoCorrespondencia);
    setCruceConocimientoProfundidad(data.cruceConocimientoProfundidad);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDashboardData();
      applyData(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error inesperado al cargar el dashboard.'
      );
    } finally {
      setLoading(false);
    }
  }, [applyData]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetchDashboardData()
      .then((data) => {
        if (!active) return;
        applyData(data);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'Error inesperado al cargar el dashboard.'
        );
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applyData]);

  return {
    progreso,
    frecuencias,
    frecuenciasPorDimension,
    cruceVinculoCorrespondencia,
    cruceConocimientoProfundidad,
    loading,
    error,
    reload: load,
  };
}
