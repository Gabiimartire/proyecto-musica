import { useDashboard } from '../hooks/useDashboard.js';
import { DIMENSIONES_DASHBOARD } from '../services/dashboardService.js';
import CruceMatrixTable from './CruceMatrixTable.jsx';

function formatPercent(value) {
  return `${Number(value ?? 0).toFixed(1)}%`;
}

function KpiCard({ label, value, detail }) {
  return (
    <div className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 space-y-1">
      <p className="text-xs font-medium uppercase tracking-wider text-neutral-400">
        {label}
      </p>
      <p className="text-2xl font-semibold font-mono text-neutral-50">{value}</p>
      {detail && <p className="text-xs text-neutral-400">{detail}</p>}
    </div>
  );
}

function MetaProgressBar({ progreso }) {
  const pctClamped = Math.min(Math.max(progreso.pct_avance_meta ?? 0, 0), 100);

  return (
    <section
      aria-label="Avance hacia la meta de dedicatorias"
      className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-5 space-y-3"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-neutral-100">
            Avance hacia la meta
          </h2>
          <p className="text-xs text-neutral-400">
            Objetivo de recolección: {progreso.meta_dedicatorias} dedicatorias
          </p>
        </div>
        <div className="text-sm font-mono text-neutral-200">
          <strong className="text-neutral-50">{progreso.total_dedicatorias}</strong> /{' '}
          {progreso.meta_dedicatorias}{' '}
          <span className="text-emerald-400">
            ({formatPercent(progreso.pct_avance_meta)})
          </span>
        </div>
      </div>

      <div
        role="progressbar"
        aria-valuenow={Math.round(pctClamped)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Porcentaje de avance hacia la meta de dedicatorias"
        className="h-3 w-full overflow-hidden rounded-full bg-neutral-800"
      >
        <div
          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
          style={{ width: `${pctClamped}%` }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-400">
        <span>
          {progreso.dedicatorias_restantes > 0
            ? `Faltan ${progreso.dedicatorias_restantes} dedicatorias para alcanzar la meta.`
            : 'Meta de dedicatorias alcanzada.'}
        </span>
        <span className="font-mono">
          Pendientes: {progreso.canciones_pendientes_key} keys ·{' '}
          {progreso.canciones_pendientes_letra} letras
        </span>
      </div>
    </section>
  );
}

function FrecuenciaDimensionCard({ dimension, items }) {
  const totalDimension = items.reduce((acc, item) => acc + item.conteo, 0);

  return (
    <article className="rounded-xl border border-neutral-800 bg-neutral-900/60 p-4 space-y-3">
      <div className="flex items-center justify-between gap-2 border-b border-neutral-800 pb-2">
        <div className="flex items-center gap-2">
          <span className="rounded bg-neutral-800 px-2 py-0.5 text-xs font-mono font-semibold text-neutral-200">
            {dimension.sigla}
          </span>
          <h3 className="text-sm font-semibold text-neutral-100">
            {dimension.label}
          </h3>
        </div>
        <span className="text-xs font-mono text-neutral-400">
          n = {totalDimension}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-neutral-500 py-2">
          Sin códigos registrados en esta dimensión.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {items.map((item) => {
            const width = Math.min(Math.max(item.porcentaje ?? 0, 0), 100);
            return (
              <li key={`${item.dimension}-${item.codigo}`} className="space-y-1">
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="truncate text-neutral-200" title={`${item.codigo} · ${item.etiqueta}`}>
                    <span className="font-mono text-neutral-400 mr-1.5">
                      {item.codigo}
                    </span>
                    {item.etiqueta}
                  </span>
                  <span className="shrink-0 font-mono text-neutral-300">
                    {item.conteo}{' '}
                    <span className="text-neutral-500">
                      ({formatPercent(item.porcentaje)})
                    </span>
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-800/90">
                  <div
                    className="h-full rounded-full bg-sky-500/85"
                    style={{ width: `${width}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </article>
  );
}

export default function DashboardView() {
  const {
    progreso,
    frecuenciasPorDimension,
    cruceVinculoCorrespondencia,
    cruceConocimientoProfundidad,
    loading,
    error,
    reload,
  } = useDashboard();

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
        <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between border-b border-neutral-800 pb-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-neutral-50">
              Dashboard de cruces y progreso
            </h1>
            <p className="text-sm text-neutral-400">
              Indicadores agregados, avance hacia la meta y frecuencias por dimensión analítica.
            </p>
          </div>
          <div className="flex items-center gap-3 text-sm font-mono text-neutral-300">
            {loading ? (
              <span className="text-neutral-400">Cargando…</span>
            ) : (
              <button
                type="button"
                onClick={reload}
                className="rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs font-sans font-medium text-neutral-200 hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                Actualizar
              </button>
            )}
          </div>
        </header>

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
            Consultando métricas del dashboard…
          </div>
        )}

        {!loading && !error && (
          <>
            <section
              aria-label="Indicadores clave"
              className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"
            >
              <KpiCard
                label="Encuestas"
                value={progreso.total_encuestas}
                detail="Relevamientos registrados"
              />
              <KpiCard
                label="Dedicatorias"
                value={progreso.total_dedicatorias}
                detail={`Meta: ${progreso.meta_dedicatorias}`}
              />
              <KpiCard
                label="Canciones únicas"
                value={progreso.total_canciones}
                detail="Catálogo normalizado"
              />
              <KpiCard
                label="Keys completadas"
                value={formatPercent(progreso.pct_canciones_con_key)}
                detail={`${progreso.canciones_con_key} de ${progreso.total_canciones} · ${progreso.canciones_pendientes_key} pendientes`}
              />
              <KpiCard
                label="Letras completadas"
                value={formatPercent(progreso.pct_letras_completas)}
                detail={`${progreso.canciones_letra_completa} de ${progreso.total_canciones} · ${progreso.canciones_pendientes_letra} pendientes`}
              />
            </section>

            <MetaProgressBar progreso={progreso} />

            <section aria-label="Frecuencias por dimensión" className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-neutral-100">
                  Frecuencias por dimensión
                </h2>
                <p className="text-xs text-neutral-400">
                  Distribución de códigos analíticos (VIN, MOT, INT, REL, CON, NIV, DEC).
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {DIMENSIONES_DASHBOARD.map((dimension) => (
                  <FrecuenciaDimensionCard
                    key={dimension.key}
                    dimension={dimension}
                    items={frecuenciasPorDimension[dimension.key] ?? []}
                  />
                ))}
              </div>
            </section>

            <section aria-label="Matrices de cruce" className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-neutral-100">
                  Matrices de cruce
                </h2>
                <p className="text-xs text-neutral-400">
                  Conteos y porcentajes por fila para los cruces analíticos clave.
                </p>
              </div>

              <div className="space-y-4">
                <CruceMatrixTable
                  title="Vínculo × Correspondencia"
                  subtitle="Cruce entre tipo de vínculo (VIN) y correspondencia lírica (REL)"
                  rowHeaderLabel="Vínculo (VIN)"
                  rows={cruceVinculoCorrespondencia}
                  rowCodeKey="cod_vinculo"
                  rowLabelKey="etiqueta_vinculo"
                  colCodeKey="cod_correspondencia"
                  colLabelKey="etiqueta_correspondencia"
                />

                <CruceMatrixTable
                  title="Conocimiento × Profundidad"
                  subtitle="Cruce entre conocimiento de la canción (CON) y nivel de profundidad (NIV)"
                  rowHeaderLabel="Conocimiento (CON)"
                  rows={cruceConocimientoProfundidad}
                  rowCodeKey="cod_conocimiento"
                  rowLabelKey="etiqueta_conocimiento"
                  colCodeKey="cod_profundidad"
                  colLabelKey="etiqueta_profundidad"
                />
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
