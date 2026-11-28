import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import type { Person } from '../../components/metro-people/PeopleCircles';
import { PeopleData } from '../../data/metro-people/people';
import { getPersonStorySectionParagraphs } from '../../data/metro-people/personStories';

type Language = 'en' | 'zh';
export type CategoryKey = 'service' | 'software' | 'hardware' | 'infrastructure' | 'price' | 'advertisement';
type GroupKey = 'commuters' | 'students' | 'elderly' | 'tourists';

const categories: Array<{ key: CategoryKey; label: { en: string; zh: string }; color: string; terms: string[] }> = [
  { key: 'service', label: { en: 'Service', zh: '服务' }, color: '#08a05c', terms: ['staff', 'help', 'assistance', 'support', 'service', 'manual'] },
  { key: 'software', label: { en: 'Software', zh: '软件' }, color: '#5c42e8', terms: ['guidance', 'information', 'sign', 'app', 'map', 'estimated', 'time'] },
  { key: 'hardware', label: { en: 'Hardware', zh: '硬件' }, color: '#1386dc', terms: ['turnstile', 'door', 'air conditioning', 'chair', 'wheelchair', 'stroller', 'platform'] },
  { key: 'infrastructure', label: { en: 'Infrastructure', zh: '基础设施' }, color: '#d18a0b', terms: ['station', 'transfer', 'road', 'line', 'airport', 'railway', 'access'] },
  { key: 'price', label: { en: 'Price', zh: '价格' }, color: '#f04a25', terms: ['price', 'cost', 'expensive', 'fare', 'housing', 'property'] },
  { key: 'advertisement', label: { en: 'Advertisement', zh: '广告' }, color: '#d92d72', terms: ['advert', 'brand', 'commercial', 'promotion', 'information'] },
];
export const PAGE_TWELVE_CATEGORIES = categories;

const groups: Array<{ key: GroupKey; label: { en: string; zh: string }; color: string }> = [
  { key: 'commuters', label: { en: 'Commuters', zh: '通勤者' }, color: '#08a05c' },
  { key: 'students', label: { en: 'Students', zh: '学生' }, color: '#5c42e8' },
  { key: 'elderly', label: { en: 'Elderly passengers', zh: '老年乘客' }, color: '#1386dc' },
  { key: 'tourists', label: { en: 'Tourists', zh: '游客' }, color: '#f58220' },
];

const groupImages: Record<GroupKey, string> = {
  commuters: '/images/groups/comuters.png',
  students: '/images/groups/students.png',
  elderly: '/images/groups/elderly.png',
  tourists: '/images/groups/tourist.png',
};

const copy = {
  overview: { en: 'Perspectives from the available interview material, organized by issue category.', zh: '根据现有访谈材料，按问题类别整理的不同视角。' },
  issues: { en: 'Issue', zh: '问题' },
  recommendations: { en: 'Recommendations', zh: '改进建议' },
  noEvidence: { en: '', zh: '' },
  noRecommendation: { en: '', zh: '' },
  profile: { en: 'Read participant profile', zh: '阅读受访者档案' },
} as const;

type ReferenceGroupData = {
  quote: string;
  issues: string[];
  recommendations: string[];
};

