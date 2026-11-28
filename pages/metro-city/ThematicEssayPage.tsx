import { useEffect, useRef, useState } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

import ThemeSidebar from '../../components/metro-city/ThemeSidebar';
import PageShell from '../../components/ui/PageShell';
import ContextualEntityText from '../../components/ContextualEntityText';
import { useAppLanguage } from '../../hooks/useAppLanguage';
import { getThemeRoute, THEMATIC_TOPICS } from '../../data/metro-city/thematicTopics';
import { ThematicCategoryContent } from './ThematicCategoryPage';
import {
  getLifeImpactHeaderWordLayoutId,
  LIFE_IMPACT_HEADER_WORDS,
  LIFE_IMPACT_PILL_BASE_CLASS,
  LIFE_IMPACT_PILL_SIZE_CLASSES,
  KeyInterviewQuotes,
  ThematicWordCloudContent,
} from './ThematicWordCloudPage';
import SocialGroupsBubbles from '../../components/metro-city/SocialGroupsBubbles';
import SocialGroupsColorBubbles from '../../components/metro-city/SocialGroupsColorBubbles';
import TransportWordNetwork from '../../components/metro-city/TransportWordNetwork';
import TransportComparisonEssay, { CITY_HEADER_WORDS, CityComparisonGallery, getCityHeaderWordLayoutId, TransportWordCloud } from './TransportComparisonEssay';
import PageTwelveIssues, { PAGE_TWELVE_CATEGORIES, type CategoryKey } from './PageTwelveIssues';

// Saved version with an interviewee profile circle around each hub; set to true to restore it.
const SHOW_SOCIAL_GROUPS_PROFILE_BUBBLES = false;
const SocialGroupsHeader = SHOW_SOCIAL_GROUPS_PROFILE_BUBBLES ? SocialGroupsBubbles : SocialGroupsColorBubbles;

const cityHeaderImages = [
  { name: 'Tokyo', image: '/images/cities/Tokyo.png', position: 'left-[12%] top-[20%]' },
  { name: 'Guangzhou', image: '/images/cities/Guangzhou.png', position: 'left-[8%] top-[66%]' },
  { name: 'London', image: '/images/cities/London.png', position: 'left-[32%] top-[14%]' },
  { name: 'Beijing', image: '/images/cities/Beijing.png', position: 'left-[30%] top-[72%]' },
  { name: 'Shanghai', image: '/images/cities/Shanghai.png', position: 'right-[30%] top-[14%]' },
  { name: 'Hangzhou', image: '/images/cities/Hangzhou.png', position: 'right-[8%] top-[66%]' },
  { name: 'Shenzhen', image: '/images/cities/Shenzhen.png', position: 'right-[12%] top-[20%]' },
] as const;

