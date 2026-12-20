import { useState } from 'react';
import DedicatoriaDetailModal from './components/DedicatoriaDetailModal.jsx';
import DedicatoriasTable from './components/DedicatoriasTable.jsx';
import FilterBar from './components/FilterBar.jsx';
import { useDedicatorias } from './hooks/useDedicatorias.js';

export default function App() {
  const [selectedDedicatoria, setSelectedDedicatoria] = useState(null);
  const {
    dedicatorias,
    filteredDedicatorias,
    catalogos,
    filtros,
    setFiltro,
    resetFiltros,
    loading,
    error,
    reload,
  } = useDedicatorias();

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-neutral-800 pb-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-50">
              Explorador de dedicatorias
            </h1>
            <p className="text-sm text-neutral-400">
              Cruce analítico de vínculos, motivos, intenciones, correspondencia lírica y tonalidades.
            </p>
          </div>
          <div className="text-sm font-mono text-neutral-300">
            {loading ? (
              <span className="text-neutral-400">Cargando…</span>
            ) : (
              <span>
                <strong className="text-neutral-50">{filteredDedicatorias.length}</strong> de{' '}
                <strong className="text-neutral-50">{dedicatorias.length}</strong> dedicatorias
              </span>
            )}
          </div>
        </header>

        <FilterBar
          filtros={filtros}
          catalogos={catalogos}
          onChange={setFiltro}
          onReset={resetFiltros}
          disabled={loading}
        />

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
            Consultando dedicatorias…
          </div>
        )}

        {!loading && !error && (
          <DedicatoriasTable
            dedicatorias={filteredDedicatorias}
            selectedId={selectedDedicatoria?.id_dedicatoria ?? null}
            onSelectDedicatoria={setSelectedDedicatoria}
          />
        )}
      </div>

      <DedicatoriaDetailModal
        dedicatoria={selectedDedicatoria}
        onClose={() => setSelectedDedicatoria(null)}
      />
    </div>
  );
}
