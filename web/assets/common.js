// Shared helpers for the Svitlo website. No dependencies, no cookies, no trackers.
// Everything user-specific (language, starred addresses) stays in this browser.

export const API = "/api/v1";
export const BOT = "https://t.me/yhLightBot";
/** Opens the bot straight at "type the address where you want a sensor". */
export const BOT_REQUEST = `${BOT}?start=req`;
/** ?demo shows invented sample buildings (assets/demo.js) instead of the API; they change by themselves. */
export const DEMO = new URLSearchParams(location.search).has("demo");
export const POLL_MS = DEMO ? 3_000 : 60_000;

// ---------- storage (may be unavailable: private mode, blocked site data) ----------

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* fine: the page works without storage */
  }
}
function saveRaw(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* fine */
  }
}

// ---------- language ----------

const TEXT = {
  uk: {
    skip: "До основного змісту",
    pageTitle: "Чи є світло у вашому будинку зараз · Світло, Київ",
    navAddresses: "Адреси",
    navHow: "Як це працює",
    navFaq: "Питання",
    navWant: "Хочу датчик",
    ctaLead: "Немає вашого будинку?",
    resultsCount: (n) => `Знайдено: ${n}`,
    resultsMore: (n) => `і ще ${n} у списку нижче`,
    noResultsText: "Датчика тут ще немає. Залиште запит у Telegram-боті: напишіть адресу, і ми спробуємо його поставити.",
    howTitle: "Як це працює",
    how1Title: "Датчик у будинку",
    how1Text: "Невелика плата з власним акумулятором і мобільним зв’язком. Живиться від звичайної розетки в одній із квартир.",
    how2Title: "Бачить саму мережу",
    how2Text: "Щохвилини, а при зміні одразу, повідомляє, чи є напруга. Без світла працює від акумулятора, тож відрізняє «немає світла» від «немає інтернету».",
    how3Title: "Пише вам у Telegram",
    how3Text: "Бот надсилає сповіщення приблизно за хвилину після того, як світло зникло або з’явилося.",
    reqTitle: "Хочу датчик у своєму будинку",
    reqText: "Датчики з’являються там, де мешканці про них просять. Напишіть боту адресу будинку.",
    req1: "Потрібна одна вільна розетка в будь-якій квартирі будинку.",
    req2: "Ми ніде не показуємо, в якій квартирі стоїть датчик.",
    req3: "Статус бачать усі на сайті, сповіщення приходять у Telegram.",
    reqButton: "Залишити запит у Telegram",
    faqTitle: "Питання",
    faq1q: "Чим це відрізняється від графіків відключень?",
    faq1a: "Графік каже, коли світло можуть вимкнути. Датчик показує, чи є світло у вашому будинку саме зараз.",
    faq2q: "Що, як у будинку зник інтернет?",
    faq2a: "Датчик має власний мобільний зв’язок і акумулятор, тож не залежить від роутера й провайдера, які часто вимикаються разом зі світлом.",
    faq3q: "Як швидко приходять сповіщення?",
    faq3a: "Зазвичай приблизно за хвилину після того, як світло зникло або з’явилося.",
    faq4q: "Це сервіс ДТЕК?",
    faq4a: "Ні. Дані надходять від датчика в самому будинку, а не з графіків ДТЕК.",
    faq5q: "Потрібна реєстрація?",
    faq5a: "Ні. Сайт працює без реєстрації й cookies. Ваші адреси зберігаються лише у вашому браузері.",
    addressesTitle: "Будинки з датчиками",
    motionStop: "Зупинити рух",
    motionStart: "Увімкнути рух",
    introTitle: "Чи є світло у вашому будинку?",
    introLede: "Датчик стоїть у самому будинку й бачить, чи є напруга в мережі. Це не графік відключень, а те, що відбувається зараз.",
    searchLabel: "Пошук адреси",
    searchPlaceholder: "Наприклад, Ревуцького 54а…",
    blockTitle: "Усі будинки з датчиками",
    blockCount: (on, off) => [["Світло є: ", on], [" · Немає: ", off]],
    myAddresses: "Мої адреси",
    allAddresses: "Усі адреси",
    starHint: "Позначте свій будинок зірочкою: він з’явиться вгорі, а сторінка темнішатиме, коли в ньому зникне світло.",
    faqMore: "Ще питання?",
    faqBot: "Напишіть боту",
    noResults: "Такої адреси ще немає.",
    wantSensor: "Хочу датчик у своєму будинку",
    loading: "Завантаження…",
    loadError: "Не вдалося завантажити дані. Спробуємо ще раз за хвилину.",
    updatedAt: (time) => `Оновлено о ${time}`,
    footerSource: "Дані надходять від датчика в самому будинку, а не з графіків ДТЕК.",
    footerBot: "Telegram-бот",
    footerCode: "Код проєкту",
    footerDemo: "Приклад із даними",
    status: { on: "Світло є", off: "Світла немає", no_data: "Немає даних", maintenance: "Технічні роботи", unknown: "Ще немає даних" },
    forDur: (dur) => `уже ${dur}`,
    since: (time, dur) => `з ${time} · ${dur}`,
    sinceShort: (time) => `з ${time}`,
    sinceAt: (time) => `з ${time}`,
    sensorUpdated: (ago) => `Датчик звітував ${ago}`,
    sensorNever: "Датчик ще не звітував",
    justNow: "щойно",
    ago: (dur) => `${dur} тому`,
    back: "Усі адреси",
    notify: "Сповіщення в Telegram",
    notifyHint: "Бот напише, щойно світло зникне або з’явиться.",
    star: "Додати до моїх адрес",
    unstar: "Прибрати з моїх адрес",
    last24h: "Останні 24 години",
    last7d: "Останні 7 днів",
    now: "зараз",
    offTotal: (dur) => `Без світла: ${dur}`,
    offColumn: "без світла",
    noOutages: "Без відключень",
    factOff7: "Без світла за 7 днів",
    factCount: "Відключень",
    factLongest: "Найдовше",
    today: "Сьогодні",
    yesterday: "Вчора",
    notFound: "Такої адреси немає.",
    maintenanceNote: "Датчик на обслуговуванні, сповіщення тимчасово вимкнені.",
    noDataNote: "Датчик зараз не на зв’язку. Щойно він повернеться, статус оновиться.",
    legendFlicker: "короткий перепад",
    unit: { d: "д", h: "год", m: "хв", s: "с" },
    langSwitch: "EN",
    langSwitchLabel: "Switch to English",
    districts: {
      darnytskyi: "Дарницький", desnianskyi: "Деснянський", dniprovskyi: "Дніпровський", holosiivskyi: "Голосіївський",
      obolonskyi: "Оболонський", pecherskyi: "Печерський", podilskyi: "Подільський", shevchenkivskyi: "Шевченківський",
      solomianskyi: "Солом’янський", sviatoshynskyi: "Святошинський",
    },
    locale: "uk-UA",
  },
  en: {
    skip: "Skip to content",
    pageTitle: "Is the power on in your building right now · Svitlo, Kyiv",
    navAddresses: "Addresses",
    navHow: "How it works",
    navFaq: "Questions",
    navWant: "Get a sensor",
    ctaLead: "Your building isn’t here?",
    resultsCount: (n) => `Found: ${n}`,
    resultsMore: (n) => `and ${n} more in the list below`,
    noResultsText: "There’s no sensor here yet. Leave a request in the Telegram bot: send the address, and we’ll try to install one.",
    howTitle: "How it works",
    how1Title: "A sensor in the building",
    how1Text: "A small board with its own battery and mobile connection. It runs from an ordinary socket in one of the flats.",
    how2Title: "It watches the mains",
    how2Text: "Every minute, and at once when something changes, it reports whether there is power. On battery during a blackout, it tells “no power” apart from “no internet”.",
    how3Title: "It messages you in Telegram",
    how3Text: "The bot sends an alert about a minute after the power goes off or comes back.",
    reqTitle: "I want a sensor in my building",
    reqText: "Sensors go where residents ask for them. Send the bot your building’s address.",
    req1: "It needs one free socket in any flat in the building.",
    req2: "We never show which flat hosts the sensor.",
    req3: "Everyone sees the status on the site; alerts come in Telegram.",
    reqButton: "Leave a request in Telegram",
    faqTitle: "Questions",
    faq1q: "How is this different from outage schedules?",
    faq1a: "A schedule says when the power may be cut. The sensor shows whether your building has power right now.",
    faq2q: "What if the building loses internet?",
    faq2a: "The sensor has its own mobile connection and battery, so it doesn’t depend on the router or the provider, which often go down with the power.",
    faq3q: "How fast are the alerts?",
    faq3a: "Usually about a minute after the power goes off or comes back.",
    faq4q: "Is this a DTEK service?",
    faq4a: "No. The data comes from a sensor in the building itself, not from DTEK schedules.",
    faq5q: "Do I need to sign up?",
    faq5a: "No. The site works without an account or cookies. Your addresses are kept only in your browser.",
    addressesTitle: "Buildings with a sensor",
    motionStop: "Stop motion",
    motionStart: "Start motion",
    introTitle: "Is the power on in your building?",
    introLede: "A sensor in the building itself sees whether the mains are live. Not an outage schedule: what is happening right now.",
    searchLabel: "Search for an address",
    searchPlaceholder: "For example, Revutskoho 54a…",
    blockTitle: "Every building with a sensor",
    blockCount: (on, off) => [["Power on: ", on], [" · Off: ", off]],
    myAddresses: "My addresses",
    allAddresses: "All addresses",
    starHint: "Star your building: it shows up at the top, and this page goes dark when your building loses power.",
    faqMore: "More questions?",
    faqBot: "Message the bot",
    noResults: "No such address yet.",
    wantSensor: "I want a sensor in my building",
    loading: "Loading…",
    loadError: "Couldn’t load the data. Trying again in a minute.",
    updatedAt: (time) => `Updated at ${time}`,
    footerSource: "The data comes from a sensor in the building itself, not from DTEK schedules.",
    footerBot: "Telegram bot",
    footerCode: "Source code",
    footerDemo: "Sample data",
    status: { on: "Power on", off: "No power", no_data: "No data", maintenance: "Maintenance", unknown: "No data yet" },
    forDur: (dur) => `for ${dur}`,
    since: (time, dur) => `since ${time} · ${dur}`,
    sinceShort: (time) => `since ${time}`,
    sinceAt: (time) => `since ${time}`,
    sensorUpdated: (ago) => `Sensor reported ${ago}`,
    sensorNever: "The sensor hasn’t reported yet",
    justNow: "just now",
    ago: (dur) => `${dur} ago`,
    back: "All addresses",
    notify: "Alerts in Telegram",
    notifyHint: "The bot messages you as soon as the power goes off or comes back.",
    star: "Add to my addresses",
    unstar: "Remove from my addresses",
    last24h: "Last 24 hours",
    last7d: "Last 7 days",
    now: "now",
    offTotal: (dur) => `Without power: ${dur}`,
    offColumn: "without power",
    noOutages: "No outages",
    factOff7: "Without power in 7 days",
    factCount: "Outages",
    factLongest: "Longest",
    today: "Today",
    yesterday: "Yesterday",
    notFound: "There’s no such address.",
    maintenanceNote: "The sensor is under maintenance; alerts are paused.",
    noDataNote: "The sensor is offline right now. The status updates as soon as it’s back.",
    legendFlicker: "short drop",
    unit: { d: "d", h: "h", m: "min", s: "s" },
    langSwitch: "УКР",
    langSwitchLabel: "Перейти на українську",
    districts: {
      darnytskyi: "Darnytskyi", desnianskyi: "Desnianskyi", dniprovskyi: "Dniprovskyi", holosiivskyi: "Holosiivskyi",
      obolonskyi: "Obolonskyi", pecherskyi: "Pecherskyi", podilskyi: "Podilskyi", shevchenkivskyi: "Shevchenkivskyi",
      solomianskyi: "Solomianskyi", sviatoshynskyi: "Sviatoshynskyi",
    },
    locale: "en-GB",
  },
};