const essays = [
  {
    en: {
      chapters: [
        ['Distance becomes a daily decision', 'As the network reaches further across Shenzhen, a trip is measured by more than kilometres. Transfers, station access, and the rhythm of the day all shape whether a place feels near or far.'],
        ['A growing city, read through its journeys', 'Residents experience urban change at street level: in a familiar route that shifts, a new interchange, or a neighbourhood that becomes easier to reach. These journeys offer a human-scale way to read the city’s expansion.'],
        ['Mobility is more than movement', 'The question is not simply how quickly people can cross the city. It is also how transport connects work, home, family, and leisure—and whose everyday choices are widened by that connection.'],
      ],
    },
    zh: {
      chapters: [
        ['距离成为日常选择', '随着地铁网络延伸至深圳更多区域，出行不再只由公里数决定。换乘、车站接驳与一天的时间节奏，都会影响一处地方在人们心中是近还是远。'],
        ['沿着出行轨迹阅读成长中的城市', '居民在街道尺度上感受城市变化：熟悉的路线发生改变，新的换乘节点出现，或某个片区变得更容易抵达。日常出行让城市扩张有了可感知的尺度。'],
        ['流动不只是移动', '问题不仅是人们能多快穿越城市，也包括交通如何连接工作、居住、家庭与休闲，以及这种连接如何拓宽不同人群的日常选择。'],
      ],
    },
  },
  {
    en: {
      chapters: [
        ['A public room in motion', 'People bring fragments of the city into the carriage: a workday beginning, a school journey, a message answered, a quiet pause between destinations. The space belongs to everyone and no one for long.'],
        ['Small rituals, shared space', 'Where we stand, how we make room, and when we offer a seat are everyday negotiations. These small gestures help reveal how strangers learn to share a public environment.'],
        ['The journey between destinations', 'Looking closely at the ride itself shifts attention away from the map. The in-between time becomes part of city life: a place for observation, routine, and brief encounters.'],
      ],
    },
    zh: {
      chapters: [
        ['一间移动中的公共房间', '人们把城市生活的片段带进车厢：开始一天的工作、上学路上的片刻、回复一条消息，或在抵达下一站前稍作停顿。这个空间属于每个人，却不会为任何人停留太久。'],
        ['共享空间里的日常默契', '站在哪里、如何让出空间、什么时候为他人让座，都是日常的协商。这些细微举动展现了陌生人如何共同使用公共空间。'],
        ['目的地之间的旅程', '当视线从地图移向乘车过程本身，旅途中的时间也成为城市生活的一部分：它是观察、重复日常与短暂相遇发生的地方。'],
      ],
    },
  },
  {
    en: {
      chapters: [
        ['Finding a way in', 'Before the train moves, a new rider reads signs, follows flows of people, and works out where to enter. The station is often the first lesson in how the city organizes movement.'],
        ['Learning the rhythm', 'The route becomes legible one choice at a time: which platform, when to transfer, and where to wait. Each step adds a little confidence to an unfamiliar trip.'],
        ['A journey becomes a memory', 'First rides are remembered through details as much as destinations—the sound of the doors, the view from the window, or the relief of finding the right exit. Together, these moments give a new place a human scale.'],
      ],
    },
    zh: {
      chapters: [
        ['找到入口', '列车出发之前，初次乘客要读懂指引、观察人流，并判断从哪里进入。车站往往是理解这座城市如何组织出行的第一课。'],
        ['熟悉出行节奏', '路线通过一次次选择变得清晰：走向哪个站台、何时换乘、在哪里等候。每一步都为陌生旅程增加一点把握。'],
        ['旅程成为记忆', '第一次乘车常常被目的地以外的细节记住——车门的声音、窗外的景象，或终于找到正确出口时的安心。这些片段让新地方有了人的尺度。'],
      ],
    },
  },
  {
    en: {
      chapters: [
        ['Notice where the journey gets difficult', 'The whole trip matters, not only the time spent on the train. Getting to a station, moving between platforms, and finding the right exit all shape how accessible the network feels.'],
        ['Design for different everyday needs', 'A route that works for one passenger may be demanding for another. Clear information, step-free connections, comfortable transfers, and room to move are part of making a system usable across ages and abilities.'],
        ['Improve the experience, not just the map', 'Recommendations become more useful when they begin with specific moments in a journey. Listening to those experiences can guide changes that make the network easier to understand, navigate, and share.'],
      ],
    },
    zh: {
      chapters: [
        ['留意旅程在哪些地方变得困难', '重要的不只是列车上的时间，完整旅程同样重要。如何到达车站、在站台之间移动、找到正确出口，都会影响人们感受到的可达性。'],
        ['回应不同的日常需要', '对一位乘客顺畅的路线，对另一位乘客可能并不轻松。清晰的信息、无障碍连接、舒适的换乘与充足的通行空间，都是让不同年龄与能力的人使用网络的重要部分。'],
        ['改善体验，而不只是地图', '从旅程中的具体时刻出发，建议才更容易落实。倾听这些体验，有助于找到让网络更容易理解、抵达与共同使用的改进方向。'],
      ],
    },
  },
] as const;

const essayTopicIndices = THEMATIC_TOPICS
  .map((topic, index) => topic.format === 'essay' ? index : -1)
  .filter((index) => index >= 0);

const narrativeTopicIndices = THEMATIC_TOPICS
  .map((topic, index) => topic.format === 'essay' && topic.contentType === 'narrative' ? index : -1)
  .filter((index) => index >= 0);

const essayStructureCopy = {
  discussion: { en: 'Discussion', zh: '讨论' },
  references: { en: 'References', zh: '参考文献' },
  discussionLead: {
    en: 'This theme is read through the evidence and framing introduced above.',
    zh: '本主题通过上述互动内容所呈现的证据与观察框架展开阅读。',
  },
  referencesLead: {
    en: 'This page draws on the project’s interview material, thematic research notes, and source context presented in the interaction above.',
    zh: '本页面使用项目访谈材料、主题研究笔记，以及上述互动内容中呈现的来源背景。',
  },
} as const;

