// Sample data for the demo mode (?demo). Invented buildings and outages,
// generated relative to "now" so every view has something to show.
// Nothing here is real and nothing is sent anywhere.

const DAY = 86_400;

const BUILDINGS = [
  // slug, address uk, address en, district, current status, for how long (s)
  ["vyshniakivska-7", "вул. Вишняківська, 7", "Vyshniakivska St, 7", "darnytskyi", "on", 3 * 3600 + 25 * 60],
  ["hryshka-10", "вул. Гришка, 10", "Hryshka St, 10", "darnytskyi", "off", 1 * 3600 + 48 * 60],
  ["drahomanova-31b", "вул. Драгоманова, 31б", "Drahomanova St, 31b", "darnytskyi", "on", 9 * 3600 + 5 * 60],
  ["obolonskyi-22", "просп. Оболонський, 22", "Obolonskyi Ave, 22", "obolonskyi", "on", 5 * 3600 + 12 * 60],
  ["heroiv-dnipra-36", "вул. Героїв Дніпра, 36", "Heroiv Dnipra St, 36", "obolonskyi", "off", 37 * 60],
  ["lesi-ukrainky-28", "бульв. Лесі Українки, 28", "Lesi Ukrainky Blvd, 28", "pecherskyi", "on", 22 * 3600],
  ["kniaziv-ostrozkykh-8", "вул. Князів Острозьких, 8", "Kniaziv Ostrozkykh St, 8", "pecherskyi", "maintenance", 2 * 3600],
  ["kostiantynivska-45", "вул. Костянтинівська, 45", "Kostiantynivska St, 45", "podilskyi", "on", 2 * 3600 + 40 * 60],
  ["yaroslavska-12", "вул. Ярославська, 12", "Yaroslavska St, 12", "podilskyi", "no_data", 52 * 60],
  ["beresteiskyi-67", "просп. Берестейський, 67", "Beresteiskyi Ave, 67", "solomianskyi", "on", 6 * 3600 + 30 * 60],
  ["kurbasa-5", "просп. Леся Курбаса, 5", "Lesia Kurbasa Ave, 5", "sviatoshynskyi", "off", 3 * 3600 + 3 * 60],
  ["antonovycha-120", "вул. Антоновича, 120", "Antonovycha St, 120", "holosiivskyi", "on", 1 * 3600 + 15 * 60],
];

/** Small deterministic random generator, so a building looks the same on every visit. */
function rng(seedText) {
  let h = 2166136261;
  for (const ch of seedText) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let x = h;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function history(slug, status, age, now) {
  const rand = rng(slug);
  const start = now - 8 * DAY;
  const currentFrom = now - age;
  const events = [];
  let t = start;
  let s = rand() < 0.6 ? "on" : "off";
  while (t < currentFrom) {
    // Outages of 1.5–4.5 h, powered stretches of 3–9 h, the way scheduled cuts go.
    const len = s === "off" ? (1.5 + rand() * 3) * 3600 : (3 + rand() * 6) * 3600;
    const end = Math.min(Math.round(t + len), currentFrom);
    events.push({ status: s, started_at: Math.round(t), ended_at: end });
    t = end;
    s = s === "on" ? "off" : "on";
  }
  const current = status === "maintenance" ? "on" : status;
  const last = events.at(-1);
  if (last && last.status === current) last.ended_at = null;
  else events.push({ status: current, started_at: currentFrom, ended_at: null });

  // Short drops inside powered stretches, shown as red ticks.
  const flickers = [];
  for (const e of events) {
    if (e.status !== "on" || e.ended_at === null) continue;
    if (rand() < 0.35) {
      const at = Math.round(e.started_at + rand() * (e.ended_at - e.started_at));
      flickers.push({ started_at: at, ended_at: at + 20 + Math.round(rand() * 60) });
    }
  }
  return { events, flickers };
}

let state = null;

function build(now) {
  const buildings = [];
  const histories = {};
  for (const [slug, uk, en, district, status, age] of BUILDINGS) {
    const h = history(slug, status, age, now);
    const current = h.events.at(-1);
    buildings.push({
      slug, address_uk: uk, address_en: en, district,
      status: status === "maintenance" ? "on" : status,
      status_since: current.started_at,
      maintenance: status === "maintenance",
      updated_at: status === "no_data" ? now - age : now - 8 - Math.floor(rng(slug + "u")() * 40),
    });
    histories[slug] = h;
  }
  return { buildings, histories };
}

function data(now) {
  state ??= build(now);
  return state;
}

// Live changes: every 6–13 s one building's power goes off or comes back.
// The buildings the visitor is looking at (this page, starred ones) change more often.
let nextChangeAt = 0;

function tick(now, preferred) {
  if (nextChangeAt === 0) nextChangeAt = now + 5;
  if (now < nextChangeAt) return;
  nextChangeAt = now + 6 + Math.floor(Math.random() * 8);
  const d = data(now);
  const live = d.buildings.filter((b) => !b.maintenance && (b.status === "on" || b.status === "off"));
  const focus = live.filter((b) => preferred.includes(b.slug));
  const pool = focus.length > 0 && Math.random() < 0.45 ? focus : live;
  const b = pool[Math.floor(Math.random() * pool.length)];
  if (b) flip(d, b.slug, now);
}

/** Same shape as GET /api/v1/buildings. `preferred`: slugs that should change more often. */
export function demoBuildings(now, preferred = []) {
  const d = data(now);
  tick(now, preferred);
  for (const b of d.buildings) if (b.status !== "no_data") b.updated_at = Math.max(b.updated_at, now - 3 - Math.floor(Math.random() * 20));
  return { buildings: d.buildings, generated_at: now };
}

/** Same shape as GET /api/v1/buildings/<slug>/history. */
export function demoHistory(slug, now) {
  const h = data(now).histories[slug];
  if (!h) return null;
  return { slug, days: 7, from: now - 7 * DAY, to: now, events: h.events, flickers: h.flickers };
}

function flip(d, slug, now) {
  const b = d.buildings.find((x) => x.slug === slug);
  const h = d.histories[slug];
  if (!b || !h) return;
  const next = b.status === "on" ? "off" : "on";
  const last = h.events.at(-1);
  if (last) last.ended_at = now;
  h.events.push({ status: next, started_at: now, ended_at: null });
  Object.assign(b, { status: next, status_since: now, updated_at: now });
}
