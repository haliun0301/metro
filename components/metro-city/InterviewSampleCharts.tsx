import { useMemo } from 'react';

import { PeopleData } from '../../data/metro-people/people';
import type { Person } from '../metro-people/PeopleCircles';

type Language = 'en' | 'zh';

type ComparisonItem = {
  label: string;
  value: number;
  displayValue: string;
};

const people = PeopleData as Person[];
const total = people.length;

const copy = {
  gender: { en: 'Gender', zh: '性别' },
  origin: { en: 'Connection to Shenzhen', zh: '与深圳的关联' },
  generation: { en: 'Birth decade', zh: '出生年代' },
  female: { en: 'Female', zh: '女性' },
  male: { en: 'Male', zh: '男性' },
  shenzhenBorn: { en: 'Shenzhen-born', zh: '深圳出生' },
  movedToShenzhen: { en: 'Moved to Shenzhen', zh: '迁入深圳' },
  peopleCount: { en: 'interviewees', zh: '位受访者' },
} as const;

const share = (value: number) => `${value} · ${Math.round((value / total) * 100)}%`;

function getDistributions(language: Language) {
  const genderCounts: Record<string, number> = {};
  const originCounts: Record<string, number> = {};
  const decadeCounts: Record<number, number> = {};

  people.forEach((person) => {
    if (person.gender) genderCounts[person.gender] = (genderCounts[person.gender] ?? 0) + 1;
    const origin = person.shenzhenBorn === true ? 'born' : person.shenzhenBorn === false ? 'moved' : 'unknown';
    originCounts[origin] = (originCounts[origin] ?? 0) + 1;
    if (typeof person.yearOfBirth === 'number') {
      const decade = Math.floor(person.yearOfBirth / 10) * 10;
      decadeCounts[decade] = (decadeCounts[decade] ?? 0) + 1;
    }
  });

  return [
    {
      key: 'gender',
      title: copy.gender[language],
      items: [
        { label: copy.female[language], value: genderCounts.female ?? 0, displayValue: share(genderCounts.female ?? 0) },
        { label: copy.male[language], value: genderCounts.male ?? 0, displayValue: share(genderCounts.male ?? 0) },
      ],
    },
    {
      key: 'origin',
      title: copy.origin[language],
      items: [
        { label: copy.shenzhenBorn[language], value: originCounts.born ?? 0, displayValue: share(originCounts.born ?? 0) },
        { label: copy.movedToShenzhen[language], value: originCounts.moved ?? 0, displayValue: share(originCounts.moved ?? 0) },
      ],
    },
    {
      key: 'generation',
      title: copy.generation[language],
      items: Object.entries(decadeCounts)
        .sort(([first], [second]) => Number(first) - Number(second))
        .map(([decade, value]) => ({
          label: language === 'zh' ? `${decade} 年代` : `${decade}s`,
          value,
          displayValue: share(value),
        })),
    },
  ];
}

function Bars({ title, items, axisLabel }: { title: string; items: ComparisonItem[]; axisLabel: string }) {
  return (
    <figure className="rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-canvas)] p-5 sm:p-6">
      <figcaption className="border-b border-[var(--color-hairline)] pb-4">
        <h3 className="text-base font-semibold text-[var(--color-ink)]">{title}</h3>
      </figcaption>
      <ol className="mt-5 space-y-4">
        {items.map((item) => (
          <li key={item.label}>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-medium text-[var(--color-ink)]">{item.label}</span>
              <span className="shrink-0 text-xs font-semibold tabular-nums text-[var(--color-text-muted)]">{item.displayValue}</span>
            </div>
            <div
              className="relative mt-2 h-2.5 overflow-hidden rounded-full bg-[var(--color-canvas-soft)]"
              role="meter"
              aria-label={`${item.label}: ${item.displayValue}`}
              aria-valuemin={0}
              aria-valuemax={total}
              aria-valuenow={item.value}
            >
              <span
                aria-hidden="true"
                className="block h-full rounded-full bg-[var(--color-city)] transition-[width] duration-500"
                style={{ width: `${Math.min((item.value / total) * 100, 100)}%` }}
              />
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-3 flex justify-between text-[0.65rem] font-medium uppercase tracking-[0.12em] text-[var(--color-text-faint)]">
        <span>0</span>
        <span>{axisLabel}</span>
      </p>
    </figure>
  );
}

/** Original "Interview sample composition" bar charts (gender, origin, birth decade), preserved after the network explorer replaced them. */
export default function InterviewSampleCharts({ language }: { language: Language }) {
  const distributions = useMemo(() => getDistributions(language), [language]);

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {distributions.map((distribution) => (
        <Bars
          key={distribution.key}
          title={distribution.title}
          items={distribution.items}
          axisLabel={`${total} ${copy.peopleCount[language]}`}
        />
      ))}
    </div>
  );
}
