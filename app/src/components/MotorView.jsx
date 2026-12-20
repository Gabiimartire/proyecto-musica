import { useMotorInteligente } from '../hooks/useMotorInteligente.js';

function formatPct(value) {
  return `${Number(value ?? 0).toFixed(1)}%`;
}

function InsightCorrespondenciaCard({ correspondencia }) {
  const altaPct = Math.min(Math.max(correspondencia.tasaCorrespondenciaPct ?? 0, 0), 100);
  const desajustePct = Math.min(Math.max(correspondencia.tasaDesajustePct ?? 0, 0), 100);

  return (
    <article className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-5 flex flex-col justify-between gap-4">
      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">
          Correspondencia real
        </p>
        <div className="flex items-baseline gap-2">
          <p className="text-3xl font-bold font-mono text-neutral-50">
            {formatPct(correspondencia.tasaCorrespondenciaPct)}
          </p>
          <span className="text-xs font-mono text-neutral-400">
            ({correspondencia.altaCount}/{correspondencia.totalEvaluadas})
          </span>
        </div>
        <p className="text-xs text-neutral-400">
          Dedicatorias con correspondencia alta (`REL-01` / `REL-02`) frente a desajustes.
        </p>
      </div>

      <div className="space-y-2">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-800 flex">
          <div
            className="h-full bg-emerald-500 transition-all duration-300"
            style={{ width: `${altaPct}%` }}
            title={`Alta correspondencia: ${formatPct(altaPct)}`}
          />
          <div
            className="h-full bg-rose-500 transition-all duration-300"
            style={{ width: `${desajustePct}%` }}
            title={`Desajustes: ${formatPct(desajustePct)}`}
          />
        </div>
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-emerald-300">
            Alta: {correspondencia.altaCount} ({formatPct(altaPct)})
          </span>
          <span className="text-rose-300">
            Desajuste: {correspondencia.desajusteCount} ({formatPct(desajustePct)})
          </span>
        </div>
      </div>
    </article>
  );
}

