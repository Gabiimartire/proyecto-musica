import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { NODE_COLORS, NODE_TYPE_META, NODE_TYPES } from '../utils/buildGraphData.js';

const CANVAS_BG = '#060913';

function getEndpointId(endpoint) {
  return typeof endpoint === 'object' && endpoint !== null ? endpoint.id : endpoint;
}

function getNodeRadius(node) {
  const metric = Math.max(1, Number(node?.val) || Number(node?.degree) || 1);
  if (node?.type === NODE_TYPES.CANCION) {
    return Math.min(7, 4 + Math.sqrt(metric - 1) * 1.1);
  }
  return Math.min(13, 7 + Math.sqrt(metric - 1) * 1.6);
}

function truncateLabel(text, maxLength = 26) {
  if (!text) return '';
  return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}

export default function BrainGraphView({
  graphData,
  selectedNodeId = null,
  onSelectNode,
  focusNodeId = null,
  focusNonce = 0,
  className = '',
}) {
  const containerRef = useRef(null);
  const fgRef = useRef(null);
  const hasAutoFittedRef = useRef(false);

  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [hoverNodeId, setHoverNodeId] = useState(null);

  const nodes = graphData?.nodes ?? [];
  const links = graphData?.links ?? [];
  const adjacency = graphData?.adjacency;
  const nodeMap = graphData?.nodeMap;

  // Mantiene estable la referencia pasada a ForceGraph2D para no reiniciar la simulación en hover/selección.
  const fgData = useMemo(() => ({ nodes, links }), [nodes, links]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      const width = Math.max(0, Math.floor(rect.width));
      const height = Math.max(0, Math.floor(rect.height));
      setDimensions((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height }
      );
    };

    updateSize();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateSize);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  // Configura fuerzas más espaciadas en d3-force y reajusta cámara al cambiar los datos.
  useEffect(() => {
    hasAutoFittedRef.current = false;
    const fg = fgRef.current;
    if (!fg) return;
    fg.d3Force('charge')?.strength(-380);
    fg.d3Force('link')?.distance(110);
    fg.d3ReheatSimulation?.();
  }, [fgData, dimensions.width, dimensions.height]);

  // Permite enfocar/hacer zoom a un nodo específico (p.ej. desde el buscador).
  useEffect(() => {
    if (!focusNodeId || !fgRef.current) return;
    const targetNode = nodes.find((n) => n.id === focusNodeId);
    if (!targetNode || typeof targetNode.x !== 'number' || typeof targetNode.y !== 'number') {
      return;
    }
    fgRef.current.centerAt(targetNode.x, targetNode.y, 550);
    fgRef.current.zoom(2.6, 550);
  }, [focusNodeId, focusNonce, nodes]);

  const activeFocusId = selectedNodeId ?? hoverNodeId;

  const highlightedNodeIds = useMemo(() => {
    if (!activeFocusId) return null;
    const set = new Set([activeFocusId]);
    const neighbors = adjacency?.get(activeFocusId);
    if (neighbors) {
      for (const neighborId of neighbors) {
        set.add(neighborId);
      }
    }
    return set;
  }, [activeFocusId, adjacency]);

  const hoveredNode = useMemo(() => {
    if (!hoverNodeId) return null;
    return nodeMap?.get(hoverNodeId) ?? nodes.find((n) => n.id === hoverNodeId) ?? null;
  }, [hoverNodeId, nodeMap, nodes]);

  const handleCenterGraph = useCallback(() => {
    if (!fgRef.current) return;
    fgRef.current.zoomToFit(400, 60);
  }, []);

  const handleEngineStop = useCallback(() => {
    if (!hasAutoFittedRef.current && fgRef.current && nodes.length > 0) {
      hasAutoFittedRef.current = true;
      fgRef.current.zoomToFit(400, 60);
    }
  }, [nodes.length]);

  const handleNodeClick = useCallback(
    (node) => {
      if (!node) return;
      onSelectNode?.(node);
      if (fgRef.current && typeof node.x === 'number' && typeof node.y === 'number') {
        fgRef.current.centerAt(node.x, node.y, 450);
      }
    },
    [onSelectNode]
  );

  const handleBackgroundClick = useCallback(() => {
    if (selectedNodeId) {
      onSelectNode?.(null);
    }
  }, [onSelectNode, selectedNodeId]);

  const handleNodeHover = useCallback((node) => {
    setHoverNodeId(node ? node.id : null);
    if (containerRef.current) {
      containerRef.current.style.cursor = node ? 'pointer' : 'grab';
    }
  }, []);

  const isLinkHighlighted = useCallback(
    (link) => {
      if (!activeFocusId) return false;
      const sourceId = getEndpointId(link.source);
      const targetId = getEndpointId(link.target);
      return sourceId === activeFocusId || targetId === activeFocusId;
    },
    [activeFocusId]
  );

  const getLinkColor = useCallback(
    (link) => {
      if (!activeFocusId) {
        return 'rgba(148, 163, 184, 0.18)';
      }
      if (isLinkHighlighted(link)) {
        return 'rgba(226, 232, 240, 0.85)';
      }
      return 'rgba(71, 85, 105, 0.05)';
    },
    [activeFocusId, isLinkHighlighted]
  );

  const getLinkWidth = useCallback(
    (link) => {
      const base = Math.min(2.8, 0.45 + Math.sqrt(link.weight || 1) * 0.45);
      if (!activeFocusId) return base;
      return isLinkHighlighted(link) ? Math.max(1.4, base * 1.6) : 0.35;
    },
    [activeFocusId, isLinkHighlighted]
  );

  const getLinkParticles = useCallback(
    (link) => (activeFocusId && isLinkHighlighted(link) ? 2 : 0),
    [activeFocusId, isLinkHighlighted]
  );

  const drawNode = useCallback(
    (node, ctx, globalScale) => {
      if (typeof node.x !== 'number' || typeof node.y !== 'number') return;

      const radius = getNodeRadius(node);
      const isCategoryHub = node.type !== NODE_TYPES.CANCION;
      const isFocused = node.id === activeFocusId;
      const isSelected = node.id === selectedNodeId;
      const isHovered = node.id === hoverNodeId;
      const isNeighbor = highlightedNodeIds ? highlightedNodeIds.has(node.id) : false;
      const isSelectedNeighbor = Boolean(selectedNodeId && isNeighbor && !isSelected);
      const isDimmed = Boolean(highlightedNodeIds && !isNeighbor);
      const color = node.color || NODE_COLORS[node.type] || '#94a3b8';

      ctx.save();
      ctx.globalAlpha = isDimmed ? 0.14 : 1;

      // Halo exterior para nodos destacados.
      if (isFocused || isSelected || isHovered) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius + 4 / Math.sqrt(globalScale), 0, 2 * Math.PI, false);
        ctx.fillStyle = `${color}33`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(node.x, node.y, radius + 1.6 / Math.sqrt(globalScale), 0, 2 * Math.PI, false);
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 1.5 / globalScale;
        ctx.stroke();
      }

      // Círculo principal del nodo (con brillo sutil en hubs categoría).
      if (isCategoryHub && !isDimmed) {
        ctx.shadowColor = color;
        ctx.shadowBlur = isFocused || isSelected || isHovered ? 16 : 10;
      }

      ctx.beginPath();
      ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI, false);
      ctx.fillStyle = color;
      ctx.fill();

      // Restablece sombra antes de dibujar etiquetas.
      ctx.shadowBlur = 0;

      // Etiquetas inteligentes: solo en hover/selección, vecinos del seleccionado, categorías con zoom > 0.9 o cualquier nodo con zoom > 1.8.
      const showLabel =
        isHovered ||
        isSelected ||
        isSelectedNeighbor ||
        (isCategoryHub && globalScale > 0.9) ||
        globalScale > 1.8;

      if (showLabel && !isDimmed) {
        const fontSize = 11 / globalScale;
        const text = isSelected || isHovered ? node.label : truncateLabel(node.label, 24);
        ctx.font = `${isSelected || isHovered ? '600' : '500'} ${fontSize}px Inter, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';

        const textWidth = ctx.measureText(text).width;
        const padX = 2.5 / globalScale;
        const padY = 1 / globalScale;
        const labelY = node.y + radius + 2.5 / globalScale;

        ctx.fillStyle = 'rgba(10, 15, 28, 0.75)';
        ctx.fillRect(
          node.x - textWidth / 2 - padX,
          labelY - padY,
          textWidth + padX * 2,
          fontSize + padY * 2
        );

        ctx.fillStyle = isSelected || isHovered ? '#ffffff' : '#e2e8f0';
        ctx.fillText(text, node.x, labelY);
      }

      ctx.restore();
    },
    [activeFocusId, highlightedNodeIds, hoverNodeId, selectedNodeId]
  );

  const paintNodePointerArea = useCallback((node, color, ctx) => {
    if (typeof node.x !== 'number' || typeof node.y !== 'number') return;
    const radius = getNodeRadius(node) + 3;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI, false);
    ctx.fill();
  }, []);

  const legendEntries = useMemo(() => Object.entries(NODE_TYPE_META), []);

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full min-h-[480px] overflow-hidden bg-[#060913] select-none ${className}`}
    >
      {nodes.length === 0 ? (
        <div className="flex h-full min-h-[480px] flex-col items-center justify-center px-6 text-center text-slate-300">
          <p className="text-base font-medium text-slate-100">
            No hay nodos para mostrar con los filtros actuales.
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Activá al menos una capa o relajá los filtros para explorar la red de dedicatorias.
          </p>
        </div>
      ) : (
        dimensions.width > 0 &&
        dimensions.height > 0 && (
          <ForceGraph2D
            ref={fgRef}
            width={dimensions.width}
            height={dimensions.height}
            graphData={fgData}
            backgroundColor={CANVAS_BG}
            nodeRelSize={5}
            nodeCanvasObject={drawNode}
            nodePointerAreaPaint={paintNodePointerArea}
            linkColor={getLinkColor}
            linkWidth={getLinkWidth}
            linkDirectionalParticles={getLinkParticles}
            linkDirectionalParticleWidth={2.5}
            linkDirectionalParticleSpeed={0.006}
            onNodeClick={handleNodeClick}
            onNodeHover={handleNodeHover}
            onBackgroundClick={handleBackgroundClick}
            onEngineStop={handleEngineStop}
            cooldownTicks={150}
            d3VelocityDecay={0.32}
            enableNodeDrag
            enableZoomInteraction
            enablePanInteraction
          />
        )
      )}

      {/* Tooltip superior izquierdo al pasar el cursor */}
      {hoveredNode && (
        <div className="pointer-events-none absolute top-3 left-3 z-10 max-w-xs rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-2 text-xs text-slate-100 shadow-lg backdrop-blur">
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: hoveredNode.color }}
            />
            <span className="truncate font-semibold">{hoveredNode.label}</span>
          </div>
          <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
            <span>{NODE_TYPE_META[hoveredNode.type]?.shortLabel ?? hoveredNode.type}</span>
            <span>·</span>
            <span>{hoveredNode.degree ?? 0} conexiones</span>
            <span>·</span>
            <span>{hoveredNode.count ?? 0} dedicatorias</span>
          </div>
        </div>
      )}

      {/* Leyenda y métricas abajo a la izquierda */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-slate-800/90 bg-slate-950/80 px-3 py-1.5 text-[11px] text-slate-300 backdrop-blur">
        {legendEntries.map(([type, meta]) => (
          <span key={type} className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-2 w-2 rounded-full"
              style={{ backgroundColor: meta.color }}
            />
            <span>{meta.label}</span>
          </span>
        ))}
        <span className="text-slate-500">|</span>
        <span className="text-slate-400">
          {nodes.length} nodos · {links.length} enlaces
        </span>
      </div>

      {/* Botón de centrar vista abajo a la derecha */}
      {nodes.length > 0 && (
        <button
          type="button"
          onClick={handleCenterGraph}
          className="absolute right-3 bottom-3 z-10 inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-100 shadow-md backdrop-blur transition hover:border-cyan-400/70 hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-cyan-400/60"
          title="Centrar y ajustar el grafo a la pantalla"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5 text-cyan-400"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
          </svg>
          Centrar grafo
        </button>
      )}
    </div>
  );
}
