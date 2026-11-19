import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import { cn } from '../../lib/cn.js';
import { formatShortDay } from '../../lib/format.js';
import { DayPlan } from '../../types/index.js';
import { TripView } from '../map/TripMap.js';

interface DayTabsProps {
  days: DayPlan[];
  view: TripView;
  onChange: (view: TripView) => void;
}

type TabEntry = { key: string; view: TripView; label: string; caption?: string; cityLabel?: string };

function buildEntries(days: DayPlan[]): TabEntry[] {
  const hasSeveralCities = new Set(days.map((day) => day.city)).size > 1;
  const dayEntries = days.map((day, index): TabEntry => ({
    key: `day-${day.dayNumber}`,
    view: { kind: 'day', dayNumber: day.dayNumber },
    label: `Dia ${day.dayNumber}`,
    caption: formatShortDay(day.isoDate),
    cityLabel: hasSeveralCities && (index === 0 || days[index - 1].city !== day.city) ? day.city : undefined,
  }));
  return [...dayEntries, { key: 'overview', view: { kind: 'overview' }, label: 'Visão geral' }];
}

const isSameView = (first: TripView, second: TripView) =>
  first.kind === second.kind && (first.kind === 'overview' || (second.kind === 'day' && first.dayNumber === second.dayNumber));

const EDGE_FADE = '28px';
const TAB_SCROLL_MARGIN = 28;

function edgeMask(canScrollBack: boolean, canScrollForward: boolean): string | undefined {
  if (!canScrollBack && !canScrollForward) return undefined;
  const start = canScrollBack ? `transparent, black ${EDGE_FADE}` : 'black, black';
  const end = canScrollForward ? `black calc(100% - ${EDGE_FADE}), transparent` : 'black, black';
  return `linear-gradient(to right, ${start}, ${end})`;
}

export function DayTabs({ days, view, onChange }: DayTabsProps) {
  const entries = buildEntries(days);
  const tabRefs = useRef(new Map<string, HTMLButtonElement>());
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ back: false, forward: false });
  const activeEntry = entries.find((entry) => isSameView(entry.view, view)) ?? entries[0];

  const measureEdges = () => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    setEdges({
      back: scroller.scrollLeft > 1,
      forward: scroller.scrollLeft + scroller.clientWidth < scroller.scrollWidth - 1,
    });
  };

  useEffect(() => {
    measureEdges();
    const observer = new ResizeObserver(measureEdges);
    if (scrollerRef.current) observer.observe(scrollerRef.current);
    return () => observer.disconnect();
  }, [days.length]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    const tab = tabRefs.current.get(activeEntry.key);
    if (!scroller || !tab) return;
    const visible = scroller.getBoundingClientRect();
    const box = tab.getBoundingClientRect();
    if (box.left < visible.left) scroller.scrollBy({ left: box.left - visible.left - TAB_SCROLL_MARGIN });
    else if (box.right > visible.right) scroller.scrollBy({ left: box.right - visible.right + TAB_SCROLL_MARGIN });
  }, [activeEntry.key]);

  const mask = edgeMask(edges.back, edges.forward);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };
    const step = keys[event.key];
    if (step === undefined && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();

    const currentIndex = entries.indexOf(activeEntry);
    const nextIndex =
      event.key === 'Home' ? 0 : event.key === 'End' ? entries.length - 1 : (currentIndex + step + entries.length) % entries.length;
    const next = entries[nextIndex];
    onChange(next.view);
    tabRefs.current.get(next.key)?.focus();
  };

  return (
    <div
      ref={scrollerRef}
      role="tablist"
      aria-label="Dias da viagem"
      onKeyDown={handleKeyDown}
      onScroll={measureEdges}
      style={{ maskImage: mask, WebkitMaskImage: mask }}
      className="-mx-1 flex snap-x scroll-px-1 items-center gap-1.5 overflow-x-auto px-1 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {entries.map((entry) => {
        const isActive = entry.key === activeEntry.key;
        return (
          <div key={entry.key} className="flex shrink-0 snap-start items-center gap-1.5">
            {entry.cityLabel && (
              <span className="pl-1 pr-0.5 text-xs font-semibold text-ink-3 first:pl-0">{entry.cityLabel}</span>
            )}
            <button
              ref={(element) => {
                if (element) tabRefs.current.set(entry.key, element);
                else tabRefs.current.delete(entry.key);
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(entry.view)}
              className={cn(
                'pressable tabular inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold',
                isActive
                  ? 'border-ink bg-ink text-ink-inverse'
                  : 'border-hairline bg-surface text-ink-2 shadow-card hover:border-strong hover:text-ink'
              )}
            >
              {entry.label}
              {entry.caption && (
                <span className={cn('text-xs font-medium', isActive ? 'text-ink-inverse/70' : 'text-ink-3')}>
                  {entry.caption}
                </span>
              )}
            </button>
          </div>
        );
      })}
    </div>
  );
}
