import { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';

import type { Person } from '../../components/metro-people/PeopleCircles';
import TransportWordNetwork from '../../components/metro-city/TransportWordNetwork';
import { PeopleData } from '../../data/metro-people/people';
import { TRANSPORT_COMPARISON_SAMPLE } from '../../data/metro-city/transportComparisonSample';
import { TRANSPORT_WORD_COLORS } from '../../data/metro-city/transportWordNetwork';

type Language = 'en' | 'zh';

const copy = {
  literature: { en: 'Literature review', zh: '文献回顾' },
  literatureTitle: { en: 'From speed to access', zh: '从速度到可达性' },
  literatureParagraphs: {
    en: [
      'Transport comparisons are most useful when they look beyond speed. Accessibility research asks which opportunities people can reach, how much effort a journey requires, and how the built environment shapes those choices.',
      'Research on transport disadvantage adds an equity question: whose access is constrained by cost, location, service coverage, or personal circumstances? Together, these perspectives frame the comparison as lived experience, not a ranking of modes.',
    ],
    zh: [
      '比较交通方式时，速度并不是唯一尺度。可达性研究关注人们能够抵达哪些机会、一次出行需要付出多少精力，以及建成环境如何影响这些选择。',
      '关于交通不利处境的研究进一步提出公平问题：哪些人的出行会受到费用、居住位置、服务覆盖或个人处境的限制？这些视角让比较聚焦于真实体验，而不是给交通方式排名。',
    ],
  },
  references: { en: 'References', zh: '参考文献' },
  visualization: { en: 'Transport language', zh: '交通方式与感受' },
  modeSelector: { en: 'Choose a transport mode', zh: '选择交通方式' },
  account: { en: 'Interview accounts', zh: '受访者叙述' },
  profileUnavailable: { en: 'This participant profile is unavailable.', zh: '无法找到这位受访者的个人档案。' },
  openProfile: { en: 'Open participant profile', zh: '打开受访者个人档案' },
  mentions: { en: 'mentions in sample', zh: '次示例提及' },
  discussion: { en: 'Discussion', zh: '讨论' },
  discussionTitle: { en: 'What a comparison can reveal', zh: '比较可以揭示什么' },
  discussionParagraphs: {
    en: [
      'The same journey can feel reliable on a train, close to the street on a bus, or private in a car. Those descriptions point to different priorities: predictable travel, local access, carrying capacity, comfort, and the time spent in traffic.',
      'The next research step is to replace this prototype with coded interview excerpts, documented word counts, and participant-approved quotations. Counts should be interpreted alongside context, not as proof that one mode is better or more widely used.',
    ],
    zh: [
      '同一段旅程，乘地铁可能让人觉得稳定，乘公交能贴近街道，开车则更私密。这些描述指向不同的需求：出行是否可预期、能否就近抵达、是否方便携物、是否舒适，以及堵车耗时。',
      '下一步研究应以经过编码的访谈片段、可追溯的词频统计和经受访者许可的引语替换此原型。次数需要结合语境解读，不能据此证明某种方式更好或使用更广泛。',
    ],
  },
} as const;

const references = [
  {
    title: 'Hansen, W. G. (1959). “How Accessibility Shapes Land Use.”',
    publication: 'Journal of the American Institute of Planners, 25(2), 73-76.',
    url: 'https://doi.org/10.1080/01944365908978307',
  },
  {
    title: 'Lucas, K. (2012). “Transport and social exclusion: Where are we now?”',
    publication: 'Transport Policy, 20, 105-113.',
    url: 'https://doi.org/10.1016/j.tranpol.2012.01.013',
  },
];

const modeOrder = ['plane', 'bus', 'metro', 'car', 'ebike'] as const;

const transportModes = modeOrder
  .map((id) => TRANSPORT_COMPARISON_SAMPLE.find((mode) => mode.id === id))
  .filter((mode): mode is (typeof TRANSPORT_COMPARISON_SAMPLE)[number] => mode !== undefined);

const headerModeWords = [...transportModes[0].words].sort((a, b) => b.count - a.count).slice(0, 16);
export const CITY_HEADER_WORDS = headerModeWords.map((word, index) => {
  const color = TRANSPORT_WORD_COLORS[transportModes[0].words.indexOf(word) % TRANSPORT_WORD_COLORS.length];
  return {
    id: word.id,
    label: word.label,
    size: index < 4 ? ('large' as const) : ('regular' as const),
    color,
    background: `color-mix(in srgb, ${color} 18%, var(--color-canvas))`,
  };
});
const cityHeaderWordIds = new Set(CITY_HEADER_WORDS.map((word) => word.id));
export function getCityHeaderWordLayoutId(id: string) {
  return `essay-10-word-${id}`;
}

export function TransportWordCloud({
  language,
  selectorLabels,
  hasReachedWordCloud = true,
  sharedHeaderWords = false,
}: {
  language: Language;
  selectorLabels?: Array<{ id: string; label: string }>;
  hasReachedWordCloud?: boolean;
  sharedHeaderWords?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const [activeModeId, setActiveModeId] = useState('plane');
  const [hovered, setHovered] = useState<{ word: (typeof transportModes)[number]['words'][number]; color: string; anchor: KeywordAnchor } | null>(null);
  const activeMode = transportModes.find((mode) => mode.id === activeModeId) ?? transportModes[0];
  const maxCount = Math.max(...transportModes.flatMap((mode) => mode.words.map((word) => word.count)));

  return (
    <section className="w-full py-10 sm:py-14" aria-label={language === 'zh' ? '交通方式词云' : 'Transport word cloud'}>
      <div className={`grid min-h-[70svh] gap-6 ${selectorLabels ? 'grid-cols-[6rem_minmax(0,1fr)] sm:grid-cols-[8rem_minmax(0,1fr)] lg:grid-cols-[12rem_minmax(0,1fr)]' : 'grid-cols-1'}`}>
        {selectorLabels && (
        <nav aria-label={language === 'zh' ? '选择分类' : 'Choose a category'} className="flex flex-col justify-center gap-5">
          {(selectorLabels ?? transportModes.map((mode) => ({ id: mode.id, label: mode.label[language] }))).map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveModeId(transportModes[index % transportModes.length].id)}
              className={`text-left uppercase tracking-[0.04em] transition-colors ${index === transportModes.findIndex((mode) => mode.id === activeMode.id) ? 'font-semibold text-[var(--color-ink)]' : 'font-medium text-[var(--color-text-muted)]'}`}
            >
              {item.label}
            </button>
          ))}
        </nav>
        )}
        <div className="flex content-center flex-wrap items-center gap-x-3 gap-y-1 py-10">
          {activeMode.words
            .map((word, wordIndex) => ({ word, wordIndex }))
            .filter(({ word }) => !sharedHeaderWords || hasReachedWordCloud || !cityHeaderWordIds.has(word.id))
            .map(({ word, wordIndex }, index) => (
            <motion.span
              key={word.id}
              layout={sharedHeaderWords && cityHeaderWordIds.has(word.id) ? true : undefined}
              layoutId={sharedHeaderWords && cityHeaderWordIds.has(word.id) ? getCityHeaderWordLayoutId(word.id) : undefined}
              initial={sharedHeaderWords && hasReachedWordCloud && cityHeaderWordIds.has(word.id) && !reduceMotion
                ? { opacity: 0, y: -96 }
                : false}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                layout: { duration: reduceMotion ? 0 : 0.95, delay: reduceMotion ? 0 : index * 0.015, ease: [0.22, 1, 0.36, 1] },
                y: { duration: reduceMotion ? 0 : 0.95, delay: reduceMotion ? 0 : index * 0.015, ease: [0.22, 1, 0.36, 1] },
                opacity: { duration: reduceMotion ? 0 : 0.18 },
              }}
              tabIndex={0}
              onMouseEnter={(event) => setHovered(readKeywordHover(event.currentTarget, word, TRANSPORT_WORD_COLORS[wordIndex % TRANSPORT_WORD_COLORS.length]))}
              onFocus={(event) => setHovered(readKeywordHover(event.currentTarget, word, TRANSPORT_WORD_COLORS[wordIndex % TRANSPORT_WORD_COLORS.length]))}
              onMouseLeave={() => setHovered(null)}
              onBlur={() => setHovered(null)}
              className="cursor-default font-semibold uppercase leading-[0.92] tracking-[-0.045em] transition-[opacity,transform,padding,border-radius] duration-300 hover:-translate-y-0.5 hover:rounded-full hover:border-2 hover:border-current hover:bg-[var(--color-canvas)] hover:px-4 hover:py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-city)] motion-reduce:transition-none"
              style={{
                color: TRANSPORT_WORD_COLORS[wordIndex % TRANSPORT_WORD_COLORS.length],
                fontSize: `clamp(1.5rem, calc(1.5rem + ${(word.count / maxCount) * 2.8}vw), 4.5rem)`,
              }}
            >
              {word.label[language]}
            </motion.span>
          ))}
        </div>
      </div>
      <KeywordHoverOverlay hovered={hovered} language={language} />
    </section>
  );
}

