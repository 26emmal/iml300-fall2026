// Visual effects. Every effect is tuned by the settings object right above it, and is switched off or simplified for
// reduced-motion users (and, where it needs a mouse, for touch devices).
//   1. DOT_MATRIX   LED dot grid (homepage, About page, map ocean)
//   2. GLITCH       per-letter font glitch on major headings
//   3. CLICK_BURST  pink burst on every click, on every page
//   4. LINE_WIGGLE  the homepage timeline wire trembles on hover
const prefersReduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ===== 1. LED DOT MATRIX ===== */
const DOT_MATRIX = {
  spacing: 24,            // px between dots
  baseAlpha: 0.16,        // brightness of an idle dot (0-1)
  maxAlpha: 0.95,         // brightness of the brightest dot
  baseRadius: 1.7,        // idle dot radius, px
  maxRadius: 3.9,         // radius at full brightness, px
  patchRadius: 150,       // size of the glowing patch under the pointer, px
  patchGain: 0.9,         // strength of the patch
  pulseSpeed: 0.0045,     // how fast waves travel through the patch (higher = faster)
  twinkle: 0.35,          // how much each dot blinks on its own (0-1)
  decay: 0.92,            // fade-out per frame after the pointer leaves (lower = shorter trail)
  rippleSpeed: 520,       // click ripple speed, px per second
  rippleLife: 900,        // click ripple duration, ms
  accentChance: 0.07,     // share of dots that glow magenta instead of cyan
  cyan: [102, 232, 253], magenta: [208, 42, 240],
};

