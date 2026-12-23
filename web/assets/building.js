import {
  BOT, ago, clock, dayLabel, districtName, duration, el, fetchBuildings, fetchHistory, hourLabel, icon,
  kyivMidnight, kyivParts, lightWindow, link, nowS, poll, registerServiceWorker, setPower, setupLanguage,
  lang, shortAddress, starButton, starred, statusKey, t,
} from "./common.js";
import { startSkyline } from "./skyline.js";

const main = document.getElementById("main");
const slug = decodeURIComponent(location.pathname.replace(/^\/b\/?/, "").replace(/\/$/, ""));
const validSlug = /^[a-z0-9-]{1,64}$/.test(slug);
let building = null;
let history = null;
let state = "loading"; // loading | ready | missing | error
let lastKey = null;

/** Splits [from, to) into status periods; time before the first record is "unknown". */
function segments(events, from, to) {
  const out = [];
  let cursor = from;
  for (const e of events) {
    const s = Math.max(e.started_at, from);
    const end = Math.min(e.ended_at ?? to, to);
    if (end <= s) continue;
    if (s > cursor) out.push({ status: "unknown", from: cursor, to: s });
    out.push({ status: e.status, from: s, to: end });
    cursor = Math.max(cursor, end);
  }
  if (cursor < to) out.push({ status: "unknown", from: cursor, to });
  return out;
}

const offSeconds = (segs) => segs.filter((s) => s.status === "off").reduce((sum, s) => sum + (s.to - s.from), 0);

function bar(from, to, now, label) {
  // Recorded periods up to now; the rest of the window (later today) is left empty.
  const segs = segments(history.events, from, Math.min(to, now));
  if (to > now) segs.push({ status: "future", from: now, to });
  const span = to - from;
  const track = el("span", { class: "track" });
  for (const s of segs) {
    const part = el("span", {
      class: `seg seg-${s.status}`,
      title: s.status === "future" ? undefined : `${clock(s.from, now)}–${clock(s.to, now)} · ${t().status[s.status]} (${duration(s.to - s.from)})`,
    });
    part.style.width = `${((s.to - s.from) / span) * 100}%`;
    track.append(part);
  }
  const node = el("div", { class: "bar reveal", role: "img", "aria-label": label }, track);
  for (const f of history.flickers.filter((f) => f.started_at >= from && f.started_at < to)) {
    const tick = el("span", { class: "flicker", title: `${clock(f.started_at, now)} · ${t().legendFlicker}` });
    tick.style.left = `${((f.started_at - from) / span) * 100}%`;
    node.append(tick);
  }
  return { node, segs };
}

/** Outages in the last 7 days: total time, how many, the longest. Taken from the history only. */
function facts(now) {
  const from = now - 7 * 86_400;
  const offs = segments(history.events, from, now).filter((s) => s.status === "off");
  const total = offs.reduce((sum, s) => sum + (s.to - s.from), 0);
  const longest = offs.reduce((max, s) => Math.max(max, s.to - s.from), 0);
  return el("dl", { class: "facts" },
    el("div", { class: "fact" }, el("dt", {}, t().factOff7), el("dd", {}, total > 0 ? duration(total) : "—")),
    el("div", { class: "fact" }, el("dt", {}, t().factCount), el("dd", {}, String(offs.length))),
    el("div", { class: "fact" }, el("dt", {}, t().factLongest), el("dd", {}, longest > 0 ? duration(longest) : "—")),
  );
}


/**
 * What the page shows, minus the seconds. Polling (every 3 s in the demo) rebuilds the page
 * only when this changes, so the lamp, candle and curtains keep moving undisturbed.
 */
function signature(now) {
  if (!building) return `${state}|${lang}`;
  const b = building;
  return [state, lang, statusKey(b), b.status_since, Math.floor(now / 60), history?.events.length, starred().has(b.slug)].join("|");
}
let shownSignature = "";

/** Only the "sensor reported …" line, between rebuilds. */
function updateLive(now) {
  const node = document.getElementById("reported");
  if (!node || !building) return;
  const b = building;
  node.textContent = b.updated_at ? t().sensorUpdated(ago(b.updated_at, now)) : t().sensorNever;
  node.previousSibling?.classList.toggle("stale", !(b.updated_at && now - b.updated_at < 180));
}

