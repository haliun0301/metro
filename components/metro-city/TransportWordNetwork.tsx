import { useEffect, useMemo, useRef, useState } from 'react';
import {
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
} from 'd3-force';
import type { SimulationLinkDatum, SimulationNodeDatum } from 'd3-force';

import {
  TRANSPORT_NETWORK_LINKS,
  TRANSPORT_NETWORK_NODES,
  type TransportNetworkNode,
  type TransportWordNetworkNode,
} from '../../data/metro-city/transportWordNetwork';

type Language = 'en' | 'zh';
type SimulationNode = TransportNetworkNode & SimulationNodeDatum;
type SimulationLink = (typeof TRANSPORT_NETWORK_LINKS)[number] & SimulationLinkDatum<SimulationNode>;
type PositionedNode = TransportNetworkNode & { x: number; y: number };
type PositionedLink = (typeof TRANSPORT_NETWORK_LINKS)[number] & {
  sourceNode: PositionedNode;
  targetNode: PositionedNode;
};

const desktopAnchors: Record<string, { x: number; y: number }> = {
  plane: { x: 0.27, y: 0.28 },
  bus: { x: 0.29, y: 0.75 },
  metro: { x: 0.58, y: 0.50 },
  car: { x: 0.80, y: 0.25 },
  ebike: { x: 0.80, y: 0.70 },
};

const cityComparisonAnchors: Record<string, { x: number; y: number }> = {
  plane: { x: 0.25, y: 0.28 },
  bus: { x: 0.27, y: 0.82 },
  metro: { x: 0.58, y: 0.50 },
  car: { x: 0.80, y: 0.28 },
  ebike: { x: 0.84, y: 0.82 },
};

const mobileAnchors: Record<string, { x: number; y: number }> = {
  plane: { x: 0.5, y: 0.1 },
  bus: { x: 0.5, y: 0.29 },
  metro: { x: 0.5, y: 0.5 },
  car: { x: 0.5, y: 0.71 },
  ebike: { x: 0.5, y: 0.9 },
};

const adjacentNodes = new Map<string, Set<string>>();
const modeLabelsById = new Map<string, { en: string; zh: string }>();
TRANSPORT_NETWORK_NODES.forEach((node) => {
  if (node.type === 'mode') modeLabelsById.set(node.modeId, node.label);
});

TRANSPORT_NETWORK_LINKS.forEach(({ source, target }) => {
  if (!adjacentNodes.has(source)) adjacentNodes.set(source, new Set());
  if (!adjacentNodes.has(target)) adjacentNodes.set(target, new Set());
  adjacentNodes.get(source)?.add(target);
  adjacentNodes.get(target)?.add(source);
});

function getWordCollisionRadius(node: TransportWordNetworkNode, language: Language, compact: boolean, narrow: boolean) {
  const fontSize = compact ? 10 : narrow ? 11 : 14;
  const padding = narrow ? 8 : 14;
  return Math.max(node.size + padding + 10, node.label[language].length * fontSize * 0.45 + node.size + padding + 10);
}

function getModeRadius(compact: boolean, narrow: boolean, cityComparison = false) {
  if (cityComparison) return compact ? 34 : narrow ? 42 : 58;
  return compact ? 28 : narrow ? 20 : 30;
}

function createCurve(source: PositionedNode, target: PositionedNode, index: number) {
  const deltaX = target.x - source.x;
  const deltaY = target.y - source.y;
  const distance = Math.max(1, Math.hypot(deltaX, deltaY));
  const normalX = -deltaY / distance;
  const normalY = deltaX / distance;
  const bend = (index % 2 === 0 ? 1 : -1) * Math.min(68, Math.max(18, distance * 0.14));
  const controlOneX = source.x + deltaX * 0.34 + normalX * bend;
  const controlOneY = source.y + deltaY * 0.34 + normalY * bend;
  const controlTwoX = source.x + deltaX * 0.66 + normalX * bend;
  const controlTwoY = source.y + deltaY * 0.66 + normalY * bend;

  return `M ${source.x} ${source.y} C ${controlOneX} ${controlOneY}, ${controlTwoX} ${controlTwoY}, ${target.x} ${target.y}`;
}