// Page 12 content supplied in the design reference. Extend this registry as
// category data becomes available; do not infer direct quotes from story prose.
const referenceCategoryData: Partial<Record<CategoryKey, Partial<Record<GroupKey, ReferenceGroupData>>>> = {
  service: {
    commuters: {
      quote: 'During peak hours, station staff are often overwhelmed, and it’s hard to get timely help.',
      issues: ['Insufficient staff support at peak hours', 'Long waits for assistance', 'Limited staff presence at busy gates'],
      recommendations: ['Optimize staff allocation', 'Add visible support staff during peak hours', 'Create a faster assistance request process'],
    },
    students: {
      quote: 'The service is generally good, but it would be more convenient if there were clearer guidance for first-time users.',
      issues: ['Guidance is not intuitive', 'Inconsistent information across stations', 'Limited support for first-time users'],
      recommendations: ['Provide clearer and multilingual guidance', 'Add simple first-time user instructions', 'Keep guidance consistent across stations'],
    },
    elderly: {
      quote: 'The assistance service is helpful, but it’s not always easy to find staff when I need support.',
      issues: ['Accessibility support is not always visible', 'Assistance desks are difficult to locate', 'Support is not always available when needed'],
      recommendations: ['Make assistance services more visible and easier to request', 'Improve the visibility of assistance desks', 'Offer clearly marked priority support points'],
    },
    tourists: {
      quote: 'The staff are friendly, but English signs could be improved, especially at major stations.',
      issues: ['Limited English information', 'Few multilingual service points', 'Difficult to ask for help'],
      recommendations: ['Improve English signage and guidance', 'Add multilingual service instructions', 'Provide clearer ways to request staff assistance'],
    },
  },
  hardware: {
    students: {
      quote: 'The hardware is mostly reliable, but some facilities can be more user-friendly.',
      issues: ['Insufficient seating', 'Crowded gates', 'Few rest areas', 'Worn facilities'],
      recommendations: ['Add more seating and rest space', 'Optimize gate layout to reduce congestion', 'Maintain and upgrade aging facilities'],
    },
    commuters: {
      quote: 'Overall it works well, but peak-hour facilities feel insufficient and occasionally malfunction.',
      issues: ['Facility malfunction', 'Insufficient space', 'Crowded platforms', 'Poor maintenance'],
      recommendations: ['Improve hardware maintenance and response speed', 'Expand platform and passageway capacity', 'Regularly inspect and renew key facilities'],
    },
    elderly: {
      quote: 'The basic facilities are helpful, but they are not always convenient for older users.',
      issues: ['Limited accessible facilities', 'Few handrails', 'Hard-to-use buttons', 'Insufficient seating'],
      recommendations: ['Enhance accessibility, including handrails and clearer buttons', 'Add more priority seating near key areas', 'Improve facility visibility and guidance'],
    },
    tourists: {
      quote: "The equipment is modern, but it's not always intuitive for first-time visitors.",
      issues: ['Unclear signage', 'Complex equipment', 'Limited multilingual support', 'Hard to locate'],
      recommendations: ['Provide clearer multilingual guidance', 'Simplify equipment operation', 'Improve wayfinding for first-time users'],
    },
  },
};

function getGroup(person: Person): GroupKey {
  const text = `${person.occupation || ''} ${person.occupationCn || ''}`.toLowerCase();
  if (/student|学生/.test(text)) return 'students';
  if (typeof person.birthYear === 'number' && 2026 - person.birthYear >= 56) return 'elderly';
  if (/tour|旅游|文化|游客/.test(text)) return 'tourists';
  return 'commuters';
}

function matchesCategory(text: string, category: typeof categories[number]) {
  const normalized = text.toLowerCase();
  return category.terms.some((term) => normalized.includes(term));
}

