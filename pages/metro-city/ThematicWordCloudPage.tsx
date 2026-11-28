import { useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { createPortal } from 'react-dom';

import OccupationCloud from '../../components/metro-people/OccupationCloud';
import type { Person } from '../../components/metro-people/PeopleCircles';
import { TRANSPORT_WORD_COLORS } from '../../data/metro-city/transportWordNetwork';
import { WORD_CLOUD_PROTOTYPE_ACCOUNTS } from '../../data/metro-city/wordCloudPrototypeAccounts';
import { PeopleData } from '../../data/metro-people/people';
import { getPersonStorySectionParagraphs } from '../../data/metro-people/personStories';

type Language = 'en' | 'zh';

// Hover quote presentation switch:
// A = separate light quote overlays (current)
// B = original full-screen dark overlay with dark quote panels
export const HOVER_QUOTE_PRESENTATION: 'A' | 'B' = 'A';

const WORD_CLOUD_TOPICS = [
  {
    index: 8,
    sectionId: 'metro-impact-on-my-life',
    en: {
      empty: 'No interview text is available for this theme yet.',
    },
    zh: {
      empty: '此主题目前没有可用的访谈文本。',
    },
  },
  {
    index: 9,
    sectionId: 'metro-impact-on-shenzhen',
    en: {
      empty: 'No interview text is available for this theme yet.',
    },
    zh: {
      empty: '此主题目前没有可用的访谈文本。',
    },
  },
] as const;

const prototypePeople: Person[] = WORD_CLOUD_PROTOTYPE_ACCOUNTS.map((account, index) => ({
  id: account.personId,
  name: account.name.en,
  nickname: account.name.en,
  nicknameCn: account.name.zh,
  profileUrl: '',
  occupation: account.role.en,
  occupationCn: account.role.zh,
  circleColor: TRANSPORT_WORD_COLORS[index % TRANSPORT_WORD_COLORS.length],
}));
const peopleById = new Map(
  [...PeopleData as Person[], ...prototypePeople].map((person) => [person.id, person]),
);
const prototypeParagraphs = WORD_CLOUD_PROTOTYPE_ACCOUNTS.flatMap(({ personId, paragraphs }) =>
  paragraphs.map((text) => ({ personId, text })),
);
// POS-checked adjective forms in the current interview excerpts.
const adjectiveVocabulary = new Set([
  'afraid', 'convenient', 'dense', 'far', 'limited', 'round', 'soaring',
]);
const lifeImpactKeywordVocabulary = [
  'world',
  'radius',
  'influence',
  'limited',
  'Nanshan',
  'subway',
  'wherever',
  'afraid',
  'far',
  'Longgang',
  'round trip',
  'Dapeng',
  'convenient',
  'convenience',
  'leisure time',
  'travel',
  'play',
  'nearby',
  'friends',
  'choices',
  'plans',
  'places',
  'tiring',
  'long',
  'whole day',
  'real',
  'before',
  'now',
  'going',
  'need',
  'meet',
  'changed',
  'changes',
  'expands',
  'wider',
  'less',
  'nearby places',
  'committing',
  'took planning',
  'extra convenience',
  'whole',
] as const;
export const LIFE_IMPACT_PILL_BASE_CLASS = 'inline-flex items-center whitespace-nowrap rounded-full border-2 font-medium text-[var(--color-ink)]';
export const LIFE_IMPACT_PILL_SIZE_CLASSES = {
  large: 'px-5 py-2 text-2xl sm:text-[1.75rem]',
  regular: 'px-4 py-1.5 text-xl sm:text-2xl',
} as const;
const lifeImpactHeaderWordLayout = [
  {
    word: 'Subway',
    size: 'large',
  },
  {
    word: 'Limited',
    size: 'large',
  },
  {
    word: 'Nanshan',
    size: 'large',
  },
  {
    word: 'Wherever',
    size: 'large',
  },
  {
    word: 'Afraid',
    size: 'regular',
  },
  {
    word: 'Convenience',
    size: 'regular',
  },
  {
    word: 'Convenient',
    size: 'regular',
  },
  {
    word: 'Dapeng',
    size: 'regular',
  },
  {
    word: 'Far',
    size: 'regular',
  },
  {
    word: 'Influence',
    size: 'regular',
  },
  {
    word: 'Leisure time',
    size: 'regular',
  },
  {
    word: 'Longgang',
    size: 'regular',
  },
  {
    word: 'Play',
    size: 'regular',
  },
  {
    word: 'Radius',
    size: 'regular',
  },
  {
    word: 'Round trip',
    size: 'regular',
  },
  {
    word: 'Travel',
    size: 'regular',
  },
  {
    word: 'World',
    size: 'regular',
  },
] as const;
export const LIFE_IMPACT_HEADER_WORDS = lifeImpactHeaderWordLayout.map((item, index) => {
  const color = TRANSPORT_WORD_COLORS[index % TRANSPORT_WORD_COLORS.length];
  return {
    ...item,
    color,
    background: `color-mix(in srgb, ${color} 18%, var(--color-canvas))`,
  };
});
const lifeImpactHeaderWordsByName = new Map(
  LIFE_IMPACT_HEADER_WORDS.map((item) => [item.word.toLowerCase(), item]),
);
const lifeImpactHeaderWordNames = new Set(
  lifeImpactHeaderWordsByName.keys(),
);
const sentencePattern = /(?:[^.!?。！？]+[.!?。！？]+["'”’)\]]*|[^.!?。！？]+$)/gu;

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function getLifeImpactHeaderWordLayoutId(word: string) {
  return `essay-9-word-${word.toLowerCase().replace(/\s+/g, '-')}`;
}

function getKeywordCounts(
  paragraphs: Array<{ personId: string; text: string }>,
  vocabulary: Iterable<string>,
) {
  return [...vocabulary]
    .map((word) => {
      const pattern = new RegExp(`\\b${escapeRegExp(word)}\\b`, 'gi');
      const count = paragraphs.reduce((total, { text }) => total + (text.match(pattern)?.length ?? 0), 0);
      return { word, count };
    })
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word));
}

function getMatchingInterviews(word: string, paragraphs: Array<{ personId: string; text: string }>) {
  const escapedWord = escapeRegExp(word);
  const wordPattern = new RegExp(`\\b${escapedWord}\\b`, 'i');
  const matchesByPerson = new Map<string, string[]>();

  paragraphs.forEach(({ personId, text }) => {
    const matchingSentences = (text.match(sentencePattern) ?? [text])
      .map((sentence) => sentence.trim())
      .filter((sentence) => wordPattern.test(sentence));
    if (matchingSentences.length === 0) return;

    const quotes = matchesByPerson.get(personId) ?? [];
    matchingSentences.forEach((sentence) => {
      if (!quotes.includes(sentence)) quotes.push(sentence);
    });
    matchesByPerson.set(personId, quotes);
  });

  return [...matchesByPerson].map(([personId, quotes]) => ({
    personId,
    person: peopleById.get(personId),
    quotes,
  }));
}

function highlightWord(text: string, word: string) {
  const pattern = new RegExp(`(\\b${escapeRegExp(word)}\\b)`, 'gi');
  return text.split(pattern).map((part, index) => (
    index % 2 === 1
      ? <mark key={index} className="rounded-sm bg-[var(--color-city)]/15 px-0.5 font-semibold text-[var(--color-city)]">{part}</mark>
      : part
  ));
}

type InterviewQuote = {
  id: string;
  personId: string;
  person: Person | undefined;
  text: string;
};

type HoverAnchor = {
  left: number;
  top: number;
  width: number;
  height: number;
  viewportWidth: number;
  viewportHeight: number;
};

function getInterviewQuotes(
  paragraphs: Array<{ personId: string; text: string }>,
  selectedWords: string[],
): InterviewQuote[] {
  const selectedPattern = selectedWords.length
    ? new RegExp(`\\b(?:${selectedWords.map(escapeRegExp).sort((a, b) => b.length - a.length).join('|')})\\b`, 'i')
    : null;
  const quotes: InterviewQuote[] = [];

  paragraphs.forEach(({ personId, text }, paragraphIndex) => {
    const sentences = (text.match(sentencePattern) ?? [text])
      .map((sentence) => sentence.trim())
      .filter(Boolean);

    sentences.forEach((sentence, sentenceIndex) => {
      if (selectedPattern && !selectedPattern.test(sentence)) return;
      quotes.push({
        id: `${personId}-${paragraphIndex}-${sentenceIndex}`,
        personId,
        person: peopleById.get(personId),
        text: sentence,
      });
    });
  });

  return quotes;
}

const highlightPalette = [
  {
    background: 'color-mix(in srgb, var(--color-primary) 28%, var(--color-canvas))',
    color: 'var(--color-ink)',
  },
  {
    background: 'color-mix(in srgb, var(--color-accent) 24%, var(--color-canvas))',
    color: 'var(--color-ink)',
  },
  {
    background: 'color-mix(in srgb, var(--color-city) 18%, var(--color-canvas))',
    color: 'var(--color-ink)',
  },
] as const;

function highlightSelectedWords(text: string, selectedWords: string[]) {
  if (selectedWords.length === 0) return text;

  const alternatives = [...selectedWords]
    .sort((a, b) => b.length - a.length)
    .map(escapeRegExp)
    .join('|');
  const pattern = new RegExp(`\\b(${alternatives})\\b`, 'gi');

  return text.split(pattern).map((part, index) => {
    if (index % 2 === 0) return part;
    const selectedIndex = selectedWords.findIndex((word) => word.toLowerCase() === part.toLowerCase());
    const highlight = highlightPalette[Math.max(selectedIndex, 0) % highlightPalette.length];

    return (
      <mark
        key={`${index}-${part}`}
        className="rounded-sm px-0.5 font-semibold"
        style={{ backgroundColor: highlight.background, color: highlight.color }}
      >
        {part}
      </mark>
    );
  });
}

function formatKeyword(word: string) {
  return word.replace(/\b[a-z]/g, (letter) => letter.toUpperCase());
}

const interactiveCopy = {
  clear: { en: 'Clear selection', zh: '清除选择' },
  selected: { en: 'selected keywords', zh: '个已选关键词' },
  quoteHeading: { en: 'Interview excerpts', zh: '访谈片段' },
  overview: {
    en: 'Available interview excerpts include clearly labeled prototype accounts. Select a keyword to follow an idea through different participants’ words.',
    zh: '访谈摘录中包含明确标注的原型示例。选择关键词，追踪它们如何出现在不同受访者的叙述中。',
  },
  filtered: {
    en: 'Showing excerpts that include at least one selected keyword.',
    zh: '显示包含至少一个已选关键词的访谈片段。',
  },
  noMatches: { en: 'No matching excerpts were found.', zh: '没有找到匹配的访谈片段。' },
  participant: { en: 'Participant', zh: '受访者' },
} as const;

const sentimentCopy = {
  negative: { en: 'Negative', zh: '负面' },
  neutral: { en: 'Neutral', zh: '中性' },
  positive: { en: 'Positive', zh: '正面' },
} as const;

const sentimentTerms = {
  negative: ['afraid', 'limited', 'far', 'difficult', 'hard', 'problem', 'worse', 'less', 'cannot', 'couldn’t', 'unable', 'expensive', 'crowded'],
  positive: ['convenient', 'convenience', 'wherever', 'influence', 'world', 'leisure', 'better', 'more', 'easy', 'easier', 'freedom', 'connected', 'access'],
} as const;

function classifyQuoteSentiment(text: string): 'negative' | 'neutral' | 'positive' {
  const normalized = text.toLowerCase();
  const negativeScore = sentimentTerms.negative.reduce((score, term) => score + (normalized.includes(term) ? 1 : 0), 0);
  const positiveScore = sentimentTerms.positive.reduce((score, term) => score + (normalized.includes(term) ? 1 : 0), 0);
  if (negativeScore === positiveScore) return 'neutral';
  return negativeScore > positiveScore ? 'negative' : 'positive';
}

const keyQuoteCopy = {
  label: { en: 'Key interview quotes', zh: '关键访谈引语' },
  placeholder: { en: 'Interview excerpts will appear here when source material is available.', zh: '当有可用的访谈材料时，访谈片段将显示在这里。' },
} as const;

const keyQuoteKeywords = ['wherever', 'world', 'convenience', 'limited', 'influence', 'far'];

export function KeyInterviewQuotes({ topicIndex, language }: { topicIndex: number; language: Language }) {
  const cloudTopic = WORD_CLOUD_TOPICS.find((topic) => topic.index === topicIndex);
  const paragraphs = useMemo(() => {
    if (!cloudTopic || topicIndex !== 8) return [];
    return [...getPersonStorySectionParagraphs(cloudTopic.sectionId), ...prototypeParagraphs];
  }, [cloudTopic, topicIndex]);
  const quotes = useMemo(() => {
    const candidates = getInterviewQuotes(paragraphs, keyQuoteKeywords);
    const chosen: InterviewQuote[] = [];
    const seenPeople = new Set<string>();
    candidates.forEach((quote) => {
      if (seenPeople.has(quote.personId) || chosen.length >= 2) return;
      seenPeople.add(quote.personId);
      chosen.push(quote);
    });
    return chosen;
  }, [paragraphs]);

  if (topicIndex !== 8) return null;

  return (
    <section
      aria-labelledby="key-interview-quotes-heading"
      className="relative isolate left-1/2 min-h-[80svh] w-[calc(100vw-1.5rem)] -translate-x-1/2 overflow-hidden py-16 text-[var(--color-ink)] sm:w-[calc(100vw-3rem)] sm:py-24 lg:min-h-[92svh] lg:py-28"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60 [background-image:linear-gradient(to_right,transparent_0,transparent_calc(100%_-_1px),color-mix(in_srgb,var(--color-city)_12%,transparent)_100%),linear-gradient(to_bottom,transparent_0,transparent_calc(100%_-_1px),color-mix(in_srgb,var(--color-city)_10%,transparent)_100%)] [background-size:8.333vw_8.333vw]" />

      <div className="sr-only mx-auto w-full max-w-[1500px] px-6 sm:px-10 lg:px-16">
        <h2 id="key-interview-quotes-heading">{keyQuoteCopy.label[language]}</h2>
      </div>

      {quotes.length === 0 ? (
        <p className="mt-16 max-w-md text-sm leading-7 text-[var(--color-text-muted)]">{keyQuoteCopy.placeholder[language]}</p>
      ) : (
        <div className="relative mx-auto mt-10 min-h-[62svh] w-full max-w-[1500px] px-6 sm:mt-4 sm:px-10 lg:px-16">
          {quotes.map((quote, index) => {
            const displayName = language === 'zh'
              ? quote.person?.nicknameCn || quote.person?.nickname || quote.person?.name
              : quote.person?.nickname || quote.person?.name;
            const occupation = language === 'zh'
              ? quote.person?.occupationCn || quote.person?.occupation
              : quote.person?.occupation || quote.person?.occupationCn;
            const displayOccupation = occupation?.replace(/\s*·\s*sample\b/i, '');
            return (
              <motion.figure
                key={quote.id}
                className={`relative z-10 max-w-2xl ${index === 0 ? 'ml-[6%] pt-10 sm:ml-[9%] sm:pt-16' : 'ml-auto mr-[5%] mt-20 sm:mr-[10%] sm:mt-28'}`}
                initial={{ opacity: 0, y: index === 0 ? 42 : 54, filter: 'blur(8px)', scale: 0.98 }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                  filter: 'blur(0px)',
                  scale: 1,
                }}
                viewport={{ once: true, amount: 0.55 }}
                transition={{
                  opacity: { duration: 0.65, delay: index * 0.22 },
                  y: { duration: 0.8, delay: index * 0.22, ease: [0.22, 1, 0.36, 1] },
                  filter: { duration: 0.8, delay: index * 0.22 },
                  scale: { duration: 0.8, delay: index * 0.22, ease: [0.22, 1, 0.36, 1] },
                }}
              >
                <blockquote className="max-w-[24ch] text-[clamp(1.8rem,3.35vw,3.35rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-[var(--color-ink)] sm:max-w-[20ch]">
                  <span aria-hidden="true" className="mr-2 align-[-0.08em] text-[1.25em] font-normal text-[var(--color-city)]">“</span>
                  {highlightSelectedWords(quote.text, keyQuoteKeywords)}
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3 text-xs leading-5 text-[var(--color-text-muted)] sm:ml-10">
                  {quote.person?.profileImage?.src ? (
                    <img src={quote.person.profileImage.src} alt="" className="h-10 w-10 rounded-full object-cover ring-2 ring-white/80" />
                  ) : (
                    <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--color-city)]/20 font-semibold text-[var(--color-city)]">
                      {(displayName || quote.personId).slice(0, 1)}
                    </span>
                  )}
                  <span>
                    <span className="font-semibold text-[var(--color-ink)]">{displayName || quote.personId}</span>
                    {displayOccupation ? ` · ${displayOccupation}` : ''}
                  </span>
                </figcaption>
              </motion.figure>
            );
          })}
        </div>
      )}
    </section>
  );
}

