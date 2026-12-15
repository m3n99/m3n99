#!/usr/bin/env node
/**
 * Builds the SVG assets used by README.md. No dependencies, Node 22+.
 *
 *   node scripts/build.mjs                        glance strip, divider, project cards
 *   node scripts/build.mjs graph                  contribution graph from GitHub (needs GITHUB_TOKEN)
 *   node scripts/build.mjs graph --sample         graph with sample data, clearly labelled
 *   node scripts/build.mjs graph --from-file f    graph from a saved GraphQL response (debugging)
 *
 * Re-skin: change the THEME values below (same tokens as the comment at the top of README.md).
 * Motion is soft and optional: every animation sits inside prefers-reduced-motion: no-preference,
 * and the resting state of every asset is the finished picture.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'assets');
const LOGIN = process.env.PROFILE_LOGIN || 'm3n99';

// ── THEME ───────────────────────────────────────────────────────────────────
const T = {
  void: '#0D0110', // card background
  deep: '#3D0042', // borders
  theme: '#6B0073',
  accent: '#9C00A6',
  glow: '#C24BCB',
  text: '#8E7A96', // quiet labels
  bright: '#E8D6EC', // headlines on cards
  soft: '#B9A5C2', // body text on cards
  well: '#1E0A24', // empty contribution square
};
const SANS = "-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace";

// ── CONTENT ─────────────────────────────────────────────────────────────────
const GLANCE = [
  ['7+ years', 'production Flutter apps'],
  ['iOS + Android', 'App Store + Google Play'],
  ['Team lead', 'mentoring engineers'],
  ['AI agents · RAG', 'Arabic-first, MENA focus'],
];
const STATUS = 'Open to collaborations · freelance · Arabic-language AI';

// Only public repos. Keep each line under ~49 characters.
const PROJECTS = [
  {
    file: 'project-flutter-ui-skills.svg',
    name: 'flutter-ui-skills',
    lines: [
      'Claude Code plugin for Flutter UI: reads your',
      'design system, builds with it, and renders every',
      'screen across sizes, themes and RTL to check it.',
    ],
    lang: ['Dart', '#00B4AB'],
    tags: ['Claude Code', 'Flutter', 'Skills'],
  },
  {
    file: 'project-cloudinary-client.svg',
    name: 'cloudinary_client',
    lines: [
      'Lightweight Flutter package to upload and delete',
      'Cloudinary assets. Signed or unsigned, images or',
      'raw files, on mobile, desktop and web.',
    ],
    lang: ['Dart', '#00B4AB'],
    tags: ['Flutter', 'Dio', 'Cloudinary'],
  },
  {
    file: 'project-intervexa.svg',
    name: 'Intervexa',
    lines: [
      'AI mock-interview coach: realistic interviews,',
      'then a final score and structured feedback.',
      'LLaMA 3.3 70B on Groq, live on Hugging Face.',
    ],
    lang: ['Python', '#3572A5'],
    tags: ['Gradio', 'Groq', 'LLaMA'],
  },
  {
    file: 'project-prompt-library.svg',
    name: 'prompt-library',
    lines: [
      'Copy-paste prompts for real engineering work:',
      'code reviewer, interview trainer, presentation',
      'and project blueprint generators.',
    ],
    lang: ['Markdown', '#6B8FE0'],
    tags: ['Prompts', 'Claude', 'Markdown'],
  },
];

// ── HELPERS ─────────────────────────────────────────────────────────────────
const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function write(name, svg) {
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, name), svg);
  console.log(`wrote assets/${name} (${svg.length} bytes)`);
}

const svgDoc = (w, h, title, css, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(title)}">\n` +
  `<title>${esc(title)}</title>\n<style>${css}</style>\n${body}\n</svg>\n`;

// ── GLANCE STRIP ────────────────────────────────────────────────────────────
function glance() {
  const W = 1000;
  const cw = 238;
  const gap = 16;
  const ch = 88;
  let body = '';
  GLANCE.forEach(([big, cap], i) => {
    const x = i * (cw + gap);
    body +=
      `<g transform="translate(${x} 0)"><g class="up" style="--d:${(i * 0.12).toFixed(2)}s">` +
      `<rect x="0.75" y="0.75" width="${cw - 1.5}" height="${ch - 1.5}" rx="14" fill="${T.void}" stroke="${T.deep}" stroke-width="1.5"/>` +
      `<rect x="18" y="0" width="34" height="3" rx="1.5" fill="${T.glow}"/>` +
      `<text x="18" y="42" font-family="${SANS}" font-size="22" font-weight="700" fill="${T.bright}">${esc(big)}</text>` +
      `<text x="18" y="66" font-family="${SANS}" font-size="13.5" fill="${T.soft}">${esc(cap)}</text>` +
      `</g></g>\n`;
  });
  const pw = 480;
  const px = (W - pw) / 2;
  const py = 108;
  body +=
    `<g class="up" style="--d:.55s">` +
    `<rect x="${px}" y="${py}" width="${pw}" height="34" rx="17" fill="${T.void}" stroke="${T.deep}" stroke-width="1.5"/>` +
    `<circle class="ring" cx="${px + 26}" cy="${py + 17}" r="5" fill="none" stroke="${T.glow}" stroke-width="1.5"/>` +
    `<circle cx="${px + 26}" cy="${py + 17}" r="4.5" fill="${T.glow}"/>` +
    `<text x="${px + 44}" y="${py + 22}" font-family="${SANS}" font-size="13.5" fill="${T.soft}" textLength="${pw - 70}" lengthAdjust="spacingAndGlyphs">${esc(STATUS)}</text>` +
    `</g>`;
  const css =
    '@media (prefers-reduced-motion:no-preference){' +
    '.up{animation:up .7s cubic-bezier(.2,.7,.2,1) backwards;animation-delay:var(--d,0s)}' +
    '@keyframes up{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
    '.ring{transform-box:fill-box;transform-origin:center;animation:ring 2.6s ease-out infinite}' +
    '@keyframes ring{0%{transform:scale(1);opacity:.7}100%{transform:scale(2.6);opacity:0}}' +
    '}';
  const alt = `At a glance: ${GLANCE.map(([a, b]) => `${a}, ${b}`).join('; ')}. ${STATUS}.`;
  return svgDoc(W, 150, alt, css, body);
}

// ── SECTION DIVIDER ─────────────────────────────────────────────────────────
function divider() {
  const body =
    `<defs>` +
    `<linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" x2="1000" y1="0" y2="0">` +
    `<stop offset="0" stop-color="${T.theme}" stop-opacity="0"/><stop offset=".25" stop-color="${T.theme}" stop-opacity=".75"/>` +
    `<stop offset=".5" stop-color="${T.accent}"/><stop offset=".75" stop-color="${T.theme}" stop-opacity=".75"/>` +
    `<stop offset="1" stop-color="${T.theme}" stop-opacity="0"/></linearGradient>` +
    `<linearGradient id="p"><stop offset="0" stop-color="${T.glow}" stop-opacity="0"/><stop offset=".5" stop-color="${T.glow}"/>` +
    `<stop offset="1" stop-color="${T.glow}" stop-opacity="0"/></linearGradient></defs>` +
    `<rect x="0" y="9" width="1000" height="2" rx="1" fill="url(#g)"/>` +
    `<g class="sweep"><rect x="-160" y="8" width="160" height="4" rx="2" fill="url(#p)"/></g>`;
  const css =
    '@media (prefers-reduced-motion:no-preference){' +
    '.sweep{animation:sweep 12s linear infinite}' +
    '@keyframes sweep{0%{transform:translateX(0)}70%,100%{transform:translateX(1160px)}}' +
    '}';
  return svgDoc(1000, 20, 'Section divider', css, body);
}

// ── PROJECT CARDS ───────────────────────────────────────────────────────────
function card(p, i) {
  const W = 480;
  const H = 176;
  const lines = p.lines
    .map((l, k) => `<text x="24" y="${72 + k * 22}" font-family="${SANS}" font-size="14.5" fill="${T.soft}">${esc(l)}</text>`)
    .join('');
  const [lang, langColor] = p.lang;
  let x = 42 + lang.length * 7 + 18;
  let tags = '';
  for (const t of p.tags) {
    const tw = t.length * 6.9;
    tags +=
      `<rect x="${x.toFixed(1)}" y="130" width="${(tw + 20).toFixed(1)}" height="24" rx="12" fill="${T.well}" stroke="${T.deep}"/>` +
      `<text x="${(x + 10).toFixed(1)}" y="146" font-family="${MONO}" font-size="11.5" fill="${T.glow}" textLength="${tw.toFixed(1)}" lengthAdjust="spacingAndGlyphs">${esc(t)}</text>`;
    x += tw + 20 + 8;
  }
  const body =
    `<defs><clipPath id="c"><rect x="0" y="0" width="${W}" height="${H}" rx="14"/></clipPath>` +
    `<linearGradient id="t" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${T.theme}"/><stop offset=".5" stop-color="${T.glow}"/><stop offset="1" stop-color="${T.theme}"/></linearGradient></defs>` +
    `<g class="card" style="--d:${(i * 0.25).toFixed(2)}s">` +
    `<rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="14" fill="${T.void}" stroke="${T.deep}" stroke-width="1.5"/>` +
    `<g clip-path="url(#c)"><rect x="0" y="0" width="${W}" height="3" fill="url(#t)"/></g>` +
    `<rect x="24" y="24" width="14" height="18" rx="2.5" fill="none" stroke="${T.glow}" stroke-width="1.6"/>` +
    `<path d="M29 24v9l2-1.4 2 1.4v-9" fill="none" stroke="${T.glow}" stroke-width="1.4" stroke-linejoin="round"/>` +
    `<text x="48" y="39" font-family="${MONO}" font-size="16" font-weight="700" fill="${T.bright}"><tspan fill="${T.text}" font-weight="400">m3n99/</tspan>${esc(p.name)}</text>` +
    `<path d="M440 46L454 32M444 32h10v10" fill="none" stroke="${T.glow}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>` +
    lines +
    `<circle cx="29" cy="142" r="5" fill="${langColor}"/>` +
    `<text x="42" y="146.5" font-family="${SANS}" font-size="13" fill="${T.text}">${esc(lang)}</text>` +
    tags +
    `</g>`;
  const css =
    '@media (prefers-reduced-motion:no-preference){' +
    '.card{animation:card 16s cubic-bezier(.2,.7,.2,1) infinite backwards;animation-delay:var(--d,0s)}' +
    '@keyframes card{0%{opacity:.3;transform:translateY(8px)}5%{opacity:1;transform:none}94%{opacity:1;transform:none}100%{opacity:.3;transform:translateY(8px)}}' +
    '}';
  return svgDoc(W, H + 12, `${p.name}: ${p.lines.join(' ')}`, css, body);
}

// ── CONTRIBUTION GRAPH ──────────────────────────────────────────────────────
const LEVELS = { NONE: 0, FIRST_QUARTILE: 1, SECOND_QUARTILE: 2, THIRD_QUARTILE: 3, FOURTH_QUARTILE: 4 };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

async function fetchCalendar(login, token) {
  const query =
    'query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}}}}';
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'User-Agent': 'profile-graph' },
    body: JSON.stringify({ query, variables: { login } }),
  });
  if (!res.ok) throw new Error(`GitHub API answered ${res.status}`);
  return res.json();
}

function parseCalendar(json) {
  if (json.errors) throw new Error(json.errors.map((e) => e.message).join('; '));
  const cal = json.data?.user?.contributionsCollection?.contributionCalendar;
  if (!cal || !Array.isArray(cal.weeks) || cal.weeks.length === 0) throw new Error('No contribution calendar in the response');
  const weeks = cal.weeks.map((w) =>
    w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount, level: LEVELS[d.contributionLevel] ?? 0 })),
  );
  return { weeks: weeks.filter((w) => w.length > 0), total: cal.totalContributions, sample: false };
}

function mulberry32(a) {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sampleCalendar() {
  const rnd = mulberry32(7);
  const end = new Date();
  end.setUTCHours(0, 0, 0, 0);
  const start = new Date(end);
  start.setUTCDate(end.getUTCDate() - end.getUTCDay() - 52 * 7);
  const weeks = [];
  for (let c = 0; c < 53; c++) {
    const week = [];
    for (let r = 0; r < 7; r++) {
      const d = new Date(start);
      d.setUTCDate(start.getUTCDate() + c * 7 + r);
      if (d > end) break;
      const x = rnd();
      const weekend = r === 0 || r === 6;
      const level = weekend ? (x < 0.7 ? 0 : x < 0.9 ? 1 : 2) : x < 0.2 ? 0 : x < 0.45 ? 1 : x < 0.7 ? 2 : x < 0.9 ? 3 : 4;
      week.push({ date: d.toISOString().slice(0, 10), count: 0, level });
    }
    weeks.push(week);
  }
  return { weeks, total: 0, sample: true };
}

function streaks(weeks) {
  const days = weeks.flat().sort((a, b) => (a.date < b.date ? -1 : 1));
  let longest = 0;
  let run = 0;
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  let i = days.length - 1;
  if (i >= 0 && days[i].count === 0) i--; // today may not have a contribution yet
  let current = 0;
  while (i >= 0 && days[i].count > 0) {
    current++;
    i--;
  }
  return { current, longest };
}

function graph({ weeks, total, sample }) {
  const W = 1000;
  const H = 226;
  const PITCH = 18;
  const CELL = 14;
  const X0 = 24;
  const Y0 = 60;
  const n = weeks.length;

  let months = '';
  let lastMonth = -1;
  let lastLabel = -10;
  let cols = '';
  weeks.forEach((week, c) => {
    const monthOf = (w) => new Date(`${w[0].date}T00:00:00Z`).getUTCMonth();
    const m = monthOf(week);
    if (m !== lastMonth) {
      // skip a label that would crowd the next one (a partial first week, for example)
      const crowded = c === 0 && weeks[3] && monthOf(weeks[3]) !== m;
      if (!crowded && c - lastLabel >= 3 && c <= n - 3) {
        months += `<text x="${X0 + c * PITCH}" y="52" font-family="${SANS}" font-size="11" fill="${T.text}">${MONTHS[m]}</text>`;
        lastLabel = c;
      }
      lastMonth = m;
    }
    let cells = '';
    for (const d of week) {
      const r = new Date(`${d.date}T00:00:00Z`).getUTCDay();
      cells += `<rect class="l${d.level}" y="${r * PITCH}" width="${CELL}" height="${CELL}" rx="3"/>`;
    }
    cols += `<g transform="translate(${X0 + c * PITCH} ${Y0})"><g class="w" style="animation-delay:${(c * 0.035).toFixed(3)}s">${cells}</g></g>`;
  });

  const { current, longest } = streaks(weeks);
  const day = (k) => `${k} ${k === 1 ? 'day' : 'days'}`;
  const summary = sample ? '' : `${total.toLocaleString('en-US')} contributions in the last year`;
  const footer = sample
    ? 'Sample data. The real graph replaces this after the first workflow run.'
    : `Current streak ${day(current)}  ·  Longest streak ${day(longest)}`;

  let legend = '';
  for (let k = 0; k < 5; k++) legend += `<rect class="l${k}" x="${862 + k * 16}" y="199" width="12" height="12" rx="3"/>`;

  const body =
    `<rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="14" fill="${T.void}" stroke="${T.deep}" stroke-width="1.5"/>` +
    `<text x="24" y="32" font-family="${SANS}" font-size="15" font-weight="700" fill="${T.bright}">Contribution graph</text>` +
    (sample
      ? `<rect x="${W - 24 - 112}" y="16" width="112" height="22" rx="11" fill="${T.well}" stroke="${T.glow}"/><text x="${W - 24 - 56}" y="31" text-anchor="middle" font-family="${MONO}" font-size="11" fill="${T.glow}">SAMPLE DATA</text>`
      : `<text x="${W - 24}" y="32" text-anchor="end" font-family="${SANS}" font-size="13" fill="${T.soft}">${esc(summary)}</text>`) +
    months +
    cols +
    `<text x="24" y="210" font-family="${SANS}" font-size="12.5" fill="${T.soft}" xml:space="preserve">${esc(footer)}</text>` +
    `<text x="854" y="210" text-anchor="end" font-family="${SANS}" font-size="11" fill="${T.text}">Less</text>` +
    legend +
    `<text x="${W - 24}" y="210" text-anchor="end" font-family="${SANS}" font-size="11" fill="${T.text}">More</text>`;

  const css =
    `.l0{fill:${T.well}}.l1{fill:${T.deep}}.l2{fill:${T.theme}}.l3{fill:${T.accent}}.l4{fill:${T.glow}}` +
    '@media (prefers-reduced-motion:no-preference){' +
    '.w{animation:wave 14s cubic-bezier(.2,.7,.2,1) infinite backwards}' +
    '@keyframes wave{0%{opacity:.12;transform:translateY(3px)}5%{opacity:1;transform:none}92%{opacity:1;transform:none}100%{opacity:.12;transform:translateY(3px)}}' +
    '}';

  const title = sample
    ? 'Contribution graph (sample data)'
    : `Contribution graph: ${summary}. ${footer.replace(/\s+/g, ' ')}`;
  return svgDoc(W, H, title, css, body);
}

// ── MAIN ────────────────────────────────────────────────────────────────────
const [cmd = 'static', ...args] = process.argv.slice(2);

if (cmd === 'static') {
  write('glance.svg', glance());
  write('divider.svg', divider());
  PROJECTS.forEach((p, i) => write(p.file, card(p, i)));
} else if (cmd === 'graph') {
  let data;
  if (args.includes('--sample')) {
    data = sampleCalendar();
  } else if (args.includes('--from-file')) {
    data = parseCalendar(JSON.parse(readFileSync(args[args.indexOf('--from-file') + 1], 'utf8')));
  } else {
    const token = process.env.GITHUB_TOKEN;
    if (!token) {
      console.log('GITHUB_TOKEN is not set, so assets/contributions.svg is left as it is. Use --sample for a labelled sample graph.');
      process.exit(0);
    }
    data = parseCalendar(await fetchCalendar(LOGIN, token));
  }
  write('contributions.svg', graph(data));
} else {
  console.error(`Unknown command "${cmd}". Use: static | graph [--sample | --from-file file]`);
  process.exit(1);
}
