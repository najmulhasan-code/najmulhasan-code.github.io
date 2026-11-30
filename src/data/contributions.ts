// Loads the contribution calendar written by scripts/fetch-contributions.mjs. Server-only.

import fs from 'node:fs';
import path from 'node:path';

export interface ContributionDay {
  date: string; // YYYY-MM-DD
  level: number; // 0 (none) to 4 (most), as GitHub grades it
  count: number;
}

export interface ContributionCalendar {
  profileUrl: string;
  total: number;
  // Columns of the grid. Each week runs Sunday to Saturday; a slot outside the range is null.
  weeks: Array<Array<ContributionDay | null>>;
}

const CALENDAR_FILE = path.join(process.cwd(), 'src', 'data', 'contributions.generated.json');

function weekdayOf(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

export function getContributionCalendar(): ContributionCalendar | null {
  if (!fs.existsSync(CALENDAR_FILE)) return null;

  const data = JSON.parse(fs.readFileSync(CALENDAR_FILE, 'utf8'));
  const days: ContributionDay[] = Array.isArray(data.days) ? data.days : [];
  if (!data.profileUrl || typeof data.total !== 'number' || days.length === 0) return null;

  const weeks: Array<Array<ContributionDay | null>> = [];
  let week: Array<ContributionDay | null> = Array(weekdayOf(days[0].date)).fill(null);
  for (const day of days) {
    week.push(day);
    if (week.length === 7) {
      weeks.push(week);
      week = [];
    }
  }
  if (week.length > 0) {
    weeks.push([...week, ...Array(7 - week.length).fill(null)]);
  }

  return { profileUrl: data.profileUrl, total: data.total, weeks };
}
