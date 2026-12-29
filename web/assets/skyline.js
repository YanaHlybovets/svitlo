// The city behind the page: three layers of Kyiv apartment blocks drawn on a canvas.
// By day the windows reflect the sky; at night most are dark and a few glow (generators,
// candles). Windows switch now and then, the layers shift a little with the pointer and
// the scroll, and the colours fade with the theme. Decoration only: aria-hidden.
// Pauses when hidden or off screen; with reduced motion it is drawn once and kept still.

const PALETTE = {
  on: {
    skyTop: [246, 241, 230], skyLow: [240, 228, 205], sun: [255, 214, 120],
    layers: [[226, 216, 198], [212, 199, 178], [190, 175, 152]],
    pane: [236, 229, 214], lit: [255, 205, 90], litShare: 0.1, stars: 0,
  },
  off: {
    skyTop: [8, 9, 11], skyLow: [22, 22, 26], sun: [210, 214, 222],
    layers: [[24, 25, 29], [17, 18, 21], [12, 12, 14]],
    pane: [30, 31, 36], lit: [255, 196, 80], litShare: 0.07, stars: 1,
  },
};
const LAYERS = [
  { depth: 0.25, floorsMin: 9, floorsMax: 16, floorH: 7, parallax: 5 },
  { depth: 0.55, floorsMin: 9, floorsMax: 22, floorH: 9, parallax: 12 },
  { depth: 1, floorsMin: 5, floorsMax: 16, floorH: 12, parallax: 22 },
];

