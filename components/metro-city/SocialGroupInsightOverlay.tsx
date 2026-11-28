import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { createPortal } from 'react-dom';

import { METRO_INTERACTION_LABELS } from '../../data/metro-city/socialNetworkProfiles';

type Language = 'en' | 'zh';
type Localized = Record<Language, string>;

export type InsightRow = { label: string; count: number; color: string };
export type InsightSection = { title: string; rows: InsightRow[] };

export type InsightConnections = {
  lines: Array<{ d: string; color: string; width: number }>;
  nodes: Array<{ x: number; y: number; r: number; color: string; label: string }>;
};

export type InsightData = {
  id: string;
  label: string;
  color: string;
  dimensionLabel: string;
  count: number;
  total: number;
  gender: { female: number; male: number };
  sections: InsightSection[];
};

export type InsightAnchor = {
  left: number;
  top: number;
  width: number;
  height: number;
  viewportWidth: number;
  viewportHeight: number;
};

const copy = {
  interviewees: { en: 'interviewees', zh: '位受访者' },
  ofSample: { en: 'of the sample', zh: '占样本' },
  gender: { en: 'Gender split', zh: '性别构成' },
  female: { en: 'Female', zh: '女性' },
  male: { en: 'Male', zh: '男性' },
  alsoIn: { en: 'Same people, by', zh: '同一群体按' },
  findings: { en: 'Key findings', zh: '主要发现' },
  sectionNote: {
    en: 'How this group overlaps with other dimensions of the sample.',
    zh: '该群体与样本其他维度的重叠情况。',
  },
  metroIntro: {
    en: 'Planned view of how this group uses the metro.',
    zh: '该群体使用地铁方式的规划视图。',
  },
  metro: { en: 'Metro interaction', zh: '地铁使用' },
  metroNote: {
    en: 'Not coded in the interview dataset yet. Bars will fill once interactions are tagged.',
    zh: '访谈数据尚未编码地铁使用情况，标记后将显示。',
  },
} satisfies Record<string, Localized>;

const CARD_WIDTH = 290;
const CARD_GAP = 20;
const CARD_HEIGHT = 215;

