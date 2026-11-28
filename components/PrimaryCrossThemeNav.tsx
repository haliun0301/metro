import { Link, useLocation } from 'react-router-dom';
import { useAppLanguage } from '../hooks/useAppLanguage';

type ThemeKey = 'city' | 'people' | 'theme';

const themes: Array<{
  key: ThemeKey;
  label: { en: string; zh: string };
  route: string;
  color: string;
}> = [
  { key: 'city', label: { en: 'Metro & City', zh: '地铁与城市' }, route: '/map', color: 'var(--color-stations)' },
  { key: 'people', label: { en: 'Metro & People', zh: '地铁与人' }, route: '/people', color: 'var(--color-people)' },
  { key: 'theme', label: { en: 'Metro & Theme', zh: '地铁与主题' }, route: '/thematicmap', color: 'var(--color-city)' },
];

function getActiveTheme(pathname: string): ThemeKey | null {
  if (pathname === '/people' || pathname.startsWith('/people/')) return 'people';
  if (pathname === '/thematicmap' || pathname.startsWith('/thematicmap/') || pathname === '/thematic-essay') return 'theme';
  if (pathname === '/map' || pathname.startsWith('/stations/')) return 'city';
  return null;
}

export default function PrimaryCrossThemeNav() {
  const { pathname } = useLocation();
  const { language } = useAppLanguage('en');
  const activeTheme = getActiveTheme(pathname);

  if (!activeTheme) return null;

  return (
    <nav
      aria-label={language === 'zh' ? '主要研究主题导航' : 'Primary research themes'}
      className="pointer-events-none fixed inset-x-0 bottom-7 z-[3000] flex justify-center px-5 sm:bottom-8"
    >
      <div className="pointer-events-auto relative w-full max-w-[34rem]">
        <div className="absolute left-[16.66%] right-[16.66%] top-3 h-px bg-[var(--color-hairline)] sm:top-3.5" aria-hidden="true" />
        <div className="relative grid grid-cols-3">
          {themes.map((theme) => {
            const isActive = theme.key === activeTheme;
            return (
              <Link
                key={theme.key}
                to={theme.route}
                aria-current={isActive ? 'page' : undefined}
                className="group flex min-w-0 flex-col items-center gap-2 text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-city)]"
              >
                <span
                  aria-hidden="true"
                  className="relative z-10 block h-6 w-6 rounded-full border transition duration-300 group-hover:scale-110 sm:h-7 sm:w-7"
                  style={{
                    borderColor: theme.color,
                    backgroundColor: isActive ? theme.color : 'var(--color-canvas)',
                    boxShadow: isActive ? `0 0 0 4px color-mix(in srgb, ${theme.color} 12%, transparent)` : undefined,
                  }}
                />
                <span
                  className={`max-w-[8rem] text-[0.63rem] leading-4 transition duration-300 sm:text-xs ${isActive ? 'font-semibold text-[var(--color-ink)]' : 'font-medium text-[var(--color-text-muted)] group-hover:text-[var(--color-ink)]'}`}
                >
                  {theme.label[language]}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