export let lang = load("svitlo.lang", "uk") === "en" ? "en" : "uk";
export const t = () => TEXT[lang];

/** Fills elements marked data-i18n="key" and wires the language switch. */
export function setupLanguage(onChange) {
  const apply = () => {
    document.documentElement.lang = lang;
    for (const node of document.querySelectorAll("[data-i18n]")) {
      const value = t()[node.dataset.i18n];
      if (typeof value === "string") node.textContent = value;
    }
    for (const node of document.querySelectorAll("[data-i18n-words]")) headline(node, t()[node.dataset.i18nWords]);
    for (const node of document.querySelectorAll("[data-hide-in-demo]")) node.hidden = DEMO;
    for (const node of document.querySelectorAll("[data-i18n-placeholder]")) {
      node.placeholder = t()[node.dataset.i18nPlaceholder];
    }
    const sw = document.getElementById("lang-switch");
    if (sw) {
      sw.textContent = t().langSwitch;
      sw.setAttribute("aria-label", t().langSwitchLabel);
    }
    for (const a of document.querySelectorAll("a[data-keep-demo]")) a.href = link(a.getAttribute("href"));
    const still = document.documentElement.classList.contains("still");
    const mt = document.getElementById("motion-toggle");
    if (mt) {
      mt.textContent = still ? t().motionStart : t().motionStop;
      mt.setAttribute("aria-pressed", still ? "true" : "false");
    }
    if (document.body.dataset.page === "home") document.title = t().pageTitle;
  };
  // Everything that moves by itself (the lamp, curtains, candle, skyline) can be stopped and stays stopped.
  document.getElementById("motion-toggle")?.addEventListener("click", () => {
    const still = document.documentElement.classList.toggle("still");
    saveRaw("svitlo.still", still ? "1" : "0");
    apply();
  });
  document.getElementById("lang-switch")?.addEventListener("click", () => {
    lang = lang === "uk" ? "en" : "uk";
    save("svitlo.lang", lang);
    apply();
    onChange();
  });
  apply();
}