export default function ThematicEssayPage() {
  const { language } = useAppLanguage('en');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedIndex = Number(searchParams.get('theme')) - 1;
  const topicIndex = Number.isInteger(requestedIndex)
    && requestedIndex >= 0
    && THEMATIC_TOPICS[requestedIndex]?.format === 'essay'
    ? requestedIndex
    : -1;
  const selectedTopic = topicIndex >= 0 ? THEMATIC_TOPICS[topicIndex] : undefined;
  const isLifeImpactWordCloud = selectedTopic?.contentType === 'word-cloud-life';
  const isCityWordCloud = selectedTopic?.contentType === 'word-cloud-city';
  const hasHeaderCloud = isLifeImpactWordCloud || isCityWordCloud;
  const cloudTransitionRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLSectionElement>(null);
  const previousScrollTopRef = useRef(0);
  const [cloudTransitioned, setCloudTransitioned] = useState(false);
  const [cloudScrollDirection, setCloudScrollDirection] = useState<'up' | 'down' | null>(null);
  const [pageTwelveCategory, setPageTwelveCategory] = useState<CategoryKey>('service');
  const reduceMotion = useReducedMotion();
  const handleSelectTheme = (index: number) => navigate(getThemeRoute(index));

  const checkCloudTransition = () => {
    if (!hasHeaderCloud) return;

    const scrollContainer = scrollContainerRef.current;
    const cloudTarget = cloudTransitionRef.current;
    if (!scrollContainer || !cloudTarget) return;

    const currentScrollTop = scrollContainer.scrollTop;
    if (Math.abs(currentScrollTop - previousScrollTopRef.current) > 2) {
      setCloudScrollDirection(currentScrollTop < previousScrollTopRef.current ? 'up' : 'down');
      previousScrollTopRef.current = currentScrollTop;
    }

    const targetTop = cloudTarget.getBoundingClientRect().top
      - scrollContainer.getBoundingClientRect().top
      + scrollContainer.scrollTop;
    setCloudTransitioned(
        scrollContainer.scrollTop + scrollContainer.clientHeight * 0.94 >= targetTop,
    );
  };

  useEffect(() => {
    setCloudTransitioned(false);
    setCloudScrollDirection(null);
    previousScrollTopRef.current = 0;
    checkCloudTransition();
  }, [topicIndex]);

  if (topicIndex < 0 || !selectedTopic || selectedTopic.format !== 'essay') {
    return (
      <PageShell theme={{ chapterColor: 'var(--color-city)' }} className="relative h-dvh w-full overflow-hidden">
        <div className="relative flex h-full w-full flex-col overflow-hidden lg:flex-row">
          <ThemeSidebar language={language} selectedIndex={null} onSelect={handleSelectTheme} layout="reserved" />
          <section className="flex min-h-0 min-w-0 flex-1 items-center justify-center overflow-y-auto px-6 pt-20 lg:order-none">
            <div className="max-w-lg text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--color-city)]">
                {language === 'zh' ? '主题文章' : 'City essays'}
              </p>
                  <h1 className="mt-4 text-[var(--text-subtitle)] font-semibold leading-tight tracking-[0.04em] sm:text-[var(--text-title)]">
                {language === 'zh' ? '找不到这篇主题文章' : 'This essay could not be found'}
              </h1>
              <Link
                to="/thematicmap"
                className="mt-7 inline-flex min-h-11 items-center rounded-[var(--radius-sm)] bg-[var(--color-city)] px-5 text-sm font-semibold text-white transition hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-city)]"
              >
                {language === 'zh' ? '返回城市主题' : 'Back to city themes'}
              </Link>
            </div>
          </section>
        </div>
      </PageShell>
    );
  }

  const topic = selectedTopic;
  const narrativePosition = narrativeTopicIndices.indexOf(topicIndex);
  const copy = narrativePosition >= 0 ? essays[narrativePosition][language] : null;
  const essayPosition = essayTopicIndices.indexOf(topicIndex);
  const previousTopicIndex = essayTopicIndices[essayPosition - 1];
  const nextTopicIndex = essayTopicIndices[essayPosition + 1];
  const isTransportComparison = topic.contentType === 'comparison-transport';
  const isSocialGroups = topic.contentType === 'comparison-groups';
  const isCityComparison = topic.contentType === 'comparison-cities';
  const isPageTwelve = topicIndex === 11;
  const isFullWidthEssay = isTransportComparison || hasHeaderCloud || isSocialGroups || isCityComparison || isCityWordCloud || isPageTwelve;
  const shouldMoveCloudWords = hasHeaderCloud && cloudTransitioned;

  return (
    <PageShell theme={{ chapterColor: 'var(--color-city)' }} className="relative h-dvh w-full overflow-hidden">
      <div className="relative flex h-full w-full flex-col overflow-hidden lg:flex-row">
        <ThemeSidebar language={language} selectedIndex={topicIndex} onSelect={handleSelectTheme} layout="reserved" />
        <section
          ref={scrollContainerRef}
          onScroll={checkCloudTransition}
          className="min-h-0 min-w-0 flex-1 overflow-y-auto lg:order-none"
        >
          <main className={`mx-auto min-h-full w-full max-w-[1440px] px-5 pb-16 sm:px-8 lg:px-14 ${isCityComparison ? 'pt-8 lg:pt-8' : isTransportComparison || hasHeaderCloud || isPageTwelve ? 'pt-14 lg:pt-12' : 'pt-24 lg:pt-32'}`}>
            <div className={`grid gap-12 ${isFullWidthEssay ? 'lg:grid-cols-1 lg:gap-0' : 'lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-20'}`}>
              <LayoutGroup id="essay-9-keyword-cloud">
                <article className="min-w-0">
                {!isTransportComparison && (
                  <header className={`${isCityComparison ? 'relative h-[100svh] min-h-[620px] overflow-visible' : isSocialGroups ? 'relative -mx-5 h-[80vh] min-h-[520px] overflow-hidden sm:-mx-8 lg:-mx-14' : 'pb-9 sm:pb-12'} ${hasHeaderCloud ? 'grid min-h-[calc(100dvh-3.5rem)] content-center gap-8 lg:min-h-[calc(100dvh-3rem)] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-center lg:gap-14' : ''}`}>
                    {isPageTwelve ? (
                      <div className="grid min-h-[calc(100dvh-3.5rem)] content-center gap-10 lg:min-h-[calc(100dvh-3rem)] lg:grid-cols-[minmax(0,1.15fr)_minmax(24rem,0.85fr)] lg:items-center lg:gap-14">
                        <div>
                          <h1 className="type-page-heading max-w-[18ch]">
                            {topic[language]}
                          </h1>
                          <p className="mt-5 max-w-3xl text-base leading-7 text-[var(--color-text-muted)] sm:text-lg sm:leading-8">
                            {topic.introduction[language]}
                          </p>
                        </div>
                        <div className="relative mx-auto flex min-h-[26rem] w-full max-w-[42rem] flex-wrap content-center items-center justify-center gap-4 px-2 py-6 sm:block lg:max-w-[50rem] lg:translate-x-8">
                          {PAGE_TWELVE_CATEGORIES.map((category) => {
                            const isActive = pageTwelveCategory === category.key;
                            const placement = {
                              service: 'sm:absolute sm:left-[2%] sm:top-[52%]',
                              software: 'sm:absolute sm:left-[14%] sm:top-[24%]',
                              hardware: 'sm:absolute sm:left-[38%] sm:bottom-[8%]',
                              infrastructure: 'sm:absolute sm:right-[7%] sm:top-[12%]',
                              price: 'sm:absolute sm:right-[18%] sm:bottom-[2%]',
                              advertisement: 'sm:absolute sm:left-[48%] sm:top-[48%]',
                            }[category.key];
                            return (
                              <button
                                key={category.key}
                                type="button"
                                onClick={() => setPageTwelveCategory(category.key)}
                                aria-pressed={isActive}
                                className={`shrink-0 ${placement} ${LIFE_IMPACT_PILL_BASE_CLASS} ${LIFE_IMPACT_PILL_SIZE_CLASSES.regular} transition`}
                                style={{
                                  color: category.color,
                                  borderColor: category.color,
                                  backgroundColor: `color-mix(in srgb, ${category.color} ${isActive ? '18%' : '10%'}, var(--color-canvas))`,
                                  opacity: isActive ? 1 : 0.9,
                                }}
                              >
                                {category.label[language]}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : isCityComparison ? (
                      <div className="relative left-1/2 min-h-[100svh] w-screen -translate-x-1/2 overflow-visible">
                        <TransportWordNetwork
                          language={language}
                          nodeLabels={{
                            plane: language === 'zh' ? '北京' : 'BEIJING',
                            car: language === 'zh' ? '上海' : 'SHANGHAI',
                            bus: language === 'zh' ? '广州' : 'GUANGZHOU',
                            metro: language === 'zh' ? '深圳' : 'SHENZHEN',
                            ebike: language === 'zh' ? '东京' : 'TOKYO',
                          }}
                          nodeImages={{
                            plane: '/images/cities/Beijing.png',
                            car: '/images/cities/Shanghai.png',
                            bus: '/images/cities/Guangzhou.png',
                            metro: '/images/cities/Shenzhen.png',
                            ebike: '/images/cities/Tokyo.png',
                          }}
                          layoutPreset="city-comparison"
                          titleSafeZone={{ left: 0.1, right: 0.78, top: 0.31, bottom: 0.52 }}
                        />
                        <h1 className="pointer-events-none absolute left-[13%] top-[40%] z-20 w-[80%] -translate-y-1/2 whitespace-nowrap type-page-heading text-left text-[clamp(2rem,4vw,5rem)] text-[var(--color-ink)]">
                          {language === 'en' ? (
                            <>Shenzhen Metro VS<br />Metros in Other Cities</>
                          ) : topic[language]}
                        </h1>
                      </div>
                    ) : isSocialGroups ? (
                      <SocialGroupsHeader language={language}>
                        <div>
                          <h1 className="type-page-heading">{topic[language]}</h1>
                          <p className="mt-5 text-sm leading-6 text-[var(--color-text-muted)]">
                            {topic.introduction[language]}
                          </p>
                        </div>
                      </SocialGroupsHeader>
                    ) : (
                      <div>
                        <h1 className="type-page-heading max-w-5xl">
                          {topic[language]}
                        </h1>
                        <p className="mt-5 max-w-3xl text-base leading-7 text-[var(--color-text-muted)] sm:text-lg sm:leading-8">
                          <ContextualEntityText text={topic.introduction[language]} language={language} currentEntityId={`topic:${topicIndex + 1}`} />
                        </p>
                      </div>
                    )}
                    {isCityWordCloud && (
                      <div aria-hidden="true" className="relative mx-auto flex min-h-[26rem] w-full max-w-[42rem] flex-wrap content-center items-center justify-center gap-x-2 gap-y-3 px-2 py-6 sm:gap-x-3 lg:min-h-[25rem]">
                        {!shouldMoveCloudWords && CITY_HEADER_WORDS.map(({ id, label, size, background, color }, index) => (
                          <motion.span
                            key={id}
                            layoutId={getCityHeaderWordLayoutId(id)}
                            transition={{
                              duration: reduceMotion ? 0 : 0.95,
                              delay: reduceMotion ? 0 : index * 0.015,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className={`shrink-0 ${LIFE_IMPACT_PILL_BASE_CLASS} ${LIFE_IMPACT_PILL_SIZE_CLASSES[size]}`}
                            style={{ backgroundColor: background, borderColor: color, color }}
                          >
                            {label[language]}
                          </motion.span>
                        ))}
                      </div>
                    )}
                    {isLifeImpactWordCloud && (
                      <div aria-hidden="true" className="relative mx-auto flex min-h-[26rem] w-full max-w-[42rem] flex-wrap content-center items-center justify-center gap-x-2 gap-y-3 px-2 py-6 sm:gap-x-3 lg:min-h-[25rem]">
                        {!shouldMoveCloudWords && LIFE_IMPACT_HEADER_WORDS.map(({ word, size, background, color }, index) => (
                          <motion.span
                            key={word}
                            layoutId={getLifeImpactHeaderWordLayoutId(word)}
                            transition={{
                              duration: reduceMotion ? 0 : 0.95,
                              delay: reduceMotion ? 0 : index * 0.015,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className={`shrink-0 ${LIFE_IMPACT_PILL_BASE_CLASS} ${LIFE_IMPACT_PILL_SIZE_CLASSES[size]}`}
                            style={{ backgroundColor: background, borderColor: color, color }}
                          >
                            {word}
                          </motion.span>
                        ))}
                      </div>
                    )}
                  </header>
                )}

                {!isTransportComparison && !isPageTwelve && (
                  <section
                    id="essay-literature-review"
                    aria-labelledby="essay-literature-heading"
                    className="max-w-6xl py-10 sm:py-14"
                  >
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-city)]">
                      {language === 'zh' ? '文献综述' : 'Literature review'}
                    </p>
                    <h2 id="essay-literature-heading" className="type-section-heading mt-3">
                      {isCityComparison
                        ? (language === 'zh' ? '深圳与其他城市地铁系统的比较' : 'Shenzhen compared with other metro systems')
                        : isSocialGroups
                        ? (language === 'zh' ? '不同人群如何与地铁互动' : 'How different groups interact with the metro')
                        : (language === 'zh' ? '地铁如何进入个人生活' : 'How the metro enters individual lives')}
                    </h2>
                    <div className="mt-5 grid gap-x-12 gap-y-5 text-base leading-8 text-[var(--color-text-muted)] md:grid-cols-2">
                      <p><ContextualEntityText text={topic.introduction[language]} language={language} currentEntityId={`topic:${topicIndex + 1}`} /></p>
                      <p>{essayStructureCopy.discussionLead[language]}</p>
                    </div>
                  </section>
                )}

                {topicIndex === 11 ? (
                  <PageTwelveIssues language={language} activeCategory={pageTwelveCategory} onCategoryChange={setPageTwelveCategory} />
                ) : copy ? (
                  <div className="grid gap-10 pt-10 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:gap-14 sm:pt-14">
                    <aside className="self-start sm:sticky sm:top-8">
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-city)]">
                        {language === 'zh' ? '本文导读' : 'In this essay'}
                      </p>
                      <nav aria-label={language === 'zh' ? '本文章节' : 'Essay chapters'} className="mt-4">
                        <ol className="space-y-3">
                          {copy.chapters.map((chapter, index) => {
                            const title = chapter[0];
                            return (
                            <li key={title}>
                              <a
                                href={`#chapter-${index + 1}`}
                                className="group flex gap-3 text-sm leading-6 text-[var(--color-text-muted)] transition hover:text-[var(--color-city)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-city)]"
                              >
                                <span className="text-xs tabular-nums text-[var(--color-city)]">
                                  {String(index + 1).padStart(2, '0')}
                                </span>
                                <span>{title}</span>
                              </a>
                            </li>
                            );
                          })}
                        </ol>
                      </nav>
                      <div className={`mt-8 pt-5 ${hasHeaderCloud ? '' : 'border-t border-[var(--color-hairline)]'}`}>
                        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[var(--color-text-faint)]">
                          {language === 'zh' ? '研究主题' : 'Research theme'}
                        </p>
                        <p className="mt-2 text-sm font-medium leading-6">{topic[language]}</p>
                      </div>
                    </aside>

                    <div className="max-w-2xl">
                      {copy.chapters.map(([title, body], index) => (
                        <section
                          key={title}
                          id={`chapter-${index + 1}`}
                          className={hasHeaderCloud
                            ? 'scroll-mt-10 py-8 first:pt-0 sm:py-10'
                            : 'scroll-mt-10 border-t border-[var(--color-hairline)] py-8 first:border-0 first:pt-0 sm:py-10'}
                        >
                          <p className="text-xs font-semibold tabular-nums tracking-[0.12em] text-[var(--color-city)]">
                            {String(index + 1).padStart(2, '0')}
                          </p>
                          <h2 className="type-section-heading mt-3">{title}</h2>
                          <p className="mt-5 text-base leading-8 text-[var(--color-text-muted)] sm:text-lg sm:leading-9">
                            <ContextualEntityText text={body} language={language} currentEntityId={`topic:${topicIndex + 1}`} />
                          </p>
                        </section>
                      ))}
                    </div>
                  </div>
                ) : topic.contentType === 'comparison-transport' ? (
                  <TransportComparisonEssay
                    language={language}
                    title={topic[language]}
                    introduction={topic.introduction[language]}
                  />
                ) : topic.contentType.startsWith('comparison-') ? (
                  <>
                    {isCityComparison && <CityComparisonGallery language={language} />}
                    {!isCityComparison && <ThematicCategoryContent topicIndex={topicIndex} language={language} />}
                  </>
                ) : (
                  <>
                  {isLifeImpactWordCloud && <KeyInterviewQuotes topicIndex={topicIndex} language={language} />}
                  {isCityWordCloud && (
                  <div ref={cloudTransitionRef} id="city-impact-cloud-transition">
                    <TransportWordCloud
                      language={language}
                      sharedHeaderWords
                      hasReachedWordCloud={shouldMoveCloudWords}
                    />
                  </div>
                  )}
                  {!isCityWordCloud && (
                  <div
                    ref={cloudTransitionRef}
                    id={isLifeImpactWordCloud ? 'life-impact-cloud-transition' : undefined}
                  >
                    <ThematicWordCloudContent
                      topicIndex={topicIndex}
                      language={language}
                      hasReachedWordCloud={!isLifeImpactWordCloud || shouldMoveCloudWords}
                      animateHeaderWords={cloudScrollDirection !== 'down'}
                    />
                  </div>
                  )}
                  </>
                )}

                {!isTransportComparison && (
                  <>
                    <section id="essay-discussion" aria-labelledby="essay-discussion-heading" className="scroll-mt-12 py-10 sm:py-14">
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--color-city)]">{essayStructureCopy.discussion[language]}</p>
                      <h2 id="essay-discussion-heading" className="type-section-heading mt-3">{topic[language]}</h2>
                      <p className="mt-5 max-w-3xl text-base leading-8 text-[var(--color-text-muted)] sm:text-lg sm:leading-9">
                        {topic.introduction[language] || essayStructureCopy.discussionLead[language]}
                      </p>
                    </section>
                    <section id="essay-references" aria-labelledby="essay-references-heading" className="scroll-mt-12 py-10 sm:py-14">
                      <h2 id="essay-references-heading" className="type-section-heading">{essayStructureCopy.references[language]}</h2>
                      <p className="mt-5 max-w-3xl text-sm leading-7 text-[var(--color-text-muted)]">
                        {essayStructureCopy.referencesLead[language]}
                      </p>
                    </section>
                  </>
                )}

            <footer className="mt-6 flex flex-wrap items-center justify-between gap-5 pt-7">
              <Link
                to="/thematicmap"
                className="text-sm font-semibold text-[var(--color-city)] underline decoration-[var(--color-city)]/35 underline-offset-4 transition hover:decoration-[var(--color-city)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-city)]"
              >
                {language === 'zh' ? '浏览所有城市主题' : 'Explore all city themes'}
              </Link>
              <div className="flex items-center gap-3">
                {previousTopicIndex !== undefined && (
                  <Link
                    to={`/thematic-essay?theme=${previousTopicIndex + 1}`}
                    aria-label={language === 'zh' ? '上一篇文章' : 'Previous essay'}
                    className={`grid h-11 w-11 place-items-center rounded-full text-lg transition ${hasHeaderCloud ? 'hover:text-[var(--color-city)]' : 'border border-[var(--color-hairline)] hover:border-[var(--color-city)] hover:text-[var(--color-city)]'} focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-city)]`}
                  >
                    ←
                  </Link>
                )}
                {nextTopicIndex !== undefined && (
                  <Link
                    to={`/thematic-essay?theme=${nextTopicIndex + 1}`}
                    aria-label={language === 'zh' ? '下一篇文章' : 'Next essay'}
                    className={`grid h-11 w-11 place-items-center rounded-full text-lg transition ${hasHeaderCloud ? 'hover:text-[var(--color-city)]' : 'border border-[var(--color-hairline)] hover:border-[var(--color-city)] hover:text-[var(--color-city)]'} focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-city)]`}
                  >
                    →
                  </Link>
                )}
              </div>
            </footer>
                </article>
              </LayoutGroup>
              {!isFullWidthEssay && (
                <aside aria-hidden="true" className="hidden lg:block">
                  <div className="sticky top-32 border-l border-[var(--color-city)]/35 pl-5">
                    <span className="block h-12 w-px -translate-x-[1.5px] bg-[var(--color-city)]" />
                    <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-[var(--color-city)]">
                      {language === 'zh' ? '深圳 · 城市观察' : 'Shenzhen · Urban observations'}
                    </p>
                    <p className="mt-3 text-sm leading-6 text-[var(--color-text-muted)]">
                      {language === 'zh' ? '从日常出行重新理解城市变化。' : 'Reading urban change through everyday journeys.'}
                    </p>
                  </div>
                </aside>
              )}
            </div>
          </main>
        </section>
      </div>
    </PageShell>
  );
}