export default function TransportWordNetwork({
  language,
  nodeLabels,
  nodeImages,
  titleSafeZone,
  layoutPreset = 'transport',
}: {
  language: Language;
  nodeLabels?: Partial<Record<string, string>>;
  nodeImages?: Partial<Record<string, string>>;
  titleSafeZone?: { left?: number; right: number; top: number; bottom: number };
  layoutPreset?: 'transport' | 'city-comparison';
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1200);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [dragPositions, setDragPositions] = useState<Record<string, { x: number; y: number }>>({});
  const dragRef = useRef<{ nodeId: string; offsetX: number; offsetY: number } | null>(null);
  const dragPositionsRef = useRef<Record<string, { x: number; y: number }>>({});
  const dragFrameRef = useRef<number | null>(null);
  const didDragRef = useRef(false);
  const compact = width < 640;
  const narrow = width < 900;
  const height = compact ? Math.max(1500, width * 4) : Math.max(620, Math.min(900, width * 0.68));

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let resizeFrame = 0;
    const updateWidth = () => {
      if (resizeFrame) cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        const nextWidth = Math.round(container.getBoundingClientRect().width);
        if (nextWidth > 0) setWidth((current) => current === nextWidth ? current : nextWidth);
      });
    };
    const observer = new ResizeObserver(updateWidth);

    observer.observe(container);
    window.addEventListener('resize', updateWidth);
    updateWidth();

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateWidth);
      if (resizeFrame) cancelAnimationFrame(resizeFrame);
    };
  }, []);

  const layout = useMemo(() => {
    const anchors = compact
      ? mobileAnchors
      : layoutPreset === 'city-comparison'
        ? cityComparisonAnchors
        : desktopAnchors;
    const canvasPadding = compact ? 18 : Math.max(32, width * 0.055);
    const usableWidth = width - canvasPadding * 2;
    const usableHeight = height - canvasPadding * 2;
    const modePositions = new Map(
      Object.entries(anchors).map(([modeId, point]) => [
        modeId,
        { x: canvasPadding + point.x * usableWidth, y: canvasPadding + point.y * usableHeight },
      ]),
    );
    const wordTargets = new Map<string, { x: number; y: number }>();

    TRANSPORT_NETWORK_NODES.forEach((node) => {
      if (node.type !== 'word') return;
      const linkedPositions = node.modeIds
        .map((modeId) => modePositions.get(modeId))
        .filter((point): point is { x: number; y: number } => point !== undefined);
      if (!linkedPositions.length) return;
      wordTargets.set(node.id, {
        x: linkedPositions.reduce((sum, point) => sum + point.x, 0) / linkedPositions.length,
        y: linkedPositions.reduce((sum, point) => sum + point.y, 0) / linkedPositions.length,
      });
    });

    const nodes: SimulationNode[] = TRANSPORT_NETWORK_NODES.map((node, index) => {
      if (node.type === 'mode') {
        const anchor = modePositions.get(node.modeId) ?? { x: width / 2, y: height / 2 };
        return { ...node, x: anchor.x, y: anchor.y, fx: anchor.x, fy: anchor.y };
      }

      const target = wordTargets.get(node.id) ?? { x: width / 2, y: height / 2 };
      const angle = index * 2.399963;
      const spread = Math.sqrt(index % 12 + 1) * (compact ? 34 : narrow ? 24 : 42);
      return {
        ...node,
        x: target.x + Math.cos(angle) * spread,
        y: target.y + Math.sin(angle) * spread,
      };
    });
    const links: SimulationLink[] = TRANSPORT_NETWORK_LINKS.map((link) => ({ ...link }));
    const targetByNodeId = new Map<string, { x: number; y: number }>(wordTargets);
    const simulation = forceSimulation<SimulationNode>(nodes)
      .force('link', forceLink<SimulationNode, SimulationLink>(links)
        .id((node) => node.id)
        .distance(compact ? 90 : narrow ? 105 : 160)
        .strength(0.2))
      .force('charge', forceManyBody<SimulationNode>().strength((node) => node.type === 'mode' ? -100 : -36))
      .force('collide', forceCollide<SimulationNode>()
        .radius((node) => node.type === 'mode'
          ? getModeRadius(compact, narrow, layoutPreset === 'city-comparison') + 14
          : getWordCollisionRadius(node, language, compact, narrow))
        .strength(0.9)
        .iterations(2))
      .force('x', forceX<SimulationNode>((node) => node.type === 'mode'
        ? node.fx ?? width / 2
        : targetByNodeId.get(node.id)?.x ?? width / 2)
        .strength((node) => node.type === 'mode' ? 1 : 0.05))
      .force('y', forceY<SimulationNode>((node) => node.type === 'mode'
        ? node.fy ?? height / 2
        : targetByNodeId.get(node.id)?.y ?? height / 2)
        .strength((node) => node.type === 'mode' ? 1 : 0.05))
      .stop();

    for (let tick = 0; tick < 300; tick += 1) simulation.tick();

    const positionedNodes: PositionedNode[] = nodes.map((node) => {
      const radius = node.type === 'mode'
        ? getModeRadius(compact, narrow, layoutPreset === 'city-comparison')
        : getWordCollisionRadius(node, language, compact, narrow);
      let x = Math.max(radius + 8, Math.min(width - radius - 8, node.x ?? width / 2));
      let y = Math.max(radius + 8, Math.min(height - radius - 8, node.y ?? height / 2));

      // Keep the title readable without reducing the network canvas. The
      // exclusion zone mirrors the overlaid desktop title and lets nodes
      // settle naturally around it instead of forming a rigid left column.
      if (!compact && width >= 900) {
        const titleRight = Math.min(width * (titleSafeZone?.right ?? 0.42), titleSafeZone ? width : width * 0.42);
        const titleLeft = width * (titleSafeZone?.left ?? 0.1);
        const titleTop = height * (titleSafeZone?.top ?? 0.28);
        const titleBottom = height * (titleSafeZone?.bottom ?? 0.72);
        const overlapsTitle = x + radius > titleLeft
          && x - radius < titleRight
          && y + radius > titleTop
          && y - radius < titleBottom;

        if (overlapsTitle) {
          const pushLeft = x + radius - titleLeft;
          const pushRight = titleRight - (x - radius);
          const pushUp = y + radius - titleTop;
          const pushDown = titleBottom - (y - radius);
          const smallestPush = Math.min(pushLeft, pushRight, pushUp, pushDown);

          if (smallestPush === pushRight) x = titleRight + radius;
          else if (smallestPush === pushLeft) x = titleLeft - radius;
          else if (smallestPush === pushUp) y = titleTop - radius;
          else y = titleBottom + radius;
        }
      }

      return {
        ...node,
        x: Math.max(radius + 8, Math.min(width - radius - 8, x)),
        y: Math.max(radius + 8, Math.min(height - radius - 8, y)),
      };
    });
    const positionsById = new Map(positionedNodes.map((node) => [node.id, node]));
    const positionedLinks: PositionedLink[] = TRANSPORT_NETWORK_LINKS.map((link) => ({
      ...link,
      sourceNode: positionsById.get(link.source)!,
      targetNode: positionsById.get(link.target)!,
    }));

    return { nodes: positionedNodes, links: positionedLinks };
  }, [compact, height, language, layoutPreset, narrow, width]);

  const activeNodeId = hoveredNodeId ?? selectedNodeId;
  const connectedNodeIds = activeNodeId ? adjacentNodes.get(activeNodeId) : undefined;
  const displayNodes = layout.nodes.map((node) => ({ ...node, ...(dragPositions[node.id] ?? {}) }));
  const displayPositions = new Map(displayNodes.map((node) => [node.id, node]));
  const displayLinks = layout.links.map((link) => ({
    ...link,
    sourceNode: displayPositions.get(link.source) ?? link.sourceNode,
    targetNode: displayPositions.get(link.target) ?? link.targetNode,
  }));

  const getSvgPoint = (event: React.PointerEvent<SVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * width,
      y: ((event.clientY - rect.top) / rect.height) * height,
    };
  };

  const toggleSelection = (nodeId: string) => {
    setHoveredNodeId(null);
    setSelectedNodeId((current) => current === nodeId ? null : nodeId);
  };

  const networkLabel = language === 'zh'
    ? '交通方式与相关词语之间的互动关系网络'
    : 'Interactive network connecting transport modes and associated words';

  return (
    <figure ref={containerRef} className="w-full">
      <svg
        aria-label={networkLabel}
        className="block w-full"
        height={height}
        role="group"
        viewBox={`0 0 ${width} ${height}`}
        onPointerLeave={() => setHoveredNodeId(null)}
        onPointerMove={(event) => {
          if (!dragRef.current) return;
          didDragRef.current = true;
          const point = getSvgPoint(event);
          const nodeId = dragRef.current.nodeId;
          dragPositionsRef.current[nodeId] = {
            x: Math.max(12, Math.min(width - 12, point.x - dragRef.current.offsetX)),
            y: Math.max(12, Math.min(height - 12, point.y - dragRef.current.offsetY)),
          };
          if (dragFrameRef.current === null) {
            dragFrameRef.current = requestAnimationFrame(() => {
              dragFrameRef.current = null;
              setDragPositions({ ...dragPositionsRef.current });
            });
          }
        }}
        onPointerUp={() => {
          dragRef.current = null;
          setHoveredNodeId(null);
          setSelectedNodeId(null);
        }}
        onPointerCancel={() => {
          dragRef.current = null;
          setHoveredNodeId(null);
          setSelectedNodeId(null);
        }}
        style={{ touchAction: 'none' }}
      >
        <defs>
          {Object.entries(nodeImages ?? {}).map(([modeId]) => (
            <clipPath key={modeId} id={`city-image-clip-${modeId}`}>
              <circle r={getModeRadius(compact, narrow, layoutPreset === 'city-comparison')} />
            </clipPath>
          ))}
        </defs>
        <g aria-hidden="true" fill="none">
          {displayLinks.map((link, index) => {
            const isHighlighted = activeNodeId === null
              || link.source === activeNodeId
              || link.target === activeNodeId;

            return (
              <path
                key={link.id}
                d={createCurve(link.sourceNode, link.targetNode, index)}
                stroke={link.color}
                strokeLinecap="round"
                strokeWidth={activeNodeId && isHighlighted ? 2 : 1}
                style={{
                  opacity: activeNodeId === null ? 0.22 : isHighlighted ? 0.82 : 0.08,
                  transition: 'opacity 240ms ease, stroke-width 240ms ease',
                }}
              />
            );
          })}
        </g>

        {displayNodes.map((node) => {
          const isActive = node.id === activeNodeId;
          const isConnected = connectedNodeIds?.has(node.id) ?? false;
          const opacity = activeNodeId === null ? 0.88 : isActive || isConnected ? 1 : 0.2;
          const scale = isActive ? 1.12 : isConnected ? 1.04 : 1;
          const displayLabel = node.type === 'mode' ? nodeLabels?.[node.modeId] ?? node.label[language] : node.label[language];
          const ariaLabel = node.type === 'mode'
            ? `${displayLabel} transport mode`
            : `${node.label[language]}. ${language === 'zh' ? '相关交通方式：' : 'Connected modes: '}${node.modeIds
              .map((modeId) => modeLabelsById.get(modeId)?.[language] ?? modeId)
              .join(', ')}`;

          return (
            <g
              key={node.id}
              aria-label={ariaLabel}
              aria-pressed={selectedNodeId === node.id}
              className="group cursor-pointer outline-none focus:outline-none"
              role="button"
              tabIndex={0}
              transform={`translate(${node.x} ${node.y})`}
              style={{
                opacity,
                transition: 'opacity 240ms ease',
              }}
              onPointerEnter={() => setHoveredNodeId(node.id)}
              onPointerLeave={() => setHoveredNodeId(null)}
              onFocus={() => setHoveredNodeId(node.id)}
              onBlur={() => setHoveredNodeId(null)}
              onClick={() => {
                if (didDragRef.current) {
                  didDragRef.current = false;
                  return;
                }
                toggleSelection(node.id);
              }}
              onPointerDown={(event) => {
                event.preventDefault();
                didDragRef.current = false;
                dragRef.current = {
                  nodeId: node.id,
                  offsetX: 0,
                  offsetY: 0,
                };
                event.currentTarget.setPointerCapture(event.pointerId);
                event.stopPropagation();
              }}
              onPointerUp={(event) => {
                if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                  event.currentTarget.releasePointerCapture(event.pointerId);
                }
                dragRef.current = null;
                if (didDragRef.current) {
                  setHoveredNodeId(null);
                  setSelectedNodeId(null);
                }
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  toggleSelection(node.id);
                }
                if (event.key === 'Escape') {
                  setHoveredNodeId(null);
                  setSelectedNodeId(null);
                }
              }}
            >
              <g
                style={{
                  transform: `scale(${scale})`,
                  transformOrigin: '0 0',
                  transition: 'transform 240ms ease',
                }}
              >
                {node.type === 'mode' ? (
                  <>
                    <circle
                      r={getModeRadius(compact, narrow, layoutPreset === 'city-comparison') + 7}
                      fill="none"
                      stroke="var(--color-city)"
                      strokeWidth={2}
                      className="pointer-events-none opacity-0 transition-opacity group-focus-visible:opacity-100"
                    />
                    <circle
                      r={getModeRadius(compact, narrow, layoutPreset === 'city-comparison')}
                      fill="var(--color-canvas)"
                      stroke="var(--color-ink)"
                      strokeWidth={isActive ? 3 : 2}
                    />
                    {nodeImages?.[node.modeId] && (
                      <image
                        href={nodeImages[node.modeId]}
                        x={-getModeRadius(compact, narrow, layoutPreset === 'city-comparison')}
                        y={-getModeRadius(compact, narrow, layoutPreset === 'city-comparison')}
                        width={getModeRadius(compact, narrow, layoutPreset === 'city-comparison') * 2}
                        height={getModeRadius(compact, narrow, layoutPreset === 'city-comparison') * 2}
                        preserveAspectRatio="xMidYMid slice"
                        clipPath={`url(#city-image-clip-${node.modeId})`}
                        className="pointer-events-none"
                      />
                    )}
                    <text
                      fill="var(--color-ink)"
                      fontSize={compact ? 9 : narrow ? 10 : 13}
                      fontWeight="700"
                      letterSpacing="0.04em"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      {!nodeImages?.[node.modeId] && displayLabel.toUpperCase()}
                    </text>
                  </>
                ) : (
                  <>
                    <circle
                      r={node.size + 6}
                      fill="none"
                      stroke="var(--color-city)"
                      strokeWidth={1.5}
                      className="pointer-events-none opacity-0 transition-opacity group-focus-visible:opacity-100"
                    />
                    <circle
                      r={node.size}
                      fill={node.color}
                      stroke="var(--color-canvas)"
                      strokeWidth={2}
                    />
                    <text
                      y={node.size + (compact ? 16 : 19)}
                      fill={node.color}
                      fontSize={compact ? 10 : narrow ? 11 : 14}
                      fontWeight={isActive ? 700 : 500}
                      textAnchor="middle"
                      paintOrder="stroke"
                      stroke="var(--color-canvas)"
                      strokeLinejoin="round"
                      strokeWidth={3}
                    >
                      {node.label[language]}
                    </text>
                  </>
                )}
              </g>
            </g>
          );
        })}
      </svg>
      <figcaption className="sr-only">{networkLabel}</figcaption>
    </figure>
  );
}
