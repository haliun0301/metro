import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { findEntityMatches, type EntityLanguage } from '../data/entityRegistry';

export default function ContextualEntityText({
  text,
  language,
  currentEntityId,
}: {
  text: string;
  language: EntityLanguage;
  currentEntityId?: string;
}) {
  const matches = findEntityMatches(text, language, currentEntityId);
  if (matches.length === 0) return <>{text}</>;

  const parts: ReactNode[] = [];
  let cursor = 0;
  matches.forEach((match, index) => {
    if (match.start > cursor) parts.push(text.slice(cursor, match.start));
    parts.push(
      <Link
        key={`${match.entity.id}-${match.start}-${index}`}
        to={match.entity.route || '#'}
        state={{ contextualReturn: window.location.pathname + window.location.search }}
        title={`${match.entity.name[language]} · ${match.entity.type}`}
        className="rounded-sm text-[var(--color-city)] underline decoration-[var(--color-city)]/35 underline-offset-4 transition hover:decoration-[var(--color-city)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-city)]"
      >
        {match.label}
      </Link>,
    );
    cursor = match.end;
  });
  if (cursor < text.length) parts.push(text.slice(cursor));
  return <>{parts}</>;
}
