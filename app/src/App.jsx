import { useCallback, useEffect, useState } from 'react';
import AdminGuard from './components/AdminGuard.jsx';
import AdminView from './components/AdminView.jsx';
import DashboardView from './components/DashboardView.jsx';
import DedicatoriaDetailModal from './components/DedicatoriaDetailModal.jsx';
import DedicatoriasTable from './components/DedicatoriasTable.jsx';
import FilterBar from './components/FilterBar.jsx';
import { useAdminAuth } from './hooks/useAdminAuth.js';
import { useDedicatorias } from './hooks/useDedicatorias.js';

function getCurrentRoute(pathname = window.location.pathname) {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  if (normalized === '/dashboard') return 'dashboard';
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

function ExploradorView() {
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
      {currentRoute === 'explorador' && <ExploradorView />}
      {currentRoute === 'admin' && (
        <AdminGuard adminAuth={adminAuth} onGoHome={() => navigate('/')}>
          <AdminView />
        </AdminGuard>
      )}
    </div>
  );
}