export default function PageTwelveIssues({ language, activeCategory, onCategoryChange }: { language: Language; activeCategory: CategoryKey; onCategoryChange: (category: CategoryKey) => void }) {
  const people = PeopleData as Person[];
  const paragraphs = useMemo(() => [
    ...getPersonStorySectionParagraphs('metro-impact-on-my-life'),
    ...getPersonStorySectionParagraphs('metro-impact-on-shenzhen'),
    ...getPersonStorySectionParagraphs('mobility-pattern'),
    ...getPersonStorySectionParagraphs('moments'),
  ], []);
  const active = categories.find((category) => category.key === activeCategory) ?? categories[0];
  const profilesByGroup = useMemo(() => {
    const result = new Map<GroupKey, Array<{ person: Person; text: string }>>();
    groups.forEach((group) => result.set(group.key, []));
    if (referenceCategoryData[active.key]) return result;
    paragraphs.forEach(({ personId, text }) => {
      if (!matchesCategory(text, active)) return;
      const person = people.find((candidate) => candidate.id === personId);
      if (!person) return;
      const group = getGroup(person);
      const existing = result.get(group) ?? [];
      if (!existing.some((item) => item.person.id === person.id && item.text === text)) existing.push({ person, text });
      result.set(group, existing);
    });
    return result;
  }, [active, paragraphs, people]);

  return (
    <section id="page-twelve-exploration" className="scroll-mt-12 py-10 sm:py-16">
      <h2 className="mt-4 text-[clamp(3.5rem,8vw,7rem)] font-semibold leading-[0.9] tracking-[-0.06em] text-[var(--color-ink)]">{active.label[language]}</h2>

      <nav aria-label={language === 'zh' ? '问题类别' : 'Issue categories'} className="mt-10 flex flex-wrap gap-x-8 gap-y-4 pb-4">
        {categories.map((category) => {
          const isActive = category.key === activeCategory;
          return (
            <button
              key={category.key}
              type="button"
              onClick={() => onCategoryChange(category.key)}
              className={`relative pb-2 text-base transition ${isActive ? 'font-semibold' : 'font-medium text-[var(--color-text-muted)] hover:text-[var(--color-ink)]'}`}
              style={{ color: isActive ? category.color : undefined }}
            >
              {category.label[language]}
              {isActive && <span className="absolute inset-x-0 -bottom-[1px] h-1" style={{ backgroundColor: category.color }} />}
            </button>
          );
        })}
      </nav>

      <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-x-12 lg:gap-y-16">
        {groups.map((group) => {
          const matches = profilesByGroup.get(group.key) ?? [];
          const provided = referenceCategoryData[active.key]?.[group.key];
          return (
            <article key={group.key} className="min-w-0">
              <header>
                <div className="flex min-h-[9rem] items-center gap-5">
                  {matches.length > 0 && <div className="relative h-28 w-36 shrink-0" aria-label={`${matches.length} ${group.label[language]}`}>
                    {matches.slice(0, 5).map((match, index) => {
                      const positions = ['left-1 top-8', 'left-12 top-0', 'left-20 top-10', 'left-1 top-20', 'left-12 top-24'];
                      return <Link key={match.person.id} to={`/people/${match.person.id}`} className={`absolute ${positions[index]} grid h-12 w-12 place-items-center rounded-full border-2 bg-[var(--color-canvas)] text-sm font-semibold transition hover:scale-110`} style={{ borderColor: group.color, color: group.color }} title={match.person.nickname || match.person.name || match.person.id}>
                        {(match.person.nickname || match.person.name || match.person.id).slice(0, 1)}
                      </Link>;
                    })}
                  </div>}
                  <img src={groupImages[group.key]} alt="" className="h-24 w-24 shrink-0 object-contain" />
                  <h3 className="text-2xl font-semibold leading-tight text-[var(--color-ink)] sm:text-3xl">{group.label[language]}</h3>
                </div>
              </header>
              <div className="relative mt-7 min-h-[10rem] px-1 py-6">
                <span className="absolute left-0 top-1 text-6xl font-serif leading-none" style={{ color: group.color }} aria-hidden="true">“</span>
                <p className="relative pt-2 text-lg font-medium leading-8 sm:text-xl sm:leading-9" style={{ color: group.color }}>
                  {provided?.quote || copy.noEvidence[language]}
                </p>
              </div>
              <div className="mt-7 grid gap-6">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-ink)]">{copy.issues[language]}</h4>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {(provided?.issues ?? []).map((issue) => (
                      <span key={issue} className="rounded-full px-5 py-2.5 text-sm font-semibold leading-6 text-white sm:text-base" style={{ backgroundColor: group.color }}>{issue}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-ink)]">{copy.recommendations[language]}</h4>
                  <ul className="mt-4 space-y-3 text-sm leading-6 text-[var(--color-ink)]">
                    {(provided?.recommendations ?? []).map((recommendation) => (
                      <li key={recommendation} className="flex gap-3"><span className="mt-2 h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: group.color }} />{recommendation}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="mt-8">
                <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-ink)]">{language === 'zh' ? '参与者' : `People${matches.length ? ` (${matches.length})` : ''}`}</h4>
              {!provided && matches.length > 0 ? (
                <div className="mt-4 space-y-5">
                  {matches.map(({ person, text }) => (
                    <Link key={`${person.id}-${text}`} to={`/people/${person.id}`} className="group block pt-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-city)]">
                      <p className="text-sm font-semibold text-[var(--color-ink)] group-hover:text-[var(--color-city)]">{person.nickname || person.name || person.id}</p>
                      <p className="mt-1 line-clamp-3 text-xs leading-5 text-[var(--color-text-muted)]">“{text}”</p>
                      <p className="mt-2 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-faint)]">{copy.profile[language]} →</p>
                    </Link>
                  ))}
                </div>
              ) : (
                <>
                  <div className="mt-5 flex items-center gap-2" aria-hidden="true">
                    {[0, 1, 2, 3].map((circle) => <span key={circle} className="h-9 w-9 rounded-full border-2" style={{ borderColor: `${group.color}55`, backgroundColor: `${group.color}10` }} />)}
                  </div>
                  <p className="mt-4 text-sm leading-6 text-[var(--color-text-muted)]">{copy.noEvidence[language]}</p>
                </>
              )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