const cityComparisonCards = [
  { id: 'tokyo', label: { en: 'Tokyo', zh: '东京' }, country: { en: 'Japan', zh: '日本' }, image: '/images/cities/Tokyo.png' },
  { id: 'guangzhou', label: { en: 'Guangzhou', zh: '广州' }, country: { en: 'China', zh: '中国' }, image: '/images/cities/Guangzhou.png' },
  { id: 'london', label: { en: 'London', zh: '伦敦' }, country: { en: 'United Kingdom', zh: '英国' }, image: '/images/cities/London.png' },
  { id: 'beijing', label: { en: 'Beijing', zh: '北京' }, country: { en: 'China', zh: '中国' }, image: '/images/cities/Beijing.png' },
  { id: 'shanghai', label: { en: 'Shanghai', zh: '上海' }, country: { en: 'China', zh: '中国' }, image: '/images/cities/Shanghai.png' },
  { id: 'hangzhou', label: { en: 'Hangzhou', zh: '杭州' }, country: { en: 'China', zh: '中国' }, image: '/images/cities/Hangzhou.png' },
  { id: 'shenzhen', label: { en: 'Shenzhen', zh: '深圳' }, country: { en: 'China', zh: '中国' }, image: '/images/cities/Shenzhen.png' },
] as const;

