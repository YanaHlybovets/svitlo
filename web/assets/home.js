import {
  DEMO, clock, demoStarSet, districtName, duration, el, fetchBuildings, keepFocus, lightWindow, link, matches,
  nowS, poll, registerServiceWorker, setPower, setupLanguage, shortAddress, starButton, starred, statusKey, t, toggleStar,
} from "./common.js";
import { startSkyline } from "./skyline.js";

const list = document.getElementById("buildings");
const results = document.getElementById("results");
const mine = document.getElementById("mine");
const cta = document.getElementById("cta");
const count = document.getElementById("count");
const search = document.getElementById("search");
const updated = document.getElementById("updated");
const pendant = document.getElementById("pendant");
let data = null;
let failed = false;
let popSlug = null;
let listShown = false;
const ORDER = { off: 0, no_data: 1, maintenance: 2, on: 3 };
/** Fewer results on short screens, so the request button stays on the first screen. */
const resultsMax = () => (innerHeight < 760 ? 3 : 5);
const lastKey = new Map(); // slug → status at the previous render, to animate changes

/** "just-on" / "just-off" when a building's status changed since the last render. */
function change(b) {
  const key = statusKey(b);
  const before = lastKey.get(b.slug);
  if (before === undefined || before === key) return "";
  return key === "on" ? "just-on" : key === "off" ? "just-off" : "";
}

function sinceText(b, now) {
  const key = statusKey(b);
  if (!b.status_since || key === "maintenance") return "";
  if (key === "no_data") return t().sinceShort(clock(b.status_since, now));
  return t().since(clock(b.status_since, now), duration(now - b.status_since));
}

function onStar(slug) {
  popSlug = slug;
  render();
}

const byStatus = (a, b) => ORDER[statusKey(a)] - ORDER[statusKey(b)] || shortAddress(a).localeCompare(shortAddress(b));

function row(b, now, isStarred, i, prefix) {
  const key = statusKey(b);
  const since = [districtName(b.district), sinceText(b, now)].filter(Boolean).join(" · ");
  const item = el("li", { class: `row status-${key} ${change(b)}` },
    el("a", { class: "row-link", href: link(`/b/${b.slug}`), "data-key": `${prefix}:${b.slug}` },
      el("span", { class: "row-address" }, shortAddress(b)),
      el("span", { class: "pill" }, t().status[key]),
      since && el("span", { class: "row-since" }, since),
    ),
    starButton(b, isStarred, onStar, popSlug === b.slug ? "pop" : ""),
  );
  item.style.setProperty("--i", String(Math.min(i, 20)));
  return item;
}

function group(title, buildings, now, stars) {
  return el("section", { class: "group" },
    el("h3", {}, title),
    el("ul", { class: `rows${listShown ? "" : " enter"}` }, buildings.map((b, i) => row(b, now, stars.has(b.slug), i, "row"))),
  );
}

/** The first starred address, big, under the search: the answer most visitors came for. Updated in place. */
function updateSpotlight(b, now) {
  document.getElementById("star-hint").hidden = Boolean(b);
  if (!b) {
    mine.replaceChildren();
    mine.dataset.slug = "";
    return;
  }
  if (mine.dataset.slug !== b.slug) {
    mine.dataset.slug = b.slug;
    mine.replaceChildren(el("a", { class: "spot", href: link(`/b/${b.slug}`) },
      lightWindow(),
      el("span", { class: "spot-text" },
        el("span", { class: "spot-address" }), el("span", { class: "spot-status" }), el("span", { class: "spot-since" })),
    ));
  }
  const spot = mine.firstChild;
  const key = statusKey(b);
  const moved = change(b);
  spot.className = `spot status-${key}${moved ? ` ${moved}` : ""}`;
  spot.querySelector(".spot-address").textContent = shortAddress(b);
  spot.querySelector(".spot-status").textContent = t().status[key];
  spot.querySelector(".spot-since").textContent = sinceText(b, now);
}

/**
 * What the visitor typed, answered right under the search box: the matching buildings, or
 * "no such address yet" with the request button straight below it.
 */
