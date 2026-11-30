'use client';

import { useState, type PointerEvent } from 'react';
import type { ContributionCalendar, ContributionDay } from '@/data/contributions';
import { GithubIcon } from './icons';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Lightest to darkest, matching GitHub's five grades. Solid colours on a plain panel keep the squares crisp.
const LEVEL_CLASSES = ['bg-gray-100', 'bg-[#9fd0c9]', 'bg-teal-500', 'bg-teal-700', 'bg-teal-900'];

const GRID_GAP = 'gap-[2px] sm:gap-[3px]';

function formatDate(date: string): string {
  const [year, month, day] = date.split('-').map(Number);
  return `${MONTHS[month - 1]} ${day}, ${year}`;
}

function describe(day: ContributionDay): string {
  const amount = day.count === 0 ? 'No contributions' : `${day.count} ${day.count === 1 ? 'contribution' : 'contributions'}`;
  return `${amount} on ${formatDate(day.date)}`;
}

// A month is named above the first week that starts in it. A label too close to the next one is dropped.
function monthLabels(weeks: ContributionCalendar['weeks']): Array<string | null> {
  const months = weeks.map((week) => {
    const first = week.find((day) => day !== null);
    return first ? Number(first.date.split('-')[1]) - 1 : null;
  });
  const labels = months.map((month, index) =>
    month !== null && (index === 0 || month !== months[index - 1]) ? MONTHS[month] : null
  );
  return labels.map((label, index) =>
    label && labels.slice(index + 1, index + 3).some((next) => next !== null) ? null : label
  );
}

interface Tip {
  text: string;
  left: number;
  top: number;
}

export default function Contributions({ calendar }: { calendar: ContributionCalendar }) {
  const [tip, setTip] = useState<Tip | null>(null);
  const columns = { gridTemplateColumns: `repeat(${calendar.weeks.length}, minmax(0, 1fr))` };
  const total = calendar.total.toLocaleString('en-US');

  // One listener on the grid reads the square under the pointer and places the label above it.
  const showTip = (event: PointerEvent<HTMLDivElement>) => {
    const square = (event.target as HTMLElement).closest<HTMLElement>('[data-tip]');
    if (!square) {
      setTip(null);
      return;
    }
    const grid = event.currentTarget;
    const edge = 96;
    const center = square.offsetLeft + square.offsetWidth / 2;
    setTip({
      text: square.dataset.tip ?? '',
      left: Math.min(Math.max(center, edge), Math.max(grid.clientWidth - edge, edge)),
      top: square.offsetTop,
    });
  };

  return (
    <div className="mt-7 rounded-md border border-gray-200 bg-surface p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-4">
        <p className="text-sm text-gray-600">
          <span className="font-semibold text-gray-900">{total}</span> contributions in the last year
        </p>
        <a
          href={calendar.profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub profile"
          title="GitHub profile"
          className="-m-2 inline-flex h-9 w-9 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-gray-100 hover:text-teal-700"
        >
          <GithubIcon className="h-[18px] w-[18px]" />
        </a>
      </div>

      <div aria-hidden="true" className={`mb-1 grid ${GRID_GAP}`} style={columns}>
        {monthLabels(calendar.weeks).map((label, index) => (
          <span key={index} className="h-3.5 whitespace-nowrap text-[10px] leading-none text-gray-500">
            {label}
          </span>
        ))}
      </div>

      <div
        role="img"
        aria-label={`GitHub contribution calendar: ${total} contributions in the last year`}
        className={`relative grid grid-flow-col grid-rows-7 ${GRID_GAP}`}
        style={columns}
        onPointerOver={showTip}
        onPointerDown={showTip}
        onPointerLeave={() => setTip(null)}
      >
        {calendar.weeks.flatMap((week, weekIndex) =>
          week.map((day, dayIndex) =>
            day ? (
              <span
                key={day.date}
                data-tip={describe(day)}
                className={`aspect-square rounded-[2px] outline-offset-1 outline-gray-900 hover:outline ${LEVEL_CLASSES[day.level] ?? LEVEL_CLASSES[0]}`}
              />
            ) : (
              <span key={`${weekIndex}-${dayIndex}`} className="aspect-square" />
            )
          )
        )}

        {tip && (
          <span
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded bg-gray-900 px-2 py-1 text-[11px] font-medium leading-tight text-white shadow-sm"
            style={{ left: tip.left, top: tip.top - 6 }}
          >
            {tip.text}
          </span>
        )}
      </div>

      <div aria-hidden="true" className="mt-3 flex items-center justify-end gap-1 text-[11px] text-gray-500">
        <span className="mr-1">Less</span>
        {LEVEL_CLASSES.map((levelClass) => (
          <span key={levelClass} className={`h-2.5 w-2.5 rounded-[2px] ${levelClass}`} />
        ))}
        <span className="ml-1">More</span>
      </div>
    </div>
  );
}