/** A headline set word by word (each rises in turn), with the question mark as a lamp. */
function headline(node, text) {
  const q = text.endsWith("?");
  const words = (q ? text.slice(0, -1) : text).split(" ");
  node.replaceChildren(...words.map((w, i) => {
    const span = el("span", { class: "word" }, el("span", {}, w + (i < words.length - 1 ? " " : "")));
    span.style.setProperty("--i", String(i));
    return span;
  }), q ? el("span", { class: "qmark", "aria-hidden": "true" }, "?") : "");
  node.setAttribute("aria-label", text);
}

/** Keeps ?demo on links inside the site. */
export function link(path) {
  if (!DEMO || /[?&]demo\b/.test(path)) return path;
  return `${path}${path.includes("?") ? "&" : "?"}demo`;
}

// ---------- day / night ----------

const THEME_COLOR = { on: "#f6f1e6", off: "#08090b" };

/** Day when the power is on (or unknown), night when it's off. `scope` names what the page follows. */
export function setPower(status, scope = "") {
  const power = status === "off" ? "off" : "on";
  const root = document.documentElement;
  const changed = root.dataset.power !== power && root.dataset.power !== undefined;
  root.dataset.power = power;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[power]);
  saveRaw(`svitlo.power${scope ? `.${scope}` : ""}${DEMO ? ".demo" : ""}`, power);
  // Fades only after the first paint, so opening a page never animates.
  if (!root.classList.contains("ready")) requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add("ready")));
  return changed;
}

