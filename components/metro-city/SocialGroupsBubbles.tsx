import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { PeopleData } from '../../data/metro-people/people';
import { TRANSPORT_WORD_COLORS } from '../../data/metro-city/transportWordNetwork';

type Language = 'en' | 'zh';
type Dimension = 'age' | 'job' | 'location';
type Localized = Record<Language, string>;

type PersonRecord = {
  id: string;
  nickname: string;
  occupation: string;
  occupationCn: string;
  yearOfBirth: number | null;
  shenzhenBorn: boolean | null;
  profileImage?: { src?: string };
};

type Node = {
  key: string;
  kind: 'main' | 'label' | 'person';
  x: number;
  y: number;
  r: number;
  dimension?: Dimension;
  parent?: string;
  label?: Localized;
  person?: PersonRecord;
  color?: string;
  tags?: string[];
};


const MAIN_CIRCLES: Array<{ key: Dimension; x: number; y: number; r: number; label: Localized }> = [
  { key: 'age', x: 0.68, y: 0.2, r: 92, label: { en: 'Ages', zh: '年龄' } },
  { key: 'job', x: 0.86, y: 0.5, r: 108, label: { en: 'Jobs', zh: '职业' } },
  { key: 'location', x: 0.68, y: 0.8, r: 84, label: { en: 'Location', zh: '地域' } },
];

const JOB_GROUPS: Array<{ key: string; pattern: RegExp; label: Localized }> = [
  { key: 'student', pattern: /student/i, label: { en: 'Students', zh: '学生' } },
  { key: 'education', pattern: /teacher|professor|lecturer|education|school|research/i, label: { en: 'Education', zh: '教育' } },
  { key: 'management', pattern: /executive|manag|owner|self-employed|business|director/i, label: { en: 'Management', zh: '管理' } },
  { key: 'finance', pattern: /bank|financ|account|insurance|invest/i, label: { en: 'Finance', zh: '金融' } },
  { key: 'planning', pattern: /plann|engineer|telecom|software|design|architect|technolog|\bIT\b/i, label: { en: 'Planning & tech', zh: '规划与技术' } },
  { key: 'retired', pattern: /retired/i, label: { en: 'Retired', zh: '退休' } },
  { key: 'other', pattern: /.*/, label: { en: 'Other trades', zh: '其他行业' } },
];

const LOCATION_GROUPS: Array<{ key: string; label: Localized }> = [
  { key: 'born', label: { en: 'Shenzhen-born', zh: '深圳出生' } },
  { key: 'moved', label: { en: 'Moved to Shenzhen', zh: '迁入深圳' } },
];

const copy = {
  hint: {
    en: 'Hover a circle to see who it connects to. Select a profile to read their story.',
    zh: '悬停圆圈查看相关受访者，点击头像阅读其故事。',
  },
  people: { en: 'interviewees', zh: '位受访者' },
} as const;

const people = PeopleData as unknown as PersonRecord[];

function getJobKey(person: PersonRecord) {
  return (JOB_GROUPS.find((group) => group.pattern.test(person.occupation)) ?? JOB_GROUPS[JOB_GROUPS.length - 1]).key;
}

function getDecade(person: PersonRecord) {
  return typeof person.yearOfBirth === 'number' ? Math.floor(person.yearOfBirth / 10) * 10 : null;
}

function seededRandom(seed: number) {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
}

