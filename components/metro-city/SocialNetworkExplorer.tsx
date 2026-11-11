import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import {
  CATEGORIES,
  DIMENSIONS,
  METRO_INTERACTION_LABELS,
  PERSON_PROFILES,
  SOCIAL_GROUP_RULES,
  type CategoryDef,
  type DimensionKey,
  type Language,
  type PersonProfile,
} from '../../data/metro-city/socialNetworkProfiles';

const WORLD_W = 1600;
const WORLD_H = 1000;
const METRO = { x: 800, y: 500 };
const TOKEN_R = 11;

const DIM_COLORS: Record<DimensionKey, string> = {
  job: '#6554D9',
  age: '#0787B4',
  location: '#16884F',
  socialGroup: '#E45A3C',
};

const DIM_ANCHORS: Record<DimensionKey, { x: number; y: number }> = {
  job: { x: 520, y: 330 },
  age: { x: 1080, y: 330 },
  location: { x: 520, y: 690 },
  socialGroup: { x: 1080, y: 690 },
};

const text = {
  metro: { en: 'SHENZHEN METRO', zh: '深圳地铁' },
  search: { en: 'Search profiles or categories', zh: '搜索受访者或类别' },
  connections: { en: 'Connections', zh: '连线' },
  logic: { en: 'Across dimensions', zh: '跨维度逻辑' },
  and: { en: 'AND', zh: '且' },
  or: { en: 'OR', zh: '或' },
  reset: { en: 'Reset', zh: '重置' },
  clear: { en: 'Clear all', zh: '清除全部' },
  matching: { en: 'matching profiles', zh: '位匹配的受访者' },
  profiles: { en: 'profiles', zh: '位受访者' },
  hint: {
    en: 'Hover to trace relationships across dimensions. Click a category to lock it; select several to combine them. Ctrl/⌘ + scroll to zoom, drag to pan.',
    zh: '悬停查看跨维度关系；点击类别可锁定，并可多选组合。Ctrl/⌘ + 滚轮缩放，拖动平移。',
  },
  metroInteractions: { en: 'Metro interactions', zh: '地铁使用情况' },
  notAvailable: { en: 'Not yet available in the dataset.', zh: '数据集中暂无此信息。' },
  related: { en: 'Related categories', zh: '相关类别' },
  openProfile: { en: 'Open full story →', zh: '阅读完整故事 →' },
  born: { en: 'Shenzhen-born', zh: '深圳出生' },
  moved: { en: 'Moved to Shenzhen', zh: '迁入深圳' },
  placeholder: { en: 'placeholder', zh: '占位' },
  birthYear: { en: 'Born', zh: '出生' },
  noMatch: { en: 'No profile matches this combination.', zh: '没有受访者符合该组合。' },
  zoomIn: { en: 'Zoom in', zh: '放大' },
  zoomOut: { en: 'Zoom out', zh: '缩小' },
  close: { en: 'Close', zh: '关闭' },
} as const;

type Hover =
  | { type: 'dim'; id: DimensionKey }
  | { type: 'cat'; id: string }
  | { type: 'person'; id: string }
  | null;
type Selection = Record<DimensionKey, string[]>;
type View = { k: number; x: number; y: number };

const emptySelection: Selection = { job: [], age: [], location: [], socialGroup: [] };

function hashOf(value: string) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) h = Math.imul(h ^ value.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967295;
}

