import { TRANSPORT_COMPARISON_SAMPLE } from '../../data/metro-city/transportComparisonSample';
import { TRANSPORT_WORD_COLORS } from '../../data/metro-city/transportWordNetwork';

type Language = 'en' | 'zh';

const cities = [
  { id: 'beijing', en: 'BEIJING', zh: '北京', x: 0.66, y: 0.2 },
  { id: 'shanghai', en: 'SHANGHAI', zh: '上海', x: 0.9, y: 0.2 },
  { id: 'guangzhou', en: 'GUANGZHOU', zh: '广州', x: 0.66, y: 0.8 },
  { id: 'shenzhen', en: 'SHENZHEN', zh: '深圳', x: 0.9, y: 0.8 },
] as const;

const words = TRANSPORT_COMPARISON_SAMPLE.flatMap((mode) => mode.words)
  .filter((word, index, all) => all.findIndex((item) => item.id === word.id) === index)
  .slice(0, 20);

export default function CityKeywordNetwork({ language, title }: { language: Language; title: string }) {
  const width = 1200;
  const height = 760;
  const positionedCities = cities.map((city) => ({ ...city, x: city.x * width, y: city.y * height }));

  return (
    <figure className="relative -mx-5 min-h-[calc(100dvh-5rem)] w-[calc(100%+2.5rem)] overflow-hidden sm:-mx-8 sm:w-[calc(100%+4rem)] lg:-mx-14 lg:w-[calc(100%+7rem)]" aria-label={title}>
      <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${width} ${height}`} role="img">
        <title>{title}</title>
        {words.map((word, index) => {
          const city = positionedCities[index % positionedCities.length];
          const linkedCity = positionedCities[(index + (index % 2 === 0 ? 1 : 2)) % positionedCities.length];
          const angle = (index % 5) * 1.25 - 2.5;
          const radius = 120 + (index % 3) * 28;
          const x = index % 2 === 0
            ? (city.x + linkedCity.x) / 2 + Math.cos(angle) * 55
            : city.x + Math.cos(angle) * radius;
          const y = index % 2 === 0
            ? (city.y + linkedCity.y) / 2 + Math.sin(angle) * 55
            : city.y + Math.sin(angle) * radius;
          const color = TRANSPORT_WORD_COLORS[index % TRANSPORT_WORD_COLORS.length];
          return (
            <g key={word.id}>
              <path d={`M ${city.x} ${city.y} Q ${(city.x + x) / 2} ${(city.y + y) / 2 - 30} ${x} ${y}`} fill="none" stroke={color} strokeOpacity=".22" />
              {index % 2 === 0 && <path d={`M ${linkedCity.x} ${linkedCity.y} Q ${(linkedCity.x + x) / 2} ${(linkedCity.y + y) / 2 + 30} ${x} ${y}`} fill="none" stroke={color} strokeOpacity=".22" />}
              <circle cx={x} cy={y} r="6" fill={color} />
              <text x={x} y={y + 23} fill={color} fontSize="15" textAnchor="middle">{word.label[language]}</text>
            </g>
          );
        })}
        {positionedCities.map((city) => (
          <g key={city.id}>
            <circle cx={city.x} cy={city.y} r="38" fill="var(--color-canvas)" stroke="var(--color-ink)" strokeWidth="2" />
            <text x={city.x} y={city.y + 4} fill="var(--color-ink)" fontSize="12" fontWeight="700" textAnchor="middle">{city[language]}</text>
          </g>
        ))}
      </svg>
      <h1 className="type-page-heading absolute left-[1.5%] top-1/2 z-10 w-[46%] -translate-y-1/2 text-[var(--color-ink)]">
        {title}
      </h1>
    </figure>
  );
}