function InsightTonalidadCard({ tonalidad }) {
  const { general, categorias } = tonalidad;

  return (
    <article className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-5 flex flex-col justify-between gap-4">
      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wider text-cyan-400">
          Tonalidad y modo dominante
        </p>
        <div className="flex items-baseline gap-2">
          <p className="text-3xl font-bold font-mono text-neutral-50">
            {general.modoDominante ?? 'Sin datos'}
          </p>
          <span className="text-xs font-mono text-neutral-400">
            n = {general.totalConKey} con Key
          </span>
        </div>
        <p className="text-xs text-neutral-400">
          {general.totalConKey > 0
            ? `${formatPct(general.mayorPct)} Mayor vs ${formatPct(general.menorPct)} Menor en el corpus.`
            : 'Aún no hay canciones con tonalidad cargada.'}
        </p>
      </div>

      <div className="space-y-2 border-t border-neutral-800 pt-3">
        {categorias.map((cat) => (
          <div
            key={cat.key}
            className="flex items-center justify-between gap-2 text-xs"
          >
            <span className="text-neutral-300">{cat.label}</span>
            {cat.totalConKey > 0 ? (
              <div className="flex items-center gap-2 font-mono">
                <span
                  className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                    cat.modoDominante === 'Mayor'
                      ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                      : cat.modoDominante === 'Menor'
                      ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                      : 'bg-neutral-800 text-neutral-300 border border-neutral-700'
                  }`}
                >
                  {cat.modoDominante}
                </span>
                <span className="text-neutral-400">
                  {cat.mayorCount}M / {cat.menorCount}m
                </span>
              </div>
            ) : (
              <span className="text-neutral-500 font-mono">Sin keys</span>
            )}
          </div>
        ))}
      </div>
    </article>
  );
}

function InsightComodinesCard({ comodines }) {
  return (
    <article className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-5 flex flex-col justify-between gap-4">
      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wider text-violet-400">
          Canciones comodín
        </p>
        <div className="flex items-baseline gap-2">
          <p className="text-3xl font-bold font-mono text-neutral-50">
            {comodines.totalComodines}
          </p>
          <span className="text-xs text-neutral-400">
            multi-vínculo o repetidas
          </span>
        </div>
        <p className="text-xs text-neutral-400">
          Temas dedicados en más de un vínculo o con múltiples menciones.
        </p>
      </div>

      {comodines.topComodines.length === 0 ? (
        <p className="text-xs text-neutral-500 border-t border-neutral-800 pt-3">
          Todavía no se detectan canciones comodín en el dataset actual.
        </p>
      ) : (
        <ul className="space-y-2 border-t border-neutral-800 pt-3">
          {comodines.topComodines.slice(0, 3).map((song) => (
            <li
              key={song.id_cancion}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <div className="min-w-0">
                <p className="truncate font-medium text-neutral-100">
                  {song.nombre_cancion}
                </p>
                <p className="truncate text-[11px] text-neutral-400">
                  {song.artista || 'Artista desconocido'}
                </p>
              </div>
              <div className="shrink-0 flex items-center gap-1.5 font-mono">
                <span className="rounded bg-violet-500/15 border border-violet-500/30 px-1.5 py-0.5 text-[11px] text-violet-300">
                  {song.vinculosDistintos} VIN
                </span>
                <span className="rounded bg-neutral-800 px-1.5 py-0.5 text-[11px] text-neutral-300">
                  {song.menciones}x
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

function RadarMalentendidosSection({ malentendidos }) {
  return (
    <section
      aria-label="Radar de malentendidos"
      className="space-y-4"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-neutral-50">
            Radar de malentendidos
          </h2>
          <p className="text-xs text-neutral-400">
            Dedicatorias con correspondencia baja o contradictoria (`REL-03`, `REL-04` o equivalentes): contraste entre la intención declarada y el significado real de la canción.
          </p>
        </div>
        <span className="inline-flex w-fit items-center rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-mono text-rose-300">
          {malentendidos.length} detectados
        </span>
      </div>

      {malentendidos.length === 0 ? (
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-6 text-center text-sm text-neutral-400">
          No se registran dedicatorias con correspondencia baja o contradictoria en este momento.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {malentendidos.map((item) => {
            const isContradictoria = item.severidad === 'contradictoria';
            return (
              <article
                key={item.id_dedicatoria}
                className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-neutral-800 pb-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-neutral-50">
                      {item.nombre_cancion}
                    </h3>
                    <p className="text-xs text-neutral-400">
                      {item.artista || 'Artista desconocido'}
                      {item.key_nombre ? ` · Key ${item.key_nombre}` : ''}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {item.etiqueta_vinculo && (
                      <span className="rounded bg-neutral-800 px-2 py-0.5 text-[11px] font-medium text-neutral-300">
                        {item.etiqueta_vinculo}
                      </span>
                    )}
                    <span
                      className={`rounded px-2 py-0.5 text-[11px] font-mono font-semibold border ${
                        isContradictoria
                          ? 'bg-rose-500/15 text-rose-300 border-rose-500/40'
                          : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                      }`}
                    >
                      {item.cod_correspondencia} · {item.etiqueta_correspondencia}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-cyan-500/25 bg-cyan-950/20 p-3 space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                      Qué quiso decir
                    </p>
                    <p className="text-xs leading-relaxed text-neutral-200">
                      {item.queQuisoDecir}
                    </p>
                    {item.etiqueta_intencion_principal && (
                      <p className="text-[11px] font-mono text-cyan-400/80 pt-1">
                        {item.cod_intencion_principal}: {item.etiqueta_intencion_principal}
                      </p>
                    )}
                  </div>

                  <div className="rounded-lg border border-rose-500/25 bg-rose-950/20 p-3 space-y-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-300">
                      Qué dice realmente la canción
                    </p>
                    <p className="text-xs leading-relaxed text-neutral-200">
                      {item.queDiceLaCancion}
                    </p>
                  </div>
                </div>

                {item.texto_correspondencia && (
                  <p className="text-xs text-neutral-400 border-t border-neutral-800/80 pt-2.5">
                    <span className="font-semibold text-neutral-300">Nota analítica:</span>{' '}
                    {item.texto_correspondencia}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function RecomendadorSection({
  catalogos,
  filtros,
  setFiltro,
  resetFiltros,
  recomendaciones,
}) {
  const hasFilters = Boolean(
    filtros.codVinculo || filtros.codIntencion || filtros.modo !== 'Todos'
  );

  return (
    <section
      aria-label="Recomendador y simulador de dedicatorias"
      className="space-y-4"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-neutral-50">
            Simulador / Recomendador
          </h2>
          <p className="text-xs text-neutral-400">
            Seleccioná vínculo, intención y modo tonal para obtener el Top 5 de canciones con mayor afinidad y verificación de riesgo lírico.
          </p>
        </div>
        {hasFilters && (
          <button
            type="button"
            onClick={resetFiltros}
            className="w-fit rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-1.5 text-xs font-medium text-neutral-300 hover:bg-neutral-800 hover:text-neutral-100 transition-colors"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {/* Controles */}
      <div className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        <label className="flex flex-col gap-1.5 text-xs">
          <span className="font-medium text-neutral-300">Vínculo (VIN)</span>
          <select
            value={filtros.codVinculo}
            onChange={(e) => setFiltro('codVinculo', e.target.value)}
            className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 focus:border-cyan-500 focus:outline-none"
          >
            <option value="">Todos los vínculos</option>
            {catalogos.vinculos.map((item) => (
              <option key={item.codigo} value={item.codigo}>
                {item.codigo} — {item.etiqueta}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-xs">
          <span className="font-medium text-neutral-300">Intención (INT)</span>
          <select
            value={filtros.codIntencion}
            onChange={(e) => setFiltro('codIntencion', e.target.value)}
            className="rounded-lg border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm text-neutral-100 focus:border-cyan-500 focus:outline-none"
          >
            <option value="">Todas las intenciones</option>
            {catalogos.intenciones.map((item) => (
              <option key={item.codigo} value={item.codigo}>
                {item.codigo} — {item.etiqueta}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-col gap-1.5 text-xs">
          <span className="font-medium text-neutral-300">Modo tonal</span>
          <div
            role="group"
            aria-label="Filtro de modo tonal"
            className="grid grid-cols-3 gap-1.5 rounded-lg border border-neutral-700 bg-neutral-950 p-1"
          >
            {catalogos.modos.map((modo) => {
              const active = filtros.modo === modo;
              return (
                <button
                  key={modo}
                  type="button"
                  onClick={() => setFiltro('modo', modo)}
                  className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  {modo}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Resultados Top 5 */}
      {recomendaciones.length === 0 ? (
        <div className="rounded-xl border border-neutral-800 bg-neutral-900/50 p-6 text-center text-sm text-neutral-400">
          No se encontraron canciones que cumplan con el filtro de modo seleccionado.
        </div>
      ) : (
        <div className="space-y-3">
          {recomendaciones.map((song, index) => (
            <article
              key={song.id_cancion}
              className="rounded-xl border border-neutral-800 bg-neutral-900/70 p-5 space-y-3"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-neutral-800 font-mono text-xs font-bold text-neutral-200">
                    #{index + 1}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-neutral-50 truncate">
                      {song.nombre_cancion}
                    </h3>
                    <p className="text-xs text-neutral-400">
                      {song.artista || 'Artista desconocido'}
                      {song.genero_musical ? ` · ${song.genero_musical}` : ''}
                      {song.menciones > 0 ? ` · ${song.menciones} menciones` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold border ${
                      song.esSegura
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                    }`}
                  >
                    {song.riesgo}
                  </span>
                  <span className="rounded-full border border-neutral-700 bg-neutral-950 px-2.5 py-1 text-xs font-mono text-neutral-200">
                    Afinidad {song.afinidad}%
                  </span>
                </div>
              </div>

              {/* Barra de afinidad */}
              <div
                role="progressbar"
                aria-valuenow={song.afinidad}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Afinidad de ${song.nombre_cancion}`}
                className="h-2 w-full overflow-hidden rounded-full bg-neutral-800"
              >
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    song.esSegura ? 'bg-cyan-400' : 'bg-amber-400'
                  }`}
                  style={{ width: `${song.afinidad}%` }}
                />
              </div>

              {/* Metadata musical y significado */}
              <div className="grid grid-cols-1 gap-3 md:grid-cols-3 text-xs">
                <div className="rounded-lg border border-neutral-800 bg-neutral-950/60 p-3 space-y-1">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                    Key y Acordes
                  </p>
                  <p className="font-mono text-neutral-100">
                    {song.key_nombre
                      ? `${song.key_nombre}${song.modo ? ` (${song.modo})` : ''}`
                      : 'Key pendiente'}
                  </p>
                  <p className="font-mono text-[11px] text-neutral-400">
                    {song.acordes_key || 'Sin acordes diatónicos asociados'}
                  </p>
                </div>

                <div className="rounded-lg border border-neutral-800 bg-neutral-950/60 p-3 space-y-1 md:col-span-2">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                    Significado de la canción
                  </p>
                  <p className="leading-relaxed text-neutral-200">
                    {song.significado_cancion || 'Significado pendiente de carga.'}
                  </p>
                </div>
              </div>

              {song.razones.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {song.razones.map((razon) => (
                    <span
                      key={razon}
                      className="rounded-md border border-neutral-800 bg-neutral-950 px-2 py-0.5 text-[11px] text-neutral-300"
                    >
                      {razon}
                    </span>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default function MotorView() {
  const {
    insights,
    malentendidos,
    recomendaciones,
    catalogos,
    filtros,
    setFiltro,
    resetFiltros,
    totalDedicatorias,
    totalCanciones,
    loading,
    error,
    reload,
  } = useMotorInteligente();

  return (
    <div className="space-y-8">
      {/* Encabezado */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-neutral-800 pb-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-neutral-50">
            Motor Inteligente
          </h1>
          <p className="text-sm text-neutral-400">
            Hallazgos automáticos, radar de malentendidos líricos y recomendador determinístico basado en {totalDedicatorias} dedicatorias y {totalCanciones} canciones.
          </p>
        </div>
        <button
          type="button"
          onClick={reload}
          disabled={loading}
          className="w-fit rounded-lg border border-neutral-700 bg-neutral-900 px-3.5 py-2 text-xs font-medium text-neutral-200 hover:bg-neutral-800 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Actualizando…' : 'Actualizar datos'}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-4 text-sm text-rose-200 flex items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={reload}
            className="rounded-lg border border-rose-400/40 px-3 py-1 text-xs font-medium text-rose-100 hover:bg-rose-900/50"
          >
            Reintentar
          </button>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[1, 2, 3].map((slot) => (
            <div
              key={slot}
              className="h-44 animate-pulse rounded-xl border border-neutral-800 bg-neutral-900/60"
            />
          ))}
        </div>
      ) : (
        <>
          {/* Módulo 1: Hallazgos automáticos */}
          <section aria-label="Hallazgos automáticos" className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-neutral-50">
                Hallazgos automáticos
              </h2>
              <p className="text-xs text-neutral-400">
                Síntesis en tiempo real sobre correspondencia lírica, tonalidades dominantes y canciones comodín.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <InsightCorrespondenciaCard
                correspondencia={insights.correspondencia}
              />
              <InsightTonalidadCard tonalidad={insights.tonalidad} />
              <InsightComodinesCard comodines={insights.comodines} />
            </div>
          </section>

          {/* Módulo 2: Radar de malentendidos */}
          <RadarMalentendidosSection malentendidos={malentendidos} />

          {/* Módulo 3: Recomendador / Simulador */}
          <RecomendadorSection
            catalogos={catalogos}
            filtros={filtros}
            setFiltro={setFiltro}
            resetFiltros={resetFiltros}
            recomendaciones={recomendaciones}
          />
        </>
      )}
    </div>
  );
}
