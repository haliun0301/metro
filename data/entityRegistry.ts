import { PeopleData } from './metro-people/people';
import { getPersonStorySectionParagraphs, PERSON_STORY_SECTIONS } from './metro-people/personStories';
import { getThemeRoute, THEMATIC_TOPICS } from './metro-city/thematicTopics';
import { createStationSlug, getStationDetailData } from './metro-stations/stationDetails';
import { STATIONS } from './metro-stations/stations';
import { METRO_ROUTES } from './metro-stations/metroRoutes';
import { METRO_AREAS } from './metro-stations/metroAreas';

export type EntityType = 'station' | 'line' | 'area' | 'person' | 'topic' | 'theme';
export type EntityLanguage = 'en' | 'zh';

export type EntityRecord = {
  id: string;
  type: EntityType;
  name: { en: string; zh: string };
  aliases: string[];
  route?: string;
  description?: { en: string; zh: string };
  linkable: boolean;
};

const stationEntities: EntityRecord[] = STATIONS
  .filter((station) => station.isDetail)
  .map((station) => ({
    id: `station:${station.name}`,
    type: 'station',
    name: { en: station.name, zh: station.nameCn || station.name },
    aliases: [station.name, station.nameCn || station.name],
    route: `/stations/${createStationSlug(station.name)}`,
    description: {
      en: `Explore the research story around ${station.name}.`,
      zh: `探索${station.nameCn || station.name}周边的研究故事。`,
    },
    linkable: Boolean(getStationDetailData(createStationSlug(station.name))),
  }));

const personEntities: EntityRecord[] = (PeopleData as Array<Record<string, string>>).map((person) => ({
  id: `person:${person.id}`,
  type: 'person',
  name: { en: person.nickname || person.name || person.id, zh: person.nicknameCn || person.nickname || person.name || person.id },
  aliases: [person.nickname, person.nicknameCn, person.name].filter(Boolean) as string[],
  route: `/people/${person.id}`,
  description: { en: 'Read this participant profile.', zh: '阅读这位受访者的个人档案。' },
  linkable: Boolean(person.id),
}));

const topicEntities: EntityRecord[] = THEMATIC_TOPICS.map((topic, index) => ({
  id: `topic:${index + 1}`,
  type: topic.format === 'essay' ? 'topic' : 'theme',
  name: { en: topic.en, zh: topic.zh },
  aliases: [topic.en, topic.zh],
  route: getThemeRoute(index),
  description: { en: topic.introduction?.en || 'Explore this research theme.', zh: topic.introduction?.zh || '探索这一研究主题。' },
  linkable: true,
})) as EntityRecord[];

const lineEntities: EntityRecord[] = METRO_ROUTES.map((route) => ({
  id: `line:${route.lineId}`,
  type: 'line',
  name: { en: `Line ${route.lineId}`, zh: `${route.lineId}号线` },
  aliases: [`Line ${route.lineId}`, `${route.lineId}号线`],
  route: '/map',
  linkable: true,
}));

// Areas are registered for future verified section anchors, but remain non-linkable
// until the map exposes stable area destinations.
const areaEntities: EntityRecord[] = METRO_AREAS.map((area) => ({
  id: `area:${area.en}`,
  type: 'area',
  name: { en: area.en, zh: area.zh },
  aliases: [area.en, area.zh],
  linkable: false,
}));

export const ENTITY_REGISTRY: EntityRecord[] = [
  ...stationEntities,
  ...personEntities,
  ...topicEntities,
  ...lineEntities,
  ...areaEntities,
];

export function getEntityById(id: string) {
  return ENTITY_REGISTRY.find((entity) => entity.id === id);
}

export function findEntityMatches(text: string, language: EntityLanguage, currentEntityId?: string) {
  const matches: Array<{ entity: EntityRecord; start: number; end: number; label: string }> = [];
  const entities = ENTITY_REGISTRY
    .filter((entity) => entity.linkable && entity.id !== currentEntityId)
    .flatMap((entity) => entity.aliases.map((alias) => ({ entity, alias })))
    .filter(({ alias }) => alias.trim().length > 1)
    .sort((a, b) => b.alias.length - a.alias.length);

  entities.forEach(({ entity, alias }) => {
    const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(language === 'zh' ? escaped : `\\b${escaped}\\b`, 'gi');
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text))) {
      const start = match.index;
      const end = start + match[0].length;
      if (!matches.some((existing) => start < existing.end && end > existing.start)) {
        matches.push({ entity, start, end, label: match[0] });
      }
    }
  });

  return matches.sort((a, b) => a.start - b.start);
}

export function getEntityBacklinks(entityId: string, language: EntityLanguage) {
  const entity = getEntityById(entityId);
  if (!entity) return [];
  const references: Array<{ route: string; label: string; group: 'city' | 'people' | 'theme' }> = [];
  const searchTexts = [
    ...THEMATIC_TOPICS.map((topic, index) => ({
      route: getThemeRoute(index),
      label: topic[language],
      group: 'theme' as const,
      text: `${topic[language]} ${topic.introduction?.[language] || ''}`,
    })),
    ...PERSON_STORY_SECTIONS.flatMap((section) => getPersonStorySectionParagraphs(section.id).map((item) => ({
      route: `/people/${item.personId}`,
      label: item.personId,
      group: 'people' as const,
      text: item.text,
    }))),
  ];
  searchTexts.forEach((source) => {
    if (findEntityMatches(source.text, language).some((match) => match.entity.id === entityId)
      && !references.some((reference) => reference.route === source.route)) {
      references.push({ route: source.route, label: source.label, group: source.group });
    }
  });
  return references;
}