// ---------- time (always Kyiv) ----------

const ZONE = (() => {
  try {
    new Intl.DateTimeFormat("en", { timeZone: "Europe/Kyiv" });
    return "Europe/Kyiv";
  } catch {
    return "Europe/Kiev"; // older browsers
  }
})();

export function kyivParts(ts) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).formatToParts(new Date(ts * 1000));
  const get = (type) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return { y: get("year"), mo: get("month"), d: get("day"), h: get("hour"), mi: get("minute"), s: get("second") };
}

/** Unix time of Kyiv midnight on the day containing `ts`, `daysBack` days earlier. */
export function kyivMidnight(ts, daysBack = 0) {
  const p = kyivParts(ts);
  const offset = Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi, p.s) / 1000 - ts;
  return Date.UTC(p.y, p.mo - 1, p.d - daysBack) / 1000 - offset;
}

const pad = (n) => String(n).padStart(2, "0");

/** "18:52" today, otherwise "16.11 18:52". */
export function clock(ts, now) {
  const a = kyivParts(ts);
  const b = kyivParts(now);
  const time = `${pad(a.h)}:${pad(a.mi)}`;
  return a.y === b.y && a.mo === b.mo && a.d === b.d ? time : `${pad(a.d)}.${pad(a.mo)} ${time}`;
}

/** "18:00", always without the date. */
export function hourLabel(ts) {
  const a = kyivParts(ts);
  return `${pad(a.h)}:${pad(a.mi)}`;
}