function curve(x1: number, y1: number, x2: number, y2: number, bend: number) {
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend;
  const my = (y1 + y2) / 2 + (x2 - x1) * bend;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

type Rect = { x1: number; y1: number; x2: number; y2: number };
type CatNode = CategoryDef & { x: number; y: number; anchor: 'start' | 'end'; path: string; count: number };
type PersonNode = { person: PersonProfile; x: number; y: number; edges: Array<{ cat: string; dim: DimensionKey; d: string }> };

function buildLayout() {
  const random = (() => {
    let value = 20260511;
    return () => {
      value = (value * 1664525 + 1013904223) % 4294967296;
      return value / 4294967296;
    };
  })();

  const cats: CatNode[] = [];
  const obstacles: Rect[] = [
    { x1: METRO.x - 90, y1: METRO.y - 30, x2: METRO.x + 90, y2: METRO.y + 30 },
  ];

  DIMENSIONS.forEach((dim) => {
    const anchor = DIM_ANCHORS[dim.key];
    obstacles.push({ x1: anchor.x - 70, y1: anchor.y - 24, x2: anchor.x + 70, y2: anchor.y + 24 });
    const own = CATEGORIES.filter((c) => c.dimension === dim.key);
    const base = Math.atan2(anchor.y - METRO.y, anchor.x - METRO.x);
    own.forEach((cat, index) => {
      const t = own.length === 1 ? 0.5 : index / (own.length - 1);
      const angle = base + (t - 0.5) * Math.PI * 1.25;
      const radius = 190 + (index % 2) * 34;
      const x = anchor.x + Math.cos(angle) * radius;
      const y = anchor.y + Math.sin(angle) * radius;
      const anchorSide = Math.cos(angle) >= 0 ? 'start' : 'end';
      const width = cat.label.en.length * 8 + 40;
      obstacles.push(
        anchorSide === 'start'
          ? { x1: x - 8, y1: y - 14, x2: x + width, y2: y + 14 }
          : { x1: x - width, y1: y - 14, x2: x + 8, y2: y + 14 },
      );
      cats.push({
        ...cat,
        x,
        y,
        anchor: anchorSide,
        path: curve(anchor.x, anchor.y, x, y, (random() - 0.5) * 0.35),
        count: PERSON_PROFILES.filter((p) => p[cat.dimension] === cat.id).length,
      });
    });
  });
  const catById = new Map(cats.map((c) => [c.id, c]));

  const nodes = PERSON_PROFILES.map((person) => {
    const own = DIMENSIONS.map((d) => catById.get(person[d.key])).filter((c): c is CatNode => Boolean(c));
    const cx = own.reduce((s, c) => s + c.x, 0) / own.length;
    const cy = own.reduce((s, c) => s + c.y, 0) / own.length;
    return { person, own, x: cx + (random() - 0.5) * 700, y: cy + (random() - 0.5) * 600, cx, cy };
  });

  for (let step = 0; step < 700; step += 1) {
    const cooling = 1 - step / 700;
    nodes.forEach((node, i) => {
      node.x += (node.cx - node.x) * 0.0016 * cooling;
      node.y += (node.cy - node.y) * 0.0016 * cooling;
      for (let j = i + 1; j < nodes.length; j += 1) {
        const other = nodes[j];
        const dx = other.x - node.x || 0.01;
        const dy = other.y - node.y || 0.01;
        const distance = Math.hypot(dx, dy);
        const gap = 58;
        if (distance >= gap) continue;
        const push = (gap - distance) / 2;
        node.x -= (dx / distance) * push;
        node.y -= (dy / distance) * push;
        other.x += (dx / distance) * push;
        other.y += (dy / distance) * push;
      }
      obstacles.forEach((rect) => {
        const pad = TOKEN_R + 14;
        const ex = { x1: rect.x1 - pad, y1: rect.y1 - pad, x2: rect.x2 + pad, y2: rect.y2 + pad };
        if (node.x > ex.x1 && node.x < ex.x2 && node.y > ex.y1 && node.y < ex.y2) {
          const options: Array<[number, 'l' | 'r' | 't' | 'b']> = [
            [node.x - ex.x1, 'l'],
            [ex.x2 - node.x, 'r'],
            [node.y - ex.y1, 't'],
            [ex.y2 - node.y, 'b'],
          ];
          const [, side] = options.reduce((best, item) => (item[0] < best[0] ? item : best));
          if (side === 'l') node.x = ex.x1;
          else if (side === 'r') node.x = ex.x2;
          else if (side === 't') node.y = ex.y1;
          else node.y = ex.y2;
        }
      });
      node.x = Math.min(WORLD_W - 50, Math.max(50, node.x));
      node.y = Math.min(WORLD_H - 50, Math.max(50, node.y));
    });
  }

  const people: PersonNode[] = nodes.map((node) => ({
    person: node.person,
    x: node.x,
    y: node.y,
    edges: node.own.map((cat) => ({
      cat: cat.id,
      dim: cat.dimension,
      d: curve(node.x, node.y, cat.x, cat.y, (hashOf(node.person.id + cat.id) - 0.5) * 0.55),
    })),
  }));

  const dimLinks = DIMENSIONS.map((dim) => ({
    dim: dim.key,
    d: curve(METRO.x, METRO.y, DIM_ANCHORS[dim.key].x, DIM_ANCHORS[dim.key].y, 0.06),
  }));

  return { cats, people, dimLinks, catById };
}

function ageLabel(person: PersonProfile) {
  return person.age;
}

export default function SocialNetworkExplorer({ language }: { language: Language }) {
  const layout = useMemo(buildLayout, []);
  const frameRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>({ k: 1, x: 0, y: 0 });
  const [hover, setHover] = useState<Hover>(null);
  const [selected, setSelected] = useState<Selection>(emptySelection);
  const [mode, setMode] = useState<'AND' | 'OR'>('AND');
  const [focusDim, setFocusDim] = useState<DimensionKey | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const [showLines, setShowLines] = useState(true);
  const [query, setQuery] = useState('');
  const panRef = useRef<{ x: number; y: number; vx: number; vy: number; moved: boolean } | null>(null);

  const fitView = useCallback((): View => {
    const frame = frameRef.current;
    if (!frame) return { k: 1, x: 0, y: 0 };
    const topInset = 52;
    const availH = frame.clientHeight - topInset;
    const k = Math.min(frame.clientWidth / WORLD_W, availH / WORLD_H);
    return { k, x: (frame.clientWidth - WORLD_W * k) / 2, y: topInset + (availH - WORLD_H * k) / 2 };
  }, []);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return undefined;
    setView(fitView());
    const observer = new ResizeObserver(() => setView(fitView()));
    observer.observe(frame);
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      const rect = frame.getBoundingClientRect();
      const px = event.clientX - rect.left;
      const py = event.clientY - rect.top;
      const factor = Math.exp(-event.deltaY * 0.01);
      setView((v) => {
        const k = Math.min(4, Math.max(0.35, v.k * factor));
        return { k, x: px - ((px - v.x) / v.k) * k, y: py - ((py - v.y) / v.k) * k };
      });
    };
    frame.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      observer.disconnect();
      frame.removeEventListener('wheel', onWheel);
    };
  }, [fitView]);

  const zoomBy = (factor: number) => {
    const frame = frameRef.current;
    if (!frame) return;
    const px = frame.clientWidth / 2;
    const py = frame.clientHeight / 2;
    setView((v) => {
      const k = Math.min(4, Math.max(0.35, v.k * factor));
      return { k, x: px - ((px - v.x) / v.k) * k, y: py - ((py - v.y) / v.k) * k };
    });
  };

  const hasSelection = DIMENSIONS.some((d) => selected[d.key].length > 0);

  const matchesSelection = useCallback(
    (person: PersonProfile) => {
      const results = DIMENSIONS.filter((d) => selected[d.key].length > 0).map((d) => selected[d.key].includes(person[d.key]));
      if (results.length === 0) return true;
      return mode === 'AND' ? results.every(Boolean) : results.some(Boolean);
    },
    [selected, mode],
  );

  const matching = useMemo(
    () => (hasSelection ? PERSON_PROFILES.filter(matchesSelection) : PERSON_PROFILES),
    [hasSelection, matchesSelection],
  );

  const focus: Hover = hover ?? (pinned ? { type: 'person', id: pinned } : null);

  const active = useMemo(() => {
    const catsOf = (people: PersonProfile[]) => {
      const set = new Set<string>();
      people.forEach((p) => DIMENSIONS.forEach((d) => set.add(p[d.key])));
      return set;
    };
    if (focus?.type === 'person') {
      const person = PERSON_PROFILES.find((p) => p.id === focus.id);
      return person ? { people: new Set([person.id]), cats: catsOf([person]) } : null;
    }
    if (focus?.type === 'cat') {
      const cat = layout.catById.get(focus.id);
      const people = cat ? PERSON_PROFILES.filter((p) => p[cat.dimension] === cat.id) : [];
      const cats = catsOf(people);
      return { people: new Set(people.map((p) => p.id)), cats };
    }
    const dim = focus?.type === 'dim' ? focus.id : !hover && !hasSelection ? focusDim : null;
    if (dim) {
      return {
        people: new Set(PERSON_PROFILES.map((p) => p.id)),
        cats: new Set(CATEGORIES.filter((c) => c.dimension === dim).map((c) => c.id)),
      };
    }
    if (hasSelection) {
      const cats = catsOf(matching);
      DIMENSIONS.forEach((d) => selected[d.key].forEach((id) => cats.add(id)));
      return { people: new Set(matching.map((p) => p.id)), cats };
    }
    return null;
  }, [focus, hover, hasSelection, focusDim, matching, selected, layout]);

  const toggleCategory = (cat: CategoryDef) => {
    setPinned(null);
    setSelected((current) => {
      const list = current[cat.dimension];
      return { ...current, [cat.dimension]: list.includes(cat.id) ? list.filter((id) => id !== cat.id) : [...list, cat.id] };
    });
  };

  const resetAll = () => {
    setSelected(emptySelection);
    setFocusDim(null);
    setPinned(null);
    setHover(null);
    setQuery('');
    setView(fitView());
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const catHits = CATEGORIES.filter((c) => c.id.toLowerCase().includes(q) || c.label.en.toLowerCase().includes(q) || c.label.zh.includes(q)).map(
      (c) => ({ kind: 'cat' as const, cat: c }),
    );
    const personHits = PERSON_PROFILES.filter(
      (p) => p.id.toLowerCase().includes(q) || p.nickname.toLowerCase().includes(q) || p.name.toLowerCase().includes(q) || p.occupation.toLowerCase().includes(q),
    ).map((p) => ({ kind: 'person' as const, person: p }));
    return [...catHits, ...personHits].slice(0, 7);
  }, [query]);

  const dimLabel = (key: DimensionKey) => DIMENSIONS.find((d) => d.key === key)!.label[language];
  const pinnedPerson = pinned ? PERSON_PROFILES.find((p) => p.id === pinned) : undefined;
  const hoveredCat = hover?.type === 'cat' ? layout.catById.get(hover.id) : undefined;
  const hoveredPerson = hover?.type === 'person' ? layout.people.find((p) => p.person.id === hover.id) : undefined;
  const tipPos = hoveredCat
    ? { x: hoveredCat.x, y: hoveredCat.y }
    : hoveredPerson
      ? { x: hoveredPerson.x, y: hoveredPerson.y }
      : null;

  const breakdown = (people: PersonProfile[]) =>
    DIMENSIONS.map((d) => ({
      dim: d.key,
      items: CATEGORIES.filter((c) => c.dimension === d.key)
        .map((c) => ({ cat: c, count: people.filter((p) => p[d.key] === c.id).length }))
        .filter((item) => item.count > 0),
    }));

  const metroSummary = (people: PersonProfile[]) => {
    const counts = new Map<string, number>();
    people.forEach((p) => p.metroInteractions?.forEach((i) => counts.set(i, (counts.get(i) ?? 0) + 1)));
    return [...counts.entries()];
  };

  const renderMetro = (people: PersonProfile[]) => {
    const summary = metroSummary(people);
    return (
      <div className="mt-4 border-t border-[var(--color-hairline)] pt-3">
        <p className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">{text.metroInteractions[language]}</p>
        {summary.length === 0 ? (
          <p className="mt-1.5 text-xs text-[var(--color-text-faint)]">{text.notAvailable[language]}</p>
        ) : (
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {summary.map(([key, count]) => (
              <li key={key} className="border border-[var(--color-hairline)] px-1.5 py-0.5 text-xs">
                {(METRO_INTERACTION_LABELS[key]?.[language] ?? key)} · {count}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  const chip = (cat: CategoryDef, count?: number) => {
    const on = selected[cat.dimension].includes(cat.id);
    return (
      <button
        key={cat.id}
        type="button"
        onClick={() => toggleCategory(cat)}
        className="border px-1.5 py-0.5 text-xs transition hover:bg-[var(--color-canvas)]"
        style={{ borderColor: DIM_COLORS[cat.dimension], background: on ? `${DIM_COLORS[cat.dimension]}22` : 'transparent' }}
      >
        {cat.label[language]}
        {count !== undefined && <span className="ml-1 text-[var(--color-text-muted)]">{count}</span>}
        {on && <span aria-hidden="true"> ×</span>}
      </button>
    );
  };

  const edgeStyle = (personId: string, catId: string, dim: DimensionKey) => {
    if (!active) {
      return { stroke: '#8d9a97', opacity: showLines ? 0.2 : 0, width: 0.7, dash: undefined as string | undefined };
    }
    const personOn = active.people.has(personId);
    if (personOn && active.cats.has(catId)) return { stroke: DIM_COLORS[dim], opacity: 0.85, width: 1.3, dash: undefined };
    if (personOn) return { stroke: '#8d9a97', opacity: 0.28, width: 0.8, dash: '3 4' };
    return { stroke: '#8d9a97', opacity: 0.05, width: 0.6, dash: undefined };
  };

  return (
    <div
      ref={frameRef}
      className="relative h-[calc(100dvh-7rem)] min-h-[640px] w-full select-none overflow-hidden border border-[var(--color-hairline)]"
      style={{ background: 'color-mix(in srgb, var(--color-city) 4%, var(--color-canvas))' }}
    >
      <svg
        className="absolute inset-0 h-full w-full touch-none"
        role="group"
        aria-label={language === 'zh' ? '受访者与职业、年龄、居住地和社会群体的关系网络' : 'Network of interviewees by job, age, location and social group'}
      >
        <rect
          width="100%"
          height="100%"
          fill="transparent"
          className="cursor-grab active:cursor-grabbing"
          onPointerDown={(event) => {
            panRef.current = { x: event.clientX, y: event.clientY, vx: view.x, vy: view.y, moved: false };
            (event.target as Element).setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            const pan = panRef.current;
            if (!pan) return;
            const dx = event.clientX - pan.x;
            const dy = event.clientY - pan.y;
            if (Math.abs(dx) + Math.abs(dy) > 3) pan.moved = true;
            setView((v) => ({ ...v, x: pan.vx + dx, y: pan.vy + dy }));
          }}
          onPointerUp={() => {
            if (panRef.current && !panRef.current.moved) {
              setPinned(null);
              setFocusDim(null);
            }
            panRef.current = null;
          }}
        />
        <defs>
          <clipPath id="social-token-clip" clipPathUnits="objectBoundingBox">
            <circle cx="0.5" cy="0.5" r="0.5" />
          </clipPath>
        </defs>
        <g transform={`translate(${view.x} ${view.y}) scale(${view.k})`}>
          <g fill="none" strokeLinecap="round" pointerEvents="none">
            {layout.dimLinks.map((link) => (
              <path
                key={link.dim}
                d={link.d}
                stroke={DIM_COLORS[link.dim]}
                strokeWidth={1.4}
                style={{ opacity: !active || [...active.cats].some((c) => layout.catById.get(c)?.dimension === link.dim) ? 0.7 : 0.12, transition: 'opacity 240ms ease' }}
              />
            ))}
            {layout.cats.map((cat) => (
              <path
                key={`cl-${cat.id}`}
                d={cat.path}
                stroke={active?.cats.has(cat.id) ? DIM_COLORS[cat.dimension] : '#8d9a97'}
                strokeWidth={1}
                style={{ opacity: !active ? 0.45 : active.cats.has(cat.id) ? 0.9 : 0.08, transition: 'opacity 240ms ease' }}
              />
            ))}
            {layout.people.flatMap((node) =>
              node.edges.map((edge) => {
                const style = edgeStyle(node.person.id, edge.cat, edge.dim);
                return (
                  <path
                    key={`${node.person.id}-${edge.cat}`}
                    d={edge.d}
                    stroke={style.stroke}
                    strokeWidth={style.width}
                    strokeDasharray={style.dash}
                    style={{ opacity: style.opacity, transition: 'opacity 240ms ease, stroke 240ms ease' }}
                  />
                );
              }),
            )}
          </g>

          {layout.cats.map((cat) => {
            const on = !active || active.cats.has(cat.id);
            const selectedOn = selected[cat.dimension].includes(cat.id);
            const side = cat.anchor === 'start' ? 1 : -1;
            return (
              <g
                key={cat.id}
                role="button"
                tabIndex={0}
                aria-pressed={selectedOn}
                aria-label={`${cat.label[language]}, ${cat.count}`}
                className="cursor-pointer outline-none"
                style={{ opacity: on ? 1 : 0.22, transition: 'opacity 240ms ease' }}
                onPointerEnter={() => setHover({ type: 'cat', id: cat.id })}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover({ type: 'cat', id: cat.id })}
                onBlur={() => setHover(null)}
                onClick={() => toggleCategory(cat)}
                onKeyDown={(event) => (event.key === 'Enter' || event.key === ' ') && toggleCategory(cat)}
              >
                <rect x={cat.x - 140 * (side < 0 ? 1 : 0)} y={cat.y - 16} width={150} height={32} fill="transparent" />
                <rect
                  x={cat.x - 5}
                  y={cat.y - 5}
                  width={10}
                  height={10}
                  fill={selectedOn ? DIM_COLORS[cat.dimension] : 'var(--color-canvas)'}
                  stroke={DIM_COLORS[cat.dimension]}
                  strokeWidth={1.6}
                />
                <text
                  x={cat.x + side * 14}
                  y={cat.y + 4}
                  textAnchor={cat.anchor}
                  fontSize={13}
                  fontWeight={selectedOn ? 700 : 600}
                  fill="var(--color-ink)"
                  paintOrder="stroke"
                  stroke="var(--color-canvas)"
                  strokeWidth={4}
                  strokeLinejoin="round"
                >
                  {cat.label[language]}
                  <tspan fill="var(--color-text-muted)" fontWeight={400} dx={6}>
                    {cat.count}
                  </tspan>
                </text>
              </g>
            );
          })}

          {layout.people.map((node) => {
            const on = !active || active.people.has(node.person.id);
            const isHover = hover?.type === 'person' && hover.id === node.person.id;
            const isPinned = pinned === node.person.id;
            const accent = DIM_COLORS.job;
            const initial = (node.person.nickname || node.person.id).trim().slice(0, 1);
            return (
              <g
                key={node.person.id}
                role="button"
                tabIndex={0}
                aria-label={`${node.person.nickname} · ${node.person.occupation}`}
                className="cursor-pointer outline-none"
                style={{ transform: `translate(${node.x}px, ${node.y}px)`, opacity: on ? 1 : 0.18, transition: 'opacity 240ms ease' }}
                onPointerEnter={() => setHover({ type: 'person', id: node.person.id })}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover({ type: 'person', id: node.person.id })}
                onBlur={() => setHover(null)}
                onClick={() => setPinned(isPinned ? null : node.person.id)}
                onKeyDown={(event) => (event.key === 'Enter' || event.key === ' ') && setPinned(isPinned ? null : node.person.id)}
              >
                <circle
                  r={isHover || isPinned ? TOKEN_R + 5 : TOKEN_R}
                  fill="var(--color-canvas)"
                  stroke={isHover || isPinned || (active && on) ? 'var(--color-ink)' : '#8d9a97'}
                  strokeWidth={isPinned ? 2.4 : 1.5}
                  style={{ transition: 'r 160ms ease, stroke 200ms ease' }}
                />
                {node.person.image ? (
                  <image
                    href={node.person.image}
                    x={-TOKEN_R}
                    y={-TOKEN_R}
                    width={TOKEN_R * 2}
                    height={TOKEN_R * 2}
                    clipPath="url(#social-token-clip)"
                    preserveAspectRatio="xMidYMid slice"
                  />
                ) : (
                  <text textAnchor="middle" y={4} fontSize={11} fontWeight={600} fill={active && on ? accent : '#5d6b68'} pointerEvents="none">
                    {initial}
                  </text>
                )}
              </g>
            );
          })}

          <g
            role="button"
            tabIndex={0}
            aria-label={text.metro[language]}
            className="cursor-pointer outline-none"
            onClick={() => {
              setPinned(null);
              setFocusDim(null);
              setSelected(emptySelection);
            }}
          >
            <rect x={METRO.x - 80} y={METRO.y - 20} width={160} height={40} fill="var(--color-ink)" />
            <text x={METRO.x} y={METRO.y + 4.5} textAnchor="middle" fontSize={12} fontWeight={700} letterSpacing="0.1em" fill="var(--color-canvas)">
              {text.metro[language]}
            </text>
          </g>

          {DIMENSIONS.map((dim) => {
            const a = DIM_ANCHORS[dim.key];
            const on = !active || [...active.cats].some((c) => layout.catById.get(c)?.dimension === dim.key);
            const isFocus = focusDim === dim.key || (hover?.type === 'dim' && hover.id === dim.key);
            return (
              <g
                key={dim.key}
                role="button"
                tabIndex={0}
                aria-pressed={focusDim === dim.key}
                aria-label={dim.label[language]}
                className="cursor-pointer outline-none"
                style={{ opacity: on ? 1 : 0.3, transition: 'opacity 240ms ease' }}
                onPointerEnter={() => setHover({ type: 'dim', id: dim.key })}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setHover({ type: 'dim', id: dim.key })}
                onBlur={() => setHover(null)}
                onClick={() => {
                  setPinned(null);
                  setFocusDim(focusDim === dim.key ? null : dim.key);
                }}
                onKeyDown={(event) => (event.key === 'Enter' || event.key === ' ') && setFocusDim(focusDim === dim.key ? null : dim.key)}
              >
                <rect
                  x={a.x - 56}
                  y={a.y - 15}
                  width={112}
                  height={30}
                  fill={DIM_COLORS[dim.key]}
                  fillOpacity={isFocus ? 0.38 : 0.2}
                  stroke={DIM_COLORS[dim.key]}
                  strokeWidth={isFocus ? 2.2 : 1.4}
                />
                <text x={a.x} y={a.y + 4.5} textAnchor="middle" fontSize={12} fontWeight={700} letterSpacing="0.08em" fill="var(--color-ink)">
                  {dim.label[language]}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      {tipPos && (hoveredCat || hoveredPerson) && (
        <div
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full border border-[var(--color-hairline)] bg-[var(--color-canvas)] px-2 py-1 text-xs"
          style={{ left: tipPos.x * view.k + view.x, top: tipPos.y * view.k + view.y - 22 }}
        >
          {hoveredCat && (
            <>
              <span className="font-semibold">{hoveredCat.label[language]}</span>
              <span className="text-[var(--color-text-muted)]"> · {hoveredCat.count} {text.profiles[language]}</span>
            </>
          )}
          {hoveredPerson && (
            <>
              <span className="font-semibold">{hoveredPerson.person.nickname}</span>
              <span className="text-[var(--color-text-muted)]">
                {' '}· {hoveredPerson.person.occupation} · {ageLabel(hoveredPerson.person)} · {hoveredPerson.person.location}
              </span>
            </>
          )}
        </div>
      )}

      <aside className="absolute left-3 top-3 z-10 flex max-w-[calc(100%-20rem)] flex-wrap items-center gap-2 text-xs">
        <ul className="flex gap-1">
          {DIMENSIONS.map((dim) => (
            <li key={dim.key}>
              <button
                type="button"
                onClick={() => setFocusDim(focusDim === dim.key ? null : dim.key)}
                className="block border px-2 py-1 text-center text-[0.6rem] font-bold tracking-[0.08em]"
                style={{ borderColor: DIM_COLORS[dim.key], background: `${DIM_COLORS[dim.key]}${focusDim === dim.key ? '44' : '22'}` }}
              >
                {dim.label[language]}
              </button>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-1.5">
          <span className="text-[var(--color-text-muted)]">{text.logic[language]}</span>
          <span role="group" className="flex border border-[var(--color-hairline)]">
            {(['AND', 'OR'] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={mode === value}
                onClick={() => setMode(value)}
                className={`px-1.5 py-0.5 text-[0.65rem] font-bold ${mode === value ? 'bg-[var(--color-ink)] text-[var(--color-canvas)]' : ''}`}
              >
                {value === 'AND' ? text.and[language] : text.or[language]}
              </button>
            ))}
          </span>
        </div>
        <label className="flex items-center gap-1.5">
          <span className="text-[var(--color-text-muted)]">{text.connections[language]}</span>
          <input type="checkbox" checked={showLines} onChange={(event) => setShowLines(event.target.checked)} />
        </label>
        <div className="relative w-32">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={text.search[language]}
            aria-label={text.search[language]}
            className="w-full border border-[var(--color-hairline)] bg-transparent px-1.5 py-1 text-xs outline-none focus:border-[var(--color-city)]"
          />
          {results.length > 0 && (
            <ul className="absolute left-0 right-0 top-full z-30 border border-t-0 border-[var(--color-hairline)] bg-[var(--color-canvas)]">
              {results.map((result) => (
                <li key={result.kind === 'cat' ? `c-${result.cat.id}` : `p-${result.person.id}`}>
                  <button
                    type="button"
                    className="block w-full px-1.5 py-1 text-left hover:bg-[var(--color-hairline)]/40"
                    onClick={() => {
                      if (result.kind === 'cat') toggleCategory(result.cat);
                      else setPinned(result.person.id);
                      setQuery('');
                    }}
                  >
                    {result.kind === 'cat' ? (
                      <>
                        <span style={{ color: DIM_COLORS[result.cat.dimension] }}>■ </span>
                        {result.cat.label[language]}
                      </>
                    ) : (
                      <>
                        {result.person.nickname} <span className="text-[var(--color-text-muted)]">{result.person.id}</span>
                      </>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <button type="button" onClick={resetAll} className="w-auto border border-[var(--color-hairline)] px-2 py-1 text-[0.6rem] font-semibold uppercase tracking-[0.08em] hover:border-[var(--color-city)]">
          {text.reset[language]}
        </button>
      </aside>

      <section
        aria-live="polite"
        className="absolute right-3 top-3 z-10 max-h-[calc(100%-1.5rem)] w-72 overflow-y-auto border border-[var(--color-hairline)] bg-[var(--color-canvas)]/92 p-3 text-xs backdrop-blur-sm"
      >
        {pinnedPerson ? (
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-sm font-semibold">{pinnedPerson.nickname}</p>
                <p className="text-[var(--color-text-muted)]">{pinnedPerson.id}</p>
              </div>
              <button type="button" aria-label={text.close[language]} onClick={() => setPinned(null)} className="px-1 text-base leading-none">×</button>
            </div>
            <dl className="mt-3 grid grid-cols-[5.5rem_1fr] gap-x-2 gap-y-1.5">
              <dt className="text-[var(--color-text-muted)]">{dimLabel('job')}</dt>
              <dd>{pinnedPerson.occupation} <span className="text-[var(--color-text-muted)]">→ {pinnedPerson.job}</span></dd>
              <dt className="text-[var(--color-text-muted)]">{dimLabel('age')}</dt>
              <dd>{pinnedPerson.age}{pinnedPerson.yearOfBirth ? ` · ${text.birthYear[language]} ${pinnedPerson.yearOfBirth}` : ''}</dd>
              <dt className="text-[var(--color-text-muted)]">{dimLabel('location')}</dt>
              <dd>{pinnedPerson.location} <span className="text-[var(--color-text-faint)]">({text.placeholder[language]})</span></dd>
              <dt className="text-[var(--color-text-muted)]">{dimLabel('socialGroup')}</dt>
              <dd>{pinnedPerson.socialGroup}</dd>
              <dt className="text-[var(--color-text-muted)]">{text.born[language].split(' ')[0]}</dt>
              <dd>{pinnedPerson.shenzhenBorn === null ? '—' : pinnedPerson.shenzhenBorn ? text.born[language] : text.moved[language]}</dd>
            </dl>
            {renderMetro([pinnedPerson])}
            <Link to={`/people/${pinnedPerson.id}`} className="mt-3 inline-block font-semibold text-[var(--color-city)] underline underline-offset-4">
              {text.openProfile[language]}
            </Link>
          </div>
        ) : hasSelection ? (
          <div>
            <div className="flex items-baseline justify-between">
              <p className="text-sm font-semibold">
                {matching.length} <span className="font-normal text-[var(--color-text-muted)]">{text.matching[language]}</span>
              </p>
              <button type="button" onClick={() => setSelected(emptySelection)} className="font-semibold text-[var(--color-city)] underline underline-offset-4">
                {text.clear[language]}
              </button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1">
              {CATEGORIES.filter((c) => selected[c.dimension].includes(c.id)).map((c) => chip(c))}
            </div>
            {matching.length === 0 ? (
              <p className="mt-3 text-[var(--color-text-muted)]">{text.noMatch[language]}</p>
            ) : (
              <>
                <p className="mt-4 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-[var(--color-text-muted)]">{text.related[language]}</p>
                {breakdown(matching).map(({ dim, items }) => (
                  <div key={dim} className="mt-2">
                    <p className="mb-1 text-[0.65rem] font-semibold" style={{ color: DIM_COLORS[dim] }}>{dimLabel(dim)}</p>
                    <div className="flex flex-wrap gap-1">{items.map((item) => chip(item.cat, item.count))}</div>
                  </div>
                ))}
                {renderMetro(matching)}
              </>
            )}
          </div>
        ) : focusDim ? (
          <div>
            <p className="text-sm font-semibold" style={{ color: DIM_COLORS[focusDim] }}>{dimLabel(focusDim)}</p>
            <p className="mt-1 text-[var(--color-text-muted)]">{DIMENSIONS.find((d) => d.key === focusDim)!.note[language]}</p>
            {focusDim === 'socialGroup' && <p className="mt-2 text-[var(--color-text-muted)]">{SOCIAL_GROUP_RULES[language]}</p>}
            <div className="mt-3 flex flex-wrap gap-1">
              {CATEGORIES.filter((c) => c.dimension === focusDim).map((c) => chip(c, layout.catById.get(c.id)?.count))}
            </div>
            {renderMetro(PERSON_PROFILES)}
          </div>
        ) : (
          <div>
            <p className="text-sm font-semibold">{PERSON_PROFILES.length} {text.profiles[language]}</p>
            <p className="mt-1.5 leading-5 text-[var(--color-text-muted)]">{text.hint[language]}</p>
            {renderMetro(PERSON_PROFILES)}
          </div>
        )}
      </section>

      <div className="absolute bottom-3 right-3 z-10 flex flex-col border border-[var(--color-hairline)] bg-[var(--color-canvas)]">
        <button type="button" aria-label={text.zoomIn[language]} onClick={() => zoomBy(1.25)} className="h-8 w-8 text-lg leading-none hover:bg-[var(--color-hairline)]/40">+</button>
        <button type="button" aria-label={text.zoomOut[language]} onClick={() => zoomBy(0.8)} className="h-8 w-8 border-t border-[var(--color-hairline)] text-lg leading-none hover:bg-[var(--color-hairline)]/40">−</button>
      </div>
    </div>
  );
}