function InteractiveQuoteCloud({
  words,
  paragraphs,
  language,
  hasReachedWordCloud,
  animateHeaderWords,
}: {
  words: Array<{ word: string; count: number }>;
  paragraphs: Array<{ personId: string; text: string }>;
  language: Language;
  hasReachedWordCloud: boolean;
  animateHeaderWords: boolean;
}) {
  const isDarkOverlayPresentation = HOVER_QUOTE_PRESENTATION === 'B';
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [hoveredWord, setHoveredWord] = useState<string | null>(null);
  const [hoverAnchor, setHoverAnchor] = useState<HoverAnchor | null>(null);
  const reduceMotion = useReducedMotion();
  const quotes = useMemo(
    () => getInterviewQuotes(paragraphs, selectedWords),
    [paragraphs, selectedWords],
  );
  const groupedQuotes = useMemo(() => {
    const groups: Record<'negative' | 'neutral' | 'positive', InterviewQuote[]> = {
      negative: [],
      neutral: [],
      positive: [],
    };
    quotes.forEach((quote) => groups[classifyQuoteSentiment(quote.text)].push(quote));
    return groups;
  }, [quotes]);
  const orbitQuotes = useMemo(() => {
    if (!hoveredWord) return [];

    const quotesByPerson = new Map<string, InterviewQuote>();
    getInterviewQuotes(paragraphs, [hoveredWord]).forEach((quote) => {
      if (!quotesByPerson.has(quote.personId)) {
        quotesByPerson.set(quote.personId, quote);
      }
    });

    return [...quotesByPerson.values()].slice(0, hoverAnchor && hoverAnchor.viewportWidth < 760 ? 3 : 4);
  }, [hoverAnchor, hoveredWord, paragraphs]);
  const orbitCards = useMemo(() => {
    if (!hoverAnchor || orbitQuotes.length === 0) return [];

    const { viewportHeight, viewportWidth } = hoverAnchor;
    const isNarrow = viewportWidth < 760;
    const cardWidth = isNarrow
      ? Math.min(280, Math.max(220, viewportWidth - 24))
      : Math.min(320, Math.max(240, viewportWidth - 32));
    const cardHeight = 136;
    const centerX = hoverAnchor.left + hoverAnchor.width / 2;
    const centerY = hoverAnchor.top + hoverAnchor.height / 2;
    const radiusX = isNarrow
      ? Math.min(130, Math.max(80, viewportWidth * 0.28))
      : Math.min(300, Math.max(cardWidth / 2 + 24, viewportWidth * 0.2));
    const radiusY = isNarrow
      ? Math.min(190, Math.max(140, viewportHeight * 0.23))
      : Math.min(190, Math.max(125, viewportHeight * 0.22));
    const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

    return orbitQuotes.map((quote, index) => {
      const angle = isNarrow
        ? orbitQuotes.length === 1
          ? -Math.PI / 2
          : orbitQuotes.length === 2
            ? index === 0 ? -Math.PI / 2 : Math.PI / 2
            : index === 0
              ? -Math.PI / 2
              : index === 1
                ? 0
                : Math.PI / 2
        : orbitQuotes.length === 1
          ? 0
          : orbitQuotes.length === 2
            ? index * Math.PI
            : (index / orbitQuotes.length) * Math.PI * 2 - Math.PI / 2;
      const left = clamp(
        centerX + Math.cos(angle) * radiusX - cardWidth / 2,
        12,
        viewportWidth - cardWidth - 12,
      );
      const top = clamp(
        centerY + Math.sin(angle) * radiusY - cardHeight / 2,
        12,
        viewportHeight - cardHeight - 12,
      );

      return {
        quote,
        left,
        top,
        width: cardWidth,
        originX: centerX - (left + cardWidth / 2),
        originY: centerY - (top + cardHeight / 2),
      };
    });
  }, [hoverAnchor, orbitQuotes]);
  const visibleWords = hasReachedWordCloud
    ? words
    : words.filter(({ word }) => !lifeImpactHeaderWordNames.has(word.toLowerCase()));

  const closeHoverPreview = () => {
    setHoveredWord(null);
    setHoverAnchor(null);
  };
  const showHoverPreview = (word: string, element: HTMLButtonElement) => {
    const rect = element.getBoundingClientRect();
    setHoveredWord(word);
    setHoverAnchor({
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
    });
  };

  const toggleWord = (word: string) => {
    setSelectedWords((current) => current.includes(word)
      ? current.filter((selected) => selected !== word)
      : [...current, word]);
  };
  const hoveredWordIndex = hoveredWord
    ? words.findIndex(({ word }) => word.toLowerCase() === hoveredWord.toLowerCase())
    : -1;
  const spotlightColor = hoveredWord
    ? lifeImpactHeaderWordsByName.get(hoveredWord.toLowerCase())?.color
      ?? TRANSPORT_WORD_COLORS[Math.max(0, hoveredWordIndex) % TRANSPORT_WORD_COLORS.length]
    : TRANSPORT_WORD_COLORS[0];

  return (
    <div className="mt-6 flex flex-col gap-10">
      <div className="min-w-0 w-full">
        <ul
          aria-label={uiCopy.cloudLabel[language]}
          className="flex flex-wrap items-center gap-x-2 gap-y-3"
        >
          {visibleWords.map(({ word, count }, index) => {
            const isSelected = selectedWords.includes(word);
            const isDimmed = selectedWords.length > 0 && !isSelected;
            const headerWord = lifeImpactHeaderWordsByName.get(word.toLowerCase());
            const isHeaderWord = Boolean(headerWord);
            const color = headerWord?.color ?? TRANSPORT_WORD_COLORS[index % TRANSPORT_WORD_COLORS.length];
            return (
              <li key={word} className="max-w-full">
                <motion.button
                  type="button"
                  layout
                  layoutId={isHeaderWord && animateHeaderWords
                    ? getLifeImpactHeaderWordLayoutId(word)
                    : undefined}
                  initial={hasReachedWordCloud && isHeaderWord && animateHeaderWords && !reduceMotion
                    ? { opacity: 0, y: -96 }
                    : false}
                  animate={{ opacity: isDimmed ? 0.2 : 1, y: 0 }}
                  transition={{
                    layout: {
                      duration: reduceMotion ? 0 : 0.95,
                      delay: reduceMotion ? 0 : index * 0.015,
                      ease: [0.22, 1, 0.36, 1],
                    },
                    y: {
                      duration: reduceMotion ? 0 : 0.95,
                      delay: reduceMotion ? 0 : index * 0.015,
                      ease: [0.22, 1, 0.36, 1],
                    },
                    opacity: {
                      duration: reduceMotion ? 0 : 0.35,
                      delay: reduceMotion ? 0 : index * 0.015,
                    },
                  }}
                  aria-pressed={isSelected}
                  aria-label={`${formatKeyword(word)}, ${count} ${uiCopy.occurrences[language]}`}
                  title={`${count} ${uiCopy.occurrences[language]}`}
                  onMouseEnter={(event) => showHoverPreview(word, event.currentTarget)}
                  onMouseLeave={closeHoverPreview}
                  onFocus={(event) => showHoverPreview(word, event.currentTarget)}
                  onBlur={closeHoverPreview}
                  onClick={() => {
                    toggleWord(word);
                    closeHoverPreview();
                  }}
                  style={{
                    color,
                    fontSize: `clamp(1.5rem, calc(1.5rem + ${(count / Math.max(1, ...words.map((item) => item.count))) * 2.8}vw), 4.5rem)`,
                    lineHeight: 0.92,
                  }}
                  className="shrink-0 max-w-full border-0 bg-transparent p-0 font-semibold uppercase tracking-[-0.045em] transition-[opacity,transform,padding,border-radius] duration-300 hover:-translate-y-0.5 hover:rounded-full hover:border-2 hover:border-current hover:bg-[var(--color-canvas)] hover:px-4 hover:py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-city)] motion-reduce:transition-none"
                >
                  {formatKeyword(word)}
                </motion.button>
              </li>
            );
          })}
        </ul>

        {selectedWords.length > 0 && (
          <div className="mt-6 flex items-center justify-between gap-4">
            <p className="text-sm text-[var(--color-text-muted)]">
              {`${selectedWords.length} ${interactiveCopy.selected[language]}`}
            </p>
            <button
              type="button"
              onClick={() => setSelectedWords([])}
              className="shrink-0 text-sm font-medium text-[var(--color-text-muted)] underline decoration-[var(--color-hairline)] underline-offset-4 transition hover:text-[var(--color-ink)] hover:decoration-[var(--color-ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-city)]"
            >
              {interactiveCopy.clear[language]}
            </button>
          </div>
        )}
      </div>

      <aside
        aria-label={interactiveCopy.quoteHeading[language]}
        className="min-w-0 w-full pt-6"
      >
        <p role="status" aria-live="polite" className="sr-only">
          {selectedWords.length > 0
            ? interactiveCopy.filtered[language]
            : interactiveCopy.overview[language]}
        </p>

        {selectedWords.length === 0 ? null : quotes.length > 0 ? (
          <motion.div
            key={selectedWords.join('|') || 'overview'}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.22 }}
            className="grid items-start gap-8 md:grid-cols-3"
          >
            {(['negative', 'neutral', 'positive'] as const).map((sentiment) => groupedQuotes[sentiment].length > 0 && (
              <section key={sentiment} aria-labelledby={`quote-sentiment-${sentiment}`}>
                <div className="mb-4 flex items-center gap-3">
                  <h3 id={`quote-sentiment-${sentiment}`} className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-text-muted)]">
                    {sentimentCopy[sentiment][language]}
                  </h3>
                  <span className="h-px flex-1 bg-[var(--color-hairline)]" aria-hidden="true" />
                  <span className="text-xs tabular-nums text-[var(--color-text-faint)]">{groupedQuotes[sentiment].length}</span>
                </div>
                <div className="space-y-8">
                {groupedQuotes[sentiment].map(({ id, personId, person, text }, index) => {
              const displayName = language === 'zh'
                ? person?.nicknameCn || person?.nickname || person?.name
                : person?.nickname || person?.name;
              const occupation = language === 'zh'
                ? person?.occupationCn || person?.occupation
                : person?.occupation || person?.occupationCn;
              const initial = (displayName || personId).trim().slice(0, 1);
              const accentColor = person?.circleColor || TRANSPORT_WORD_COLORS[index % TRANSPORT_WORD_COLORS.length];

                  return (
                <figure key={id} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full border-2 bg-[var(--color-canvas)] text-base font-semibold"
                    style={{ borderColor: accentColor, color: accentColor }}
                  >
                    {person?.profileImage?.src ? (
                      <img src={person.profileImage.src} alt="" className="h-full w-full object-cover" />
                    ) : initial}
                  </span>
                  <div className="min-w-0">
                    <blockquote className="text-base leading-8 text-[var(--color-text-muted)] sm:text-lg sm:leading-8">
                      “{highlightSelectedWords(text, selectedWords)}”
                    </blockquote>
                    <figcaption className="mt-2 text-xs font-semibold text-[var(--color-ink)]">
                      {displayName || `${interactiveCopy.participant[language]} ${personId}`}
                      <span className="font-normal text-[var(--color-text-faint)]"> · {occupation || personId}</span>
                    </figcaption>
                  </div>
                </figure>
              );
                })}
                </div>
              </section>
            ))}
          </motion.div>
        ) : (
          <p className="mt-4 text-sm text-[var(--color-text-muted)]">{interactiveCopy.noMatches[language]}</p>
        )}
      </aside>

        {typeof document !== 'undefined' && createPortal(
          <AnimatePresence>
            {hoveredWord && hoverAnchor && (
              <motion.div
                key={hoveredWord}
                aria-hidden="true"
                className={`pointer-events-none fixed inset-0 z-50 ${isDarkOverlayPresentation ? 'bg-black/50' : ''}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.32,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {orbitCards.map(({ quote, left, top, width, originX, originY }, index) => {
                  const displayName = language === 'zh'
                    ? quote.person?.nicknameCn || quote.person?.nickname || quote.person?.name
                    : quote.person?.nickname || quote.person?.name;
                  const occupation = language === 'zh'
                    ? quote.person?.occupationCn || quote.person?.occupation
                    : quote.person?.occupation || quote.person?.occupationCn;
                  const initial = (displayName || quote.personId).trim().slice(0, 1);
                  const accentColor = quote.person?.circleColor || spotlightColor;

                  return (
                    <motion.article
                      key={quote.id}
                      aria-label={interactiveCopy.quoteHeading[language]}
                      className={`pointer-events-none absolute z-10 rounded-[var(--radius-md)] border px-4 py-3 backdrop-blur-sm ${isDarkOverlayPresentation ? 'border-white/15 bg-[var(--color-ink)]/94 shadow-[0_18px_50px_rgba(15,23,42,0.22)]' : 'shadow-[0_18px_50px_rgba(15,23,42,0.16)]'}`}
                      style={{
                        left,
                        top,
                        width,
                        ...(isDarkOverlayPresentation ? {} : {
                          borderColor: `color-mix(in srgb, ${accentColor} 40%, var(--color-hairline))`,
                          backgroundColor: `color-mix(in srgb, ${accentColor} 8%, white)`,
                        }),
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
                          style={{ backgroundColor: quote.person?.profileImage?.src ? 'transparent' : accentColor }}
                        >
                          {quote.person?.profileImage?.src ? (
                            <img src={quote.person.profileImage.src} alt="" className="h-full w-full object-cover" />
                          ) : initial}
                        </span>
                        <div className="min-w-0">
                          <p className={`truncate text-sm font-semibold ${isDarkOverlayPresentation ? 'text-white' : 'text-[var(--color-ink)]'}`}>
                            {displayName || `${interactiveCopy.participant[language]} ${quote.personId}`}
                          </p>
                          <p className={`truncate text-xs ${isDarkOverlayPresentation ? 'text-white/70' : 'text-[var(--color-text-muted)]'}`}>
                            {occupation || quote.personId}
                          </p>
                        </div>
                      </header>
                      <blockquote className={`mt-2 text-sm leading-5 ${isDarkOverlayPresentation ? 'text-white' : 'text-[var(--color-text-muted)]'}`}>
                        <span aria-hidden="true" style={{ color: accentColor }}>“</span>
                        {highlightSelectedWords(quote.text, [hoveredWord])}”
                      </blockquote>
                    </motion.article>
                  );
                })}

              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
      </div>
  );
}

const uiCopy = {
  interviews: { en: 'Interviewees', zh: '受访者' },
  excerpts: { en: 'Interview excerpts', zh: '访谈片段' },
  adjectives: { en: 'Adjectives', zh: '形容词' },
  cloudLabel: { en: 'Interview word cloud', zh: '访谈词云' },
  cloudNote: {
    en: 'Only adjectives are shown. Word size reflects how often each adjective appears in the available interview text.',
    zh: '词云仅展示形容词。词语大小对应其在当前访谈文本中的出现次数。',
  },
  interactiveCloudNote: {
    en: 'Choose one or more keywords to explore the interview and clearly labeled prototype accounts.',
    zh: '选择一个或多个关键词，探索访谈内容与明确标注的原型示例。',
  },
  occurrences: { en: 'mentions in the available text', zh: '次出现于现有文本' },
  participant: { en: 'participant', zh: '位受访者' },
  participants: { en: 'participants', zh: '位受访者' },
  quote: { en: 'Interview perspective', zh: '访谈观点' },
  unnamedParticipant: { en: 'Interview participant', zh: '访谈受访者' },
  sourceDisclosure: {
    en: 'Terms and counts come from the available interview excerpts.',
    zh: '关键词及词频来自现有访谈片段。',
  },
} as const;

export function ThematicWordCloudContent({
  topicIndex,
  language,
  hasReachedWordCloud = true,
  animateHeaderWords = true,
}: {
  topicIndex: number;
  language: Language;
  hasReachedWordCloud?: boolean;
  animateHeaderWords?: boolean;
}) {
  const cloudTopic = WORD_CLOUD_TOPICS.find((topic) => topic.index === topicIndex);
  const isInteractiveCloud = cloudTopic?.index === 8 || cloudTopic?.index === 9;
  const paragraphs = useMemo(() => {
    if (!cloudTopic) return [];
    const interviewParagraphs = getPersonStorySectionParagraphs(cloudTopic.sectionId);
    return cloudTopic.index === 8
      ? [...interviewParagraphs, ...prototypeParagraphs]
      : interviewParagraphs;
  }, [cloudTopic]);
  const vocabulary = cloudTopic?.index === 8 ? lifeImpactKeywordVocabulary : adjectiveVocabulary;
  const adjectives = useMemo(() => getKeywordCounts(paragraphs, vocabulary), [paragraphs, vocabulary]);
  const categoryLabel = cloudTopic?.index === 8
    ? language === 'zh' ? '访谈关键词' : 'Interview keywords'
    : language === 'zh' ? '访谈形容词' : 'Interview adjectives';
  const cloudData = useMemo(
    () => adjectives.map((adjective) => ({ label: adjective.word, value: adjective.count, category: categoryLabel })),
    [adjectives, categoryLabel],
  );
  const cloudColorMap = useMemo(() => ({ [categoryLabel]: 'var(--color-city)' }), [categoryLabel]);
  const interviewCount = new Set(paragraphs.map(({ personId }) => personId)).size;

  if (!cloudTopic) return null;

  return (
    <section
      aria-labelledby="word-cloud-heading"
      className={isInteractiveCloud
        ? 'w-full max-w-none min-h-[70svh] py-10 sm:py-14'
        : 'w-full max-w-none min-h-[70svh] pt-7 sm:pt-9'}
    >
              {!isInteractiveCloud && <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 id="word-cloud-heading" className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-text-muted)]">
                    {uiCopy.cloudLabel[language]}
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-muted)]">
                    {cloudTopic.index === 8 ? uiCopy.interactiveCloudNote[language] : uiCopy.cloudNote[language]}
                  </p>
                </div>
                {!isInteractiveCloud && (
                  <p className="text-xs font-medium text-[var(--color-text-muted)]">{uiCopy.sourceDisclosure[language]}</p>
                )}
              </div>}

              {isInteractiveCloud ? (
                adjectives.length > 0 ? (
                  <InteractiveQuoteCloud
                    words={adjectives}
                    paragraphs={paragraphs}
                    language={language}
                    hasReachedWordCloud={hasReachedWordCloud}
                    animateHeaderWords={animateHeaderWords}
                  />
                ) : (
                  <p className="mt-6 grid min-h-[8rem] place-items-center text-sm text-[var(--color-text-muted)]">
                    {cloudTopic[language].empty}
                  </p>
                )
              ) : (
                <div className="mt-5 rounded-[var(--radius-md)] border border-[var(--color-hairline)] bg-[var(--color-canvas-soft)]/55">
                {adjectives.length > 0 ? (
                  <div role="group" aria-label={uiCopy.cloudLabel[language]} className="px-4 py-5 sm:px-8">
                    <OccupationCloud
                      key={cloudTopic.index}
                      data={cloudData}
                      backgroundColor="transparent"
                      categoryColorMap={cloudColorMap}
                      highlightedLabel={null}
                      language={language}
                      showLegend={false}
                      showSummary={false}
                      animateOnMount
                      hoverAvoidSelector="[data-theme-sidebar]"
                      renderHoverContent={(item) => (
                        <article className="space-y-4">
                          {(() => {
                            const interviews = getMatchingInterviews(item.label, paragraphs);
                            return (
                              <>
                                <header className="border-b border-[var(--color-hairline)] pb-3 text-center">
                                  <h3 className="text-lg font-semibold leading-6 text-[var(--color-ink)]">{item.label}</h3>
                                  <p className="mt-1 text-xs font-medium text-[var(--color-text-muted)]">
                                    {item.value} {uiCopy.occurrences[language]} · {interviews.length}{' '}
                                    {interviews.length === 1 ? uiCopy.participant[language] : uiCopy.participants[language]}
                                  </p>
                                </header>
                                <div className={`grid gap-3 ${interviews.length > 1 ? 'sm:grid-cols-2' : 'grid-cols-1'}`}>
                                  {interviews.map(({ personId, person, quotes }) => {
                                    const displayName = language === 'zh'
                                      ? person?.nicknameCn || person?.nickname || person?.name
                                      : person?.nickname || person?.name;
                                    const occupation = language === 'zh'
                                      ? person?.occupationCn || person?.occupation
                                      : person?.occupation || person?.occupationCn;
                                    const avatarInitial = (person?.nickname || person?.name || personId).trim().slice(0, 1);

                                    return (
                                      <section
                                        key={personId}
                                        className="rounded-[var(--radius-sm)] border border-[var(--color-hairline)] bg-[var(--color-canvas-soft)]/75 p-3"
                                      >
                                        <header className="flex items-center gap-3">
                                          {person?.profileImage?.src ? (
                                            <img
                                              src={person.profileImage.src}
                                              alt={person.profileImage.alt || displayName || personId}
                                              className="h-11 w-11 shrink-0 rounded-full object-cover"
                                            />
                                          ) : (
                                            <span
                                              aria-hidden="true"
                                              className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-semibold text-white"
                                              style={{ backgroundColor: person?.circleColor || 'var(--color-city)' }}
                                            >
                                              {avatarInitial}
                                            </span>
                                          )}
                                          <div className="min-w-0">
                                            <h4 className="truncate text-sm font-semibold text-[var(--color-ink)]">
                                              {displayName || uiCopy.unnamedParticipant[language]}
                                            </h4>
                                            {occupation && (
                                              <p className="mt-0.5 truncate text-xs text-[var(--color-text-muted)]">{occupation}</p>
                                            )}
                                          </div>
                                        </header>
                                        <div className="mt-3 space-y-3">
                                          {quotes.map((text, index) => (
                                            <blockquote
                                              key={`${personId}-${index}`}
                                              className="border-l-2 border-[var(--color-city)]/55 pl-3 text-sm leading-6 text-[var(--color-text-muted)]"
                                            >
                                              <span className="mb-1 block text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-city)]">
                                                {uiCopy.quote[language]}
                                              </span>
                                              “{highlightWord(text, item.label)}”
                                            </blockquote>
                                          ))}
                                        </div>
                                        <p className="mt-3 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-text-faint)]">
                                          {personId}
                                        </p>
                                      </section>
                                    );
                                  })}
                                </div>
                              </>
                            );
                          })()}
                        </article>
                      )}
                    />
                  </div>
                ) : (
                  <p className="grid min-h-[20rem] place-items-center px-6 text-sm text-[var(--color-text-muted)]">
                    {cloudTopic[language].empty}
                  </p>
                )}
                </div>
              )}

              {!isInteractiveCloud && (
                <div className="mt-5 grid grid-cols-3 border-y border-[var(--color-hairline)] py-4">
                {[
                  { label: uiCopy.interviews[language], value: interviewCount },
                  { label: uiCopy.excerpts[language], value: paragraphs.length },
                  { label: uiCopy.adjectives[language], value: adjectives.length },
                ].map((stat) => (
                  <div key={stat.label} className="pr-2">
                    <p className="text-2xl font-semibold tabular-nums text-[var(--color-ink)]">{stat.value}</p>
                    <p className="mt-1 text-xs leading-5 text-[var(--color-text-muted)]">{stat.label}</p>
                  </div>
                ))}
                </div>
              )}
    </section>
  );
}
