import { Link } from 'react-router-dom';
import { getEntityBacklinks } from '../data/entityRegistry';

const labels = {
  en: { title: 'Referenced across the research', empty: 'No connected references have been indexed yet.' },
  zh: { title: '研究中的相关引用', empty: '暂时还没有已索引的相关引用。' },
} as const;

export default function EntityBacklinks({ entityId, language }: { entityId: string; language: 'en' | 'zh' }) {
  const links = getEntityBacklinks(entityId, language);
  if (links.length === 0) return null;

  return (
    <section className="mx-auto mt-16 max-w-5xl border-t border-white/20 pt-8 pb-8" aria-labelledby="entity-backlinks-heading">
      <h2 id="entity-backlinks-heading" className="text-xs font-semibold uppercase tracking-[0.2em] text-white/65">
        {labels[language].title}
      </h2>
      <div className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-3">
        {(['city', 'people', 'theme'] as const).map((group) => {
          const groupLinks = links.filter((link) => link.group === group);
          if (groupLinks.length === 0) return null;
          return (
            <div key={group}>
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">{group}</p>
              <div className="mt-2 space-y-2">
                {groupLinks.map((link) => (
                  <Link key={link.route} to={link.route} className="block text-sm leading-6 text-white/80 underline decoration-white/25 underline-offset-4 transition hover:text-white hover:decoration-white/70">
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
