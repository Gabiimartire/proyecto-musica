import { useEffect, useState } from 'react';
import { ESTADOS_LETRA } from '../services/adminCancionesService.js';

export default function AdminLetraModal({ cancion, saving, onSave, onClose }) {
  const [idioma, setIdioma] = useState('');
  const [estadoLetra, setEstadoLetra] = useState('pendiente');
  const [letraCompleta, setLetraCompleta] = useState('');
  const [notasLetra, setNotasLetra] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!cancion) return;
    setIdioma(cancion.idioma ?? '');
    setEstadoLetra((cancion.estado_letra || 'pendiente').toLowerCase());
    setLetraCompleta(cancion.letra_completa ?? '');
    setNotasLetra(cancion.notas_letra ?? '');
    setFormError('');
  }, [cancion]);

  useEffect(() => {
    if (!cancion) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !saving) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cancion, saving, onClose]);

  if (!cancion) {
    return null;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    const result = await onSave(cancion.id_cancion, {
      idioma,
      estado_letra: estadoLetra,
      letra_completa: letraCompleta,
      notas_letra: notasLetra,
    });
    if (!result.ok) {
      setFormError(result.error || 'No se pudo guardar la letra.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-letra-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget && !saving) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-neutral-800 px-6 py-4">
          <div>
            <h2
              id="admin-letra-modal-title"
              className="text-lg font-semibold text-neutral-50"
            >
              Editar letra — {cancion.nombre_cancion}
            </h2>
            <p className="text-xs text-neutral-400">
              {cancion.artista} · Uso interno/privado (nunca expuesto en vistas públicas)
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            aria-label="Cerrar editor de letra"
            className="rounded-lg border border-neutral-800 px-2.5 py-1 text-xs text-neutral-300 hover:bg-neutral-800 hover:text-neutral-100 disabled:opacity-50 transition-colors cursor-pointer"
          >
            Cerrar
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-y-auto px-6 py-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="letra-idioma" className="block text-xs font-medium text-neutral-300">
                Idioma
              </label>
              <input
                id="letra-idioma"
                type="text"
                value={idioma}
                disabled={saving}
                onChange={(e) => setIdioma(e.target.value)}
                placeholder="ej. Español, Inglés, Portugués…"
                className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 placeholder-neutral-500 focus:border-neutral-500 focus:outline-none disabled:opacity-50"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="letra-estado" className="block text-xs font-medium text-neutral-300">
                Estado de letra
              </label>
              <select
                id="letra-estado"
                value={estadoLetra}
                disabled={saving}
                onChange={(e) => setEstadoLetra(e.target.value)}
                className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 focus:border-neutral-500 focus:outline-none disabled:opacity-50"
              >
                {ESTADOS_LETRA.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="letra-completa" className="block text-xs font-medium text-neutral-300">
              Letra completa
            </label>
            <textarea
              id="letra-completa"
              rows={10}
              value={letraCompleta}
              disabled={saving}
              onChange={(e) => setLetraCompleta(e.target.value)}
              placeholder="Pegá o editá el texto completo de la canción…"
              className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 placeholder-neutral-500 focus:border-neutral-500 focus:outline-none disabled:opacity-50 font-mono leading-relaxed"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="letra-notas" className="block text-xs font-medium text-neutral-300">
              Notas sobre la letra
            </label>
            <textarea
              id="letra-notas"
              rows={3}
              value={notasLetra}
              disabled={saving}
              onChange={(e) => setNotasLetra(e.target.value)}
              placeholder="Observaciones de transcripción, versión, fuente o estrofas clave…"
              className="w-full rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm text-neutral-100 placeholder-neutral-500 focus:border-neutral-500 focus:outline-none disabled:opacity-50"
            />
          </div>

          {formError && (
            <p
              role="alert"
              className="rounded-lg border border-red-900/80 bg-red-950/50 px-3 py-2 text-xs text-red-200"
            >
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-neutral-800 pt-4">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-2 text-sm font-medium text-neutral-300 hover:bg-neutral-800 disabled:opacity-50 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-neutral-100 px-4 py-2 text-sm font-medium text-neutral-950 hover:bg-neutral-200 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {saving ? 'Guardando…' : 'Guardar letra'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