function buildLayout(WIDTH: number, HEIGHT: number): Node[] {
  const k = Math.min(1.3, Math.max(0.55, Math.min(WIDTH / 1000, HEIGHT / 640)));
  const KEEP_OUT = { x2: WIDTH * 0.5, y1: HEIGHT * 0.2, y2: HEIGHT * 0.8 };
  const random = seededRandom(20260511);
  const scaledMains = MAIN_CIRCLES.map((circle) => ({ ...circle, x: circle.x * WIDTH, y: circle.y * HEIGHT, r: circle.r * k }));
  const mains = new Map(scaledMains.map((circle) => [circle.key, circle]));
  const jobColors = new Map(JOB_GROUPS.map((group, index) => [group.key, TRANSPORT_WORD_COLORS[index % TRANSPORT_WORD_COLORS.length]]));
  const nodes: Node[] = scaledMains.map((circle) => ({
    key: `main-${circle.key}`,
    kind: 'main',
    dimension: circle.key,
    x: circle.x,
    y: circle.y,
    r: circle.r,
    label: circle.label,
  }));

  const decades = Array.from(new Set(people.map(getDecade).filter((d): d is number => d !== null))).sort();
  decades.forEach((decade) => {
    nodes.push({ key: `age-${decade}`, kind: 'label', dimension: 'age', parent: 'age', x: 0, y: 0, r: 34 * k, label: { en: `${decade}s`, zh: `${decade}年代` } });
  });
  const usedJobs = new Set(people.map(getJobKey));
  JOB_GROUPS.filter((group) => usedJobs.has(group.key)).forEach((group) => {
    nodes.push({ key: `job-${group.key}`, kind: 'label', dimension: 'job', parent: 'job', x: 0, y: 0, r: (group.label.en.length > 11 ? 46 : 40) * k, label: group.label });
  });
  LOCATION_GROUPS.forEach((group) => {
    nodes.push({ key: `location-${group.key}`, kind: 'label', dimension: 'location', parent: 'location', x: 0, y: 0, r: 48 * k, label: group.label });
  });

  people.forEach((person) => {
    const decade = getDecade(person);
    const tags = [
      decade !== null ? `age-${decade}` : '',
      `job-${getJobKey(person)}`,
      person.shenzhenBorn === true ? 'location-born' : person.shenzhenBorn === false ? 'location-moved' : '',
    ].filter(Boolean);
    nodes.push({ key: person.id, kind: 'person', x: 0, y: 0, r: 17 * k, person, tags, color: jobColors.get(getJobKey(person)) });
  });

  nodes.forEach((node) => {
    if (node.kind === 'main') return;
    const anchor = node.parent ? mains.get(node.parent as Dimension) : undefined;
    const angle = random() * Math.PI * 2;
    const distance = anchor ? anchor.r + (70 + random() * 90) * k : 0;
    node.x = anchor ? anchor.x + Math.cos(angle) * distance : 40 + random() * (WIDTH - 80);
    node.y = anchor ? anchor.y + Math.sin(angle) * distance : 40 + random() * (HEIGHT - 80);
  });

  for (let step = 0; step < 520; step += 1) {
    const cooling = 1 - step / 520;
    for (let i = 0; i < nodes.length; i += 1) {
      for (let j = i + 1; j < nodes.length; j += 1) {
        const a = nodes[i];
        const b = nodes[j];
        const dx = b.x - a.x || 0.01;
        const dy = b.y - a.y || 0.01;
        const distance = Math.hypot(dx, dy);
        const gap = a.r + b.r + (a.kind === 'person' && b.kind === 'person' ? 3 : 10);
        if (distance >= gap) continue;
        const push = (gap - distance) / 2;
        const ux = dx / distance;
        const uy = dy / distance;
        if (a.kind !== 'main') { a.x -= ux * push; a.y -= uy * push; }
        if (b.kind !== 'main') { b.x += ux * push; b.y += uy * push; }
      }
    }
    nodes.forEach((node) => {
      if (node.kind === 'main') return;
      const anchor = node.parent ? mains.get(node.parent as Dimension) : undefined;
      if (anchor) {
        const pull = node.kind === 'label' ? 0.04 : 0.012;
        node.x += (anchor.x - node.x) * pull * cooling;
        node.y += (anchor.y - node.y) * pull * cooling;
      }
      const pad = node.r + 10;
      if (node.x < KEEP_OUT.x2 + pad && node.y > KEEP_OUT.y1 - pad && node.y < KEEP_OUT.y2 + pad) {
        const exits = [
          [KEEP_OUT.x2 + pad - node.x, 'r'],
          [node.y - (KEEP_OUT.y1 - pad), 't'],
          [KEEP_OUT.y2 + pad - node.y, 'b'],
        ] as const;
        const nearest = exits.reduce((best, item) => (item[0] < best[0] ? item : best));
        if (nearest[1] === 'r') node.x = KEEP_OUT.x2 + pad;
        else if (nearest[1] === 't') node.y = KEEP_OUT.y1 - pad;
        else node.y = KEEP_OUT.y2 + pad;
      }
      node.x = Math.min(WIDTH - node.r - 4, Math.max(node.r + 4, node.x));
      node.y = Math.min(HEIGHT - node.r - 4, Math.max(node.r + 4, node.y));
    });
  }

  return nodes;
}