function Bars({ rows, total, max }: { rows: InsightRow[]; total: number; max: number }) {
  return (
    <ul className="mt-2 space-y-1.5">
      {rows.map((row) => (
        <li key={row.label}>
          <div className="flex items-baseline justify-between gap-2 text-xs text-white">
            <span className="truncate">{row.label}</span>
            <span className="shrink-0 tabular-nums text-white/70">
              {row.count} · {Math.round((row.count / Math.max(total, 1)) * 100)}%
            </span>
          </div>
          <div className="mt-1 h-1.5 bg-white/15">
            <motion.div
              className="h-full"
              style={{ backgroundColor: row.color }}
              initial={{ width: 0 }}
              animate={{ width: `${(row.count / Math.max(max, 1)) * 100}%` }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function SocialGroupInsightOverlay({
  data,
  anchor,
  connections,
  language,
}: {
  data: InsightData | null;
  anchor: InsightAnchor | null;
  connections?: InsightConnections | null;
  language: Language;
}) {
  const reduceMotion = useReducedMotion();
  if (typeof document === 'undefined') return null;

  const cards: Array<{ key: string; node: React.ReactNode }> = [];
  if (data) {
    const genderTotal = Math.max(data.gender.female + data.gender.male, 1);
    cards.push({
      key: 'summary',
      node: (
        <>
          <p className="text-xs uppercase tracking-[0.14em] text-white/60">{data.dimensionLabel}</p>
          <p className="mt-1 text-2xl font-semibold leading-none text-white">
            {data.count} <span className="text-sm font-medium text-white/70">{copy.interviewees[language]}</span>
          </p>
          <p className="mt-1 text-xs text-white/70">
            {Math.round((data.count / Math.max(data.total, 1)) * 100)}% {copy.ofSample[language]}
          </p>
          <p className="mt-4 text-xs font-semibold text-white">{copy.gender[language]}</p>
          <div className="mt-2 flex h-2 overflow-hidden bg-white/15">
            <span style={{ width: `${(data.gender.female / genderTotal) * 100}%`, backgroundColor: data.color }} />
            <span className="bg-white/60" style={{ width: `${(data.gender.male / genderTotal) * 100}%` }} />
          </div>
          <div className="mt-1.5 flex justify-between text-xs text-white/80">
            <span><span style={{ color: data.color }}>■</span> {copy.female[language]} {data.gender.female}</span>
            <span><span className="text-white/60">■</span> {copy.male[language]} {data.gender.male}</span>
          </div>
        </>
      ),
    });
    const pct = (n: number) => Math.round((n / Math.max(data.count, 1)) * 100);
    const majorGender = data.gender.female >= data.gender.male ? 'female' : 'male';
    const findings = [
      `${pct(Math.max(data.gender.female, data.gender.male))}% ${copy[majorGender][language].toLowerCase()}`,
      ...data.sections
        .filter((section) => section.rows.length > 0)
        .map((section) => `${section.title}: ${section.rows[0].label} (${pct(section.rows[0].count)}%)`),
    ];
    cards.push({
      key: 'findings',
      node: (
        <>
          <p className="text-xs uppercase tracking-[0.14em] text-white/60">{copy.findings[language]}</p>
          <p className="mt-1 text-sm leading-5 text-white">
            {language === 'en'
              ? `${data.label} accounts for ${data.count} of ${data.total} interviewees. The most common profile traits are:`
              : `${data.label}共有${data.count}位受访者（总样本${data.total}位），最常见的特征为：`}
          </p>
          <ul className="mt-2 space-y-1.5">
            {findings.map((line) => (
              <li key={line} className="flex gap-2 text-xs leading-4 text-white/85">
                <span className="mt-1 inline-block h-1.5 w-1.5 shrink-0" style={{ backgroundColor: data.color }} />
                {line}
              </li>
            ))}
          </ul>
        </>
      ),
    });
    data.sections.forEach((section) => {
      const max = Math.max(...section.rows.map((row) => row.count), 1);
      cards.push({
        key: section.title,
        node: (
          <>
            <p className="text-xs font-semibold text-white">
              {copy.alsoIn[language]}
              {language === 'en' ? ' ' : ''}
              {section.title}
            </p>
            <p className="mt-0.5 text-[0.7rem] leading-4 text-white/60">{copy.sectionNote[language]}</p>
            <Bars rows={section.rows} total={data.count} max={max} />
          </>
        ),
      });
    });
    cards.push({
      key: 'metro',
      node: (
        <>
          <p className="text-xs font-semibold text-white">{copy.metro[language]}</p>
          <p className="mt-0.5 text-[0.7rem] leading-4 text-white/60">{copy.metroIntro[language]}</p>
          <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5">
            {Object.entries(METRO_INTERACTION_LABELS).map(([key, label]) => (
              <li key={key} className="text-[0.7rem] text-white/80">
                {label[language]}
                <div className="mt-0.5 h-1 border-b border-dashed border-white/40" />
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[0.7rem] leading-4 text-white/60">{copy.metroNote[language]}</p>
        </>
      ),
    });
  }

  const layout = (() => {
    if (!anchor) return [];
    const { viewportHeight: vh, viewportWidth: vw } = anchor;
    const narrow = vw < 760;
    const visible = narrow ? cards.slice(0, 2) : cards;
    const columns = narrow ? 1 : 2;
    const rows = Math.ceil(visible.length / columns);
    const blockWidth = columns * CARD_WIDTH + (columns - 1) * CARD_GAP;
    const blockHeight = rows * CARD_HEIGHT + (rows - 1) * CARD_GAP;
    const anchorCx = anchor.left + anchor.width / 2;
    const anchorCy = anchor.top + anchor.height / 2;
    const roomRight = vw - (anchor.left + anchor.width);
    const placeRight = roomRight >= blockWidth + 48 || roomRight >= anchor.left;
    const rawLeft = placeRight ? anchor.left + anchor.width + 40 : anchor.left - 40 - blockWidth;
    const left = Math.min(Math.max(rawLeft, 12), Math.max(12, vw - blockWidth - 12));
    const top = Math.min(Math.max(anchorCy - blockHeight / 2, 12), Math.max(12, vh - blockHeight - 12));

    return visible.map((card, index) => {
      const col = index % columns;
      const row = Math.floor(index / columns);
      const cardLeft = left + col * (CARD_WIDTH + CARD_GAP);
      const cardTop = top + row * (CARD_HEIGHT + CARD_GAP);
      return {
        ...card,
        left: cardLeft,
        top: cardTop,
        originX: anchorCx - (cardLeft + CARD_WIDTH / 2),
        originY: anchorCy - (cardTop + CARD_HEIGHT / 2),
      };
    });
  })();

  return createPortal(
    <AnimatePresence>
      {data && anchor && (
        <motion.div
          key={data.id}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="absolute inset-0 bg-black/50" />

          {connections && (
            <svg className="absolute inset-0 z-[5] h-full w-full" fill="none">
              {connections.lines.map((line, index) => (
                <motion.path
                  key={index}
                  d={line.d}
                  stroke={line.color}
                  strokeWidth={line.width}
                  strokeLinecap="round"
                  initial={{ pathLength: reduceMotion ? 1 : 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.9 }}
                  transition={{ duration: reduceMotion ? 0 : 0.6, delay: reduceMotion ? 0 : 0.1 + index * 0.02, ease: [0.22, 1, 0.36, 1] }}
                />
              ))}
              {connections.nodes.map((node) => (
                <g key={node.label}>
                  <circle cx={node.x} cy={node.y} r={node.r} fill="var(--color-canvas)" stroke={node.color} strokeWidth={2} />
                  <text
                    x={node.x}
                    y={node.y + node.r + 14}
                    textAnchor="middle"
                    fontSize={12}
                    fontWeight={600}
                    fill="#fff"
                  >
                    {node.label}
                  </text>
                </g>
              ))}
            </svg>
          )}

          {layout.map(({ key, node, left, top, originX, originY }, index) => (
            <motion.article
              key={key}
              className="absolute z-10 px-4 py-3"
              style={{ left, top, width: CARD_WIDTH, minHeight: CARD_HEIGHT - 20 }}
              initial={{ opacity: 0, scale: 0.9, x: originX, y: originY }}
              animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
              transition={reduceMotion
                ? { duration: 0 }
                : { type: 'spring', stiffness: 170, damping: 24, mass: 0.9, delay: index * 0.05 }}
            >
              {node}
            </motion.article>
          ))}

          <motion.span
            className="absolute z-20 flex items-center justify-center gap-2 whitespace-nowrap border-2 px-2 text-sm font-semibold"
            style={{
              left: anchor.left - 6,
              top: anchor.top - 6,
              minWidth: anchor.width + 12,
              height: anchor.height + 12,
              color: data.color,
              borderColor: data.color,
              backgroundColor: 'var(--color-canvas)',
            }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1.03 }}
            transition={{ duration: reduceMotion ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="inline-block h-3 w-3 shrink-0" style={{ backgroundColor: data.color }} />
            {data.label}
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