function render(force = true) {
  const now = nowS();
  const sig = signature(now);
  if (!force && sig === shownSignature) return updateLive(now);
  shownSignature = sig;
  main.replaceChildren(el("a", { class: "back", href: link("/") }, icon("arrow", "tg-icon"), t().back));

  if (state === "loading") return main.append(el("p", { class: "muted" }, t().loading));
  if (state === "missing") return main.append(el("h1", {}, t().notFound));
  if (state === "error" && building === null) return main.append(el("p", { class: "muted" }, t().loadError));

  const b = building;
  const key = statusKey(b);
  const address = shortAddress(b);
  document.title = `${address} · ${t().status[key]} · Світло`;
  const isStarred = starred().has(b.slug);
  setPower(key, b.slug);
  // The lamp flickers on (or the candle is lit) only when the status really changed while watching.
  const switched = lastKey !== null && lastKey !== key ? (key === "on" ? "just-on" : key === "off" ? "just-off" : "") : "";
  lastKey = key;
  // Screen readers hear the change once; the page itself is rebuilt every minute.
  if (switched) document.getElementById("announce").textContent = `${address}: ${t().status[key]}`;

  const live = key === "on" || key === "off";
  const fresh = b.updated_at && now - b.updated_at < 180;

  const left = el("div", { class: "bp-main" });
  const right = el("div", { class: "bp-side" });
  main.append(el("div", { class: "bp-grid" }, left, right));
  const append = (...parts) => left.append(...parts.filter((p) => p instanceof Node));
  append(
    el("div", { class: "title-row" },
      el("div", {},
        el("h1", {}, address),
        el("p", { class: "muted" }, districtName(b.district)),
      ),
      starButton(b, isStarred, () => { render(); main.querySelector(".star")?.focus(); }, "star-large"),
    ),
    el("section", { class: `hero status-${key} ${switched}` },
      lightWindow(true),
      el("div", { class: "hero-text" },
        el("p", { class: "hero-status" }, t().status[key]),
        live && b.status_since && el("p", { class: "hero-for" }, t().forDur(duration(now - b.status_since))),
        el("p", { class: "hero-meta" },
          el("span", { class: `live${fresh ? "" : " stale"}`, "aria-hidden": "true" }),
          el("span", { id: "reported" }, b.updated_at ? t().sensorUpdated(ago(b.updated_at, now)) : t().sensorNever),
          b.status_since && el("span", {}, `· ${t().sinceAt(clock(b.status_since, now))}`),
        ),
      ),
    ),
    key === "maintenance" && el("p", { class: "note" }, t().maintenanceNote),
    key === "no_data" && el("p", { class: "note" }, t().noDataNote),
    el("div", { class: "actions" },
      el("a", { class: "button", href: `${BOT}?start=b_${b.slug}`, rel: "noopener" }, icon("telegram", "tg-icon"), t().notify),
      el("p", { class: "muted small" }, t().notifyHint),
    ),
  );

  if (history === null) return;

  const factsNode = facts(now);

  // Last 24 hours, with Kyiv clock times under it.
  const day = bar(now - 86_400, now, now, t().last24h);
  day.node.append(el("span", { class: "now-mark", "aria-hidden": "true" }));
  // Ticks on Kyiv clock hours (00:00, 06:00, 12:00, 18:00), plus "now" at the right edge.
  const start = now - 86_400;
  const ticks = [];
  for (let ts = start + 3600 + (3600 - (start % 3600)); ts < now - 2 * 3600; ts += 3600) {
    if (kyivParts(ts).h % 6 !== 0) continue;
    const span = el("span", {}, hourLabel(ts));
    span.style.left = `${((ts - start) / 86_400) * 100}%`;
    ticks.push(span);
  }
  const nowTick = el("span", { class: "axis-now" }, t().now);
  nowTick.style.left = "100%";
  ticks.push(nowTick);
  const off24 = offSeconds(day.segs);
  right.append(el("section", { class: "panel" },
    el("div", { class: "panel-head" },
      el("h2", {}, t().last24h),
      el("p", {}, off24 > 0 ? t().offTotal(duration(off24)) : t().noOutages),
    ),
    day.node,
    el("div", { class: "axis", "aria-hidden": "true" }, ticks),
    legend(),
  ));

  // Last 7 days, one row per Kyiv calendar day; rows draw in one after another.
  const rows = [];
  for (let i = 0; i < 7; i++) {
    const from = kyivMidnight(now, i);
    const to = Math.min(kyivMidnight(now, i - 1), now);
    const full = kyivMidnight(now, i - 1);
    const row = bar(from, full, now, dayLabel(from, now));
    const off = offSeconds(segments(history.events, from, to));
    rows.push(el("div", { class: "day" },
      el("span", { class: "day-label" }, dayLabel(from, now)),
      row.node,
      el("span", { class: "day-off" }, off > 0 ? duration(off) : "—"),
    ));
  }
  right.append(el("section", { class: "panel" },
    el("div", { class: "panel-head" }, el("h2", {}, t().last7d)),
    el("div", { class: "days" },
      el("div", { class: "day day-head", "aria-hidden": "true" }, el("span", {}), el("span", {}), el("span", { class: "day-off" }, t().offColumn)),
      rows),
  ), factsNode);
}

function legend() {
  const item = (cls, text) => el("span", { class: "legend-item" }, el("span", { class: `swatch ${cls}`, "aria-hidden": "true" }), text);
  return el("div", { class: "legend" },
    item("seg-on", t().status.on), item("seg-off", t().status.off), item("seg-no_data", t().status.no_data),
    item("swatch-flicker", t().legendFlicker),
  );
}

async function refresh() {
  if (!validSlug) {
    state = "missing";
    return render();
  }
  try {
    const [list, hist] = await Promise.all([fetchBuildings([slug]), fetchHistory(slug)]);
    building = list.buildings.find((b) => b.slug === slug) ?? null;
    history = hist;
    state = building === null ? "missing" : "ready";
  } catch {
    state = "error";
  }
  render(false);
}

setupLanguage(() => render());
startSkyline(document.getElementById("city"));
poll(refresh);
registerServiceWorker();