export default function SocialGroupsBubbles({ language, children }: { language: Language; children?: ReactNode }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 1000, height: 700 });
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const update = () => setSize({ width: Math.round(frame.clientWidth) || 1000, height: Math.round(frame.clientHeight) || 700 });
    update();
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    return () => observer.disconnect();
  }, []);
  const nodes = useMemo(() => buildLayout(size.width, size.height), [size.width, size.height]);
  const fontScale = Math.min(1.3, Math.max(0.55, Math.min(size.width / 1000, size.height / 640)));
  const [active, setActive] = useState<string | null>(null);

  const highlighted = useMemo(() => {
    if (!active) return null;
    const set = new Set<string>([active]);
    const activeNode = nodes.find((node) => node.key === active);
    if (!activeNode) return set;
    nodes.forEach((node) => {
      if (activeNode.kind === 'main' && node.dimension === activeNode.dimension) {
        set.add(node.key);
        if (node.kind === 'label') nodes.forEach((person) => person.tags?.includes(node.key) && set.add(person.key));
      }
      if (activeNode.kind === 'label' && node.tags?.includes(active)) set.add(node.key);
      if (activeNode.kind === 'person' && activeNode.tags?.includes(node.key)) set.add(node.key);
    });
    return set;
  }, [active, nodes]);

  const countFor = (key: string) => nodes.filter((node) => node.tags?.includes(key)).length;

  return (
    <div className="absolute inset-0">
      <div
        ref={frameRef}
        className="absolute inset-0"
        onMouseLeave={() => setActive(null)}
      >
        <div className="absolute left-[1.5%] top-1/2 z-[2] w-[46%] -translate-y-1/2">
          {children}
        </div>
        {nodes.map((node) => {
          const dimmed = highlighted !== null && !highlighted.has(node.key);
          const style = {
            left: node.x - node.r,
            top: node.y - node.r,
            width: node.r * 2,
            height: node.r * 2,
            fontSize: `${(node.kind === 'main' ? 20 : node.kind === 'label' ? 11 : 11) * fontScale}px`,
            opacity: dimmed ? 0.22 : 1,
          };
          const base = 'absolute grid aspect-square place-items-center rounded-[50%] transition-[opacity,transform,border-color] duration-300';

          if (node.kind === 'person' && node.person) {
            const person = node.person;
            const image = person.profileImage?.src;
            const name = person.nickname || person.id;
            return (
              <Link
                key={node.key}
                to={`/people/${person.id}`}
                aria-label={`${name} · ${language === 'zh' ? person.occupationCn : person.occupation}`}
                title={`${name} · ${language === 'zh' ? person.occupationCn : person.occupation}`}
                onMouseEnter={() => setActive(node.key)}
                onFocus={() => setActive(node.key)}
                onBlur={() => setActive(null)}
                className={`${base} overflow-hidden border-2 font-semibold hover:z-10 hover:scale-125 focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-city)]`}
                style={{
                  ...style,
                  borderColor: node.color,
                  color: node.color,
                  backgroundColor: 'var(--color-canvas)',
                  backgroundImage: image ? `url(${image})` : undefined,
                  backgroundSize: 'cover',
                }}
              >
                {!image && <span aria-hidden="true">{name.trim().slice(0, 1)}</span>}
              </Link>
            );
          }

          const isMain = node.kind === 'main';
          const label = node.label?.[language];
          const count = isMain ? null : countFor(node.key);
          return (
            <button
              key={node.key}
              type="button"
              onMouseEnter={() => setActive(node.key)}
              onFocus={() => setActive(node.key)}
              onBlur={() => setActive(null)}
              className={`${base} border bg-[var(--color-canvas)] text-center text-[var(--color-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-city)] ${isMain ? 'z-[1] border-[var(--color-ink)]/55 hover:border-[var(--color-city)]' : 'border-[var(--color-hairline)] hover:border-[var(--color-city)]'}`}
              style={style}
            >
              <span className={`px-1 leading-tight ${isMain ? 'font-semibold' : 'font-medium'}`} style={{ fontSize: 'inherit' }}>
                {label}
                {count !== null && (
                  <span className="mt-0.5 block text-[0.85em] font-normal text-[var(--color-text-muted)]">{count}</span>
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
