import { useEffect, useMemo, useState } from 'react';
import { NODE_COLORS, NODE_TYPE_META, NODE_TYPES } from '../utils/buildGraphData.js';
import DedicatoriaDetailModal from './DedicatoriaDetailModal.jsx';

function getEndpointId(endpoint) {
  return typeof endpoint === 'object' && endpoint !== null ? endpoint.id : endpoint;
}

export default function GraphNodePanel({
  node = null,
  graphData,
  dedicatorias = [],
  onClose,
  onSelectNode,
  onSelectDedicatoria,
}) {
  const [internalDedicatoria, setInternalDedicatoria] = useState(null);

  useEffect(() => {
    setInternalDedicatoria(null);
  }, [node?.id]);

  useEffect(() => {
    if (!node || internalDedicatoria) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [node, internalDedicatoria, onClose]);

  const topConnections = useMemo(() => {
    if (!node || !graphData) return [];

    const links = graphData.links ?? [];
    const nodeMap = graphData.nodeMap;
    const nodes = graphData.nodes ?? [];
    const items = [];

    for (const link of links) {
      const sourceId = getEndpointId(link.source);
      const targetId = getEndpointId(link.target);
      if (sourceId !== node.id && targetId !== node.id) continue;

      const neighborId = sourceId === node.id ? targetId : sourceId;
      const neighbor = nodeMap?.get(neighborId) ?? nodes.find((n) => n.id === neighborId);
      if (!neighbor) continue;

      items.push({
        neighbor,
        weight: link.weight ?? 1,
        dedicatoriaIds: link.dedicatoriaIds ?? [],
      });
    }

    items.sort((a, b) => {
      if (b.weight !== a.weight) return b.weight - a.weight;
      if ((b.neighbor.degree ?? 0) !== (a.neighbor.degree ?? 0)) {
        return (b.neighbor.degree ?? 0) - (a.neighbor.degree ?? 0);
      }
      return (a.neighbor.label ?? '').localeCompare(b.neighbor.label ?? '', 'es');
    });

    return items.slice(0, 8);
  }, [node, graphData]);

  const linkedDedicatorias = useMemo(() => {
    if (!node) return [];
    const idSet = new Set(node.dedicatoriaIds ?? []);
    if (idSet.size === 0) return [];
    return dedicatorias.filter((item) => idSet.has(item.id_dedicatoria));
  }, [node, dedicatorias]);

  const handleOpenDedicatoria = (dedicatoria) => {
    if (onSelectDedicatoria) {
      onSelectDedicatoria(dedicatoria);
    } else {
      setInternalDedicatoria(dedicatoria);
    }
  };

  const isOpen = Boolean(node);
  const meta = node ? NODE_TYPE_META[node.type] : null;
  const accentColor = node ? node.color || NODE_COLORS[node.type] || '#94a3b8' : '#94a3b8';

  return (
    <>
      <aside
        aria-label="Inspección de nodo seleccionado"
        aria-hidden={!isOpen}
        className={`absolute top-0 right-0 z-20 flex h-full w-full max-w-md flex-col border-l border-slate-800/90 bg-slate-950/95 text-slate-100 shadow-2xl backdrop-blur-md transition-transform duration-200 ease-out ${
          isOpen ? 'translate-x-0' : 'pointer-events-none translate-x-full'
        }`}
      >
        {node && (
          <>
            {/* Cabecera del nodo */}
            <header className="flex items-start justify-between gap-3 border-b border-slate-800/90 px-5 py-4">
              <div className="min-w-0 space-y-1">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900 px-2.5 py-0.5 text-[11px] font-medium text-slate-200">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: accentColor }}
                  />
                  <span>{meta?.label ?? node.type}</span>
                </div>
                <h2 className="truncate text-lg font-semibold text-white" title={node.label}>
                  {node.label}
                </h2>
                {node.sublabel && node.sublabel !== node.label && (
                  <p className="truncate text-xs text-slate-400">{node.sublabel}</p>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar panel de nodo"
                className="shrink-0 rounded-lg border border-slate-700/80 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:border-slate-500 hover:text-white cursor-pointer"
              >
                Cerrar
              </button>
            </header>

            {/* Contenido scrolleable */}
            <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
              {/* Métricas principales */}
              <div className="grid grid-cols-3 gap-2.5">
                <MetricCard label="Conexiones" value={node.degree ?? 0} />
                <MetricCard label="Dedicatorias" value={linkedDedicatorias.length} />
                {node.type === NODE_TYPES.CANCION ? (
                  <MetricCard label="Menciones" value={node.menciones ?? linkedDedicatorias.length} />
                ) : (
                  <MetricCard label="Peso total" value={node.totalWeight ?? 0} />
                )}
              </div>

              {/* Metadatos adicionales según tipo */}
              {node.type === NODE_TYPES.CANCION &&
                (node.genero_musical || node.key_nombre || node.acordes_key) && (
                  <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs space-y-1.5">
                    {node.genero_musical && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-400">Género</span>
                        <span className="font-medium text-slate-200">{node.genero_musical}</span>
                      </div>
                    )}
                    {node.key_nombre && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-400">Tonalidad</span>
                        <span className="font-mono font-medium text-pink-300">
                          {node.key_nombre}
                        </span>
                      </div>
                    )}
                    {node.acordes_key && (
                      <div className="pt-1 border-t border-slate-800/80">
                        <span className="block text-[11px] text-slate-400">Acordes diatónicos</span>
                        <span className="mt-0.5 block font-mono text-[11px] text-slate-200">
                          {node.acordes_key}
                        </span>
                      </div>
                    )}
                  </div>
                )}

              {node.type === NODE_TYPES.KEY && node.acordes_key && (
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs">
                  <span className="block text-[11px] text-slate-400">Acordes diatónicos</span>
                  <span className="mt-1 block font-mono text-xs text-pink-200">
                    {node.acordes_key}
                  </span>
                </div>
              )}

              {node.definicion && (
                <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs text-slate-300 leading-relaxed">
                  {node.definicion}
                </div>
              )}

              {/* Top conexiones más fuertes */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Conexiones más fuertes
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    Top {topConnections.length}
                  </span>
                </div>

                {topConnections.length === 0 ? (
                  <p className="text-xs text-slate-500">Sin conexiones activas en esta vista.</p>
                ) : (
                  <ul className="space-y-1.5">
                    {topConnections.map(({ neighbor, weight }) => {
                      const neighborMeta = NODE_TYPE_META[neighbor.type];
                      return (
                        <li key={neighbor.id}>
                          <button
                            type="button"
                            onClick={() => onSelectNode?.(neighbor)}
                            className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-800/90 bg-slate-900/60 px-3 py-2 text-left transition hover:border-slate-600 hover:bg-slate-800/80 cursor-pointer"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <span
                                className="h-2.5 w-2.5 shrink-0 rounded-full"
                                style={{
                                  backgroundColor:
                                    neighbor.color || NODE_COLORS[neighbor.type] || '#94a3b8',
                                }}
                              />
                              <div className="min-w-0">
                                <p className="truncate text-xs font-medium text-slate-100">
                                  {neighbor.label}
                                </p>
                                <p className="truncate text-[11px] text-slate-400">
                                  {neighborMeta?.shortLabel ?? neighbor.type}
                                  {neighbor.sublabel && neighbor.sublabel !== neighbor.label
                                    ? ` · ${neighbor.sublabel}`
                                    : ''}
                                </p>
                              </div>
                            </div>
                            <span className="shrink-0 rounded-md bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-semibold text-cyan-300">
                              {weight}×
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>

              {/* Lista clickeable de dedicatorias vinculadas */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Dedicatorias vinculadas
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    {linkedDedicatorias.length}
                  </span>
                </div>

                {linkedDedicatorias.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No hay dedicatorias asociadas para los filtros actuales.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {linkedDedicatorias.map((ded) => {
                      const snippet = ded.texto_motivo || ded.texto_intencion || ded.observaciones;
                      return (
                        <li key={ded.id_dedicatoria}>
                          <button
                            type="button"
                            onClick={() => handleOpenDedicatoria(ded)}
                            className="w-full rounded-xl border border-slate-800/90 bg-slate-900/60 p-3 text-left transition hover:border-cyan-500/60 hover:bg-slate-900 cursor-pointer"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-slate-100">
                                  {ded.nombre_cancion ?? `Canción #${ded.id_cancion}`}
                                </p>
                                <p className="truncate text-xs text-slate-400">
                                  {ded.artista ?? 'Artista desconocido'}
                                </p>
                              </div>
                              <span className="shrink-0 font-mono text-[11px] text-slate-500">
                                #{ded.id_dedicatoria}
                              </span>
                            </div>

                            <div className="mt-2 flex flex-wrap gap-1">
                              {ded.cod_vinculo && (
                                <Tag color="violet">
                                  {ded.etiquetas?.vinculo ?? ded.cod_vinculo}
                                </Tag>
                              )}
                              {ded.cod_motivo_principal && (
                                <Tag color="amber">
                                  {ded.etiquetas?.motivo_principal ?? ded.cod_motivo_principal}
                                </Tag>
                              )}
                              {ded.cod_intencion_principal && (
                                <Tag color="emerald">
                                  {ded.etiquetas?.intencion_principal ??
                                    ded.cod_intencion_principal}
                                </Tag>
                              )}
                              {ded.cod_correspondencia && (
                                <Tag color="slate">{ded.cod_correspondencia}</Tag>
                              )}
                            </div>

                            {snippet && (
                              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-300">
                                {snippet}
                              </p>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            </div>
          </>
        )}
      </aside>

      {!onSelectDedicatoria && (
        <DedicatoriaDetailModal
          dedicatoria={internalDedicatoria}
          onClose={() => setInternalDedicatoria(null)}
        />
      )}
    </>
  );
}

function MetricCard({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-800/90 bg-slate-900/70 px-3 py-2 text-center">
      <div className="font-mono text-base font-semibold text-white">{value}</div>
      <div className="text-[11px] text-slate-400">{label}</div>
    </div>
  );
}

const TAG_STYLES = {
  violet: 'border-violet-700/60 bg-violet-950/60 text-violet-200',
  amber: 'border-amber-700/60 bg-amber-950/60 text-amber-200',
  emerald: 'border-emerald-700/60 bg-emerald-950/60 text-emerald-200',
  slate: 'border-slate-700/80 bg-slate-800/80 text-slate-300',
};

function Tag({ color = 'slate', children }) {
  return (
    <span
      className={`inline-flex max-w-full truncate rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${
        TAG_STYLES[color] ?? TAG_STYLES.slate
      }`}
    >
      {children}
    </span>
  );
}
