import {
  BOT, DEMO, clock, demoStarSet, districtName, duration, el, fetchBuildings, lightWindow, link, matches, nowS, poll, registerServiceWorker,
  setPower, setupLanguage, shortAddress, starButton, starred, statusKey, t, toggleStar,
} from "./common.js";

const list = document.getElementById("buildings");
const block = document.getElementById("block");
const mine = document.getElementById("mine");
const search = document.getElementById("search");
const updated = document.getElementById("updated");
let data = null;
let failed = false;
let popSlug = null;

function sinceText(b, now) {
  const key = statusKey(b);
  if (!b.status_since || key === "maintenance") return "";
  if (key === "no_data") return t().sinceShort(clock(b.status_since, now));
  return t().since(clock(b.status_since, now), duration(now - b.status_since));
}

function onStar(slug) {
  popSlug = slug;
  render();
  // The list is rebuilt: put keyboard focus back on the same star.
  list.querySelector(`[data-star="${slug}"]`)?.focus();
}

const ORDER = { off: 0, no_data: 1, maintenance: 2, on: 3 };

function row(b, now, isStarred) {
  const key = statusKey(b);
  const since = [districtName(b.district), sinceText(b, now)].filter(Boolean).join(" · ");
  const star = starButton(b, isStarred, onStar, popSlug === b.slug ? "pop" : "");
  return el("li", { class: `row status-${key}` },
    el("a", { class: "row-link", href: link(`/b/${b.slug}`) },
      el("span", { class: "row-address" }, shortAddress(b)),
      el("span", { class: "pill" }, t().status[key]),
      since && el("span", { class: "row-since" }, since),
    ),
    star,
  );
}

function group(title, buildings, now, stars) {
  return el("section", { class: "group" },
    el("h2", {}, title),
    el("ul", { class: "rows" }, buildings.map((b) => row(b, now, stars.has(b.slug)))),
  );
}

/** Every building as one window of a block: lit, dark, or grey when unknown. */
function facade(buildings, stars) {
  const on = buildings.filter((b) => statusKey(b) === "on").length;
  const off = buildings.filter((b) => statusKey(b) === "off").length;
  const count = el("p", { class: "block-count" },
    t().blockCount(on, off).map(([label, n]) => [label, el("b", {}, String(n))]));
  // The caption under the block names the window under the pointer or keyboard focus.
  const caption = el("p", { class: "block-caption", "aria-hidden": "true" });
  const show = (text) => () => { caption.textContent = text; };
  return [
    el("div", { class: "block-head" }, el("h2", {}, t().blockTitle), count),
    el("div", { class: "facade" }, buildings.map((b) => {
      const key = statusKey(b);
      const label = `${shortAddress(b)}: ${t().status[key]}`;
      return el("a", {
        class: `win status-${key}${stars.has(b.slug) ? " is-mine" : ""}`,
        href: link(`/b/${b.slug}`), "aria-label": label,
        onpointerenter: show(label), onfocus: show(label), onpointerleave: show(""), onblur: show(""),
      });
    })),
    caption,
  ];
}

/** The first starred address, big, at the top: the answer most visitors came for. */
function spotlight(b, now) {
  const key = statusKey(b);
  const since = sinceText(b, now);
  return el("a", { class: `spot status-${key}`, href: link(`/b/${b.slug}`) },
    lightWindow(),
    el("span", { class: "spot-text" },
      el("span", { class: "spot-address" }, shortAddress(b)),
      el("span", { class: "spot-status" }, t().status[key]),
      since && el("span", { class: "spot-since" }, since),
    ),
  );
}

function render() {
  list.replaceChildren();
  if (data === null) {
    block.replaceChildren();
    mine.replaceChildren();
    list.append(el("p", { class: "muted" }, failed ? t().loadError : t().loading));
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

  block.replaceChildren(...(all.length > 1 && query === "" ? facade(all, stars) : []));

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
  mine.replaceChildren(myList[0] ? spotlight(myList[0], now) : el("p", { class: "hint" }, t().starHint));
  updated.textContent = data.generated_at ? t().updatedAt(clock(data.generated_at, now)) : "";
  popSlug = null;
}

async function refresh() {
  try {
    data = await fetchBuildings();
    // Demo: the first visit gets one building without power starred, so night is visible at once.
    if (DEMO && !demoStarSet()) toggleStar("hryshka-10");
    failed = false;
  } catch {
    failed = true;
  }
  render();
}

search.addEventListener("input", render);
setupLanguage(render);
poll(refresh);
registerServiceWorker();