// host: the element to draw behind. fixed:true = fills the window (homepage, About); fixed:false = fills the host (map ocean).
// The canvas is always behind content and never receives pointer events.
function startDotMatrix(host, { fixed = true } = {}) {
  const C = DOT_MATRIX, LEVELS = 16;
  const animated = !matchMedia("(pointer: coarse)").matches && !prefersReduced();
  const canvas = document.createElement("canvas");
  canvas.className = "dotfield" + (fixed ? "" : " dotfield--local"); canvas.setAttribute("aria-hidden", "true");
  host.prepend(canvas);
  const ctx = canvas.getContext("2d");
  const style = rgb => Array.from({ length: LEVELS }, (_, l) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${C.baseAlpha + (C.maxAlpha - C.baseAlpha) * l / (LEVELS - 1)})`);
  const CY = style(C.cyan), MG = style(C.magenta), RAD = Array.from({ length: LEVELS }, (_, l) => C.baseRadius + (C.maxRadius - C.baseRadius) * l / (LEVELS - 1));
  let W = 0, H = 0, cols = 0, rows = 0, field, accent, phase, idle, raf = 0, ptr = null, ripples = [];
  const origin = () => (fixed ? { left: 0, top: 0 } : host.getBoundingClientRect());

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = fixed ? window.innerWidth : host.clientWidth; H = fixed ? window.innerHeight : host.clientHeight;
    canvas.width = Math.max(1, W * dpr); canvas.height = Math.max(1, H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / C.spacing) + 1; rows = Math.ceil(H / C.spacing) + 1;
    field = new Float32Array(cols * rows);
    accent = new Uint8Array(cols * rows).map((_, k) => (Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1) < C.accentChance ? 1 : 0);
    phase = new Float32Array(cols * rows).map((_, k) => (Math.abs(Math.sin(k * 78.233) * 12345.678) % 1) * 6.2832);
    idle = new Path2D();                                              // the resting grid, built once
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const x = i * C.spacing + C.spacing / 2, y = j * C.spacing + C.spacing / 2; idle.moveTo(x + C.baseRadius, y); idle.arc(x, y, C.baseRadius, 0, 6.2832); }
    draw(performance.now());
  }
  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = CY[0]; ctx.fill(idle);
    ripples = ripples.filter(r => now - r.t0 < C.rippleLife);
    let busy = ripples.length > 0;
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i; let v = field[k] *= C.decay;
      if (ripples.length) {
        const x = i * C.spacing + C.spacing / 2, y = j * C.spacing + C.spacing / 2;
        for (const r of ripples) { const age = now - r.t0, d = Math.hypot(x - r.x, y - r.y) - age / 1000 * C.rippleSpeed; v += Math.exp(-(d * d) / 1800) * (1 - age / C.rippleLife) * 0.9; }
      }
      if (v > 0.01) busy = true;
      const lvl = Math.min(LEVELS - 1, Math.round(Math.min(1, v) * (LEVELS - 1)));
      if (lvl === 0) continue;
      ctx.fillStyle = accent[k] && lvl > 5 ? MG[lvl] : CY[lvl];
      ctx.beginPath(); ctx.arc(i * C.spacing + C.spacing / 2, j * C.spacing + C.spacing / 2, RAD[lvl], 0, 6.2832); ctx.fill();
    }
    return busy;
  }
  // The patch under the pointer is re-lit EVERY frame (time-based pulses + per-dot blinking), so it keeps glowing even
  // when the pointer is perfectly still. When the pointer moves away, the old patch simply decays.
  function stamp(p, now) {
    const r = C.patchRadius, i0 = Math.max(0, Math.floor((p.x - r) / C.spacing)), i1 = Math.min(cols - 1, Math.ceil((p.x + r) / C.spacing));
    const j0 = Math.max(0, Math.floor((p.y - r) / C.spacing)), j1 = Math.min(rows - 1, Math.ceil((p.y + r) / C.spacing));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const d = Math.hypot(i * C.spacing + C.spacing / 2 - p.x, j * C.spacing + C.spacing / 2 - p.y);
      if (d > r) continue;
      const k = j * cols + i, wave = 0.5 + 0.5 * Math.sin(d * 0.085 - now * C.pulseSpeed * 1.3);                       // rings travelling outward
      const blink = 1 - C.twinkle + C.twinkle * (0.5 + 0.5 * Math.sin(now * 0.006 + phase[k]));                       // each dot pulses on its own
      const g = Math.exp(-(d * d) / (2 * (r * 0.5) ** 2)) * (0.45 + 0.55 * wave) * blink * C.patchGain;
      if (g > field[k]) field[k] = g;
    }
  }
  function frame(now) {
    raf = 0;
    let p = null;
    if (ptr) { const o = origin(); const x = ptr.x - o.left, y = ptr.y - o.top; if (x >= 0 && y >= 0 && x <= W && y <= H) p = { x, y }; }
    if (p) stamp(p, now);
    if (draw(now) || p) raf = requestAnimationFrame(frame);          // keeps running while the pointer is over the area, even if still
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const onMove = e => { if (e.pointerType === "touch") return; ptr = { x: e.clientX, y: e.clientY }; wake(); };
  const onDown = e => {
    if (e.pointerType === "touch" || e.target.closest("button, a, input, select, textarea, label, [tabindex], .entry, .player, .cd, .pin")) return;   // background clicks only
    const o = origin(); ripples.push({ x: e.clientX - o.left, y: e.clientY - o.top, t0: performance.now() }); if (ripples.length > 4) ripples.shift(); wake();
  };
  const onLeave = () => { ptr = null; };
  const ro = new ResizeObserver(resize); ro.observe(fixed ? document.documentElement : host);
  resize();
  if (animated) { window.addEventListener("pointermove", onMove); window.addEventListener("pointerdown", onDown); document.addEventListener("mouseleave", onLeave); }
  return () => {
    cancelAnimationFrame(raf); canvas.remove(); ro.disconnect();
    window.removeEventListener("pointermove", onMove); window.removeEventListener("pointerdown", onDown); document.removeEventListener("mouseleave", onLeave);
  };
}

/* ===== 2. PER-LETTER HEADING GLITCH =====
   Add data-glitch to a MAJOR heading. While the pointer is over it, every letter independently cycles through the fonts below,
   each on its own timer, for as long as the pointer stays. Nothing moves: each swapped letter is an absolutely positioned
   overlay on top of the original letter, so the heading's size, wrapping and the content around it never change.
   The heading keeps one clear label (aria-label) and the animated letters are hidden from screen readers. */
const GLITCH = {
  fonts: [                                   // contrasting looks; size keeps each close to the original letter width
    { family: '"Courier New", Courier, monospace', size: 0.8, weight: 700 },
    { family: 'Georgia, "Times New Roman", serif', size: 0.92, weight: 700, style: "italic" },
    { family: 'Impact, "Arial Black", sans-serif', size: 1, weight: 400 },
    { family: '"Brush Script MT", "Segoe Script", cursive', size: 1, weight: 400 },
    { family: '"Trebuchet MS", Verdana, sans-serif', size: 0.95, weight: 800 },
    { family: '"Palatino Linotype", Palatino, serif', size: 0.95, weight: 400 },
  ],
  minMs: 110, maxMs: 420,                    // each letter changes at its own random interval between these
  restChance: 0.15,                          // chance a letter shows its normal font again on a change
  splitChance: 0.25,                         // chance of a small cyan/magenta color split
};
function attachGlitch(h) {
  if (h.dataset.glitchReady || prefersReduced()) return;
  h.dataset.glitchReady = "1";
  const label = h.textContent.trim();
  h.setAttribute("aria-label", label); h.textContent = "";
  const chars = [];
  label.split(/(\s+)/).forEach(part => {
    if (!part) return;
    if (/^\s+$/.test(part)) { h.append(document.createTextNode(" ")); return; }
    const word = document.createElement("span"); word.className = "glitch__word"; word.setAttribute("aria-hidden", "true");   // nowrap word: wrapping never changes
    for (const ch of part) {
      const c = document.createElement("span"); c.className = "glitch__char"; c.textContent = ch;
      const over = document.createElement("span"); over.className = "glitch__over"; over.textContent = ch;
      c.append(over); word.append(c); chars.push({ c, over, next: 0 });
    }
    h.append(word);
  });
  const rand = (a, b) => a + Math.random() * (b - a);
  let timer = 0;
  function tick() {
    const now = performance.now();
    for (const o of chars) {
      if (now < o.next) continue;
      o.next = now + rand(GLITCH.minMs, GLITCH.maxMs);
      if (Math.random() < GLITCH.restChance) { o.over.style.display = "none"; o.c.classList.remove("is-swapped"); continue; }
      const f = GLITCH.fonts[Math.floor(Math.random() * GLITCH.fonts.length)];
      Object.assign(o.over.style, { display: "block", fontFamily: f.family, fontSize: f.size + "em", fontWeight: f.weight, fontStyle: f.style || "normal",
        textShadow: Math.random() < GLITCH.splitChance ? "1.5px 0 var(--magenta), -1.5px 0 var(--cyan-bright)" : "none" });
      o.c.classList.add("is-swapped");                               // hides the original letter underneath
    }
  }
  function start() {
    if (timer) return;
    const col = getComputedStyle(h).color; chars.forEach(o => { o.over.style.color = col; o.next = performance.now() + rand(0, GLITCH.maxMs); });
    h.classList.add("is-glitching"); tick(); timer = setInterval(tick, 40);
  }
  function stop() {
    clearInterval(timer); timer = 0; h.classList.remove("is-glitching");
    chars.forEach(o => { o.over.removeAttribute("style"); o.c.classList.remove("is-swapped"); });   // back to the original styling
  }
  h.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") start(); });
  h.addEventListener("pointerleave", stop);
  h.addEventListener("focus", start); h.addEventListener("blur", stop);   // same treatment if a heading is ever made focusable
}
function applyGlitch(container) { container.querySelectorAll("[data-glitch]").forEach(attachGlitch); }

/* ===== 3. CLICK BURST (all pages) =====
   A small pink burst where you click: expanding rings, tiny circles and a few music notes. It is drawn on a transparent overlay
   that ignores the pointer, so clicks, drags, scrolling and controls work exactly as usual. */
const CLICK_BURST = {
  color: [255, 60, 199],   // pink
  accent: [220, 123, 248], // lilac for some notes
  rings: 2, ringMax: 46,   // number of rings and how far the biggest one grows, px
  dots: 10, notes: 3,      // tiny circles and music notes
  spread: 74,              // how far particles travel, px
  life: 760,               // total length, ms
};
function startClickBurst() {
  if (window.__clickBurst) return; window.__clickBurst = true;
  const C = CLICK_BURST, reduced = prefersReduced();
  const canvas = document.createElement("canvas"); canvas.className = "clickburst"; canvas.setAttribute("aria-hidden", "true"); document.body.append(canvas);
  const ctx = canvas.getContext("2d");
  let bursts = [], raf = 0, down = null;
  const resize = () => { const dpr = Math.min(2, window.devicePixelRatio || 1); canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  resize(); window.addEventListener("resize", resize);
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const note = (x, y, s, rot) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.beginPath(); ctx.ellipse(-3, 4, 4, 3, -0.4, 0, 6.2832); ctx.fill(); ctx.fillRect(0.4, -10, 1.8, 14.5);
    ctx.beginPath(); ctx.moveTo(2.2, -10); ctx.quadraticCurveTo(8, -8, 6, -2); ctx.lineWidth = 1.7; ctx.stroke(); ctx.restore();
  };
  function spawn(x, y) {
    const b = { x, y, t0: performance.now(), dots: [], notes: [] };
    for (let i = 0; i < C.dots; i++) b.dots.push({ a: Math.random() * 6.2832, d: C.spread * (0.45 + Math.random() * 0.55), r: 1.5 + Math.random() * 1.8 });
    for (let i = 0; i < C.notes; i++) b.notes.push({ a: (i / C.notes) * 6.2832 + Math.random() * 1.4, d: C.spread * (0.6 + Math.random() * 0.5), s: 0.7 + Math.random() * 0.4, rot: Math.random() * 0.8 - 0.4, c: i % 2 ? C.accent : C.color });
    bursts.push(b); if (bursts.length > 6) bursts.shift();
    if (!raf) raf = requestAnimationFrame(loop);
  }
  function loop(now) {
    raf = 0; ctx.clearRect(0, 0, innerWidth, innerHeight);
    bursts = bursts.filter(b => now - b.t0 < C.life);
    for (const b of bursts) {
      const t = (now - b.t0) / C.life, e = 1 - Math.pow(1 - t, 3), fade = 1 - t;
      if (reduced) { ctx.strokeStyle = rgba(C.color, 0.7 * fade); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.x, b.y, 14, 0, 6.2832); ctx.stroke(); continue; }   // simplified: one soft ring that only fades
      for (let r = 0; r < C.rings; r++) {
        const tr = Math.min(1, Math.max(0, t * 1.25 - r * 0.18)), er = 1 - Math.pow(1 - tr, 3);
        ctx.strokeStyle = rgba(C.color, 0.9 * (1 - tr)); ctx.lineWidth = 2.5 - r * 0.8;
        ctx.beginPath(); ctx.arc(b.x, b.y, 6 + er * C.ringMax * (1 - r * 0.25), 0, 6.2832); ctx.stroke();
      }
      ctx.fillStyle = rgba(C.color, 0.95 * fade);
      for (const p of b.dots) { ctx.beginPath(); ctx.arc(b.x + Math.cos(p.a) * p.d * e, b.y + Math.sin(p.a) * p.d * e, p.r * (1 - t * 0.6), 0, 6.2832); ctx.fill(); }
      for (const n of b.notes) {
        ctx.fillStyle = rgba(n.c, 0.95 * fade); ctx.strokeStyle = rgba(n.c, 0.95 * fade);
        note(b.x + Math.cos(n.a) * n.d * e, b.y + Math.sin(n.a) * n.d * e - 10 * e, n.s * (0.8 + 0.3 * e), n.rot + e * 0.6);
      }
    }
    if (bursts.length) raf = requestAnimationFrame(loop); else ctx.clearRect(0, 0, innerWidth, innerHeight);
  }
  // A "click" = press and release in nearly the same place (so drags, map panning and scrolling do not trigger it).
  window.addEventListener("pointerdown", e => { if (e.button === 0) down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; }, true);
  window.addEventListener("pointerup", e => {
    if (!down || e.pointerId !== down.id) return;
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8 && performance.now() - down.t < 700) spawn(e.clientX, e.clientY);
    down = null;
  }, true);
  window.addEventListener("pointercancel", () => { down = null; }, true);
}

/* ===== 4. TIMELINE WIRE WIGGLE =====
   While the pointer is over the timeline, the dotted wire gently ripples sideways like a music cable. Only the SVG path is
   redrawn (the labels never move). When the pointer leaves, the wire eases back to its exact resting shape. */
const LINE_WIGGLE = {
  amplitude: 3.4,        // sideways distance, px
  wavelength: 160,       // length of one wave along the wire, px
  speed: 0.0042,         // how fast the waves travel
  beat: 0.3,             // 0-1: slow rhythmic swell, like a pulse
  ease: 0.07,            // how quickly it starts and settles (0-1 per frame)
  focus: 280,            // px: the wire moves most near the pointer's height
};
function createLineWiggle(path, host) {
  const C = LINE_WIGGLE, ns = "http://www.w3.org/2000/svg";
  const ref = document.createElementNS(ns, "path");                 // hidden copy of the resting shape, used for measuring
  ref.setAttribute("fill", "none"); ref.setAttribute("stroke", "none"); path.parentNode.append(ref);
  let base = "", pts = null, amp = 0, hovering = false, ptrY = null, raf = 0;
  function sample() {
    const L = ref.getTotalLength(), n = Math.max(2, Math.ceil(L / 7)); pts = [];
    for (let i = 0; i <= n; i++) {
      const s = L * i / n, a = ref.getPointAtLength(Math.max(0, s - 1)), b = ref.getPointAtLength(Math.min(L, s + 1)), p = ref.getPointAtLength(s);
      const tx = b.x - a.x, ty = b.y - a.y, len = Math.hypot(tx, ty) || 1;
      pts.push({ x: p.x, y: p.y, nx: -ty / len, ny: tx / len, s });
    }
  }
  function frame(now) {
    raf = 0;
    amp += ((hovering ? 1 : 0) - amp) * C.ease;
    if (amp < 0.004 && !hovering) { amp = 0; path.setAttribute("d", base); return; }   // exact resting shape
    if (!pts) sample();
    const swell = 1 - C.beat + C.beat * (0.5 + 0.5 * Math.sin(now * 0.0021));
    let d = "";
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], loc = ptrY == null ? 1 : 0.35 + 0.65 * Math.exp(-(((p.y - ptrY) / C.focus) ** 2));
      const o = amp * C.amplitude * swell * loc * Math.sin(p.s / C.wavelength * 6.2832 - now * C.speed);
      d += (i ? "L" : "M") + (p.x + p.nx * o).toFixed(1) + " " + (p.y + p.ny * o).toFixed(1);
    }
    path.setAttribute("d", d);
    raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const enter = e => { if (e.pointerType === "touch" || prefersReduced()) return; hovering = true; wake(); };
  const move = e => { ptrY = e.clientY - host.getBoundingClientRect().top; };
  const leave = () => { hovering = false; ptrY = null; wake(); };
  host.addEventListener("pointerenter", enter); host.addEventListener("pointermove", move); host.addEventListener("pointerleave", leave);
  return {
    setBase(d) { base = d; ref.setAttribute("d", d); pts = null; if (!hovering && amp === 0) path.setAttribute("d", d); },
    destroy() { cancelAnimationFrame(raf); host.removeEventListener("pointerenter", enter); host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", leave); ref.remove(); },
  };
}