export function dayLabel(ts, now) {
  const today = kyivMidnight(now);
  if (ts >= today) return t().today;
  if (ts >= kyivMidnight(now, 1)) return t().yesterday;
  return new Intl.DateTimeFormat(t().locale, { timeZone: ZONE, weekday: "short", day: "numeric", month: "numeric" }).format(new Date(ts * 1000));
}

/** "5 год 42 хв", "1 д 3 год", "<1 хв". Non-breaking spaces keep numbers with their units. */
export function duration(seconds) {
  const u = t().unit;
  const total = Math.max(0, Math.floor(seconds / 60));
  const nb = "\u00a0";
  if (total < 1) return `<1${nb}${u.m}`;
  const d = Math.floor(total / 1440);
  const h = Math.floor((total % 1440) / 60);
  const m = total % 60;
  if (d > 0) return h > 0 ? `${d}${nb}${u.d} ${h}${nb}${u.h}` : `${d}${nb}${u.d}`;
  if (h > 0) return m > 0 ? `${h}${nb}${u.h} ${pad(m)}${nb}${u.m}` : `${h}${nb}${u.h}`;
  return `${m}${nb}${u.m}`;
}

export function ago(ts, now) {
  const s = Math.max(0, now - ts);
  if (s < 15) return t().justNow;
  if (s < 60) return t().ago(`${s}\u00a0${t().unit.s}`);
  return t().ago(duration(s));
}

export const nowS = () => Math.floor(Date.now() / 1000);

// ---------- buildings ----------

/** "on" | "off" | "no_data" | "maintenance" */
export function statusKey(b) {
  return b.maintenance ? "maintenance" : b.status;
}

export function shortAddress(b) {
  const full = lang === "uk" ? b.address_uk : b.address_en;
  return full.replace(/^(вул\.|вулиця|просп\.|проспект|пров\.|провулок|бульв\.|бульвар|пл\.|площа)\s+/i, "").replace(/,\s*/g, " ").trim();
}

export function districtName(key) {
  return t().districts[key] ?? key;
}

// Same tolerant matching as the bot: Ukrainian, Russian or Latin spelling.
const TRANSLIT = {
  а: "a", б: "b", в: "v", г: "h", ґ: "g", д: "d", е: "e", є: "ie", ж: "zh", з: "z", и: "y", і: "i",
  ї: "i", й: "i", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u",
  ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ь: "", ю: "iu", я: "ia", ы: "y", э: "e", ё: "e", ъ: "",
};
const STOP = new Set(["vul", "vulytsia", "vulitsa", "ulitsa", "ul", "st", "street", "prosp", "prospekt", "pr", "avenue", "ave",
  "prov", "provulok", "lane", "bulv", "bulvar", "boulevard", "blvd", "pl", "ploshcha", "square"]);

export function normalize(text) {
  return Array.from(text.toLowerCase(), (ch) => TRANSLIT[ch] ?? ch).join("")
    .replace(/g/g, "h").replace(/[^a-z0-9]+/g, " ").split(" ").filter((w) => w && !STOP.has(w));
}

export function matches(b, query) {
  const words = normalize(query);
  if (words.length === 0) return true;
  const hay = normalize(`${b.address_uk} ${b.address_en} ${b.slug}`).join(" ");
  return words.every((w) => hay.includes(w));
}

// ---------- starred addresses (this browser only; the demo keeps its own list) ----------

const STAR_KEY = DEMO ? "svitlo.starred.demo" : "svitlo.starred";
export function starred() {
  const list = load(STAR_KEY, []);
  return new Set(Array.isArray(list) ? list.filter((s) => typeof s === "string") : []);
}
/** Whether this browser has ever saved a demo starred list. */
export function demoStarSet() {
  return load(STAR_KEY, null) !== null;
}
export function toggleStar(slug) {
  const set = starred();
  set.has(slug) ? set.delete(slug) : set.add(slug);
  save(STAR_KEY, [...set]);
  return set.has(slug);
}

// ---------- data ----------

export async function getJSON(path) {
  const res = await fetch(path, { headers: { accept: "application/json" } });
  if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status });
  return res.json();
}

const demo = DEMO ? import("./demo.js") : null;

export async function fetchBuildings(preferred = []) {
  if (demo) return (await demo).demoBuildings(nowS(), preferred);
  return getJSON(`${API}/buildings`);
}

