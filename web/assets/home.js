import {
  BOT, DEMO, clock, demoStarSet, districtName, duration, el, fetchBuildings, keepFocus, lightWindow, link, matches,
  nowS, poll, registerServiceWorker, setPower, setupLanguage, shortAddress, starButton, starred, statusKey, t, toggleStar,
} from "./common.js";
import { startSkyline } from "./skyline.js";

const list = document.getElementById("buildings");
const block = document.getElementById("block");
const mine = document.getElementById("mine");
const search = document.getElementById("search");
const updated = document.getElementById("updated");
let data = null;
let failed = false;
let popSlug = null;
let listShown = false;
const ORDER = { off: 0, no_data: 1, maintenance: 2, on: 3 };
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

function row(b, now, isStarred, i) {
  const key = statusKey(b);
  const since = [districtName(b.district), sinceText(b, now)].filter(Boolean).join(" · ");
  const item = el("li", { class: `row status-${key} ${change(b)}` },
    el("a", { class: "row-link", href: link(`/b/${b.slug}`), "data-key": `row:${b.slug}` },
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
    el("h2", {}, title),
    el("ul", { class: `rows${listShown ? "" : " enter"}` }, buildings.map((b, i) => row(b, now, stars.has(b.slug), i))),
  );
}

// ---------- the tower (built once; windows update in place so their motion never restarts) ----------

const scene = {};
function buildTower() {
  scene.count = el("p", { class: "block-count" });
  scene.title = el("h2", {});
  scene.front = el("div", { class: "face front" });
  scene.caption = el("p", { class: "block-caption", "aria-hidden": "true" });
  scene.tower = el("div", { class: "tower" },
    scene.front, el("div", { class: "face side" }), el("div", { class: "face roof" }));
  const stage = el("div", { class: "scene" }, el("div", { class: "float" }, scene.tower, el("div", { class: "shadow" })));
  block.replaceChildren(stage, el("div", { class: "block-head" }, scene.title, scene.count), scene.caption);
  scene.windows = new Map();
  scene.slugs = "";

  // The tower turns a little towards the pointer.
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    stage.addEventListener("pointermove", (e) => {
      if (document.documentElement.classList.contains("still")) return;
      const r = stage.getBoundingClientRect();
      scene.tower.style.setProperty("--tx", `${((e.clientX - r.left) / r.width - 0.5) * 16}deg`);
      scene.tower.style.setProperty("--ty", `${-((e.clientY - r.top) / r.height - 0.5) * 8}deg`);
    });
    stage.addEventListener("pointerleave", () => {
      scene.tower.style.setProperty("--tx", "0deg");
      scene.tower.style.setProperty("--ty", "0deg");
    });
  }
}

function updateTower(buildings, stars) {
  if (!scene.front) buildTower();
  const on = buildings.filter((b) => statusKey(b) === "on").length;
  const off = buildings.filter((b) => statusKey(b) === "off").length;
  scene.title.textContent = t().blockTitle;
  scene.count.replaceChildren(...t().blockCount(on, off).flatMap(([label, n]) => [label, el("b", {}, String(n))]));

  // A Kyiv block: three windows wide, at least five floors; spare windows are plain ones.
  const cols = buildings.length > 24 ? 4 : 3;
  scene.front.style.setProperty("--cols", String(cols));
  const slugs = buildings.map((b) => b.slug).join(",");
  if (slugs !== scene.slugs) {
    // A new set of buildings: lay the windows out again, filling the last floor with plain windows.
    scene.slugs = slugs;
    scene.windows.clear();
    const show = (a) => () => { scene.caption.textContent = a ? a.getAttribute("aria-label") : ""; };
    const cells = buildings.map((b) => {
      const a = el("a", { href: link(`/b/${b.slug}`), "data-key": `win:${b.slug}` }, lightWindow());
      for (const type of ["pointerenter", "focus"]) a.addEventListener(type, show(a));
      for (const type of ["pointerleave", "blur"]) a.addEventListener(type, show(null));
      scene.windows.set(b.slug, a);
      return a;
    });
    const spare = Math.max((cols - (buildings.length % cols)) % cols, cols * 5 - buildings.length);
    for (let i = 0; i < spare; i++) cells.push(el("span", { class: `win win-deco status-${(i * 7) % 3 === 0 ? "on" : "off"}`, "aria-hidden": "true" }, lightWindow()));
    scene.front.replaceChildren(...cells, el("div", { class: "ground", "aria-hidden": "true" }, el("span", { class: "door" })));
  }
  for (const b of buildings) {
    const a = scene.windows.get(b.slug);
    const key = statusKey(b);
    const moved = change(b);
    a.className = `win status-${key}${stars.has(b.slug) ? " is-mine" : ""}${moved ? ` ${moved}` : ""}`;
    a.setAttribute("aria-label", `${shortAddress(b)}: ${t().status[key]}`);
    a.href = link(`/b/${b.slug}`);
  }
}

/** The first starred address, big, at the top: the answer most visitors came for. Updated in place. */
function updateSpotlight(b, now) {
  if (!b) {
    if (mine.dataset.slug !== "" || !mine.firstChild) mine.replaceChildren(el("p", { class: "hint" }, t().starHint));
    else mine.firstChild.textContent = t().starHint;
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

function render() {
  if (data === null) {
    list.replaceChildren(el("p", { class: "muted" }, failed ? t().loadError : t().loading));
    return;
  }
  const now = nowS();
  const stars = starred();
  const query = search.value.trim();
  const all = data.buildings;
  const shown = all.filter((b) => matches(b, query));
  const myList = all.filter((b) => stars.has(b.slug));

  // The page takes the light of "my" building: night when it has no power.
  setPower(myList[0] ? statusKey(myList[0]) : "on");
  block.hidden = all.length < 2;
  if (all.length >= 2) updateTower(all, stars);
  updateSpotlight(myList[0], now);

  keepFocus(list, () => {
    list.replaceChildren();
    if (shown.length === 0) {
      list.append(el("div", { class: "empty" },
        el("p", {}, t().noResults),
        el("a", { class: "button", href: BOT, rel: "noopener" }, t().wantSensor),
      ));
    } else {
      // Starred first, then the rest; buildings without power at the top of each.
      const byStatus = (a, b) => ORDER[statusKey(a)] - ORDER[statusKey(b)] || shortAddress(a).localeCompare(shortAddress(b));
      const shownMine = shown.filter((b) => stars.has(b.slug)).sort(byStatus);
      const rest = shown.filter((b) => !stars.has(b.slug)).sort(byStatus);
      if (shownMine.length > 0) list.append(group(t().myAddresses, shownMine, now, stars));
      if (rest.length > 0) list.append(group(t().allAddresses, rest, now, stars));
    }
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
setupLanguage(render);
startSkyline(document.getElementById("city"));
poll(refresh);
registerServiceWorker();
