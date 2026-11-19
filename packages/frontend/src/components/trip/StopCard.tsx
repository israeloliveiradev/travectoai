import { BookOpen, Lightbulb, MapPin, UtensilsCrossed } from 'lucide-react';
import { forwardRef, useState } from 'react';
import { cn } from '../../lib/cn.js';
import { formatCost, formatDuration, formatPriceRange } from '../../lib/format.js';
import { DayStop } from '../../lib/itinerary.js';
import { MealType } from '../../types/index.js';

const MEAL_LABEL: Record<MealType, string> = { breakfast: 'Café da manhã', lunch: 'Almoço', dinner: 'Jantar' };

interface StopCardProps {
  stop: DayStop;
  isHovered: boolean;
  isSelected: boolean;
  isFlashing: boolean;
  onHover: (activityId: string | null) => void;
  onSelect: (activityId: string) => void;
}

function Photo({ url, alt, credit, sourceUrl }: { url: string; alt: string; credit: string; sourceUrl: string }) {
  const [hasFailed, setHasFailed] = useState(false);
  if (hasFailed) return null;
  return (
    <figure className="relative h-36 overflow-hidden rounded-t-card bg-surface-2 sm:h-auto sm:w-44 sm:shrink-0 sm:rounded-l-card sm:rounded-tr-none">
      <img
        src={url}
        alt={alt}
        loading="lazy"
        onError={() => setHasFailed(true)}
        className="h-full w-full object-cover transition-transform duration-500 ease-out-strong group-hover:scale-[1.03]"
      />
      <a
        href={sourceUrl}
        target="_blank"
        rel="noreferrer"
        className="absolute bottom-1.5 left-1.5 z-10 max-w-[calc(100%-0.75rem)] truncate rounded bg-black/55 px-1.5 py-0.5 text-[10px] text-white/90 hover:text-white"
      >
        {credit}
      </a>
    </figure>
  );
}

export const StopCard = forwardRef<HTMLElement, StopCardProps>(function StopCard(
  { stop, isHovered, isSelected, isFlashing, onHover, onSelect },
  ref
) {
  const { activity } = stop;
  const isMeal = activity.kind === 'meal';
  const isFromGuide = activity.sourceCitations.length > 0;

  return (
    <article
      ref={ref}
      aria-labelledby={`activity-${activity.id}`}
      onMouseEnter={() => onHover(activity.id)}
      onMouseLeave={() => onHover(null)}
      className={cn(
        'lift-on-hover group relative flex scroll-mt-32 flex-col overflow-hidden rounded-card border bg-surface shadow-card sm:flex-row',
        isSelected ? 'border-accent/50 ring-4 ring-accent/10' : isHovered ? 'border-strong' : 'border-hairline',
        isFlashing && 'ring-4 ring-accent/25'
      )}
    >
      {activity.image && (
        <Photo url={activity.image.url} alt={activity.title} credit={activity.image.credit} sourceUrl={activity.image.sourceUrl} />
      )}

      <div className="min-w-0 flex-1 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="flex flex-wrap items-center gap-x-1.5 text-xs font-medium text-ink-3">
            {isMeal && activity.meal ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5 font-semibold text-ink">
                <UtensilsCrossed className="h-3 w-3" aria-hidden />
                {MEAL_LABEL[activity.meal.type]}
              </span>
            ) : (
              <span>{activity.category}</span>
            )}
            <span aria-hidden>·</span>
            <span className="tabular">{formatDuration(activity.durationMinutes)}</span>
          </p>
          <p className="tabular shrink-0 text-right text-sm font-semibold text-ink">
            {isMeal && activity.meal ? `~${formatPriceRange(activity.meal.priceRange)}` : formatCost(activity.estimatedCostPerPerson)}
            {(isMeal || activity.estimatedCostPerPerson.amount > 0) && (
              <span className="block text-2xs font-normal text-ink-3">por pessoa</span>
            )}
          </p>
        </div>

        <h3 id={`activity-${activity.id}`} className="mt-1 text-lg font-semibold text-ink [overflow-wrap:anywhere]">
          <button
            type="button"
            onClick={() => onSelect(activity.id)}
            className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-card focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-accent"
          >
            {activity.title}
          </button>
        </h3>

        <p className="mt-0.5 flex items-start gap-1.5 text-sm text-ink-3">
          <MapPin className="mt-[3px] h-3.5 w-3.5 shrink-0" aria-hidden />
          <span className="min-w-0 [overflow-wrap:anywhere]">
            {[
              activity.location,
              isMeal ? activity.meal?.cuisine : undefined,
              activity.coordinatesPrecision === 'approximate' ? 'local aproximado' : undefined,
            ]
              .filter(Boolean)
              .join(' · ')}
          </span>
        </p>

        <p className="mt-2 text-base text-ink-2 [overflow-wrap:anywhere]">{activity.description}</p>

        {isMeal && activity.meal?.mustTry && (
          <p className="mt-2 text-sm text-ink">
            <span className="font-semibold">Peça: </span>
            {activity.meal.mustTry}
          </p>
        )}

        {activity.localTip && (
          <div className="mt-3 flex gap-2.5 rounded-xl bg-surface-2/80 px-3 py-2.5">
            {isFromGuide ? (
              <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-ink-2" aria-hidden />
            ) : (
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-ink-3" aria-hidden />
            )}
            <p className="text-sm text-ink-2 [overflow-wrap:anywhere]">
              {isFromGuide && (
                <span className="mr-1.5 inline-flex h-5 items-center rounded-full border border-hairline bg-surface px-2 align-[1px] text-2xs font-semibold text-ink">
                  Dica local
                </span>
              )}
              {activity.localTip}
            </p>
          </div>
        )}
      </div>
    </article>
  );
});
