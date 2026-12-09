// Portfolio site: hash-based pages (#/ , #/projects , #/projects/<id> , #/exercises , #/about). All content is in portfolio-data.js.
(() => {
  const app = document.getElementById("app");
  const homeBtn = document.getElementById("homebtn");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cleanup = () => {};   // undoes whatever the current page set up (key listeners, animation frames)

  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // An <img> that simply disappears if the file is missing (the white placeholder behind it stays).
  const img = (src, alt = "") => src ? `<img src="${esc(src)}" alt="${esc(alt)}" draggable="false" onerror="this.remove()">` : "";
  const paragraphs = t => String(t || "").split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join("");

  // Pink pill link. With no url it becomes a disabled "link coming soon" pill.
  // extra classes: "pill--quiet" = lighter style with no arrow, "pill--noarrow" = no arrow, "pill--diag" = diagonal arrow (opens another site), "pill--big" = larger.
  const pill = (label, url, extra = "") => {
    const arrow = /quiet|noarrow/.test(extra) ? "" : ` <span class="pill__arrows" aria-hidden="true">${/diag/.test(extra) ? "&#8599;" : "&gt;"}</span>`;
    return url
      ? `<a class="pill ${extra}" href="${esc(url)}"${/newtab/.test(extra) ? ' target="_blank" rel="noopener"' : ""}>${esc(label)}${arrow}</a>`
      : `<span class="pill ${extra}" aria-disabled="true" title="Link coming soon">${esc(label)}${arrow}</span>`;
  };

  // Two identical halves so the CSS scroll (-50%) loops with no jump.
  const ascii = () => {
    const unit = (SITE.ascii || "✦ ").repeat(14);
    return `<div class="ascii" aria-hidden="true"><div class="ascii__track"><span>${esc(unit)}</span><span>${esc(unit)}</span></div></div>`;
  };

  /* ------------------------------ HOME ------------------------------ */
  function homePage() {
    const folders = FOLDERS.map(f => `
      <a class="folder" href="${esc(f.href)}" aria-label="${esc(f.label)}" draggable="false">
        <span class="folder__back"></span>
        <span class="folder__papers" aria-hidden="true">${(f.papers || []).slice(0, 3).map(p => `<span class="paper">${img(p)}</span>`).join("")}</span>
        <span class="folder__front"></span><span class="folder__label">${esc(f.label)}</span>
      </a>`).join("");
    // The little window below the first screen. Its text: SITE.windowText in portfolio-data.js (falls back to ABOUT.text). Title bar text: SITE.windowTitle.
    const wText = SITE.windowText || ABOUT.text || "";
    // The small hint under the top banner (text: SITE.dragHint in portfolio-data.js; "" = no hint). It fades out for good once a folder has been dragged.
    const hint = folderDragged ? "" : (SITE.dragHint ?? "\u2727 drag the folders around \u2727");
    app.innerHTML = `
      <section class="home page" id="home">
        <div class="hero" id="hero">
          <header id="home-head"><p class="kicker">${esc(SITE.kicker)}</p>${ascii()}${hint ? `<div class="drag-hint" id="drag-hint" aria-hidden="true">${esc(hint)}</div>` : ""}</header>
          <div class="home__main">
            <h1 class="name" id="name">${esc(SITE.name)}</h1>
            <nav class="folders" aria-label="Portfolio sections">${folders}</nav>
          </div>
          <button type="button" class="scroll-cue" id="scroll-cue" aria-label="Scroll down"><svg viewBox="0 0 30 9" aria-hidden="true"><path d="M0 0h6v3H0zM24 0h6v3h-6zM6 3h6v3H6zM18 3h6v3h-6zM12 6h6v3h-6z"/></svg></button>
        </div>
        <div class="home__below">
          <aside class="win" aria-label="About this site">
            <div class="win__bar"><span class="win__title">${esc(SITE.windowTitle || "about_this_site.txt")}</span><span class="win__btns" aria-hidden="true"><i>&#8211;</i><i>&#9633;</i><i>&#10005;</i></span></div>
            <div class="win__body">${ABOUT.intro ? `<p class="win__intro">${esc(ABOUT.intro)}</p>` : ""}<div class="win__text">${paragraphs(wText)}</div></div>
          </aside>
        </div>
        <footer class="home__foot">${ascii()}</footer>   <!-- the same scrolling banner as the top, closing the page -->
      </section>`;
    const home = document.getElementById("home"), hero = document.getElementById("hero"), head = document.getElementById("home-head");
    document.getElementById("scroll-cue").addEventListener("click", () => app.querySelector(".home__below").scrollIntoView({ behavior: reduced ? "auto" : "smooth" }));   // the floating arrow
    setupBuzz(document.getElementById("name"));
    setupBackground(home);   // <<< BACKGROUND: pixel starfield (home page only). To turn it off, put // at the start of this line. >>>
    setupFolderDrag(hero, head);   // <<< DRAGGABLE FOLDERS. To turn it off, put // at the start of this line. >>>
    setupWindowDrag(app.querySelector(".home__below"));   // <<< DRAGGABLE WINDOW. To turn it off, put // at the start of this line. >>>
  }

  /* ====================================================================================================
     DRAGGABLE WINDOW (home page): grab the pink title bar and move the little window around.
     It can only go anywhere inside the part BELOW the first screen (the star section), never up over the name and folders.
     TO TURN IT OFF: put // in front of the  setupWindowDrag(...);  line in homePage() above.
     ==================================================================================================== */
  function setupWindowDrag(below) {
    const win = below && below.querySelector(".win"), bar = win && win.querySelector(".win__bar");
    if (!win) return;
    const MARGIN = 14;                                      // how close to the edges the window may get (px); 14 leaves room for its pink shadow
    const docPos = el => { let x = 0, y = 0; for (let e = el; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x, y }; };
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const bounds = () => {
      const n = docPos(win), b = docPos(below);
      return { minX: MARGIN - n.x, maxX: document.documentElement.clientWidth - MARGIN - n.x - win.offsetWidth,
               minY: b.y + MARGIN - n.y, maxY: b.y + below.offsetHeight - MARGIN - n.y - win.offsetHeight };
    };
    let off = { x: 0, y: 0 }, st = null;
    const place = () => { win.style.translate = `${off.x}px ${off.y}px`; };
    bar.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      st = { sx: e.clientX, sy: e.clientY, ox: off.x, oy: off.y, b: bounds() };
      win.classList.add("is-dragging"); bar.setPointerCapture(e.pointerId);
    });
    bar.addEventListener("pointermove", e => {
      if (!st) return;
      off.x = clamp(st.ox + e.clientX - st.sx, st.b.minX, st.b.maxX); off.y = clamp(st.oy + e.clientY - st.sy, st.b.minY, st.b.maxY); place();
    });
    const end = () => { st = null; win.classList.remove("is-dragging"); };
    bar.addEventListener("pointerup", end); bar.addEventListener("pointercancel", end);
    const onResize = () => { const b = bounds(); off.x = clamp(off.x, b.minX, b.maxX); off.y = clamp(off.y, b.minY, b.maxY); place(); };
    window.addEventListener("resize", onResize);
    const prev = cleanup; cleanup = () => { prev(); window.removeEventListener("resize", onResize); };
  }

  /* ====================================================================================================
     DRAGGABLE FOLDERS (home page)
     Drag a folder anywhere on the FIRST SCREEN: below the scrolling banner, inside the window edges, above the fold.
     A short press-and-release (no real movement) is still a normal click that opens the section.
     Mouse and pen only: on touch screens the folders stay put so scrolling and tapping keep working.
     TO TURN IT OFF: put // in front of the  setupFolderDrag(hero, head);  line in homePage() above.
     ==================================================================================================== */
  // Where each folder was left, kept while the site is open (the home page is rebuilt every time you come back to it). A page reload starts fresh.
  const savedFolderOffs = [], folderZs = []; let folderZ = 10, folderDragged = false;
  function setupFolderDrag(hero, head) {
    const els = [...app.querySelectorAll(".folder")];
    while (savedFolderOffs.length < els.length) savedFolderOffs.push({ x: 0, y: 0 });
    const offs = savedFolderOffs;
    const MARGIN = 6, THRESH = 6, CUE = 44;                           // MARGIN = how close to the edges a folder may get (px), THRESH = how far you must move before it counts as a drag
    let justDragged = false;
    const docPos = el => { let x = 0, y = 0; for (let e = el; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x, y }; };   // layout position (ignores hover tilt + our own move)
    const bounds = el => {
      const n = docPos(el), h = docPos(head), r = docPos(hero), w = el.offsetWidth, ht = el.offsetHeight;
      return { minX: MARGIN - n.x, maxX: document.documentElement.clientWidth - MARGIN - n.x - w,
               minY: h.y + head.offsetHeight + MARGIN - n.y, maxY: r.y + hero.offsetHeight - CUE - n.y - ht };   // CUE keeps folders clear of the scroll arrow at the bottom
    };
    const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const place = (el, i) => { el.style.translate = `${offs[i].x}px ${offs[i].y}px`; };
    els.forEach((el, i) => {
      let st = null;
      el.addEventListener("pointerdown", e => {
        if (e.button !== 0 || e.pointerType === "touch") return;
        st = { sx: e.clientX, sy: e.clientY, ox: offs[i].x, oy: offs[i].y, b: bounds(el), drag: false };
        el.setPointerCapture(e.pointerId);
      });
      el.addEventListener("pointermove", e => {
        if (!st) return;
        const dx = e.clientX - st.sx, dy = e.clientY - st.sy;
        if (!st.drag) { if (Math.hypot(dx, dy) < THRESH) return; st.drag = true; el.classList.add("is-dragging"); el.style.zIndex = folderZs[i] = ++folderZ; folderDragged = true; const h = document.getElementById("drag-hint"); if (h) h.classList.add("is-gone"); }
        offs[i].x = clamp(st.ox + dx, st.b.minX, st.b.maxX); offs[i].y = clamp(st.oy + dy, st.b.minY, st.b.maxY);
        place(el, i);
      });
      const end = () => { if (!st) return; if (st.drag) { justDragged = true; setTimeout(() => { justDragged = false; }, 60); } el.classList.remove("is-dragging"); st = null; };
      el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
      el.addEventListener("click", e => { if (justDragged) e.preventDefault(); }, true);   // dropping a folder must not open it
    });
    const onResize = () => els.forEach((el, k) => { const b = bounds(el); offs[k].x = clamp(offs[k].x, b.minX, b.maxX); offs[k].y = clamp(offs[k].y, b.minY, b.maxY); place(el, k); });
    window.addEventListener("resize", onResize);
    els.forEach((el, k) => { if (folderZs[k]) el.style.zIndex = folderZs[k]; });
    onResize();   // put the folders back where they were left (and keep them inside the screen if the window changed size)
    const prev = cleanup; cleanup = () => { prev(); window.removeEventListener("resize", onResize); };
  }

  /* ====================================================================================================
     HOME BACKGROUND: PIXEL STARFIELD      (this block + the matching block in portfolio.css. The soft corner glows are
     CSS only and show on EVERY page: see the block in portfolio.css)
     ----------------------------------------------------------------------------------------------------
     HOW TO TURN IT OFF:  put  //  in front of the line  setupBackground();  in homePage() above.   That is all.
     (To delete it for good: remove this block, the setupBackground(); line, and the CSS block.)
     TO TURN OFF THE CORNER GLOWS instead: comment out the  body::before { ... }  rule in portfolio.css.
     It only appears on the HOME page, and sits behind everything (it never blocks clicks).
     ==================================================================================================== */
  const BG = {
    stars: true,                 // the pixel starfield (tiny squares drifting very slowly). false = off
    starDensity: 7500,           // ONE star per this many square px of page. SMALLER number = MORE stars (try 5000 for lots, 20000 for few)
    starDrift: [6, 18],          // how fast the stars float upward, px per second [slowest, fastest]
    starAlpha: [0.45, 1],         // how bright the stars are [dimmest, brightest]. They do NOT blink, each star keeps its own brightness
    starSizes: [3, 3, 3, 6],     // possible square sizes in px (a longer list of 3s = mostly tiny stars)
    starColors: ["#5fe3ff", "#5fe3ff", "#ff5cc0", "#ffffff"],   // star colors (teal, pink, white)
    plusChance: 0.1,             // how many stars are little "+" shapes instead of squares (0.1 = 10%)
    // --- the TEASER: the stars cover the whole page, but fade in toward the bottom of the first screen so they hint that there is more below ---
    fadeFrom: 0.72,              // stars start to appear this far down the first screen (0.72 = about three quarters down: just the very bottom). Bigger = they start later
    fadeFullBy: 0.3,             // stars are at full brightness this far BELOW the fold (as a fraction of the screen height)
    fadeCurve: 1.2,              // how gently they fade in. Bigger = fainter at the bottom of the first screen. 1 = linear, 2.2 = very subtle
  };
  function setupBackground(home) {
    if (!BG.stars || !home) return;
    // --- the starfield: one canvas behind the whole home page (see .bg-stars in portfolio.css). Each star snaps to a 3px grid so it stays crisp and pixel-like.
    const cv = document.createElement("canvas"), c = cv.getContext("2d");
    cv.className = "bg-stars"; cv.setAttribute("aria-hidden", "true"); home.appendChild(cv);
    const rnd = (a, b) => a + Math.random() * (b - a), pick = arr => arr[Math.floor(Math.random() * arr.length)];
    let stars = [], raf = 0, last = 0, fold = 0;
    // brightness multiplier by height on the page: 0 near the top, a faint tease at the bottom of the first screen (the "fold"), full below it
    const fadeAt = y => { const from = fold * BG.fadeFrom, to = fold + innerHeight * BG.fadeFullBy, t = Math.min(1, Math.max(0, (y - from) / (to - from))); return Math.pow(t, BG.fadeCurve); };
    const make = () => {
      const r = cv.getBoundingClientRect(); cv.width = Math.max(1, Math.round(r.width)); cv.height = Math.max(1, Math.round(r.height)); fold = innerHeight;
      stars = Array.from({ length: Math.round(cv.width * cv.height / BG.starDensity) }, () => ({
        x: rnd(0, cv.width), y: rnd(0, cv.height), s: pick(BG.starSizes), color: pick(BG.starColors),
        a: rnd(...BG.starAlpha),
        vy: -rnd(...BG.starDrift), plus: Math.random() < BG.plusChance }));
    };
    const draw = dt => {
      c.clearRect(0, 0, cv.width, cv.height);
      for (const s of stars) {
        s.y += s.vy * dt; if (s.y < -12) { s.y = cv.height + 12; s.x = rnd(0, cv.width); }   // drifts up, re-enters at the bottom
        const al = Math.round(s.a * fadeAt(s.y) * 8) / 8; if (al <= 0) continue;            // brightness in a few hard steps (matches the pixel look)
        const x = Math.round(s.x / 3) * 3, y = Math.round(s.y / 3) * 3;
        c.globalAlpha = al; c.fillStyle = s.color;
        if (s.plus) { c.fillRect(x, y - 3, 3, 3); c.fillRect(x - 3, y, 3, 3); c.fillRect(x, y, 3, 3); c.fillRect(x + 3, y, 3, 3); c.fillRect(x, y + 3, 3, 3); }
        else c.fillRect(x, y, s.s, s.s);
      }
    };
    const tick = now => { const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; draw(dt); raf = requestAnimationFrame(tick); };
    make(); window.addEventListener("resize", make);
    const ro = window.ResizeObserver ? new ResizeObserver(make) : null; if (ro) ro.observe(home);   // the page below the fold changes height on resize
    if (reduced) draw(0); else raf = requestAnimationFrame(tick);   // reduced-motion setting: stars just sit still
    const prev = cleanup; cleanup = () => { prev(); cancelAnimationFrame(raf); window.removeEventListener("resize", make); if (ro) ro.disconnect(); cv.remove(); };
  }

  // The name's hover effect: (1) a smooth "tremble" (an SVG noise filter that slides past the letters, defined in index.html),
  // (2) a soft teal glow that follows the cursor INSIDE the letters (the name is used as a mask) and fades back to pink, and
  // (3) sparkles that drift off the text. Everything runs only while the pointer is over the name.
  // TWEAK HERE:
  const BUZZ = {
    scale: 7,                 // wobble strength in px (try 4 for subtler, 10 for wilder)
    trembleRadius: 140,       // how far around the cursor the text trembles, px (it fades out gradually with distance)
    speed: 1,                 // 1 = normal; higher = faster shimmer
    glowRadius: 150,          // size of the teal glow around the cursor, px
    glowTrailMs: 1100,        // how long the teal trail takes to fade back to pink
    glowFollow: 0.22,         // how closely the glow chases the cursor (0.1 = lazy and smooth, 1 = exact)
    pixelSize: 25,            // size of each teal "pixel" inside the letters, px (bigger = chunkier)
    pixelGain: 1.25,          // >1 makes the teal core stronger
    pixelFps: 15,             // how often the pixels update (keep this at 30 or higher to avoid any flashing)
    pixelLevels: 4,           // number of color steps between pink and teal (fewer = more visible banding)
    glowRGB: "95,227,255",    // the teal
    pinkRGB: "240,57,157",    // the default pink (matches --pink in portfolio.css)
    particlesPerSec: 60,      // pixel sparkles emitted per second
    particleSizes: [4, 6, 8], // sizes of the square sparkles, px
    particleLifeMs: [250, 600], // how long each sparkle lives (short = they stay right at the text)
    particleDrift: 14,        // how far (px/s) a sparkle slowly creeps away from the text
    particleJitter: 3,        // how much each sparkle shakes in place, px (this is what adds to the tremble)
    maxParticles: 240,
    // --- pixel TRAIL: the same little squares and "+" shapes the old sparkles used, but left behind the cursor as it moves over the name ---
    trailSpacing: 14,         // a new batch of pixels every this many px the cursor travels (smaller = denser trail)
    trailPerStep: 2,          // pixels per batch
    trailSpread: 12,          // how far (px) the pixels scatter around the cursor path
    trailLifeMs: [450, 950],  // how long each trail pixel lives before fading out
    // --- the big pink halo behind the name (an extension of the teal glow: it uses the same trail, just wider) ---
    haloRadius: 460,          // how far the pink halo reaches around the cursor, px (the teal glow is glowRadius = 150)
    haloScale: 1.14,          // the halo is a MAGNIFIED copy of the letters: 1 = same size as the text, 1.3 = much bigger
    haloSpread: 70,           // how far the halo spreads out past the (magnified) letter edges, px. Bigger = softer and wider
    haloFloor: 0.1,           // 0 = the halo exists ONLY in letter shapes. A little (0.1) lets a faint round haze fill the gaps
    haloCell: 16,             // size of each pixel block in the halo, px (bigger = chunkier)
    haloLevels: 6,            // number of hard steps from the edge to the center
    haloStrength: 0.4,        // overall opacity (0 = invisible, 1 = solid). Keep it low so the text stays readable
    haloRGB: "255,70,170",    // halo color
    colors: ["#5fe3ff", "#ff5cc0", "#ffffff", "#5fe3ff", "#ff5cc0"],   // sparkle colors
  };

  function setupBuzz(el) {
    if (!el || reduced) return;
    const off = document.getElementById("buzz-off"), disp = document.getElementById("buzz-disp"), light = document.getElementById("buzz-light");
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:7";
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    const fit = () => { const d = Math.min(2, devicePixelRatio || 1); canvas.width = innerWidth * d; canvas.height = innerHeight * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    fit(); window.addEventListener("resize", fit);
    // Broad pink pixel halo BEHIND the name. It is drawn from the same cursor trail as the teal glow (so it has the same shape,
    // just wider and softer), on a full-screen canvas sitting behind the page. Styled in portfolio.css: .name-halo
    const halo = document.createElement("canvas"), hctx = halo.getContext("2d");
    halo.className = "name-halo"; halo.setAttribute("aria-hidden", "true"); document.body.appendChild(halo);
    const HALO = BUZZ.haloRGB.split(",").map(Number); let lastHalo = 0, haloMask = null;
    // Build the halo's SHAPE: the name's letters drawn bigger, with soft stepped edges, at the halo's low resolution (one pixel = one block).
    // The cursor trail then decides how strongly each part of that shape shows.
    function buildHaloMask() {
      haloMask = null;
      if (!rects.length) return;
      const cell = BUZZ.haloCell, cols = Math.max(1, Math.ceil(innerWidth / cell)), rows = Math.max(1, Math.ceil(innerHeight / cell));
      const m = document.createElement("canvas"); m.width = cols; m.height = rows;
      const g = m.getContext("2d"), cs = getComputedStyle(el), eb = el.getBoundingClientRect(), r0 = rects[0];
      g.scale(1 / cell, 1 / cell);
      g.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; g.textBaseline = "alphabetic"; g.textAlign = "left";
      if ("letterSpacing" in g) g.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
      const asc = g.measureText("M").fontBoundingBoxAscent || r0.height * 0.8, base = r0.top + asc;
      const cx = eb.left + eb.width / 2, cy = r0.top + r0.height / 2;
      g.translate(cx, cy); g.scale(BUZZ.haloScale, BUZZ.haloScale); g.translate(-cx, -cy);   // magnify around the middle of the name
      g.lineJoin = "round"; g.fillStyle = g.strokeStyle = "#000";
      const S = BUZZ.haloSpread;
      [[2, .28], [1.4, .30], [.8, .35]].forEach(([k, a]) => { g.globalAlpha = a; g.lineWidth = S * k; g.strokeText(el.textContent, r0.left, base); });   // 3 stepped rings around the letters
      g.globalAlpha = 1; g.fillText(el.textContent, r0.left, base);                             // the letters themselves
      const d = g.getImageData(0, 0, cols, rows).data; haloMask = { cols, rows, a: new Float32Array(cols * rows) };
      for (let i = 0; i < cols * rows; i++) haloMask.a[i] = d[i * 4 + 3] / 255;
    }

    const rand = (a, b) => a + Math.random() * (b - a), pick = arr => arr[Math.floor(Math.random() * arr.length)];
    let raf = 0, hovering = false, amount = 0, last = 0, rects = [], parts = [], carry = 0;
    let target = null, lead = null, trail = [];          // cursor position (relative to the name), smoothed glow position, fading trail points

    // where each letter is on screen (for sparkle spawning), measured without wrapping the letters in extra elements
    const measure = () => {
      const tn = el.firstChild, r = document.createRange(); rects = [];
      if (!tn || tn.nodeType !== 3) return;
      for (let i = 0; i < tn.data.length; i++) { if (tn.data[i] === " ") continue; r.setStart(tn, i); r.setEnd(tn, i + 1); rects.push(r.getBoundingClientRect()); }
    };
    function spawn(n) {
      if (!rects.length || !lead) return;
      const eb = el.getBoundingClientRect(), cx = eb.left + lead.x, cy = eb.top + lead.y, reach = BUZZ.trembleRadius * 1.2;
      const near = rects.filter(r => Math.hypot(Math.max(r.left - cx, 0, cx - r.right), Math.max(r.top - cy, 0, cy - r.bottom)) < reach);   // sparkles only come off letters near the cursor
      if (!near.length) return;
      for (let k = 0; k < n && parts.length < BUZZ.maxParticles; k++) {
        const r = near[Math.floor(Math.random() * near.length)];
        const x = r.left + Math.random() * r.width, y = r.top + r.height * rand(0.1, 0.92), ang = rand(0, 6.2832), sp = rand(0, BUZZ.particleDrift);
        parts.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, born: performance.now(), life: rand(...BUZZ.particleLifeMs),
          size: pick(BUZZ.particleSizes), color: pick(BUZZ.colors), plus: Math.random() < 0.28, jx: 0, jy: 0, nextJ: 0 });
      }
    }
    // Square, pixel-style sparkles. They appear right on the letters, creep outward only slightly (no floating up), shake in place
    // like the text, and fade out in 4 steps (no blinking).
    function drawPart(p, now) {
      const age = (now - p.born) / p.life; if (age >= 1) return false;
      const dt = 1 / 60; p.x += p.vx * dt; p.y += p.vy * dt;
      if (now >= p.nextJ) { const J = BUZZ.particleJitter; p.jx = Math.round(rand(-J, J)); p.jy = Math.round(rand(-J, J)); p.nextJ = now + 50; }   // new shake position ~20x per second
      const s = p.size, x = Math.round(p.x / 3) * 3 + p.jx, y = Math.round(p.y / 3) * 3 + p.jy;
      ctx.globalAlpha = Math.max(0.25, Math.ceil((1 - age) * 4) / 4); ctx.fillStyle = p.color; ctx.shadowBlur = 0;
      if (p.plus) {
        ctx.fillRect(x, y - s, s, s); ctx.fillRect(x - s, y, s, s); ctx.fillRect(x, y, s, s); ctx.fillRect(x + s, y, s, s); ctx.fillRect(x, y + s, s, s);
      } else ctx.fillRect(x, y, s, s);
      return true;
    }
    // The pixel glow: the teal light is drawn into a tiny canvas (one canvas pixel = one chunky block). Each block gets a color blended
    // between pink and teal (so it is a real gradient, just in hard-edged steps). That tiny image becomes the background of the text,
    // which is the mask (background-clip: text), so the pixels stay inside the letters.
    const px = document.createElement("canvas"), pctx = px.getContext("2d");
    const PINK = BUZZ.pinkRGB.split(",").map(Number), TEAL = BUZZ.glowRGB.split(",").map(Number);
    let lastPaint = 0;
    function paintGlow(now) {
      if (hovering && lead) trail.push({ x: lead.x, y: lead.y, t: now });
      trail = trail.filter(p => now - p.t < BUZZ.glowTrailMs);
      if (trail.length > 45) trail = trail.slice(-45);
      if (now - lastPaint < 1000 / BUZZ.pixelFps) return;       // update at a low frame rate on purpose: it reads as digital
      lastPaint = now;
      const cell = BUZZ.pixelSize, W = el.offsetWidth, H = el.offsetHeight, cols = Math.max(1, Math.ceil(W / cell)), rows = Math.max(1, Math.ceil(H / cell));
      if (px.width !== cols || px.height !== rows) { px.width = cols; px.height = rows; }
      const field = new Float32Array(cols * rows), R = BUZZ.glowRadius;
      for (let k = 0; k < trail.length; k++) {
        const p = trail[k], life = 1 - (now - p.t) / BUZZ.glowTrailMs, a = Math.pow(life, 1.3), r = R * (0.5 + 0.5 * life);
        const c0 = Math.max(0, Math.floor((p.x - r) / cell)), c1 = Math.min(cols - 1, Math.ceil((p.x + r) / cell));
        const r0 = Math.max(0, Math.floor((p.y - r) / cell)), r1 = Math.min(rows - 1, Math.ceil((p.y + r) / cell));
        for (let y = r0; y <= r1; y++) for (let x = c0; x <= c1; x++) {
          const d = Math.hypot((x + 0.5) * cell - p.x, (y + 0.5) * cell - p.y) / r;
          if (d < 1) { const v = a * Math.pow(1 - d, 1.15); if (v > field[y * cols + x]) field[y * cols + x] = v; }
        }
      }
      const img = pctx.createImageData(cols, rows), data = img.data;
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
        let v = Math.min(1, field[y * cols + x] * BUZZ.pixelGain);
        v = Math.round(v * BUZZ.pixelLevels) / BUZZ.pixelLevels;                     // snap to a few steps: blocky banding
        const i = (y * cols + x) * 4, c = [PINK[0] + (TEAL[0] - PINK[0]) * v, PINK[1] + (TEAL[1] - PINK[1]) * v, PINK[2] + (TEAL[2] - PINK[2]) * v];
        data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; data[i + 3] = 255;
      }
      pctx.putImageData(img, 0, 0);
      el.style.backgroundImage = `url(${px.toDataURL()})`;
      el.style.backgroundSize = "100% 100%"; el.style.backgroundRepeat = "no-repeat"; el.style.imageRendering = "pixelated";
    }
    function paintHalo(now) {
      if (now - lastHalo < 1000 / BUZZ.pixelFps) return;
      lastHalo = now;
      const cell = BUZZ.haloCell, cols = Math.max(1, Math.ceil(innerWidth / cell)), rows = Math.max(1, Math.ceil(innerHeight / cell));
      if (halo.width !== cols || halo.height !== rows) { halo.width = cols; halo.height = rows; }
      const eb = el.getBoundingClientRect(), field = new Float32Array(cols * rows), R = BUZZ.haloRadius;
      for (let k = 0; k < trail.length; k++) {
        const p = trail[k], life = 1 - (now - p.t) / BUZZ.glowTrailMs, a = Math.pow(life, 1.3), r = R * (0.6 + 0.4 * life);
        const cx = eb.left + p.x, cy = eb.top + p.y;
        const c0 = Math.max(0, Math.floor((cx - r) / cell)), c1 = Math.min(cols - 1, Math.ceil((cx + r) / cell));
        const r0 = Math.max(0, Math.floor((cy - r) / cell)), r1 = Math.min(rows - 1, Math.ceil((cy + r) / cell));
        for (let y = r0; y <= r1; y++) for (let x = c0; x <= c1; x++) {
          const d = Math.hypot((x + 0.5) * cell - cx, (y + 0.5) * cell - cy) / r;
          if (d < 1) { const v = a * Math.pow(1 - d, 1.2); if (v > field[y * cols + x]) field[y * cols + x] = v; }
        }
      }
      const im = hctx.createImageData(cols, rows), data = im.data, L = BUZZ.haloLevels, hm = haloMask && haloMask.cols === cols && haloMask.rows === rows ? haloMask.a : null;
      for (let i = 0; i < cols * rows; i++) {
        const shape = hm ? Math.max(hm[i], BUZZ.haloFloor) : 1;                      // letter-shaped (plus an optional faint round haze)
        const v = Math.round(Math.min(1, field[i] * shape) * L) / L;                        // hard steps, like the teal glow
        data[i * 4] = HALO[0]; data[i * 4 + 1] = HALO[1]; data[i * 4 + 2] = HALO[2]; data[i * 4 + 3] = v * BUZZ.haloStrength * 255;
      }
      hctx.putImageData(im, 0, 0);
    }
    let trailPos = null;
    function spawnTrail() {
      const eb = el.getBoundingClientRect(), x = eb.left + lead.x, y = eb.top + lead.y;
      if (!trailPos) trailPos = { x, y };
      if (Math.hypot(x - trailPos.x, y - trailPos.y) < BUZZ.trailSpacing) return;      // only leave pixels while the cursor is moving
      trailPos = { x, y };
      for (let k = 0; k < BUZZ.trailPerStep && parts.length < BUZZ.maxParticles; k++) {
        const ang = rand(0, 6.2832), sp = rand(0, BUZZ.particleDrift), S = BUZZ.trailSpread;
        parts.push({ x: x + rand(-S, S), y: y + rand(-S, S), vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, born: performance.now(), life: rand(...BUZZ.trailLifeMs),
          size: pick(BUZZ.particleSizes), color: pick(BUZZ.colors), plus: Math.random() < 0.28, jx: 0, jy: 0, nextJ: 0 });
      }
    }
    function loop(now) {
      const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      amount += ((hovering ? 1 : 0) - amount) * Math.min(1, dt * 9);
      const s = (now / 1000) * BUZZ.speed;
      // the noise pattern travels in a circle at a CONSTANT speed (plus a slow drift), so the tremble never slows down or pauses
      const ang = s * 6, R = 45;
      off.setAttribute("dy", (R * Math.sin(ang) + 22 * Math.sin(s * 0.7)).toFixed(2));
      off.setAttribute("dx", (R * Math.cos(ang) + 22 * Math.sin(s * 0.5)).toFixed(2));
      disp.setAttribute("scale", (BUZZ.scale * amount).toFixed(2));
      if (hovering && target) {                                           // glow chases the cursor smoothly
        if (!lead) lead = { ...target };
        const k = 1 - Math.pow(1 - BUZZ.glowFollow, dt * 60);
        lead.x += (target.x - lead.x) * k; lead.y += (target.y - lead.y) * k;
      }
      if (lead) {                                                         // the tremble spotlight follows the cursor: only the text near it moves
        light.setAttribute("x", lead.x.toFixed(1)); light.setAttribute("y", lead.y.toFixed(1)); light.setAttribute("z", BUZZ.trembleRadius);
        light.setAttribute("pointsAtX", lead.x.toFixed(1)); light.setAttribute("pointsAtY", lead.y.toFixed(1));
      }
      paintGlow(now);
      paintHalo(now);
      // OLD EFFECT (sparkles popping off the letters), switched off. To bring it back, remove the // in front of the next line:
      // if (hovering) { carry += BUZZ.particlesPerSec * dt; const n = Math.floor(carry); carry -= n; spawn(n); }
      // (the pixel trail is now site-wide: see CURSOR PIXEL TRAIL near the bottom of this file, so it is not drawn here any more)
      // if (hovering && lead) spawnTrail();
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.save(); parts = parts.filter(p => drawPart(p, now)); ctx.restore();
      if (!hovering && amount < 0.01 && !parts.length && !trail.length) { stop(); return; }
      raf = requestAnimationFrame(loop);
    }
    function stop() {
      cancelAnimationFrame(raf); raf = 0; last = 0; lead = null; trail = [];
      el.classList.remove("is-buzzing", "is-live"); el.style.backgroundImage = ""; hctx.clearRect(0, 0, halo.width, halo.height); disp.setAttribute("scale", "0"); ctx.clearRect(0, 0, innerWidth, innerHeight);
    }
    const setTarget = e => { const r = el.getBoundingClientRect(); target = { x: e.clientX - r.left, y: e.clientY - r.top }; };
    el.addEventListener("mouseenter", e => {
      hovering = true; trailPos = null; measure(); buildHaloMask(); setTarget(e); lead = { ...target };
      el.style.backgroundImage = `linear-gradient(rgb(${BUZZ.pinkRGB}), rgb(${BUZZ.pinkRGB}))`; el.classList.add("is-buzzing", "is-live");
      if (!raf) raf = requestAnimationFrame(loop);
    });
    el.addEventListener("mousemove", setTarget);
    el.addEventListener("mouseleave", () => { hovering = false; });
    cleanup = () => { stop(); window.removeEventListener("resize", fit); canvas.remove(); halo.remove(); };
  }

  /* ------------------------------ PROJECTS (thumbnail strip) ------------------------------ */
  function projectsPage() {
    app.innerHTML = `
      <section class="projects page">
        <h1 class="heading">Projects</h1>${ascii()}
        <div class="strip" id="strip" aria-label="Project thumbnails. Hover to pause."><div class="strip__track" id="track"></div></div>
      </section>`;
    const track = document.getElementById("track");
    const item = (p, hidden) => `
      <a class="thumb" href="#/projects/${esc(p.id)}"${hidden ? ' tabindex="-1" aria-hidden="true"' : ""}>
        <span class="thumb__img"><span class="ph">${esc(p.title)}</span>${img(p.thumb, p.title)}</span>
        <span class="thumb__cap">${esc(p.title)}</span>
      </a>`;
    const group = (copies, hidden) => `<div class="strip__group"${hidden ? ' aria-hidden="true"' : ""}>${Array.from({ length: copies }, (_, c) => PROJECTS.map(p => item(p, hidden || c > 0)).join("")).join("")}</div>`;
    // Repeat the set until one half is wider than the window, then add an identical second half for a seamless loop.
    const build = copies => { track.innerHTML = group(copies, false) + group(copies, true); return track.firstElementChild.getBoundingClientRect().width; };
    let copies = 1, w = build(copies);
    while (w < window.innerWidth + 50 && copies < 12) w = build(++copies);
    track.style.setProperty("--dur", Math.max(20, w / 55) + "s");   // ~55px per second. TWEAK: change 55 for faster/slower.
    // hovering (or keyboard-focusing) the thumbnails pauses the ASCII bar too
    const sec = app.querySelector(".projects"), strip = document.getElementById("strip");
    const hold = on => sec.classList.toggle("is-paused", on);
    strip.addEventListener("mouseenter", () => hold(true)); strip.addEventListener("mouseleave", () => hold(false));
    strip.addEventListener("focusin", () => hold(true)); strip.addEventListener("focusout", () => hold(false));
  }

  /* ------------------------------ PROJECT DETAIL (iPod) ------------------------------ */
  const CHEV_L = '<svg viewBox="0 0 24 40" aria-hidden="true"><path d="M18 4 L6 20 L18 36"/></svg>';
  const CHEV_R = '<svg viewBox="0 0 24 40" aria-hidden="true"><path d="M6 4 L18 20 L6 36"/></svg>';
  const PLAY = '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M2 1 L19 12 L2 23 Z"/></svg>';

  // One iPod page for both sections. kind = "projects" or "exercises"; exercises have no id, so their address is #/exercises/<number>.
  function detailPage(id, kind = "projects") {
    const ex = kind === "exercises";
    const LIST = ex ? EXERCISES : PROJECTS;
    const word = ex ? "exercise" : "project";
    let i = ex ? Number(id) - 1 : LIST.findIndex(p => p.id === id);
    if (!(i >= 0 && i < LIST.length)) { location.replace("#/" + kind); return; }
    const many = LIST.length > 1;
    app.innerHTML = `
      <section class="detail page" id="detail">
        <div class="detail__text">
          <header>
            <p class="eyebrow" id="d-eyebrow"></p>
            <h1 class="heading" id="d-title"></h1>
          </header>
          ${ascii()}
          <div class="detail__body">
            <div class="desc" id="d-desc"></div>
            <div class="pill-row" id="d-links"></div>
          </div>
        </div>
        <div class="ipod">
          <div class="ipod__screen" id="d-screen" role="button" tabindex="0" aria-haspopup="dialog" aria-label="Try live preview"></div>
          <div class="wheel" role="group" aria-label="iPod controls">
            <button type="button" class="wheel__btn wheel__btn--menu" data-act="menu" aria-label="Menu: back to all ${word}s"><span class="wheel__glyph">MENU</span></button>
            <button type="button" class="wheel__btn wheel__btn--prev" data-act="prev" aria-label="Previous ${word}"${many ? "" : " disabled"}><span class="wheel__glyph">${CHEV_L}</span></button>
            <button type="button" class="wheel__btn wheel__btn--next" data-act="next" aria-label="Next ${word}"${many ? "" : " disabled"}><span class="wheel__glyph">${CHEV_R}</span></button>
            <button type="button" class="wheel__center" data-act="play" aria-label="Play: open this ${word}">${PLAY}</button>
          </div>
        </div>
      </section>`;
    const $ = s => document.getElementById(s);
    function show(n, animate) {
      i = (n + LIST.length) % LIST.length;
      const p = LIST[i];
      $("d-eyebrow").textContent = (ex ? "Exercise " : "Project ") + (i + 1);
      $("d-title").textContent = p.title;
      // Projects always get a Concept button: fill in its link in portfolio-data.js (a  concept: "..."  field, or a links entry labelled "Concept"). No link yet = dashed, unclickable.
      const extra = (p.links || []).slice();
      if (!ex && p.concept !== false && !extra.some(l => /concept/i.test(l.label))) extra.unshift({ label: "Concept", url: p.concept || "" });
      $("d-links").innerHTML = pill(ex ? "view exercise" : "view project", p.url, "pill--big pill--diag pill--newtab") + extra.map(l => pill(l.label, l.url, "pill--quiet pill--big pill--newtab")).join("");      $("detail").dataset.kind = kind; $("detail").dataset.n = i + 1;   // lets the CSS size Project 3's label + title separately
      $("d-desc").className = "desc"; $("d-desc").innerHTML = paragraphs(p.spotlight || p.desc);
      $("d-screen").innerHTML = `<span class="ph">${esc(p.title)}</span>${img(p.thumb, p.title)}
                <span class="ipod__hint" aria-hidden="true">Try live preview <svg viewBox="0 0 24 24"><path d="M14 3h7v7M10 21H3v-7M21 3l-7.5 7.5M3 21l7.5-7.5"/></svg></span>`;
      document.title = `${p.title} | Emma Li`;
      history.replaceState(null, "", "#/" + kind + "/" + (ex ? i + 1 : p.id));   // keeps the address in sync without piling up history
      if (animate) { const s = $("d-screen"); s.classList.remove("is-flash"); void s.offsetWidth; s.classList.add("is-flash"); }
    }
    /* ---- live preview: the iPod screen grows into a big centred overlay (and shrinks back) ---- */
    const screenEl = $("d-screen");
    let pv = null, busy = false;
    const T = reduced ? 0 : 420, EASE = "cubic-bezier(.2,.8,.2,1)";
    const box = r => ({ left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
    function openPreview() {
      if (pv || busy) return;
      busy = true;
      const p = LIST[i], from = screenEl.getBoundingClientRect();
      pv = document.createElement("div"); pv.className = "preview";
      pv.innerHTML = `
        <div class="preview__frame" role="dialog" aria-modal="true" aria-label="Live preview: ${esc(p.title)}">
          <div class="preview__bar">
            <span class="preview__title">${esc(p.title)} &middot; live preview</span>
            <span class="preview__actions">${p.url ? `<a class="preview__open" href="${esc(p.url)}" target="_blank" rel="noopener">open in new tab &#8599;</a>` : ""}<button type="button" class="preview__close">&#10005; close</button></span>
          </div>
          <div class="preview__body"><span class="ph">${esc(p.title)}</span>${img(p.thumb, p.title)}</div>
        </div>`;
      document.body.appendChild(pv);
      const frame = pv.querySelector(".preview__frame"), body = pv.querySelector(".preview__body"), to = frame.getBoundingClientRect();
      screenEl.style.visibility = "hidden";
      pv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: T, easing: "ease-out" });
      frame.animate([{ ...box(from), borderRadius: "6px" }, { ...box(to), borderRadius: "12px" }], { duration: T, easing: EASE }).onfinish = () => {
        busy = false; pv.classList.add("is-ready");
        if (p.url) { const f = document.createElement("iframe"); f.title = p.title + " (live preview)"; f.allow = "autoplay; fullscreen; clipboard-write"; f.src = p.url; body.appendChild(f); }
        else body.insertAdjacentHTML("beforeend", '<p class="preview__soon">Live preview coming soon.<br>Add this item\'s <code>url</code> in portfolio-data.js.</p>');
        pv.querySelector(".preview__close").focus();
      };
      pv.addEventListener("click", e => { if (!frame.contains(e.target)) closePreview(); });   // click outside the frame
      pv.querySelector(".preview__close").addEventListener("click", closePreview);
    }
    function closePreview() {
      if (!pv || busy) return;
      busy = true;
      const frame = pv.querySelector(".preview__frame"), from = frame.getBoundingClientRect(), to = screenEl.getBoundingClientRect(), box0 = pv;
      pv.classList.remove("is-ready"); pv.querySelectorAll("iframe, .preview__soon").forEach(n => n.remove());
      pv.animate([{ opacity: 1 }, { opacity: 0 }], { duration: T, easing: "ease-in", fill: "forwards" });
      frame.animate([{ ...box(from), borderRadius: "12px" }, { ...box(to), borderRadius: "6px" }], { duration: T, easing: EASE, fill: "forwards" }).onfinish = () => {
        box0.remove(); pv = null; busy = false; screenEl.style.visibility = ""; screenEl.focus({ preventScroll: true });
      };
    }
    screenEl.addEventListener("click", openPreview);
    screenEl.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPreview(); } });

    const act = {
      menu: () => { location.hash = "#/" + kind; },
      prev: () => show(i - 1, true),
      next: () => show(i + 1, true),
      play: () => { const u = LIST[i].url; if (u) window.open(u, "_blank", "noopener"); else $("d-links").firstElementChild.animate([{ transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "none" }], 250); },
    };
    app.querySelector(".wheel").addEventListener("click", e => { const b = e.target.closest("[data-act]"); if (b) act[b.dataset.act](); });
    const onKey = e => { if (pv || busy) { if (e.key === "Escape") closePreview(); return; }   // while the preview is open, only Esc (close) does anything
      if (e.key === "ArrowLeft") act.prev(); else if (e.key === "ArrowRight") act.next(); else if (e.key === "Escape") act.menu(); };
    document.addEventListener("keydown", onKey);
    cleanup = () => { document.removeEventListener("keydown", onKey); if (pv) { pv.remove(); pv = null; } };
    show(i, false);
  }

  /* ------------------------------ EXERCISES + ABOUT ------------------------------ */
  function exercisesPage() {   // each card opens its own iPod page (#/exercises/<number>)
    app.innerHTML = `
      <section class="exercises page">
        <header><h1 class="heading">Exercises</h1>${ascii()}</header>
        <ul class="ex-grid">${EXERCISES.map((e, n) => `
          <li class="ex-card">
            <div class="ex-card__text">
              <p class="ex-card__head"><span class="ex-card__num">${String(n + 1).padStart(2, "0")}</span><a class="ex-card__title ex-card__link" href="#/exercises/${n + 1}">${esc(e.title)}</a></p>
              <p class="ex-card__desc">${esc(e.desc)}</p>
              <!--${pill("try now", e.url, "pill--noarrow pill--card")} -->
            </div>
            <div class="ex-card__thumb"><span class="ph" aria-hidden="true"></span>${img(e.thumb, e.title)}</div>
          </li>`).join("")}
        </ul>
      </section>`;
  }
  function aboutPage() {
    const links = (ABOUT.links || []).slice(), pk = links.shift() || {};
    const info = ABOUT.pechaInfo || "Short paragraph about the Pecha Kucha presentation (FILL IN: what it covered, when, and for which class).";
    const vibeInfo = ABOUT.vibeInfo || "Short paragraph about the vibe coding websites (FILL IN: vibeInfo in portfolio-data.js).";
    const vibes = typeof VIBES !== "undefined" ? VIBES : [];   // the 9 vibe coding websites (see portfolio-data.js)
    app.innerHTML = `
      <section class="simple page">
        <h1 class="heading">About</h1>${ascii()}
        ${ABOUT.intro ? `<p class="about-intro">${esc(ABOUT.intro)}</p>` : ""}
        <p class="about-text">${esc(ABOUT.text)}</p>
        ${vibes.length ? `<h2 class="sub-heading">Vibe Coding Exercises</h2>
        <div class="strip vibes" id="vstrip" aria-label="Vibe coding websites. Hover to pause."><div class="strip__track" id="vtrack"></div></div>` : ""}
        <p class="about-text">${esc(vibeInfo)}</p>
        <h2 class="sub-heading">${pk.url ? `<a href="${esc(pk.url)}" target="_blank" rel="noopener">Pecha Kucha&#8599;</a>` : `<span class="is-soon" title="Link coming soon">Pecha Kucha&#8599;</span>`}</h2>
        <p class="about-text pecha-text">${esc(info)}</p>
        <div class="pecha-embed">${ABOUT.pechaEmbed ? `<iframe src="${esc(ABOUT.pechaEmbed)}" title="Pecha Kucha slideshow (live preview)" allow="fullscreen" allowfullscreen loading="lazy"></iframe>` : '<span class="ph">Canva slideshow goes here (FILL IN: pechaEmbed in portfolio-data.js)</span>'}</div>
        ${links.length ? `<div class="pill-row">${links.map(l => pill(l.label, l.url)).join("")}</div>` : ""}
      </section>`;
    if (!vibes.length) return;
    const track = document.getElementById("vtrack");
    const item = (p, n, hidden) => `
      <a class="thumb" href="#/about/${n + 1}"${hidden ? ' tabindex="-1" aria-hidden="true"' : ""}>
        <span class="thumb__img"><span class="ph">${esc(p.title)}</span>${img(p.thumb, p.title)}</span>
        <span class="thumb__cap">${esc(p.title)}</span>
      </a>`;
    const group = (copies, hidden) => `<div class="strip__group"${hidden ? ' aria-hidden="true"' : ""}>${Array.from({ length: copies }, (_, c) => vibes.map((p, n) => item(p, n, hidden || c > 0)).join("")).join("")}</div>`;
    const build = copies => { track.innerHTML = group(copies, false) + group(copies, true); return track.firstElementChild.getBoundingClientRect().width; };
    let copies = 1, w = build(copies);
    while (w < window.innerWidth + 50 && copies < 12) w = build(++copies);
    track.style.setProperty("--dur", Math.max(20, w / 45) + "s");   // ~45px per second. TWEAK: change 45 for faster/slower.
  }

  // One vibe coding website: like the About page minus Pecha Kucha, with the website embedded instead of Canva.
   function vibePage(id) {
    const vibes = typeof VIBES !== "undefined" ? VIBES : [];
    const p = vibes[Number(id) - 1];
    if (!p) { location.replace("#/about"); return; }
    // <<< PLACEHOLDER >>> the big title is this site's "title" in VIBES (portfolio-data.js). Change it there (it is also the thumbnail caption).
    app.innerHTML = `
      <section class="simple page">
        <h1 class="heading">${esc(p.title || "Website Name (PLACEHOLDER)")}</h1>${ascii()}
        <p class="about-text">${esc(p.desc || "Short paragraph about this website (FILL IN)")}</p>
       <!-- <div class="pill-row">${pill("open site", p.url, "pill--diag")}${pill("back to about", "#/about", "pill--quiet")}</div> -->
        <div class="vibe-slot"><div class="vibe-embed">${p.url ? `<iframe src="${esc(p.url)}" title="${esc(p.title)} (live preview)" allow="fullscreen" allowfullscreen loading="lazy"></iframe>` : '<span class="ph">Website embed goes here (FILL IN: url for this site in portfolio-data.js)</span>'}
          <button type="button" class="vibe-expand" aria-label="Expand preview"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3h7v7M10 21H3v-7M21 3l-7.5 7.5M3 21l7.5-7.5"/></svg><span class="vibe-expand__x">&#10005; close</span></button></div></div>
          </section>`;
    document.title = `${p.title} | Emma Li`;
        // ---- expand button: the preview grows into a big window over the page (and shrinks back). Esc or a click outside also closes it ----
    const emb = app.querySelector(".vibe-embed"), btn = app.querySelector(".vibe-expand");
    let backdrop = null;
    const toggle = open => {
      const from = emb.getBoundingClientRect();
      if (open) { backdrop = document.createElement("div"); backdrop.className = "vibe-backdrop"; backdrop.addEventListener("click", () => toggle(false)); app.querySelector(".page").appendChild(backdrop); }
      else if (backdrop) { backdrop.remove(); backdrop = null; }
      emb.classList.toggle("is-open", open);
      btn.setAttribute("aria-label", open ? "Close preview" : "Expand preview");
      const to = emb.getBoundingClientRect();
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && to.width && to.height) {
        emb.animate([
          { transformOrigin: "top left", transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` },
          { transformOrigin: "top left", transform: "none" }
        ], { duration: 280, easing: "cubic-bezier(.2,.8,.2,1)" });   // animation length in ms
      }
    };
    btn.addEventListener("click", () => toggle(!emb.classList.contains("is-open")));
    const onEsc = e => { if (e.key === "Escape" && emb.classList.contains("is-open")) toggle(false); };
    document.addEventListener("keydown", onEsc);
    cleanup = () => { document.removeEventListener("keydown", onEsc); if (backdrop) { backdrop.remove(); backdrop = null; } };
  }

  /* ====================================================================================================
     CURSOR PIXEL TRAIL (every page, anywhere on screen)
     Little pixel squares and "+" shapes are left behind the mouse as it moves, then fade out in hard steps.
     Settings: the trail... values in the BUZZ block at the top of this file (trailSpacing, trailPerStep, trailSpread, trailLifeMs),
     and the sizes/colors are shared with the name's sparkles (particleSizes, colors).
     TO TURN IT OFF: put // in front of the  setupCursorTrail();  line at the very bottom of this file.
     ==================================================================================================== */
  function setupCursorTrail() {
    if (reduced) return;                                  // people who ask their computer for less motion get no trail
    const cv = document.createElement("canvas"), c = cv.getContext("2d");
    cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:90";   // above the page, never blocks clicks
    document.body.appendChild(cv);
    const fit = () => { cv.width = innerWidth; cv.height = innerHeight; };
    fit(); window.addEventListener("resize", fit);
    const rand = (a, b) => a + Math.random() * (b - a), pick = arr => arr[Math.floor(Math.random() * arr.length)];
    let pts = [], last = null, raf = 0;
    function frame(now) {
      c.clearRect(0, 0, cv.width, cv.height);
      pts = pts.filter(p => {
        const age = (now - p.born) / p.life; if (age >= 1) return false;
        p.x += p.vx / 60; p.y += p.vy / 60;
        const s = p.size, x = Math.round(p.x / 3) * 3, y = Math.round(p.y / 3) * 3;
        c.globalAlpha = Math.max(0.25, Math.ceil((1 - age) * 4) / 4); c.fillStyle = p.color;          // fades out in 4 hard steps (no blinking)
        if (p.plus) { c.fillRect(x, y - s, s, s); c.fillRect(x - s, y, s, s); c.fillRect(x, y, s, s); c.fillRect(x + s, y, s, s); c.fillRect(x, y + s, s, s); }
        else c.fillRect(x, y, s, s);
        return true;
      });
      raf = pts.length ? requestAnimationFrame(frame) : 0;   // stops drawing when there is nothing left to show
    }
    window.addEventListener("mousemove", e => {
      const x = e.clientX, y = e.clientY;
      if (!last) last = { x, y };
      if (Math.hypot(x - last.x, y - last.y) < BUZZ.trailSpacing) return;   // only leave pixels while the mouse is moving
      last = { x, y };
      for (let k = 0; k < BUZZ.trailPerStep && pts.length < 160; k++) {
        const ang = rand(0, 6.2832), sp = rand(0, BUZZ.particleDrift), S = BUZZ.trailSpread;
        pts.push({ x: x + rand(-S, S), y: y + rand(-S, S), vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, born: performance.now(), life: rand(...BUZZ.trailLifeMs),
          size: pick(BUZZ.particleSizes), color: pick(BUZZ.colors), plus: Math.random() < 0.28 });
      }
      if (!raf) raf = requestAnimationFrame(frame);
    }, { passive: true });
  }

  /* ====================================================================================================
     CLICK BURST (every page): a pixel version of the music-note ripple on the hyperpop site.
     Where you click: square-pixel rings ripple outward, tiny pixel dots fly off, and little pixel STARS (the same "+" and
     diamond shapes as the sparkles) drift out and fade in hard steps.
     TO TURN IT OFF: put // in front of the  setupClickBurst();  line at the very bottom of this file.
     ==================================================================================================== */
  const CLICK = {
    colors: ["#5fe3ff", "#ff5cc0", "#ffffff", "#5fe3ff", "#ff5cc0"],   // burst colors (teal, pink, white)
    cell: 3,                  // size of one pixel in the burst, px (bigger = chunkier)
    rings: 1,                 // number of ripple rings (0 = no ripple at all)
    ringMax: 24,              // how far the ring grows, px (small on purpose: the pixels and symbols are the main thing)
    ringStrength: 0.5,        // how bright the ring is (0 = invisible, 1 = full)
    dots: 15,                 // tiny pixel dots flying outward
    stars: 6,                 // pixel stars flying outward
    glyphs: 7,                // little symbols from the banner (✧ ✦ ♡ ...) mixed in with the pixels. 0 = none
    glyphSize: 17,            // size of those symbols, px
    spread: 75,              // how far the dots, stars and symbols travel, px
    lifeMs: 570,              // total length of the burst, ms
  };
  function setupClickBurst() {
    if (reduced) return;                                  // no burst for people who asked for less motion
    const cv = document.createElement("canvas"), c = cv.getContext("2d");
    cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:91";   // above the page, never blocks clicks
    document.body.appendChild(cv);
    const fit = () => { cv.width = innerWidth; cv.height = innerHeight; };
    fit(); window.addEventListener("resize", fit);
    const P = CLICK.cell, rand = (a, b) => a + Math.random() * (b - a), pick = arr => arr[Math.floor(Math.random() * arr.length)];
    // star pictures: each string is a grid of pixels (# = filled). Small plus, big plus, and a diamond sparkle.
    const SPR = {
      small: [".#.", "###", ".#."],
      plus:  ["..#..", "..#..", "#####", "..#..", "..#.."],
      gem:   ["..#..", ".###.", "#####", ".###.", "..#.."],
    };
    const sprite = (rows, x, y) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === "#") c.fillRect(x + (i - (row.length >> 1)) * P, y + (j - (rows.length >> 1)) * P, P, P); });
    const snap = v => Math.round(v / P) * P;
    // the symbols come straight from the scrolling banner (SITE.ascii in portfolio-data.js), minus the tiny dots and rings that would look like specks
    const GLYPHS = [...new Set(String(SITE.ascii || "✦✧♡"))].filter(ch => /\S/.test(ch) && !".·°˚｡˖₊".includes(ch));
    let bursts = [], raf = 0;
    function spawn(x, y) {
      const b = { x, y, t0: performance.now(), dots: [], stars: [], glyphs: [] };
      if (GLYPHS.length) for (let i = 0; i < CLICK.glyphs; i++) b.glyphs.push({ a: (i / CLICK.glyphs) * 6.2832 + rand(0.3, 1.2), d: CLICK.spread * rand(0.6, 1.1), color: pick(CLICK.colors), ch: pick(GLYPHS) });
      for (let i = 0; i < CLICK.dots; i++) b.dots.push({ a: rand(0, 6.2832), d: CLICK.spread * rand(0.4, 1), color: pick(CLICK.colors) });
      for (let i = 0; i < CLICK.stars; i++) b.stars.push({ a: (i / CLICK.stars) * 6.2832 + rand(0, 1), d: CLICK.spread * rand(0.55, 1.1), color: pick(CLICK.colors), kind: pick(["plus", "gem", "gem"]) });
      bursts.push(b); if (bursts.length > 6) bursts.shift();
      if (!raf) raf = requestAnimationFrame(frame);
    }
    function frame(now) {
      raf = 0; c.clearRect(0, 0, cv.width, cv.height);
      bursts = bursts.filter(b => now - b.t0 < CLICK.lifeMs);
      for (const b of bursts) {
        const t = (now - b.t0) / CLICK.lifeMs, e = 1 - Math.pow(1 - t, 3), step = Math.max(0.25, Math.ceil((1 - t) * 4) / 4);   // fade in 4 hard steps
        // pixel rings: squares placed around a circle and snapped to the pixel grid
        for (let r = 0; r < CLICK.rings; r++) {
          const tr = Math.min(1, Math.max(0, t * 1.7 - r * 0.15)); if (tr <= 0 || tr >= 1) continue;   // the ring is quick: done early
          const rad = 6 + (1 - Math.pow(1 - tr, 3)) * CLICK.ringMax * (1 - r * 0.25), seen = new Set(), n = Math.max(12, Math.round(rad * 6.2832 / P));
          c.globalAlpha = Math.max(0.25, Math.ceil((1 - tr) * 4) / 4) * CLICK.ringStrength; c.fillStyle = r ? "#5fe3ff" : "#ff5cc0";
          for (let k = 0; k < n; k++) {
            const a = (k / n) * 6.2832, px = snap(b.x + Math.cos(a) * rad), py = snap(b.y + Math.sin(a) * rad), key = px + "," + py;
            if (!seen.has(key)) { seen.add(key); c.fillRect(px, py, P, P); }
          }
        }
        c.globalAlpha = step;
        for (const d of b.dots) { c.fillStyle = d.color; c.fillRect(snap(b.x + Math.cos(d.a) * d.d * e), snap(b.y + Math.sin(d.a) * d.d * e), P, P); }
        for (const s of b.stars) {
          c.fillStyle = s.color;
          sprite(t > 0.7 ? SPR.small : SPR[s.kind], snap(b.x + Math.cos(s.a) * s.d * e), snap(b.y + Math.sin(s.a) * s.d * e - 10 * e));   // shrinks to a tiny plus at the end
        }
        if (b.glyphs.length) {
          c.font = `${CLICK.glyphSize}px ${getComputedStyle(document.body).fontFamily}, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
          for (const g of b.glyphs) { c.fillStyle = g.color; c.fillText(g.ch, snap(b.x + Math.cos(g.a) * g.d * e), snap(b.y + Math.sin(g.a) * g.d * e - 12 * e)); }
        }
      }
      c.globalAlpha = 1;
      if (bursts.length) raf = requestAnimationFrame(frame); else c.clearRect(0, 0, cv.width, cv.height);
    }
    // a "click" = press and release in nearly the same place (so dragging and scrolling don't trigger it)
    let down = null;
    window.addEventListener("pointerdown", e => { if (e.button === 0) down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; }, true);
    window.addEventListener("pointerup", e => {
      if (down && e.pointerId === down.id && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8 && performance.now() - down.t < 700) spawn(e.clientX, e.clientY);
      down = null;
    }, true);
    window.addEventListener("pointercancel", () => { down = null; }, true);
  }

  /* ------------------------------ ROUTER ------------------------------ */
  function render() {
    cleanup(); cleanup = () => {};
    const [page = "", id] = location.hash.replace(/^#\/?/, "").split("/");
    homeBtn.hidden = page === "";
    homeBtn.innerHTML = id ? "&larr; back" : "&larr; home";   // spotlight pages say "back", list pages say "home"
    document.title = { projects: "Projects", exercises: "Exercises", about: "Other" }[page] ? `${{ projects: "Projects", exercises: "Exercises", about: "Other" }[page]} | Emma Li` : "Emma Li | Portfolio";
    if (page === "projects" && id) detailPage(id);
    else if (page === "projects") projectsPage();
    else if (page === "exercises" && id) detailPage(id, "exercises");
    else if (page === "exercises") exercisesPage();
        else if (page === "about" && id) vibePage(id);
    else if (page === "about") aboutPage();
    else homePage();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", () => { visited++; render(); });
  // The bottom-left button is a BACK button: it goes to the page you were just on (browser back). If you opened a page directly
  // (nothing to go back to inside this site) it goes home instead. To change the label, edit the text on the next line.
  let visited = 0;
    // Rule: on a SPOTLIGHT page (URL has an id, like #/projects/music-player) back = the page you were just on.
  //       on any other page (projects / exercises / about lists) back = always HOME.
  homeBtn.addEventListener("click", e => {
    e.preventDefault();
    const [, id] = location.hash.replace(/^#\/?/, "").split("/");
    if (id && visited > 0) history.back();                 // spotlight page, and you came from somewhere inside the site
    else if (id) location.hash = "#/" + location.hash.replace(/^#\/?/, "").split("/")[0];   // spotlight opened directly: go to its list page
    else location.hash = "#/";                             // list page: always home
  });
  setupCursorTrail();   // <<< SITE-WIDE PIXEL CURSOR TRAIL. To turn it off, put // at the start of this line. >>>
  setupClickBurst();    // <<< SITE-WIDE PIXEL CLICK BURST (rings + pixel stars). To turn it off, put // at the start of this line. >>>
  render();
})();