function updateResults(query, now, stars) {
  const typing = query !== "";
  const say = document.getElementById("results-say");
  results.hidden = !typing;
  mine.hidden = typing;
  const found = typing ? data.buildings.filter((b) => matches(b, query)).sort(byStatus) : [];
  const none = typing && found.length === 0;
  // With nothing found, the request button becomes the answer: it lights up and the lead says why.
  cta.classList.toggle("cta-answer", none);
  // Screen readers hear one short line, not the whole list, on each keystroke.
  const line = !typing ? "" : none ? t().noResults : t().resultsCount(found.length);
  if (say.textContent !== line) say.textContent = line;
  if (!typing) return found;
  keepFocus(results, () => {
    if (none) {
      results.replaceChildren(el("div", { class: "no-match" },
        el("p", { class: "no-match-title" }, t().noResults),
        el("p", { class: "no-match-text" }, t().noResultsText),
      ));
      return;
    }
    const max = resultsMax();
    const more = found.length - max;
    results.replaceChildren(
      el("p", { class: "results-count" }, t().resultsCount(found.length)),
      el("ul", { class: "rows rows-compact" }, found.slice(0, max).map((b, i) => row(b, now, stars.has(b.slug), i, "res"))),
    );
    if (more > 0) results.append(el("a", { class: "results-more", href: "#addresses" }, t().resultsMore(more)));
  });
  return found;
}

let pendantKey = null;
/** The lamp: lit when the building it shows has power. It flickers on when that changes. */
function updatePendant(power) {
  pendant.dataset.light = power;
  if (pendantKey !== null && pendantKey !== power) {
    pendant.classList.remove("flick-on", "flick-off");
    void pendant.offsetWidth; // restart the animation
    pendant.classList.add(power === "on" ? "flick-on" : "flick-off");
  }
  pendantKey = power;
}

function render() {
  if (data === null) {
    list.replaceChildren(el("p", { class: "muted" }, failed ? t().loadError : t().loading));
    return;
  }
  const now = nowS();
  const stars = starred();
  const all = data.buildings;
  const myList = all.filter((b) => stars.has(b.slug)).sort(byStatus);

  // The page takes the light of "my" building: night when it has no power.
  const power = myList[0] && statusKey(myList[0]) === "off" ? "off" : "on";
  setPower(power);
  updateSpotlight(myList[0], now);
  const found = updateResults(search.value.trim(), now, stars);
  // The lamp answers the search too: one building found, the lamp shows its power.
  const one = found.length === 1 ? statusKey(found[0]) : null;
  updatePendant(one === null ? power : one === "off" ? "off" : "on");

  const on = all.filter((b) => statusKey(b) === "on").length;
  const off = all.filter((b) => statusKey(b) === "off").length;
  count.replaceChildren(...t().blockCount(on, off).flatMap(([label, n]) => [label, el("b", {}, String(n))]));

  keepFocus(list, () => {
    list.replaceChildren();
    // Starred first, then the rest; buildings without power at the top of each.
    const rest = all.filter((b) => !stars.has(b.slug)).sort(byStatus);
    if (myList.length > 0) list.append(group(t().myAddresses, myList, now, stars));
    if (rest.length > 0) list.append(group(t().allAddresses, rest, now, stars));
  });
  listShown = true;
  updated.textContent = data.generated_at ? t().updatedAt(clock(data.generated_at, now)) : "";
  for (const b of all) lastKey.set(b.slug, statusKey(b));
  popSlug = null;
}

async function refresh() {
  try {
    if (DEMO && !demoStarSet()) toggleStar("hryshka-10"); // first demo visit: one dark building is "mine"
    data = await fetchBuildings([...starred()]);
    failed = false;
  } catch {
    failed = true;
  }
  render();
}

search.addEventListener("input", render);
// Enter opens the first building found.
search.addEventListener("keydown", (e) => {
  if (e.key !== "Enter") return;
  const first = results.querySelector("a.row-link");
  if (first) location.href = first.href;
});

// A tap on the lamp sets it swinging, like a real one.
pendant.querySelector(".pendant-body").addEventListener("click", () => {
  pendant.classList.remove("nudge");
  void pendant.offsetWidth;
  pendant.classList.add("nudge");
});

// The lit window next to "I want a sensor in my building".
const sample = lightWindow(true);
sample.classList.add("status-on");
document.getElementById("request-window").append(sample);

setupLanguage(render);
startSkyline(document.getElementById("city"), { sky: false });
poll(refresh);
registerServiceWorker();