export function CityComparisonGallery({ language }: { language: Language }) {
  const maxCount = Math.max(...transportModes.flatMap((mode) => mode.words.map((word) => word.count)));

  return (
    <section className="w-full py-8 sm:py-12" aria-label={language === 'zh' ? '城市地铁比较' : 'City metro comparison'}>
      <div className="space-y-16 sm:space-y-24">
        {cityComparisonCards.map((city, cityIndex) => {
          const words = transportModes[cityIndex % transportModes.length].words;
          return (
            <article key={city.id} className="grid gap-8 pt-8 lg:grid-cols-2 lg:gap-14">
              <div className={`min-w-0 ${cityIndex % 2 === 1 ? 'lg:order-2' : ''}`}>
                <div className="h-[22rem] overflow-hidden rounded-[var(--radius-md)] bg-[var(--color-canvas-soft)] sm:h-[28rem] lg:h-[34rem]">
                  <img src={city.image} alt={city.label[language]} className="h-full w-full object-cover" loading={cityIndex > 1 ? 'lazy' : 'eager'} />
                </div>
                <h2 className="mt-4 text-2xl font-semibold tracking-[-0.03em] text-[var(--color-ink)] sm:text-3xl">{city.label[language]}</h2>
                <p className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">{city.country[language]}</p>
              </div>
              <div className={`flex min-h-[18rem] content-center flex-wrap items-center gap-x-3 gap-y-2 py-4 sm:min-h-[22rem] sm:gap-x-4 sm:gap-y-3 ${cityIndex % 2 === 1 ? 'lg:order-1' : ''}`}>
                {words.map((word, wordIndex) => (
                  <motion.span key={`${city.id}-${word.id}`} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.45, delay: wordIndex * 0.025 }} className="font-semibold uppercase leading-[0.9] tracking-[-0.045em]" style={{ color: TRANSPORT_WORD_COLORS[wordIndex % TRANSPORT_WORD_COLORS.length], fontSize: `clamp(1.35rem, calc(1.35rem + ${(word.count / maxCount) * 2.2}vw), 3.8rem)` }}>
                    {word.label[language]}
                  </motion.span>
                ))}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

const peopleById = new Map(
  (PeopleData as Person[])
    .filter((person): person is Person & { id: string } => Boolean(person.id))
    .map((person) => [person.id, person]),
);

function getPersonName(person: Person, language: Language) {
  return language === 'zh'
    ? person.nicknameCn || person.nickname || person.name
    : person.nickname || person.name;
}

type KeywordAnchor = {
  left: number;
  top: number;
  width: number;
  height: number;
  fontSize: string;
  viewportWidth: number;
  viewportHeight: number;
};

type SampleWordItem = (typeof transportModes)[number]['words'][number];

function readKeywordHover(element: HTMLElement, word: SampleWordItem, color: string) {
  const rect = element.getBoundingClientRect();
  return {
    word,
    color,
    anchor: {
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      fontSize: window.getComputedStyle(element).fontSize,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
    },
  };
}

function KeywordHoverOverlay({
  hovered,
  language,
}: {
  hovered: { word: SampleWordItem; color: string; anchor: KeywordAnchor } | null;
  language: Language;
}) {
  const reduceMotion = useReducedMotion();
  const cards = useMemo(() => {
    if (!hovered) return [];
    const { anchor, word } = hovered;
    const { viewportHeight, viewportWidth } = anchor;
    const isNarrow = viewportWidth < 760;
    const accounts = word.accounts.slice(0, isNarrow ? 3 : 4);
    const cardWidth = isNarrow
      ? Math.min(280, Math.max(220, viewportWidth - 24))
      : Math.min(320, Math.max(240, viewportWidth - 32));
    const cardHeight = 136;
    const centerX = anchor.left + anchor.width / 2;
    const centerY = anchor.top + anchor.height / 2;
    const radiusX = isNarrow
      ? Math.min(130, Math.max(80, viewportWidth * 0.28))
      : Math.min(300, Math.max(cardWidth / 2 + 24, viewportWidth * 0.2));
    const radiusY = isNarrow
      ? Math.min(190, Math.max(140, viewportHeight * 0.23))
      : Math.min(190, Math.max(125, viewportHeight * 0.22));
    const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

    return accounts.map((account, index) => {
      const angle = accounts.length === 1
        ? 0
        : accounts.length === 2
          ? index * Math.PI
          : (index / accounts.length) * Math.PI * 2 - Math.PI / 2;
      const orbitLeft = clamp(centerX + Math.cos(angle) * radiusX - cardWidth / 2, 12, viewportWidth - cardWidth - 12);
      const orbitTop = clamp(centerY + Math.sin(angle) * radiusY - cardHeight / 2, 12, viewportHeight - cardHeight - 12);
      const left = isNarrow
        ? orbitLeft
        : clamp(centerX + (index % 2 === 0 ? -cardWidth - 28 : 28), 12, viewportWidth - cardWidth - 12);
      const top = isNarrow
        ? orbitTop
        : index % 2 === 0 ? 24 : viewportHeight - cardHeight - 24;
      return {
        account,
        left,
        top,
        width: cardWidth,
        originX: centerX - (left + cardWidth / 2),
        originY: centerY - (top + cardHeight / 2),
      };
    });
  }, [hovered]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {hovered && (
        <motion.div
          key={hovered.word.id}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          {cards.map(({ account, left, top, width, originX, originY }, index) => {
            const person = peopleById.get(account.personId);
            const displayName = person ? getPersonName(person, language) : account.personId;
            const occupation = language === 'zh'
              ? person?.occupationCn || person?.occupation
              : person?.occupation || person?.occupationCn;
            const accentColor = person?.circleColor || hovered.color;

            return (
              <motion.article
                key={`${account.personId}-${index}`}
                className="pointer-events-none absolute z-10 rounded-[var(--radius-md)] border px-4 py-3 shadow-[0_18px_50px_rgba(15,23,42,0.16)] backdrop-blur-sm"
                style={{
                  left,
                  top,
                  width,
                  borderColor: `color-mix(in srgb, ${accentColor} 40%, var(--color-hairline))`,
                  backgroundColor: `color-mix(in srgb, ${accentColor} 8%, white)`,
                }}
                initial={{ opacity: 0, scale: 0.9, x: originX, y: originY }}
                animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                transition={reduceMotion
                  ? { duration: 0 }
                  : { type: 'spring', stiffness: 170, damping: 24, mass: 0.9, delay: index * 0.05 }}
              >
                <header className="flex items-center gap-2">
                  <span
                    className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full text-xs font-semibold text-[var(--color-ink)]"
                    style={{ backgroundColor: person?.profileImage?.src ? 'transparent' : accentColor }}
                  >
                    {person?.profileImage?.src ? (
                      <img src={person.profileImage.src} alt="" className="h-full w-full object-cover" />
                    ) : (displayName || account.personId).trim().slice(0, 1)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--color-ink)]">{displayName}</p>
                    <p className="truncate text-xs text-[var(--color-text-muted)]">{occupation || account.personId}</p>
                  </div>
                </header>
                <blockquote className="mt-2 text-sm leading-5 text-[var(--color-text-muted)]">
                  <span aria-hidden="true" style={{ color: accentColor }}>“</span>
                  {account.quote[language]}”
                </blockquote>
              </motion.article>
            );
          })}

        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export default function TransportComparisonEssay({
  language,
  title,
  introduction,
}: {
  language: Language;
  title: string;
  introduction: string;
}) {
  const [activeModeId, setActiveModeId] = useState<string>('plane');
  const [activeWordId, setActiveWordId] = useState<string | null>(null);
  const modeButtonRefs = useRef(new Map<string, HTMLButtonElement>());
  const activeMode = transportModes.find((mode) => mode.id === activeModeId) ?? transportModes[0];
  const activeModeIndex = transportModes.findIndex((mode) => mode.id === activeMode.id);
  const modesInWheel = transportModes
    .map((mode, index) => {
      let offset = index - activeModeIndex;
      if (offset > Math.floor(transportModes.length / 2)) offset -= transportModes.length;
      if (offset < -Math.floor(transportModes.length / 2)) offset += transportModes.length;
      return { mode, offset };
    })
    .sort((a, b) => a.offset - b.offset);
  const activeWord = activeMode.words.find((word) => word.id === activeWordId);
  const maxCount = Math.max(...transportModes.flatMap((mode) => mode.words.map((word) => word.count)));

  return (
    <div className="w-full max-w-none">
      <section aria-labelledby="transport-essay-title" className="relative left-1/2 min-h-[calc(100dvh-3rem)] w-screen -translate-x-1/2">
        <div className="relative min-h-[calc(100dvh-3rem)] w-full">
          <header className="relative z-10 py-5 md:absolute md:left-[13%] md:top-1/2 md:w-[26%] md:-translate-y-1/2 md:py-0">
          <h1 id="transport-essay-title" className="pointer-events-none type-page-heading max-w-none text-[var(--color-ink)]">
              {title}
            </h1>
            <p className="sr-only">{introduction}</p>
          </header>
          <TransportWordNetwork language={language} />
        </div>
      </section>

      <section id="transport-literature-review" aria-labelledby="transport-literature-heading" className="scroll-mt-12 py-10 sm:py-14">
        <div className="max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-city)]">{copy.literature[language]}</p>
          <h2 id="transport-literature-heading" className="type-section-heading mt-3">{copy.literatureTitle[language]}</h2>
          <div className="mt-5 grid grid-cols-1 gap-x-12 gap-y-4 text-base leading-8 text-[var(--color-text-muted)] md:grid-cols-2">
            {copy.literatureParagraphs[language].map((paragraph) => <p key={paragraph} className="max-w-[65ch]">{paragraph}</p>)}
          </div>
        </div>
      </section>

      <section
        id="transport-word-visualization"
        className="scroll-mt-12 py-10 sm:py-14"
      >
        <div
          data-transport-word-frame
          className="min-h-[42rem] overflow-visible rounded-none bg-[var(--color-canvas)] text-[var(--color-ink)] md:min-h-[26rem]"
          onMouseLeave={() => setActiveWordId(null)}
        >
          <div className="grid min-h-[42rem] grid-cols-[6rem_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_15rem] sm:grid-cols-[7rem_minmax(0,1fr)] md:grid-cols-[6.5rem_minmax(0,1fr)_13rem] md:grid-rows-1 lg:grid-cols-[8rem_minmax(0,1fr)_16rem] xl:grid-cols-[13rem_minmax(0,1fr)_20rem]">
          <nav
            aria-label={copy.modeSelector[language]}
            className="relative col-start-1 row-start-1 min-h-0 overflow-visible px-3"
          >
            <ul className="relative h-full w-full">
              {modesInWheel.map(({ mode, offset }) => {
                const isSelected = mode.id === activeMode.id;
                const distanceFromCenter = Math.abs(offset);
                const modeIndex = transportModes.findIndex((item) => item.id === mode.id);

                return (
                  <li
                    key={mode.id}
                    className="absolute left-0 top-1/2 origin-left transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                    style={{
                      opacity: isSelected ? 1 : distanceFromCenter === 1 ? 0.62 : 0.38,
                      transform: `translateY(calc(-50% + ${offset * 3.25}rem)) scale(${isSelected ? 1.6 : 1})`,
                    }}
                  >
                    <button
                      ref={(node) => {
                        if (node) modeButtonRefs.current.set(mode.id, node);
                        else modeButtonRefs.current.delete(mode.id);
                      }}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setActiveModeId(mode.id);
                        setActiveWordId(null);
                      }}
                      onKeyDown={(event) => {
                        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
                        event.preventDefault();
                        const nextIndex = (modeIndex + (event.key === 'ArrowDown' ? 1 : -1) + transportModes.length) % transportModes.length;
                        const nextMode = transportModes[nextIndex];
                        setActiveModeId(nextMode.id);
                        setActiveWordId(null);
                        requestAnimationFrame(() => modeButtonRefs.current.get(nextMode.id)?.focus());
                      }}
                      className={`whitespace-nowrap border-0 bg-transparent p-0 text-left uppercase tracking-[0.04em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-city)] ${isSelected ? 'font-semibold text-[var(--color-ink)]' : 'font-medium text-[var(--color-text-muted)]'}`}
                      style={{
                        fontSize: 'clamp(0.65rem, 1.5vw, 1.4rem)',
                        lineHeight: 1.05,
                      }}
                    >
                      {mode.label[language]}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <ul className="col-start-2 row-start-1 flex min-h-0 flex-col items-start justify-start gap-y-0.5 overflow-visible px-3 py-5 sm:px-7 sm:py-8 lg:col-start-2 lg:px-10 xl:px-12">
            {activeMode.words.map((word, index) => {
              const selected = word.id === activeWordId;
              const isDimmed = activeWordId !== null && !selected;

              return (
                <li key={word.id} className="max-w-full">
                  <button
                    type="button"
                    aria-pressed={selected}
                    aria-label={`${word.label[language]}, ${word.count} ${copy.mentions[language]}`}
                    onMouseEnter={() => setActiveWordId(word.id)}
                    onFocus={() => setActiveWordId(word.id)}
                    onClick={() => setActiveWordId(word.id)}
                    className="max-w-full break-words text-left font-semibold uppercase leading-[0.95] tracking-[-0.045em] transition-[opacity,transform,padding,border-radius] duration-150 hover:-translate-y-0.5 hover:rounded-full hover:border-2 hover:border-current hover:bg-[var(--color-canvas)] hover:px-4 hover:py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-city)] motion-reduce:transition-none"
                    style={{
                      color: TRANSPORT_WORD_COLORS[index % TRANSPORT_WORD_COLORS.length],
                      fontSize: `clamp(1.5rem, calc(1.5rem + ${(word.count / maxCount) * 2.8}vw), 4.5rem)`,
                      lineHeight: 0.92,
                      opacity: isDimmed ? 0.2 : 1,
                    }}
                  >
                    {word.label[language]}
                  </button>
                </li>
              );
            })}
          </ul>

          <aside
            aria-label={copy.account[language]}
            className="col-span-2 col-start-1 row-start-2 min-h-0 overflow-y-auto px-5 py-4 sm:px-7 md:col-span-1 md:col-start-3 md:row-start-1 md:px-5 md:py-5 xl:px-6"
          >
            {activeWord ? (
              <div className="grid gap-x-10 gap-y-8 border-t border-[var(--color-hairline)] pt-8 md:grid-cols-1 md:border-t-0 md:pt-0">
                {activeWord.accounts.map(({ personId, quote }) => {
                  const person = peopleById.get(personId);
                  if (!person) {
                    return <p key={personId} role="alert" className="py-3 text-xs text-[var(--color-text-muted)]">{copy.profileUnavailable[language]}</p>;
                  }
                  const displayName = getPersonName(person, language);
                  const initial = displayName.trim().slice(0, 1);

                  return (
                    <article key={personId} className="flex items-start gap-5 py-1.5 xl:gap-6 xl:py-3">
                      <Link
                        to={`/people/${personId}`}
                        aria-label={`${copy.openProfile[language]}: ${displayName}`}
                        title={`${copy.openProfile[language]}: ${displayName}`}
                        className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full border-2 border-[#2A78D5] bg-[var(--color-canvas)] text-base font-semibold text-[#2A78D5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-city)]"
                        style={{
                          backgroundColor: person.profileImage?.src ? 'transparent' : 'var(--color-canvas)',
                          backgroundImage: person.profileImage?.src ? `url("${person.profileImage.src}")` : undefined,
                          backgroundPosition: 'center',
                          backgroundSize: 'cover',
                        }}
                      >
                        {!person.profileImage?.src && initial}
                      </Link>
                      <div className="min-w-0 flex-1">
                        <blockquote className="text-base leading-7 text-[var(--color-text-muted)]">
                          “{quote[language]}”
                        </blockquote>
                        <p className="mt-3 text-sm font-semibold text-[var(--color-ink)]">
                          {displayName}
                          <span className="font-normal text-[var(--color-text-faint)]"> · {language === 'zh' ? person.occupationCn || person.occupation : person.occupation || person.occupationCn}</span>
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : null}
          </aside>
          </div>
        </div>
      </section>

      <section id="transport-discussion" aria-labelledby="transport-discussion-heading" className="scroll-mt-12 py-10 sm:py-14">
        <div className="max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-city)]">{copy.discussion[language]}</p>
          <h2 id="transport-discussion-heading" className="type-section-heading mt-3">{copy.discussionTitle[language]}</h2>
          <div className="mt-5 grid grid-cols-1 gap-x-12 gap-y-4 text-base leading-8 text-[var(--color-text-muted)] md:grid-cols-2">
            {copy.discussionParagraphs[language].map((paragraph) => <p key={paragraph} className="max-w-[65ch]">{paragraph}</p>)}
          </div>
        </div>
      </section>

      <section id="transport-references" aria-labelledby="transport-references-heading" className="scroll-mt-12 py-10 sm:py-14">
        <div className="max-w-3xl">
          <h2 id="transport-references-heading" className="type-section-heading">{copy.references[language]}</h2>
          <ol className="mt-5 space-y-2 text-sm leading-6">
            {references.map((reference) => (
              <li key={reference.url}>
                <a
                  href={reference.url}
                  target="_blank"
                  rel="noreferrer"
                  className="font-medium text-[var(--color-city)] underline decoration-[var(--color-city)]/30 underline-offset-4 hover:decoration-[var(--color-city)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-city)]"
                >
                  {reference.title}
                </a>
                <span className="text-[var(--color-text-muted)]"> {reference.publication}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
