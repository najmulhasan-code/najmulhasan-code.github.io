// Fetches the GitHub contribution calendar and writes it for the site to draw.
// Run with: npm run generate:contributions
//
// Two sources, both read-only:
//   1. GitHub's GraphQL API, used when GITHUB_TOKEN is set (the deploy workflow sets it).
//   2. The calendar GitHub serves on the public profile page, which needs no credentials.
// The profile page is what a visitor sees on GitHub, so when both answer and their totals
// differ, the profile page wins. With no token (a local preview) the profile page is used alone.
//
// The output file is not committed. A failed fetch keeps the previous file when one exists and
// otherwise writes an empty calendar, so a build never fails for want of the graph.

import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const outputFile = path.join(root, 'src', 'data', 'contributions.generated.json');
const profile = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'profile.json'), 'utf8'));
const profileUrl = profile.sameAs.find((url) => /^https:\/\/github\.com\/[^/]+$/.test(url));
const login = profileUrl?.split('/').pop();

const API_LEVELS = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];

function validate(calendar, source) {
  if (!Number.isInteger(calendar.total) || calendar.days.length < 350) {
    throw new Error(`${source}: unexpected calendar (total ${calendar.total}, ${calendar.days.length} days).`);
  }
  const counted = calendar.days.reduce((sum, day) => sum + day.count, 0);
  if (counted !== calendar.total) {
    throw new Error(`${source}: day counts add up to ${counted}, but the total is ${calendar.total}.`);
  }
  return calendar;
}

async function fetchFromApi(token) {
  const query = `query($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount contributionLevel } }
        }
      }
    }
  }`;
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'portfolio-build' },
    body: JSON.stringify({ query, variables: { login } }),
  });
  if (!response.ok) throw new Error(`GitHub API answered ${response.status}.`);

  const body = await response.json();
  const calendar = body.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) throw new Error(`GitHub API returned no calendar${body.errors ? `: ${body.errors[0].message}` : '.'}`);

  const days = calendar.weeks
    .flatMap((week) => week.contributionDays)
    .map((day) => ({ date: day.date, level: API_LEVELS.indexOf(day.contributionLevel), count: day.contributionCount }))
    .sort((a, b) => a.date.localeCompare(b.date));
  return validate({ total: calendar.totalContributions, days }, 'GitHub API');
}

function attribute(tag, name) {
  return tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
}

async function fetchFromProfilePage() {
  const response = await fetch(`https://github.com/users/${login}/contributions`, {
    headers: { 'User-Agent': 'portfolio-build', Accept: 'text/html' },
  });
  if (!response.ok) throw new Error(`GitHub profile page answered ${response.status}.`);
  const html = await response.text();

  const counts = new Map();
  for (const [, id, text] of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g)) {
    const amount = text.trim().match(/^(\d[\d,]*|No) contributions?\b/)?.[1];
    if (amount) counts.set(id, amount === 'No' ? 0 : Number(amount.replace(/,/g, '')));
  }

  const days = [];
  for (const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const date = attribute(tag, 'data-date');
    const level = Number(attribute(tag, 'data-level'));
    const count = counts.get(attribute(tag, 'id'));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !(level >= 0 && level <= 4) || count === undefined) continue;
    days.push({ date, level, count });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));

  const total = html.match(/([\d,]+)\s+contributions?\s+in the last year/)?.[1];
  return validate({ total: total ? Number(total.replace(/,/g, '')) : null, days }, 'GitHub profile page');
}

async function attempt(fetcher) {
  try {
    return { calendar: await fetcher() };
  } catch (error) {
    return { error: error.message };
  }
}

async function fetchCalendar() {
  if (!login) throw new Error('No GitHub profile URL in src/data/profile.json.');

  const token = process.env.GITHUB_TOKEN;
  const api = token ? await attempt(() => fetchFromApi(token)) : { error: 'no GITHUB_TOKEN set' };
  const page = await attempt(fetchFromProfilePage);

  if (api.calendar && page.calendar && api.calendar.total !== page.calendar.total) {
    console.warn(`GitHub API total ${api.calendar.total} differs from the profile page total ${page.calendar.total}. Using the profile page.`);
    return { source: 'profile page', ...page.calendar };
  }
  if (api.calendar) return { source: 'API', ...api.calendar };
  if (page.calendar) return { source: 'profile page', ...page.calendar };
  throw new Error(`${api.error} ${page.error}`);
}

try {
  const { source, ...calendar } = await fetchCalendar();
  fs.writeFileSync(outputFile, `${JSON.stringify({ profileUrl, ...calendar })}\n`);
  console.log(`Fetched ${calendar.total} contributions over ${calendar.days.length} days for ${login} (GitHub ${source}).`);
} catch (error) {
  if (fs.existsSync(outputFile)) {
    console.warn(`Contribution calendar not refreshed (${error.message}). Keeping the previous file.`);
  } else {
    fs.writeFileSync(outputFile, `${JSON.stringify({ profileUrl: profileUrl ?? null, total: null, days: [] })}\n`);
    console.warn(`Contribution calendar unavailable (${error.message}). The graph will be left out.`);
  }
}
