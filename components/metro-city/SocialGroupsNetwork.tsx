import { useMemo, useState } from 'react';

import SocialGroupInsightOverlay, {
  type InsightConnections, type InsightAnchor, type InsightData } from './SocialGroupInsightOverlay';
import { PeopleData } from '../../data/metro-people/people';
import { TRANSPORT_WORD_COLORS } from '../../data/metro-city/transportWordNetwork';

type Language = 'en' | 'zh';
type Dimension = 'age' | 'job' | 'location';
type Localized = Record<Language, string>;

type PersonRecord = {
  id: string;
  nickname: string;
  nicknameCn?: string;
  gender?: string;
  occupation: string;
  occupationCn: string;
  yearOfBirth: number | null;
  shenzhenBorn: boolean | null;
};

type Hub = { id: string; dimension: Dimension; x: number; y: number; radius: number; label: Localized };
type Group = { id: string; hub: string; x: number; y: number; angle: number; color: string; label: Localized; count: number };
type Member = { id: string; person: PersonRecord; x: number; y: number; color: string; groups: string[] };

const WIDTH = 1500;
const HEIGHT = 720;

const HUBS: Hub[] = [
  { id: 'hub-age', dimension: 'age', x: 330, y: 150, radius: 112, label: { en: 'Ages', zh: '年龄' } },
  { id: 'hub-job', dimension: 'job', x: 1170, y: 360, radius: 200, label: { en: 'Jobs', zh: '职业' } },
  { id: 'hub-location', dimension: 'location', x: 690, y: 590, radius: 100, label: { en: 'Location', zh: '地域' } },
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

const people = PeopleData as unknown as PersonRecord[];

const getJobKey = (person: PersonRecord) =>
  (JOB_GROUPS.find((group) => group.pattern.test(person.occupation)) ?? JOB_GROUPS[JOB_GROUPS.length - 1]).key;
const getDecade = (person: PersonRecord) =>
  typeof person.yearOfBirth === 'number' ? Math.floor(person.yearOfBirth / 10) * 10 : null;
const getLocationKey = (person: PersonRecord) =>
  person.shenzhenBorn === true ? 'born' : person.shenzhenBorn === false ? 'moved' : null;

function seededRandom(seed: number) {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
}

function buildNetwork() {
  const random = seededRandom(20260511);
  const palette = TRANSPORT_WORD_COLORS;
  const hubById = new Map(HUBS.map((hub) => [hub.id, hub]));

  const defs: Array<{ id: string; hub: string; label: Localized }> = [];
  Array.from(new Set(people.map(getDecade).filter((d): d is number => d !== null)))
    .sort()
    .forEach((decade) => defs.push({ id: `age-${decade}`, hub: 'hub-age', label: { en: `${decade}s`, zh: `${decade}年代` } }));
  const usedJobs = new Set(people.map(getJobKey));
  JOB_GROUPS.filter((group) => usedJobs.has(group.key)).forEach((group) => defs.push({ id: `job-${group.key}`, hub: 'hub-job', label: group.label }));
  LOCATION_GROUPS.forEach((group) => defs.push({ id: `location-${group.key}`, hub: 'hub-location', label: group.label }));

  const groups: Group[] = [];
  HUBS.forEach((hub, hubIndex) => {
    const own = defs.filter((def) => def.hub === hub.id);
    own.forEach((def, index) => {
      const angle = -Math.PI / 2 + (index / own.length) * Math.PI * 2 + hubIndex * 0.5;
      groups.push({
        ...def,
        x: hub.x + Math.cos(angle) * hub.radius,
        y: hub.y + Math.sin(angle) * hub.radius,
        angle,
        color: palette[(index + hubIndex * 2) % palette.length],
        count: 0,
      });
    });
  });
  const groupById = new Map(groups.map((group) => [group.id, group]));

  const members: Member[] = people.map((person) => {
    const decade = getDecade(person);
    const location = getLocationKey(person);
    const ids = [decade !== null ? `age-${decade}` : '', `job-${getJobKey(person)}`, location ? `location-${location}` : '']
      .filter((id) => groupById.has(id));
    ids.forEach((id) => { groupById.get(id)!.count += 1; });
    const anchors = ids.map((id) => groupById.get(id)!);
    const cx = anchors.reduce((sum, g) => sum + g.x, 0) / anchors.length;
    const cy = anchors.reduce((sum, g) => sum + g.y, 0) / anchors.length;
    return {
      id: person.id,
      person,
      x: cx + (random() - 0.5) * 760,
      y: cy + (random() - 0.5) * 760,
      color: groupById.get(`job-${getJobKey(person)}`)!.color,
      groups: ids,
    };
  });

  const obstacles = [
    ...HUBS.map((hub) => ({ x: hub.x, y: hub.y, r: 56 })),
    ...groups.map((group) => ({ x: group.x, y: group.y, r: 30 })),
  ];

  for (let step = 0; step < 600; step += 1) {
    const cooling = 1 - step / 600;
    members.forEach((member, i) => {
      const anchors = member.groups.map((id) => groupById.get(id)!);
      const cx = anchors.reduce((sum, g) => sum + g.x, 0) / anchors.length;
      const cy = anchors.reduce((sum, g) => sum + g.y, 0) / anchors.length;
      member.x += (cx - member.x) * 0.0012 * cooling;
      member.y += (cy - member.y) * 0.0012 * cooling;

      for (let j = i + 1; j < members.length; j += 1) {
        const other = members[j];
        const dx = other.x - member.x || 0.01;
        const dy = other.y - member.y || 0.01;
        const distance = Math.hypot(dx, dy);
        const gap = 44 + ((i * 37) % 17);
        if (distance >= gap) continue;
        const push = ((gap - distance) / 2) * 0.5;
        member.x -= (dx / distance) * push;
        member.y -= (dy / distance) * push;
        other.x += (dx / distance) * push;
        other.y += (dy / distance) * push;
      }
      obstacles.forEach((obstacle) => {
        const dx = member.x - obstacle.x;
        const dy = member.y - obstacle.y;
        const distance = Math.hypot(dx, dy) || 0.01;
        const gap = obstacle.r + 22;
        if (distance < gap) {
          member.x += (dx / distance) * (gap - distance);
          member.y += (dy / distance) * (gap - distance);
        }
      });
      member.x = Math.min(WIDTH - 24, Math.max(24, member.x));
      member.y = Math.min(HEIGHT - 24, Math.max(24, member.y));
    });
  }

  members.forEach((member) => {
    member.x = Math.min(WIDTH - 24, Math.max(24, member.x + (random() - 0.5) * 14));
    member.y = Math.min(HEIGHT - 24, Math.max(24, member.y + (random() - 0.5) * 14));
  });

  const links: Array<{ a: Group; b: Group; count: number }> = [];
  groups.forEach((a, i) => {
    groups.slice(i + 1).forEach((b) => {
      if (a.hub === b.hub) return;
      const count = members.filter((m) => m.groups.includes(a.id) && m.groups.includes(b.id)).length;
      if (count >= 6) links.push({ a, b, count });
    });
  });

  return { hubById, groups, members, links };
}

const groupRadius = (count: number) => 7 + Math.sqrt(count) * 1.6;

function curvePath(x1: number, y1: number, x2: number, y2: number, bend = 0.14) {
  const mx = (x1 + x2) / 2 - (y2 - y1) * bend;
  const my = (y1 + y2) / 2 + (x2 - x1) * bend;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

export default function SocialGroupsNetwork({ language }: { language: Language }) {
  const network = useMemo(buildNetwork, []);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [insightAnchor, setInsightAnchor] = useState<InsightAnchor | null>(null);
  const [connections, setConnections] = useState<InsightConnections | null>(null);

  const buildConnections = (id: string, svg: SVGSVGElement | null): InsightConnections | null => {
    const ctm = svg?.getScreenCTM();
    if (!ctm) return null;
    const pt = (x: number, y: number) => ({ x: ctm.a * x + ctm.e, y: ctm.d * y + ctm.f });
    const scale = ctm.a;
    const lines: InsightConnections['lines'] = [];
    const nodes = new Map<string, InsightConnections['nodes'][number]>();
    const addNode = (key: string, x: number, y: number, r: number, color: string, label: string) => {
      const p = pt(x, y);
      nodes.set(key, { x: p.x, y: p.y, r: r * scale, color, label });
    };
    const addLine = (x1: number, y1: number, x2: number, y2: number, color: string, width: number, bend: number) => {
      const a = pt(x1, y1);
      const b = pt(x2, y2);
      lines.push({ d: curvePath(a.x, a.y, b.x, b.y, bend), color, width });
    };
    const shared = (a: Group, b: Group) =>
      network.members.filter((m) => m.groups.includes(a.id) && m.groups.includes(b.id)).length;

    const hub = network.hubById.get(id);
    const group = network.groups.find((item) => item.id === id);
    if (group) {
      const ownHub = network.hubById.get(group.hub)!;
      addLine(group.x, group.y, ownHub.x, ownHub.y, group.color, 2, 0.05);
      addNode(ownHub.id, ownHub.x, ownHub.y, 56, 'var(--color-ink)', ownHub.label[language]);
      network.groups.filter((other) => other.hub !== group.hub).forEach((other) => {
        const count = shared(group, other);
        if (!count) return;
        addLine(group.x, group.y, other.x, other.y, other.color, 1 + Math.sqrt(count) * 0.5, 0.18);
        addNode(other.id, other.x, other.y, groupRadius(other.count), other.color, `${other.label[language]} · ${count}`);
      });
    } else if (hub) {
      network.groups.filter((item) => item.hub === hub.id).forEach((item) => {
        addLine(hub.x, hub.y, item.x, item.y, item.color, 2, 0.05);
        addNode(item.id, item.x, item.y, groupRadius(item.count), item.color, `${item.label[language]} · ${item.count}`);
      });
    }
    return { lines, nodes: Array.from(nodes.values()) };
  };

  const showInsight = (id: string, element: Element) => {
    const rect = element.getBoundingClientRect();
    setActiveId(id);
    setConnections(buildConnections(id, (element as SVGElement).ownerSVGElement));
    setInsightAnchor({
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
    });
  };
  const clearInsight = () => {
    setActiveId(null);
    setInsightAnchor(null);
    setConnections(null);
  };

  const insight = useMemo<InsightData | null>(() => {
    if (!activeId || !insightAnchor) return null;
    const hub = network.hubById.get(activeId);
    const group = network.groups.find((item) => item.id === activeId);
    const hubId = hub?.id ?? group?.hub;
    if (!hubId) return null;
    const ownHub = network.hubById.get(hubId)!;
    const ownIds = new Set(network.groups.filter((item) => item.hub === hubId).map((item) => item.id));
    const matched = network.members.filter((member) =>
      group ? member.groups.includes(group.id) : member.groups.some((id) => ownIds.has(id)));
    const sectionTitle: Record<Dimension, Localized> = {
      age: { en: 'age', zh: '年龄' },
      job: { en: 'occupation', zh: '职业' },
      location: { en: 'origin', zh: '来源' },
    };
    const dimensions = hub ? HUBS : HUBS.filter((item) => item.id !== hubId);
    const sections = dimensions.map((item) => ({
      title: sectionTitle[item.dimension][language],
      rows: network.groups
        .filter((candidate) => candidate.hub === item.id)
        .map((candidate) => ({
          label: candidate.label[language],
          count: matched.filter((member) => member.groups.includes(candidate.id)).length,
          color: candidate.color,
        }))
        .filter((row) => row.count > 0)
        .sort((a, b) => b.count - a.count)
        .slice(0, 5),
    }));
    return {
      id: activeId,
      label: group ? group.label[language] : ownHub.label[language],
      color: group ? group.color : 'var(--color-ink)',
      dimensionLabel: ownHub.label[language],
      count: matched.length,
      total: network.members.length,
      gender: {
        female: matched.filter((member) => member.person.gender === 'female').length,
        male: matched.filter((member) => member.person.gender === 'male').length,
      },
      sections,
    };
  }, [activeId, insightAnchor, language, network]);

  const highlighted = useMemo(() => {
    if (!activeId) return null;
    const set = new Set<string>([activeId]);
    const hub = network.hubById.get(activeId);
    const group = network.groups.find((item) => item.id === activeId);
    const member = network.members.find((item) => item.id === activeId);
    if (hub) {
      network.groups.filter((item) => item.hub === hub.id).forEach((item) => {
        set.add(item.id);
        network.members.filter((m) => m.groups.includes(item.id)).forEach((m) => set.add(m.id));
      });
    }
    if (group) {
      set.add(group.hub);
      network.members.filter((m) => m.groups.includes(group.id)).forEach((m) => set.add(m.id));
    }
    if (member) {
      member.groups.forEach((id) => {
        set.add(id);
        set.add(network.groups.find((item) => item.id === id)!.hub);
      });
    }
    return set;
  }, [activeId, network]);

  const dim = (id: string) => (highlighted && !highlighted.has(id) ? 0.12 : 1);
  const linkOpacity = (...ids: string[]) => (highlighted ? (ids.every((id) => highlighted.has(id)) ? 0.85 : 0.05) : 0.32);
  const memberLinkOpacity = (...ids: string[]) => (highlighted && ids.every((id) => highlighted.has(id)) ? 0.7 : 0);

  return (
    <>
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="group"
      aria-label={language === 'zh' ? '年龄、职业与地域之间的受访者网络' : 'Network of interviewees by age, job and location'}
      className="block h-full w-full"
      onMouseLeave={clearInsight}
    >
      <g fill="none">
        {network.links.map(({ a, b, count }) => {
          const active = highlighted && highlighted.has(a.id) && highlighted.has(b.id)
            && (activeId === a.id || activeId === b.id || activeId === a.hub || activeId === b.hub);
          return (
            <path
              key={`link-${a.id}-${b.id}`}
              d={curvePath(a.x, a.y, b.x, b.y, 0.18)}
              stroke={active ? (activeId === b.id || activeId === b.hub ? b.color : a.color) : 'var(--color-text-muted)'}
              strokeWidth={0.6 + Math.sqrt(count) * 0.35}
              strokeDasharray={active ? undefined : '3 4'}
              strokeLinecap="round"
              style={{ opacity: highlighted ? (active ? 0.8 : 0.03) : 0.16, transition: 'opacity 240ms ease' }}
            />
          );
        })}
        {network.groups.map((group) => {
          const hub = network.hubById.get(group.hub)!;
          return (
            <path
              key={`hub-${group.id}`}
              d={curvePath(hub.x, hub.y, group.x, group.y, 0.05)}
              stroke={group.color}
              strokeWidth={1.2}
              strokeLinecap="round"
              style={{ opacity: linkOpacity(group.hub, group.id), transition: 'opacity 240ms ease' }}
            />
          );
        })}
      </g>

      {network.groups.map((group) => {
        const cos = Math.cos(group.angle);
        const anchor = cos > 0.3 ? 'start' : cos < -0.3 ? 'end' : 'middle';
        const radius = groupRadius(group.count);
        const dy = Math.sin(group.angle) > 0.3 ? radius + 22 : Math.sin(group.angle) < -0.3 ? -radius - 9 : 6;
        const dx = anchor === 'start' ? radius + 9 : anchor === 'end' ? -radius - 9 : 0;
        return (
          <g
            key={group.id}
            tabIndex={0}
            role="button"
            aria-label={`${group.label[language]}, ${group.count}`}
            className="cursor-pointer outline-none"
            style={{ opacity: dim(group.id), transition: 'opacity 240ms ease' }}
            onMouseEnter={(event) => showInsight(group.id, event.currentTarget)}
            onMouseLeave={clearInsight}
            onFocus={(event) => showInsight(group.id, event.currentTarget)}
            onBlur={clearInsight}
          >
            <circle cx={group.x} cy={group.y} r={radius + 8} fill="transparent" />
            <circle cx={group.x} cy={group.y} r={radius} fill="var(--color-canvas)" stroke={group.color} strokeWidth={2} />
            <text
              x={group.x + dx}
              y={group.y + dy}
              textAnchor={anchor}
              fill={group.color}
              fontSize={18}
              fontWeight={500}
              paintOrder="stroke"
              stroke="var(--color-canvas)"
              strokeLinejoin="round"
              strokeWidth={4}
            >
              {group.label[language]} · {group.count}
            </text>
          </g>
        );
      })}

      {HUBS.map((hub) => (
        <g
          key={hub.id}
          tabIndex={0}
          role="button"
          aria-label={hub.label[language]}
          className="cursor-pointer outline-none"
          style={{ opacity: dim(hub.id), transition: 'opacity 240ms ease' }}
          onMouseEnter={(event) => showInsight(hub.id, event.currentTarget)}
          onMouseLeave={clearInsight}
          onFocus={(event) => showInsight(hub.id, event.currentTarget)}
          onBlur={clearInsight}
        >
          <circle cx={hub.x} cy={hub.y} r={56} fill="var(--color-canvas)" stroke="var(--color-ink)" strokeWidth={2} />
          <text x={hub.x} y={hub.y + 6} textAnchor="middle" fill="var(--color-ink)" fontSize={16} fontWeight={700} letterSpacing="0.06em">
            {hub.label[language].toUpperCase()}
          </text>
        </g>
      ))}
    </svg>
    <SocialGroupInsightOverlay data={insight} anchor={insightAnchor} connections={connections} language={language} />
    </>
  );
}
