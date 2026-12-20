import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  fetchAdminCancionesData,
  isKeyPendiente,
  isLetraPendiente,
  updateCancionKey,
  updateCancionLetra,
} from '../services/adminCancionesService.js';

export function useAdminCanciones({ enabled = true } = {}) {
  const [canciones, setCanciones] = useState([]);
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(null);
  const [savingKeyIds, setSavingKeyIds] = useState(() => new Set());
  const [savingLetraId, setSavingLetraId] = useState(null);

  const load = useCallback(async () => {
    if (!enabled) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAdminCancionesData();
      setCanciones(data.canciones);
      setKeys(data.keys);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Error inesperado al cargar canciones internas.'
      );
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return undefined;
    }

    let active = true;
    setLoading(true);
    setError(null);

    fetchAdminCancionesData()
      .then((data) => {
        if (!active) return;
        setCanciones(data.canciones);
        setKeys(data.keys);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : 'Error inesperado al cargar canciones internas.'
        );
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [enabled]);

  const keysByNombre = useMemo(
    () => new Map(keys.map((item) => [item.key_nombre, item])),
    [keys]
  );

  const saveKey = useCallback(
    async (idCancion, keyNombre) => {
      setSavingKeyIds((prev) => {
        const next = new Set(prev);
        next.add(idCancion);
        return next;
      });
      try {
        const updated = await updateCancionKey(idCancion, keyNombre);
        const nextKey = updated.key_nombre ?? null;
        const nextAcordes = nextKey ? keysByNombre.get(nextKey)?.acordes_diatonicos ?? null : null;

        setCanciones((prev) =>
          prev.map((cancion) =>
            cancion.id_cancion === idCancion
              ? { ...cancion, key_nombre: nextKey, acordes_key: nextAcordes }
              : cancion
          )
        );
        return { ok: true, data: updated };
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'No se pudo actualizar la tonalidad.';
        return { ok: false, error: message };
      } finally {
        setSavingKeyIds((prev) => {
          const next = new Set(prev);
          next.delete(idCancion);
          return next;
        });
      }
    },
    [keysByNombre]
  );

  const saveLetra = useCallback(async (idCancion, letraInput) => {
    setSavingLetraId(idCancion);
    try {
      const updated = await updateCancionLetra(idCancion, letraInput);
      setCanciones((prev) =>
        prev.map((cancion) =>
          cancion.id_cancion === idCancion
            ? {
                ...cancion,
                id_letra: updated.id_letra ?? cancion.id_letra,
                idioma: updated.idioma ?? '',
                estado_letra: updated.estado_letra ?? 'pendiente',
                letra_completa: updated.letra_completa ?? '',
                notas_letra: updated.notas_letra ?? '',
              }
            : cancion
        )
      );
      return { ok: true, data: updated };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'No se pudo actualizar la letra.';
      return { ok: false, error: message };
    } finally {
      setSavingLetraId(null);
    }
  }, []);

  const counts = useMemo(() => {
    let keysPendientes = 0;
    let letrasPendientes = 0;
    for (const cancion of canciones) {
      if (isKeyPendiente(cancion)) keysPendientes += 1;
      if (isLetraPendiente(cancion)) letrasPendientes += 1;
    }
    return {
      total: canciones.length,
      keysPendientes,
      letrasPendientes,
    };
  }, [canciones]);

  return {
    canciones,
    keys,
    counts,
    loading,
    error,
    savingKeyIds,
    savingLetraId,
    saveKey,
    saveLetra,
    reload: load,
  };
}