/** null when the building has no history (404). */
export async function fetchHistory(slug) {
  if (demo) return (await demo).demoHistory(slug, nowS());
  return getJSON(`${API}/buildings/${slug}/history?days=7`).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
}

/** Runs `fn` now and every POLL_MS while the tab is visible; at once when it becomes visible again. */
export function poll(fn) {
  let timer = null;
  const start = () => {
    if (timer !== null) return;
    fn();
    timer = setInterval(fn, POLL_MS);
  };
  const stop = () => {
    clearInterval(timer);
    timer = null;
  };
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  if (!document.hidden) start();
}

// ---------- DOM (text only: never innerHTML with data) ----------

export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === "class") node.className = value;
    else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? "" : String(value));
  }
  for (const child of children.flat(Infinity)) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

const SVG_NS = "http://www.w3.org/2000/svg";
const ICONS = {
  star: "M12 3.2l2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.6l-5.3 2.9 1.1-5.9-4.4-4.1 6-.8z",
  search: "M10.5 4a6.5 6.5 0 1 0 4.03 11.6l4.43 4.43 1.06-1.06-4.43-4.43A6.5 6.5 0 0 0 10.5 4zm0 1.5a5 5 0 1 1 0 10 5 5 0 0 1 0-10z",
  telegram: "M20.7 4.3 2.9 11.2c-1.2.5-1.2 1.2-.2 1.5l4.6 1.4 1.7 5.4c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.2-2.1 4.6 3.4c.8.5 1.4.2 1.6-.8l3-14.1c.3-1.2-.5-1.8-1.5-1.3zM8.6 13.8l9-5.7c.4-.3.8-.1.5.2l-7.4 6.7-.3 3.2-1.8-4.4z",
  arrow: "M10.6 5.6 4.2 12l6.4 6.4 1.06-1.06-4.6-4.59H20v-1.5H7.06l4.6-4.59z",
};
/** One-colour icon from a fixed path (never from data). */
export function icon(name, cls = "") {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  if (cls) svg.setAttribute("class", cls);
  const path = document.createElementNS(SVG_NS, "path");
  path.setAttribute("d", ICONS[name]);
  if (name === "star") {
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "1.6");
    path.setAttribute("stroke-linejoin", "round");
  } else {
    path.setAttribute("fill", "currentColor");
  }
  svg.append(path);
  return svg;
}

/**
 * A window you can see into: the room (lit by a lamp or dark), curtains, the frame and
 * a glass reflection. `big` adds a hanging lamp and, for the dark, a candle on the sill.
 * Lit or dark comes from the status class on a parent; all decoration, so aria-hidden.
 */
export function lightWindow(big = false) {
  return el("span", { class: `window${big ? " window-big" : ""}`, "aria-hidden": "true" },
    el("span", { class: "room" },
      big && el("span", { class: "lamp" }, el("span", { class: "cord" }), el("span", { class: "shade" }), el("span", { class: "bulb" }), el("span", { class: "beam" })),
    ),
    el("span", { class: "curtain curtain-l" }),
    el("span", { class: "curtain curtain-r" }),
    el("span", { class: "sash" }),
    el("span", { class: "shine" }),
    big && el("span", { class: "candle" }, el("span", { class: "flame" })),
  );
}

/**
 * Rebuilds a region without losing keyboard focus: the focused element's data-key
 * is found again in the new content and focused.
 */
export function keepFocus(container, rebuild) {
  const active = document.activeElement;
  const key = active && container.contains(active) ? active.dataset.key : null;
  rebuild();
  if (key) container.querySelector(`[data-key="${CSS.escape(key)}"]`)?.focus({ preventScroll: true });
}

/** Star toggle shared by the list and the building page. */
export function starButton(b, isStarred, onToggle, extraClass = "") {
  const label = `${isStarred ? t().unstar : t().star}: ${shortAddress(b)}`;
  return el("button", {
    class: `star ${extraClass}`, type: "button", "aria-pressed": isStarred ? "true" : "false",
    "aria-label": label, title: isStarred ? t().unstar : t().star, "data-star": b.slug, "data-key": `star:${b.slug}`,
    onclick: () => { toggleStar(b.slug); onToggle(b.slug); },
  }, icon("star"));
}

export function registerServiceWorker() {
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
}
