import { useCallback, useEffect, useMemo, useState } from 'react';
import AdminGuard from './components/AdminGuard.jsx';
import AdminView from './components/AdminView.jsx';
import BrainGraphView from './components/BrainGraphView.jsx';
import DashboardView from './components/DashboardView.jsx';
import DedicatoriaDetailModal from './components/DedicatoriaDetailModal.jsx';
import DedicatoriasTable from './components/DedicatoriasTable.jsx';
import FilterBar from './components/FilterBar.jsx';
import GraphNodePanel from './components/GraphNodePanel.jsx';
import MotorView from './components/MotorView.jsx';
import { useAdminAuth } from './hooks/useAdminAuth.js';
import { useDedicatorias } from './hooks/useDedicatorias.js';
import {
  buildGraphData,
  DEFAULT_ACTIVE_LAYERS,
  NODE_TYPE_META,
  NODE_TYPES,
} from './utils/buildGraphData.js';

function getCurrentRoute(pathname = window.location.pathname) {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/dashboard') return 'dashboard';
  if (normalized === '/motor') return 'motor';
  if (normalized === '/admin') return 'admin';
  return 'explorador';
}

function TopNav({ currentRoute, showAdminLink, onNavigate }) {
  const handleClick = (path) => (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    onNavigate(path);
  };

  const linkClass = (active) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      active
        ? 'bg-neutral-100 text-neutral-950'
        : 'text-neutral-300 hover:bg-neutral-800 hover:text-neutral-50'
    }`;

  return (
    <nav
      aria-label="Navegación principal"
      className="border-b border-neutral-800 bg-neutral-950/95 backdrop-blur"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <span className="text-sm font-semibold tracking-tight text-neutral-100">
          Proyecto Música
        </span>
        <div className="flex items-center gap-2">
          <a
            href="/"
            onClick={handleClick('/')}
            aria-current={currentRoute === 'explorador' ? 'page' : undefined}
            className={linkClass(currentRoute === 'explorador')}
          >
            Explorador
          </a>
          <a
            href="/dashboard"
            onClick={handleClick('/dashboard')}
            aria-current={currentRoute === 'dashboard' ? 'page' : undefined}
            className={linkClass(currentRoute === 'dashboard')}
          >
            Dashboard
          </a>
          <a
            href="/motor"
            onClick={handleClick('/motor')}
            aria-current={currentRoute === 'motor' ? 'page' : undefined}
            className={linkClass(currentRoute === 'motor')}
          >
            Motor
          </a>
          {showAdminLink && (
            <a
              href="/admin"
              onClick={handleClick('/admin')}
              aria-current={currentRoute === 'admin' ? 'page' : undefined}
              className={linkClass(currentRoute === 'admin')}
            >
              Gestión interna
            </a>
          )}
        </div>
      </div>
    </nav>
  );
}

const LAYER_ORDER = [
  NODE_TYPES.CANCION,
  NODE_TYPES.VINCULO,
  NODE_TYPES.MOTIVO,
  NODE_TYPES.INTENCION,
  NODE_TYPES.KEY,
];

function ViewModeToggle({ viewMode, onChange }) {
  const buttonClass = (active) =>
    `rounded-md px-3 py-1 text-xs font-semibold transition cursor-pointer ${
      active
        ? 'bg-cyan-400 text-slate-950 shadow-xs'
        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
    }`;

  return (
    <div
      role="tablist"
      aria-label="Modo de visualización"
      className="inline-flex items-center rounded-lg border border-slate-700/90 bg-slate-900/90 p-0.5"
    >
      <button
        type="button"
        role="tab"
        aria-selected={viewMode === 'grafo'}
        onClick={() => onChange('grafo')}
        className={buttonClass(viewMode === 'grafo')}
      >
        Grafo
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={viewMode === 'tabla'}
        onClick={() => onChange('tabla')}
        className={buttonClass(viewMode === 'tabla')}
      >
        Tabla
      </button>
    </div>
  );
}

function ExploradorView() {
  const [viewMode, setViewMode] = useState('grafo');
  const [activeLayers, setActiveLayers] = useState(() => ({ ...DEFAULT_ACTIVE_LAYERS }));
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [focusTarget, setFocusTarget] = useState({ id: null, nonce: 0 });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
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

  const graphData = useMemo(
    () =>
      buildGraphData(filteredDedicatorias, {
        activeLayers,
        codigosByCodigo: catalogos.codigosByCodigo,
      }),
    [filteredDedicatorias, activeLayers, catalogos.codigosByCodigo]
  );

  const selectedNode = useMemo(
    () => (selectedNodeId ? graphData.nodeMap.get(selectedNodeId) ?? null : null),
    [graphData, selectedNodeId]
  );

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const matches = graphData.nodes.filter((node) => {
      const haystack = [node.label, node.sublabel, node.artista, node.code, node.key_nombre]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
    matches.sort((a, b) => {
      const aSong = a.type === NODE_TYPES.CANCION ? 0 : 1;
      const bSong = b.type === NODE_TYPES.CANCION ? 0 : 1;
      if (aSong !== bSong) return aSong - bSong;
      return (b.degree ?? 0) - (a.degree ?? 0);
    });
    return matches.slice(0, 8);
  }, [graphData.nodes, searchQuery]);

  const toggleLayer = useCallback((layerType) => {
    setActiveLayers((prev) => ({ ...prev, [layerType]: !prev[layerType] }));
  }, []);

  const handleSelectNode = useCallback((node) => {
    setSelectedNodeId(node ? node.id : null);
  }, []);

  const handleFocusAndSelectNode = useCallback((node) => {
    if (!node) return;
    setSelectedNodeId(node.id);
    setFocusTarget((prev) => ({ id: node.id, nonce: prev.nonce + 1 }));
    setSearchOpen(false);
  }, []);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    if (searchMatches.length > 0) {
      handleFocusAndSelectNode(searchMatches[0]);
    }
  };

  if (viewMode === 'grafo') {
    return (
      <div className="flex h-[calc(100vh-53px)] flex-col bg-[#060913] text-slate-100">
        {/* Barra superior compacta del grafo */}
        <header className="z-30 border-b border-slate-800/90 bg-slate-950/95 px-4 py-2.5 backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Izquierda: toggle Grafo | Tabla + contador */}
            <div className="flex items-center gap-3">
              <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
              <div className="hidden sm:block text-xs font-mono text-slate-400">
                {loading ? (
                  'Cargando…'
                ) : (
                  <span>
                    <strong className="text-slate-100">{filteredDedicatorias.length}</strong> /{' '}
                    {dedicatorias.length} ded.
                  </span>
                )}
              </div>
            </div>

            {/* Centro: chips de capas */}
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Capas del grafo"
            >
              {LAYER_ORDER.map((type) => {
                const meta = NODE_TYPE_META[type];
                const isActive = Boolean(activeLayers[type]);
                return (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => toggleLayer(type)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                      isActive
                        ? 'border-slate-600 bg-slate-800/90 text-slate-100'
                        : 'border-slate-800 bg-slate-950/60 text-slate-500 hover:border-slate-700 hover:text-slate-300'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full transition-opacity"
                      style={{
                        backgroundColor: meta.color,
                        opacity: isActive ? 1 : 0.25,
                      }}
                    />
                    <span>{type === NODE_TYPES.CANCION ? meta.label : meta.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            {/* Derecha: filtro REL + buscador rápido */}
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filtrar por correspondencia (REL)"
                value={filtros.correspondencia}
                onChange={(e) => setFiltro('correspondencia', e.target.value)}
                disabled={loading}
                className="rounded-lg border border-slate-700/90 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-400 focus:outline-none disabled:opacity-50"
              >
                <option value="">REL: Todas</option>
                {(catalogos.correspondencias ?? []).map((item) => (
                  <option key={item.codigo} value={item.codigo}>
                    {item.codigo} — {item.etiqueta}
                  </option>
                ))}
              </select>

              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setSearchOpen(true);
                  }}
                  onFocus={() => setSearchOpen(true)}
                  onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
                  placeholder="Buscar canción, artista o nodo…"
                  aria-label="Buscar nodo en el grafo"
                  className="w-52 sm:w-64 rounded-lg border border-slate-700/90 bg-slate-900 py-1.5 pr-7 pl-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSearchOpen(false);
                    }}
                    aria-label="Limpiar búsqueda"
                    className="absolute top-1/2 right-2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-100 cursor-pointer"
                  >
                    ×
                  </button>
                )}

                {searchOpen && searchQuery.trim() && (
                  <div className="absolute right-0 z-40 mt-1.5 w-72 overflow-hidden rounded-xl border border-slate-700/90 bg-slate-900/95 shadow-2xl backdrop-blur">
                    {searchMatches.length === 0 ? (
                      <div className="px-3 py-2.5 text-xs text-slate-400">
                        Sin coincidencias en las capas activas.
                      </div>
                    ) : (
                      <ul className="max-h-64 divide-y divide-slate-800/80 overflow-y-auto">
                        {searchMatches.map((node) => {
                          const meta = NODE_TYPE_META[node.type];
                          return (
                            <li key={node.id}>
                              <button
                                type="button"
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  handleFocusAndSelectNode(node);
                                }}
                                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs transition hover:bg-slate-800 cursor-pointer"
                              >
                                <div className="flex min-w-0 items-center gap-2">
                                  <span
                                    className="h-2 w-2 shrink-0 rounded-full"
                                    style={{ backgroundColor: node.color }}
                                  />
                                  <div className="min-w-0">
                                    <p className="truncate font-medium text-slate-100">
                                      {node.label}
                                    </p>
                                    {node.sublabel && node.sublabel !== node.label && (
                                      <p className="truncate text-[11px] text-slate-400">
                                        {node.sublabel}
                                      </p>
                                    )}
                                  </div>
                                </div>
                                <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">
                                  {meta?.shortLabel ?? node.type}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                )}
              </form>
            </div>
          </div>
        </header>

        {/* Área principal del grafo + panel lateral */}
        <main className="relative flex-1 overflow-hidden">
          {error && (
            <div
              role="alert"
              className="m-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-red-900/80 bg-red-950/40 p-4 text-sm text-red-200"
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
            <div className="flex h-full items-center justify-center text-sm text-slate-400">
              Construyendo red neuronal de dedicatorias…
            </div>
          )}

          {!loading && !error && (
            <>
              <BrainGraphView
                graphData={graphData}
                selectedNodeId={selectedNode?.id ?? null}
                onSelectNode={handleSelectNode}
                focusNodeId={focusTarget.id}
                focusNonce={focusTarget.nonce}
              />
              <GraphNodePanel
                node={selectedNode}
                graphData={graphData}
                dedicatorias={filteredDedicatorias}
                onClose={() => setSelectedNodeId(null)}
                onSelectNode={handleFocusAndSelectNode}
                onSelectDedicatoria={setSelectedDedicatoria}
              />
            </>
          )}
        </main>

        <DedicatoriaDetailModal
          dedicatoria={selectedDedicatoria}
          onClose={() => setSelectedDedicatoria(null)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-neutral-800 pb-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-50">
              Explorador de dedicatorias
            </h1>
            <p className="text-sm text-neutral-400">
              Cruce analítico de vínculos, motivos, intenciones, correspondencia lírica y tonalidades.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <ViewModeToggle viewMode={viewMode} onChange={setViewMode} />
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

export default function App() {
  const [currentRoute, setCurrentRoute] = useState(() => getCurrentRoute());
  const adminAuth = useAdminAuth();

  useEffect(() => {
    const handlePopState = () => setCurrentRoute(getCurrentRoute());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((path) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentRoute(getCurrentRoute(path));
  }, []);

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <TopNav
        currentRoute={currentRoute}
        showAdminLink={adminAuth.isAuthorized}
        onNavigate={navigate}
      />
      {currentRoute === 'dashboard' && <DashboardView />}
      {currentRoute === 'motor' && (
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <MotorView />
        </main>
      )}
      {currentRoute === 'explorador' && <ExploradorView />}
      {currentRoute === 'admin' && (
        <AdminGuard adminAuth={adminAuth} onGoHome={() => navigate('/')}>
          <AdminView />
        </AdminGuard>
      )}
    </div>
  );
}