function rng(seed) {
  let h = seed >>> 0;
  return () => {
    h = (h + 0x6d2b79f5) >>> 0;
    let x = h;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

/** `sky: false` leaves out the sun, moon and stars (a band of city under the page content). */
export function startSkyline(canvas, { sky = true } = {}) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const reduceQuery = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Reduced motion, or "Зупинити рух" in the footer (class "still" on <html>), keeps the city still.
  let reduce = reduceQuery || document.documentElement.classList.contains("still");
  const root = document.documentElement;
  let w = 0, h = 0, dpr = 1;
  let city = [];
  let stars = [];
  let k = root.dataset.power === "off" ? 1 : 0; // 0 day … 1 night
  let target = k;
  let px = 0, py = 0, tx = 0, ty = 0;
  let visible = true;
  let frame = 0;

  function build() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = Math.max(1, Math.round(rect.width));
    h = Math.max(1, Math.round(rect.height));
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const r = rng(1979);
    city = LAYERS.map((L) => {
      const blocks = [];
      let x = -40 - r() * 60;
      while (x < w + 60) {
        const floors = L.floorsMin + Math.floor(r() * (L.floorsMax - L.floorsMin));
        const cols = 3 + Math.floor(r() * 8);
        const winW = L.floorH * 0.55;
        const bw = cols * winW * 1.9 + 10;
        const windows = [];
        for (let f = 0; f < floors - 1; f++) for (let c = 0; c < cols; c++) windows.push(r());
        blocks.push({ x, bw, floors, cols, winW, windows, roof: r() < 0.35 ? (r() < 0.5 ? "tank" : "mast") : "" });
        x += bw + 6 + r() * 26 * L.depth;
      }
      return { ...L, blocks };
    });
    stars = Array.from({ length: Math.round(w / 14) }, () => [r() * w, r() * h * 0.55, 0.4 + r() * 0.9, r()]);
  }

  function draw() {
    const P = { on: PALETTE.on, off: PALETTE.off };
    const skyTop = mix(P.on.skyTop, P.off.skyTop, k);
    const skyLow = mix(P.on.skyLow, P.off.skyLow, k);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, rgb(skyTop, 0));
    g.addColorStop(0.45, rgb(skyLow, 0.55));
    g.addColorStop(1, rgb(skyLow, 1));
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    // Sun by day, a thin moon at night, in the upper right (wide screens only, clear of the buttons).
    if (sky && w > 760) {
    const sx = w * 0.82 - px * 3, sy = h * 0.24 - py * 2;
    const sun = mix(P.on.sun, P.off.sun, k);
    const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, 120);
    halo.addColorStop(0, rgb(sun, 0.55 - k * 0.4));
    halo.addColorStop(1, rgb(sun, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(sx - 120, sy - 120, 240, 240);
    ctx.fillStyle = rgb(sun, 0.9);
    ctx.beginPath();
    ctx.arc(sx, sy, 22, 0, Math.PI * 2);
    ctx.fill();
    if (k > 0.02) {
      ctx.fillStyle = rgb(skyTop, k);
      ctx.beginPath();
      ctx.arc(sx + 9, sy - 5, 20, 0, Math.PI * 2);
      ctx.fill();
    }
    }

    // Stars, only at night.
    if (sky && k > 0.05) {
      const t = performance.now() / 1000;
      for (const [x, y, s, ph] of stars) {
        const a = k * (0.35 + 0.35 * Math.sin(t * 1.3 + ph * 6.28));
        ctx.fillStyle = `rgba(235,236,240,${a})`;
        ctx.fillRect(x - px * 2, y, s, s);
      }
    }

    // Three layers of blocks, far to near.
    const share = P.on.litShare + (P.off.litShare - P.on.litShare) * k;
    const pane = mix(P.on.pane, P.off.pane, k);
    city.forEach((L, li) => {
      const body = mix(P.on.layers[li], P.off.layers[li], k);
      const ox = -px * L.parallax, oy = py * L.parallax * 0.6;
      for (const b of L.blocks) {
        const bh = b.floors * L.floorH;
        const x = b.x + ox, y = h - bh + oy + 4;
        ctx.fillStyle = rgb(body);
        ctx.fillRect(x, y, b.bw, bh + 20);
        if (b.roof === "tank") ctx.fillRect(x + b.bw * 0.6, y - L.floorH * 0.9, L.floorH * 1.4, L.floorH * 0.9);
        if (b.roof === "mast") ctx.fillRect(x + b.bw * 0.3, y - L.floorH * 2.2, 1.5, L.floorH * 2.2);
        const gap = (b.bw - 10) / b.cols;
        let i = 0;
        for (let f = 0; f < b.floors - 1; f++) {
          for (let c = 0; c < b.cols; c++, i++) {
            const lit = b.windows[i] < share;
            ctx.fillStyle = lit ? rgb(P.on.lit, 0.55 + 0.45 * k) : rgb(pane, 0.55 + 0.35 * L.depth);
            ctx.fillRect(x + 5 + c * gap + (gap - b.winW) / 2, y + L.floorH * 0.6 + f * L.floorH, b.winW, L.floorH * 0.5);
          }
        }
      }
    });
  }

  function loop() {
    frame = 0;
    px += (tx - px) * 0.08;
    py += (ty - py) * 0.08;
    k += (target - k) * 0.06;
    if (Math.abs(target - k) < 0.002) k = target;
    draw();
    const settling = Math.abs(tx - px) > 0.001 || Math.abs(ty - py) > 0.001 || k !== target;
    if (visible && settling && !reduce) frame = requestAnimationFrame(loop);
  }
  const kick = () => { if (!frame && visible && !reduce) frame = requestAnimationFrame(loop); };

  // Windows switch on and off now and then.
  setInterval(() => {
    if (reduce || !visible || document.hidden) return;
    for (const L of city) {
      const b = L.blocks[Math.floor(Math.random() * L.blocks.length)];
      if (b) b.windows[Math.floor(Math.random() * b.windows.length)] = Math.random();
    }
    if (!frame) draw();
  }, 700);

  window.addEventListener("pointermove", (e) => {
    if (reduce) return;
    tx = e.clientX / innerWidth - 0.5;
    kick();
  }, { passive: true });
  window.addEventListener("scroll", () => {
    if (reduce) return;
    ty = Math.min(1, scrollY / innerHeight);
    kick();
  }, { passive: true });
  new MutationObserver(() => {
    reduce = reduceQuery || root.classList.contains("still");
    target = root.dataset.power === "off" ? 1 : 0;
    if (reduce) { k = target; draw(); } else kick();
  }).observe(root, { attributes: true, attributeFilter: ["data-power", "class"] });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(canvas);
  new ResizeObserver(() => { build(); draw(); }).observe(canvas);
  build();
  draw();
}
