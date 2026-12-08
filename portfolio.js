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
  const pill = (label, url, extra = "") => url
    ? `<a class="pill ${extra}" href="${esc(url)}">${esc(label)}${/quiet|noarrow/.test(extra) ? "" : ` <span class="pill__arrows" aria-hidden="true">${/diag/.test(extra) ? "&#8599;" : "&gt;"}</span>`}</a>`
    : `<span class="pill ${extra}" aria-disabled="true" title="Link coming soon">${esc(label)}</span>`;   // no url yet: dashed, not clickable

  // Two identical halves so the CSS scroll (-50%) loops with no jump.
  const ascii = () => {
    const unit = (SITE.ascii || "✦ ").repeat(14);
    return `<div class="ascii" aria-hidden="true"><div class="ascii__track"><span>${esc(unit)}</span><span>${esc(unit)}</span></div></div>`;
  };

  /* ------------------------------ HOME ------------------------------ */
  function homePage() {
    const folders = FOLDERS.map(f => `
      <a class="folder" href="${esc(f.href)}" aria-label="${esc(f.label)}">
        <span class="folder__back"></span>
        <span class="folder__papers" aria-hidden="true">${(f.papers || []).slice(0, 3).map(p => `<span class="paper">${img(p)}</span>`).join("")}</span>
        <span class="folder__front"><span class="folder__label">${esc(f.label)}</span></span>
      </a>`).join("");
    app.innerHTML = `
      <section class="home page">
        <header><p class="kicker">${esc(SITE.kicker)}</p>${ascii()}</header>
        <div class="home__main">
          <h1 class="name" id="name">${esc(SITE.name)}</h1>
          <nav class="folders" aria-label="Portfolio sections">${folders}</nav>
        </div>
      </section>`;
    setupBuzz(document.getElementById("name"));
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
      if (hovering) { carry += BUZZ.particlesPerSec * dt; const n = Math.floor(carry); carry -= n; spawn(n); }
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.save(); parts = parts.filter(p => drawPart(p, now)); ctx.restore();
      if (!hovering && amount < 0.01 && !parts.length && !trail.length) { stop(); return; }
      raf = requestAnimationFrame(loop);
    }
    function stop() {
      cancelAnimationFrame(raf); raf = 0; last = 0; lead = null; trail = [];
      el.classList.remove("is-buzzing", "is-live"); el.style.backgroundImage = ""; disp.setAttribute("scale", "0"); ctx.clearRect(0, 0, innerWidth, innerHeight);
    }
    const setTarget = e => { const r = el.getBoundingClientRect(); target = { x: e.clientX - r.left, y: e.clientY - r.top }; };
    el.addEventListener("mouseenter", e => {
      hovering = true; measure(); setTarget(e); lead = { ...target };
      el.style.backgroundImage = `linear-gradient(rgb(${BUZZ.pinkRGB}), rgb(${BUZZ.pinkRGB}))`; el.classList.add("is-buzzing", "is-live");
      if (!raf) raf = requestAnimationFrame(loop);
    });
    el.addEventListener("mousemove", setTarget);
    el.addEventListener("mouseleave", () => { hovering = false; });
    cleanup = () => { stop(); window.removeEventListener("resize", fit); canvas.remove(); };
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
      if (!ex && !extra.some(l => /concept/i.test(l.label))) extra.unshift({ label: "Concept", url: p.concept || "" });
      $("d-links").innerHTML = pill(ex ? "try now" : "view project", p.url, ex ? "pill--noarrow pill--big" : "pill--big pill--diag") + extra.map(l => pill(l.label, l.url, "pill--quiet pill--big")).join("");
      $("detail").dataset.kind = kind; $("detail").dataset.n = i + 1;   // lets the CSS size Project 3's label + title separately
      $("d-desc").className = "desc"; $("d-desc").innerHTML = paragraphs(p.desc);
      $("d-screen").innerHTML = `<span class="ph">${esc(p.title)}</span>${img(p.thumb, p.title)}
        <span class="ipod__hint" aria-hidden="true">Try live preview</span>
        <span class="ipod__expand" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M14 3h7v7M10 21H3v-7M21 3l-7.5 7.5M3 21l7.5-7.5"/></svg></span>`;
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
      play: () => { const u = LIST[i].url; if (u) location.href = u; else $("d-links").firstElementChild.animate([{ transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "none" }], 250); },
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
              ${pill("try now", e.url, "pill--noarrow pill--card")}
            </div>
            <div class="ex-card__thumb"><span class="ph" aria-hidden="true"></span>${img(e.thumb, e.title)}</div>
          </li>`).join("")}
        </ul>
      </section>`;
  }
  function aboutPage() {
    // Pecha Kucha section. Its link is the first entry in ABOUT.links; optional extra fields in portfolio-data.js:
    //   pechaInfo: "short paragraph about the presentation",   pechaEmbed: "Canva embed link (Share > More > Embed)"
    const links = (ABOUT.links || []).slice(), pk = links.shift() || {};
    const info = ABOUT.pechaInfo || "Short paragraph about the Pecha Kucha presentation (FILL IN: what it covered, when, and for which class).";
    app.innerHTML = `
      <section class="simple page">
        <h1 class="heading">About</h1>${ascii()}
        <p class="about-text">${esc(ABOUT.text)}</p>
        <h2 class="sub-heading">${pk.url ? `<a href="${esc(pk.url)}" target="_blank" rel="noopener">Pecha Kucha&#8599;</a>` : `<span class="is-soon" title="Link coming soon">Pecha Kucha&#8599;</span>`}</h2>
        <p class="about-text pecha-text">${esc(info)}</p>
        <div class="pecha-embed">${ABOUT.pechaEmbed ? `<iframe src="${esc(ABOUT.pechaEmbed)}" title="Pecha Kucha slideshow (live preview)" allow="fullscreen" allowfullscreen loading="lazy"></iframe>` : '<span class="ph">Canva slideshow goes here (FILL IN: pechaEmbed in portfolio-data.js)</span>'}</div>
        ${links.length ? `<div class="pill-row">${links.map(l => pill(l.label, l.url)).join("")}</div>` : ""}
      </section>`;
  }

  /* ------------------------------ ROUTER ------------------------------ */
  function render() {
    cleanup(); cleanup = () => {};
    const [page = "", id] = location.hash.replace(/^#\/?/, "").split("/");
    homeBtn.hidden = page === "";
    document.title = { projects: "Projects", exercises: "Exercises", about: "About" }[page] ? `${{ projects: "Projects", exercises: "Exercises", about: "About" }[page]} | Emma Li` : "Emma Li | Portfolio";
    if (page === "projects" && id) detailPage(id);
    else if (page === "projects") projectsPage();
    else if (page === "exercises" && id) detailPage(id, "exercises");
    else if (page === "exercises") exercisesPage();
    else if (page === "about") aboutPage();
    else homePage();
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", render);
  render();
})();