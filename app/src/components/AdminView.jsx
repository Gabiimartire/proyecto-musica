import { useEffect, useMemo, useState } from 'react';
import { useAdminCanciones } from '../hooks/useAdminCanciones.js';
import {
  ESTADOS_LETRA,
  isKeyPendiente,
  isLetraPendiente,
} from '../services/adminCancionesService.js';
import AdminLetraModal from './AdminLetraModal.jsx';

const ESTADO_LABEL_BY_VALUE = Object.fromEntries(
  ESTADOS_LETRA.map((item) => [item.value, item.label])
);

const ESTADO_BADGE_CLASSES = {
  pendiente: 'border-amber-800/80 bg-amber-950/50 text-amber-200',
  parcial: 'border-sky-800/80 bg-sky-950/50 text-sky-200',
  completa: 'border-emerald-800/80 bg-emerald-950/50 text-emerald-200',
  instrumental: 'border-violet-800/80 bg-violet-950/50 text-violet-200',
  no_disponible: 'border-neutral-700 bg-neutral-800/70 text-neutral-300',
};

export default function AdminView() {
  const {
    canciones,
    keys,
    counts,
    loading,
    error,
    savingKeyIds,
    savingLetraId,
    saveKey,
    saveLetra,
    reload,
  } = useAdminCanciones();

  const [activeFilter, setActiveFilter] = useState('keys_pendientes');
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [editingCancionId, setEditingCancionId] = useState(null);

  const editingCancion = useMemo(
    () => canciones.find((c) => c.id_cancion === editingCancionId) ?? null,
    [canciones, editingCancionId]
  );

  useEffect(() => {
    if (!feedback) return undefined;
    const timer = window.setTimeout(() => setFeedback(null), 3500);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const filteredCanciones = useMemo(() => {
    const query = search.trim().toLowerCase();
    return canciones.filter((cancion) => {
      if (activeFilter === 'keys_pendientes' && !isKeyPendiente(cancion)) {
        return false;
      }
      if (activeFilter === 'letras_pendientes' && !isLetraPendiente(cancion)) {
        return false;
      }
      if (query) {
        const haystack = `${cancion.nombre_cancion ?? ''} ${cancion.artista ?? ''}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      return true;
    });
  }, [canciones, activeFilter, search]);

  const handleKeyChange = async (cancion, nextKey) => {
    const result = await saveKey(cancion.id_cancion, nextKey);
    if (result.ok) {
      setFeedback({
        type: 'success',
        message: nextKey
          ? `Tonalidad "${nextKey}" guardada para "${cancion.nombre_cancion}".`
          : `Tonalidad limpiada para "${cancion.nombre_cancion}".`,
      });
    } else {
      setFeedback({
        type: 'error',
        message: result.error || 'No se pudo guardar la tonalidad.',
      });
    }
  };

  const handleSaveLetra = async (idCancion, letraInput) => {
    const target = canciones.find((c) => c.id_cancion === idCancion);
    const result = await saveLetra(idCancion, letraInput);
    if (result.ok) {
      setEditingCancionId(null);
      setFeedback({
        type: 'success',
        message: `Letra guardada para "${target?.nombre_cancion ?? idCancion}".`,
      });
    }
    return result;
  };

  const tabClass = (active) =>
    `inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
      active
        ? 'bg-neutral-100 text-neutral-950'
        : 'border border-neutral-800 bg-neutral-900 text-neutral-300 hover:bg-neutral-800 hover:text-neutral-100'
    }`;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-neutral-800 pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-50">
            Gestión interna de Keys y Letras
          </h1>
          <p className="text-sm text-neutral-400">
            Completá tonalidades faltantes desde el catálogo de keys y revisá el estado de letras.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-neutral-300">
          <span className="rounded-lg border border-neutral-800 bg-neutral-900 px-2.5 py-1">
            Keys pendientes: <strong className="text-amber-300">{counts.keysPendientes}</strong>
          </span>
          <span className="rounded-lg border border-neutral-800 bg-neutral-900 px-2.5 py-1">
            Letras pendientes: <strong className="text-amber-300">{counts.letrasPendientes}</strong>
          </span>
          <span className="rounded-lg border border-neutral-800 bg-neutral-900 px-2.5 py-1">
            Total: <strong className="text-neutral-50">{counts.total}</strong>
          </span>
        </div>
      </header>

      {feedback && (
        <div
          role="status"
          aria-live="polite"
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === 'success'
              ? 'border-emerald-800/80 bg-emerald-950/50 text-emerald-200'
              : 'border-red-900/80 bg-red-950/50 text-red-200'
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs opacity-75 hover:opacity-100 cursor-pointer"
          >
            Cerrar
          </button>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div role="tablist" aria-label="Filtros de pendientes" className="flex flex-wrap gap-2">
          <button
            type="button"
            role="tab"
            aria-selected={activeFilter === 'keys_pendientes'}
            onClick={() => setActiveFilter('keys_pendientes')}
            className={tabClass(activeFilter === 'keys_pendientes')}
          >
            <span>Keys pendientes</span>
            <span className="font-mono text-xs opacity-80">({counts.keysPendientes})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeFilter === 'letras_pendientes'}
            onClick={() => setActiveFilter('letras_pendientes')}
            className={tabClass(activeFilter === 'letras_pendientes')}
          >
            <span>Letras pendientes</span>
            <span className="font-mono text-xs opacity-80">({counts.letrasPendientes})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeFilter === 'todas'}
            onClick={() => setActiveFilter('todas')}
            className={tabClass(activeFilter === 'todas')}
          >
            <span>Todas</span>
            <span className="font-mono text-xs opacity-80">({counts.total})</span>
          </button>
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar canción o artista…"
          aria-label="Buscar canción o artista"
          className="w-full sm:w-64 rounded-lg border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-sm text-neutral-100 placeholder-neutral-500 focus:border-neutral-600 focus:outline-none"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-red-900/80 bg-red-950/40 p-4 text-sm text-red-200"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={reload}
            className="self-start sm:self-auto rounded-lg border border-red-700 bg-red-900/50 px-3 py-1.5 text-xs font-medium text-red-100 hover:bg-red-800/60 transition-colors cursor-pointer"
          >
            Reintentar
          </button>
        </div>
      )}

      {loading && !error && (
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-10 text-center text-sm text-neutral-400">
          Cargando canciones y catálogo de tonalidades…
        </div>
      )}

      {!loading && !error && filteredCanciones.length === 0 && (
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-10 text-center text-sm text-neutral-400">
          No hay canciones para el filtro seleccionado.
        </div>
      )}

      {!loading && !error && filteredCanciones.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-neutral-800 bg-neutral-900/40">
          <table className="min-w-full divide-y divide-neutral-800 text-left text-sm">
            <thead className="bg-neutral-900/80 text-xs uppercase tracking-wider text-neutral-400">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">
                  Canción / Artista
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Menciones
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Tonalidad (key_nombre)
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Estado de letra
                </th>
                <th scope="col" className="px-4 py-3 font-medium text-right">
                  Letra
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/80">
              {filteredCanciones.map((cancion) => {
                const isSavingKey = savingKeyIds.has(cancion.id_cancion);
                const estadoKey = (cancion.estado_letra || 'pendiente').toLowerCase();
                const estadoLabel = ESTADO_LABEL_BY_VALUE[estadoKey] ?? cancion.estado_letra;
                const badgeClass =
                  ESTADO_BADGE_CLASSES[estadoKey] ??
                  'border-neutral-700 bg-neutral-800 text-neutral-300';

                return (
                  <tr key={cancion.id_cancion} className="hover:bg-neutral-900/60 transition-colors">
                    <td className="px-4 py-3 align-top">
                      <div className="font-medium text-neutral-100">{cancion.nombre_cancion}</div>
                      <div className="text-xs text-neutral-400">
                        {cancion.artista}
                        {cancion.genero_musical ? ` · ${cancion.genero_musical}` : ''}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top font-mono text-xs text-neutral-300">
                      {cancion.menciones_calc}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="flex items-center gap-2">
                        <select
                          aria-label={`Tonalidad de ${cancion.nombre_cancion}`}
                          value={cancion.key_nombre ?? ''}
                          disabled={isSavingKey}
                          onChange={(e) => handleKeyChange(cancion, e.target.value)}
                          className="rounded-lg border border-neutral-700 bg-neutral-950 px-2.5 py-1.5 text-sm text-neutral-100 focus:border-neutral-500 focus:outline-none disabled:opacity-50"
                        >
                          <option value="">Sin asignar</option>
                          {keys.map((keyItem) => (
                            <option key={keyItem.key_nombre} value={keyItem.key_nombre}>
                              {keyItem.key_nombre}
                              {keyItem.modo ? ` (${keyItem.modo})` : ''}
                            </option>
                          ))}
                        </select>
                        {isSavingKey && (
                          <span className="text-xs text-neutral-400">Guardando…</span>
                        )}
                      </div>
                      {cancion.acordes_key && (
                        <div className="mt-1 text-xs font-mono text-neutral-500">
                          {cancion.acordes_key}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${badgeClass}`}
                        >
                          {estadoLabel}
                        </span>
                        {cancion.idioma && (
                          <span className="text-xs text-neutral-400">{cancion.idioma}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top text-right">
                      <button
                        type="button"
                        onClick={() => setEditingCancionId(cancion.id_cancion)}
                        className="rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-neutral-800 hover:text-neutral-50 transition-colors cursor-pointer"
                      >
                        Editar letra
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <AdminLetraModal
        cancion={editingCancion}
        saving={savingLetraId !== null && savingLetraId === editingCancion?.id_cancion}
        onSave={handleSaveLetra}
        onClose={() => setEditingCancionId(null)}
      />
    </div>
  );
}
