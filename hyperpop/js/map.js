// Map screen: real country shapes, music-note pins, zoom/pan, and the CD side panel.
// Data: WORLD (js/world-data.js) and MAP_COUNTRIES (js/data.js). Uses esc() from js/home.js.
// ONE continuous outline for the whole note (head + stem + flag merged), so the pink outline has no internal seams.
const NOTE = '<svg viewBox="1.4 1.4 18.2 23.1" aria-hidden="true"><path d="M12.9 9.5 L14.1 9.9 L14.8 10.2 L15.5 10.6 L16.1 11.1 L16.7 11.8 L17.1 12.3 L17.6 13.1 L18.0 13.8 L18.0 13.2 L17.9 12.0 L17.8 11.5 L17.5 10.6 L17.1 9.7 L16.5 8.9 L14.6 6.7 L13.8 5.5 L13.1 4.1 L12.9 3.0 L9.6 3.0 L9.6 15.1 L8.8 15.1 L8.1 15.2 L7.3 15.3 L6.4 15.7 L5.7 16.0 L4.9 16.6 L4.3 17.1 L3.9 17.6 L3.4 18.3 L3.2 18.9 L3.0 19.5 L3.0 20.2 L3.1 20.8 L3.3 21.3 L3.7 21.7 L4.2 22.2 L5.2 22.7 L6.0 22.9 L7.2 22.9 L8.4 22.7 L9.6 22.3 L10.5 21.9 L11.5 21.1 L12.3 20.2 L12.8 19.3 L13.0 18.3 L13.0 17.8 L12.9 17.2Z"/></svg>';

function renderMap(s) {
  const STRIP = 52, KMIN = 1.15, KMAX = 10, NAV_CLEAR = 92;   // KMIN = the initial view = furthest zoom-out
  // ARTIST PHOTO on the CD (artist-detail view). The photo fills the upper CD, then fades into silver before the intro text.
  const CD_PHOTO = {
    fadeStart: 0.55,   // 0-1: how far down (top of the CD to the intro paragraph) the photo stays fully visible
    fadeEnd: 1.0,      // 0-1: where it has fully faded into silver. Keep this at 1 or less so the intro stays easy to read
    minWidth: 600,     // photos narrower than this (px) show a placeholder instead of being stretched
  };                   // overlay colors behind the name/city: --cd-scrim and --cd-scrim-alpha in css/styles.css
  const CD_WHEEL = { threshold: 30, quietMs: 200, cleanupMs: 900 };   // scroll-to-switch-artist: distance, momentum guard, old-slide cleanup
  const CD_WIPE_MS = 520;                                              // artist-change wipe length
  const ZOOM_SENSITIVITY = 0.0045;   // <<< mouse-wheel / trackpad zoom speed. Higher = faster zoom. (zoom limits are KMIN / KMAX above)
  const ZOOM_SMOOTHING = 0.32;       // 0-1: how quickly the view catches up to the zoom target (1 = instant)
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, a, b) => Math.min(Math.max(v, a), b);
  const portrait = src => `<span class="portrait"><img src="${esc(src || "")}" alt="" onerror="this.style.opacity=0"></span>`;
  const P = WORLD.proj, project = (lng, lat) => [P.k * lng * Math.PI / 180 + P.tx, P.ty - P.k * Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360))];
  const hasData = new Set(MAP_COUNTRIES.map(c => c.id));
  const strip = esc(s.heading.toUpperCase());

  const root = document.createElement("section");
  root.className = "screen screen--map";
  root.innerHTML = `
    <h1 class="sr-only">${esc(s.heading)}</h1>
    <div class="map-strip" aria-hidden="true"><div class="map-strip__track">${[0, 1].map(() => `<div class="map-strip__group">${`<span>${strip}</span>`.repeat(8)}</div>`).join("")}</div></div>
    <div class="map" tabindex="0" role="group" aria-label="World map. Arrow keys pan, plus and minus zoom. Music note buttons open artists by country.">
      <svg class="map__svg" preserveAspectRatio="none" aria-hidden="true">${WORLD.countries.map(c => `<path class="country${hasData.has(c.id) ? " has-data" : ""}" data-id="${c.id}" d="${c.d}"/>`).join("")}</svg>
      <div class="map__pins"></div>
    </div>
    <div class="map-zoom"><button type="button" data-zoom="in" aria-label="Zoom in">+</button><button type="button" data-zoom="out" aria-label="Zoom out">&minus;</button></div>
    <div class="cd" hidden role="region" aria-label="Artists">
      <div class="cd__roll">
        <div class="cd__disc"><div class="cd__tex"></div><div class="cd__photos"></div><div class="cd__scrim"></div></div>
        <div class="cd__content"></div>
        <div class="cd__stage"></div>
      </div>
    </div>`;
  const q = sel => root.querySelector(sel);
  const mapEl = q(".map"), svg = q(".map__svg"), cd = q(".cd"), roll = q(".cd__roll"), disc = q(".cd__disc"), tex = q(".cd__tex"), content = q(".cd__content");
  const paths = new Map([...svg.querySelectorAll(".country")].map(p => [p.dataset.id, p]));

  // ---------- Pins ----------
  // One pin per CITY: artists with the same city name in a country share a pin. Clicking it opens the first of them.
  const pins = MAP_COUNTRIES.flatMap(c => {
    const groups = new Map();
    c.artists.forEach((a, i) => { if (!groups.has(a.city)) groups.set(a.city, { idxs: [], a }); groups.get(a.city).idxs.push(i); });
    return [...groups.values()].map(g => {
      const [x, y] = project(g.a.lng, g.a.lat);
      const el = document.createElement("button");
      el.type = "button"; el.className = "pin"; el.innerHTML = NOTE;
      el.setAttribute("aria-label", `${g.a.city}: ${g.idxs.map(i => c.artists[i].name).join(", ")}`); el.setAttribute("aria-pressed", "false");
      q(".map__pins").append(el);
      return { c, idxs: g.idxs, el, x, y };
    });
  });

  // ---------- State ----------
  let cw = 0, ch = 0, sc = 1, raf = 0, hoverId = null;
  let stopDots = null;                                  // LED dot grid behind the map (js/effects.js)
  let open = false, sel = null, artist = null, geo = null, anims = [], closeToken = 0, lastPin = null;
  // The opening view is centered on the pins (then kept inside the map by measure()).
  const px = pins.map(p => p.x), py = pins.map(p => p.y);
  const view = { x: (Math.min(...px) + Math.max(...px)) / 2, y: (Math.min(...py) + Math.max(...py)) / 2, k: KMIN };

  function paint() {
    paths.forEach((p, id) => { p.classList.toggle("is-selected", !!sel && sel.id === id); p.classList.toggle("is-hover", hoverId === id); });
    pins.forEach(p => { const on = sel === p.c && p.idxs.includes(artist); p.el.classList.toggle("is-selected", on); p.el.setAttribute("aria-pressed", String(on)); });
  }
  const hover = id => { hoverId = id; paint(); };

  // ---------- Pan / zoom ----------
  function clampView(v, over) {          // while the panel is open we allow overshoot so far-west pins can reach the uncovered area
    const f = sc * v.k, vw = cw / f, vh = ch / f, ox = over ? vw * .9 : 0, oy = over ? vh * .9 : 0;
    v.x = vw >= WORLD.width ? WORLD.width / 2 : clamp(v.x, vw / 2 - ox, WORLD.width - vw / 2 + ox);
    v.y = vh >= WORLD.height ? WORLD.height / 2 : clamp(v.y, vh / 2 - oy, WORLD.height - vh / 2 + oy);
    return v;
  }
  function apply() {
    const f = sc * view.k, vw = cw / f, vh = ch / f, mx = view.x - vw / 2, my = view.y - vh / 2;
    svg.setAttribute("viewBox", `${mx} ${my} ${vw} ${vh}`);
    const ps = clamp(.75 + (view.k - KMIN) * .2, .75, 1);   // pins start smaller when zoomed out so close cities don't overlap
    pins.forEach(p => { p.el.style.transform = `translate(${(p.x - mx) * f}px,${(p.y - my) * f}px) scale(${ps})`; });
  }
  function tweenView(to, ms) {
    cancelAnimationFrame(raf);
    if (reduced() || !ms) { Object.assign(view, to); apply(); return; }
    const from = { ...view }, t0 = performance.now();
    const step = now => {
      const t = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - t, 3);
      view.x = from.x + (to.x - from.x) * e; view.y = from.y + (to.y - from.y) * e; view.k = from.k + (to.k - from.k) * e;
      apply(); if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  function zoomAt(k2, px, py, animate) {
    k2 = clamp(k2, KMIN, KMAX);
    const f = sc * view.k, mx = view.x + (px - cw / 2) / f, my = view.y + (py - ch / 2) / f, f2 = sc * k2;
    const to = clampView({ x: mx - (px - cw / 2) / f2, y: my - (py - ch / 2) / f2, k: k2 }, open);
    if (animate) tweenView(to, 200); else { cancelAnimationFrame(raf); Object.assign(view, to); apply(); }
  }
  function measure() {
    const r = mapEl.getBoundingClientRect();
    cw = r.width; ch = r.height; sc = Math.max(cw / WORLD.width, ch / WORLD.height);
    clampView(view, open); apply();
  }

  let drag = null;
  mapEl.addEventListener("pointerdown", e => {
    if (e.button !== 0 || e.target.closest("button")) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, moved: false };
  });
  mapEl.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 5) { drag.moved = true; mapEl.setPointerCapture(e.pointerId); mapEl.classList.add("is-dragging"); cancelAnimationFrame(raf); }
    if (drag.moved) { const f = sc * view.k; view.x = drag.vx - dx / f; view.y = drag.vy - dy / f; clampView(view, open); apply(); }
  });
  const endDrag = e => {
    if (!drag) return;
    const d = drag; drag = null; mapEl.classList.remove("is-dragging");
    if (e.type === "pointerup" && !d.moved) {            // a plain click on the map
      const id = e.target.closest && e.target.closest(".has-data")?.dataset.id;
      const c = id && MAP_COUNTRIES.find(x => x.id === id);
      if (c) select(c); else if (open) closePanel(false);   // empty map = dismiss
    }
  };
  mapEl.addEventListener("pointerup", endDrag);
  mapEl.addEventListener("pointercancel", endDrag);
  // Wheel / trackpad zoom: each event nudges a zoom TARGET; the view eases toward it around the pointer.
  let zTarget = null, zraf = 0;
  function stepZoom() {
    zraf = 0; if (!zTarget) return;
    const d = zTarget.k - view.k, done = reduced() || Math.abs(d) < .003, k2 = done ? zTarget.k : view.k + d * ZOOM_SMOOTHING;
    zoomAt(k2, zTarget.px, zTarget.py, false);
    if (done) zTarget = null; else zraf = requestAnimationFrame(stepZoom);
  }
  mapEl.addEventListener("wheel", e => {
    e.preventDefault();
    const dy = clamp(e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1), -120, 120);   // one fast flick can't overshoot
    const r = mapEl.getBoundingClientRect();
    zTarget = { k: clamp((zTarget ? zTarget.k : view.k) * Math.exp(-dy * ZOOM_SENSITIVITY), KMIN, KMAX), px: e.clientX - r.left, py: e.clientY - r.top };
    if (!zraf) zraf = requestAnimationFrame(stepZoom);
  }, { passive: false });
  mapEl.addEventListener("keydown", e => {
    if (e.target !== mapEl) return;
    const st = cw * .12 / (sc * view.k);
    if (e.key === "ArrowLeft") view.x -= st; else if (e.key === "ArrowRight") view.x += st;
    else if (e.key === "ArrowUp") view.y -= st; else if (e.key === "ArrowDown") view.y += st;
    else if (e.key === "+" || e.key === "=") return zoomAt(view.k * 1.4, cw / 2, ch / 2, false);
    else if (e.key === "-" || e.key === "_") return zoomAt(view.k / 1.4, cw / 2, ch / 2, false);
    else return;
    e.preventDefault(); clampView(view, open); apply();
  });
  q(".map-zoom").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    zoomAt(view.k * (b.dataset.zoom === "in" ? 1.5 : 1 / 1.5), cw / 2, ch / 2, true);
  });
  svg.addEventListener("mouseover", e => { const id = e.target.closest(".has-data")?.dataset.id; if (id) hover(id); });
  svg.addEventListener("mouseout", e => { if (e.target.closest(".has-data")) hover(null); });
  pins.forEach(p => {
    p.el.addEventListener("click", () => select(p.c, p.el, p.idxs[0]));
    ["mouseenter", "focus"].forEach(ev => p.el.addEventListener(ev, () => hover(p.c.id)));
    ["mouseleave", "blur"].forEach(ev => p.el.addEventListener(ev, () => hover(null)));
  });

  // ---------- CD panel geometry ----------
  // The disc is a circle centered at the screen's left edge, 90% of the way down (cropped, like your design).
  function layout() {
    const r = root.getBoundingClientRect(), W = r.width, H = r.height;
    const R = Math.min(.9 * H, 1.35 * W), cy = .9 * H, Rh = .19 * R, pad = Math.max(14, .025 * R);
    geo = { W, H, R, cy, Rh, pad };
    cd.style.setProperty("--R", R + "px");
    // The transparent CD hole is a CSS mask (--cd-hole: 19% of the radius, in css/styles.css) and matches Rh above.
    Object.assign(disc.style, { width: 2 * R + "px", height: 2 * R + "px", left: -R + "px", top: cy - R + "px" });
    Object.assign(content.style, { left: pad + "px", top: Math.max(12, cy - .88 * R) + "px", bottom: NAV_CLEAR + "px" });
    cd.style.setProperty("--step", .045 * R + "px");
    cd.style.setProperty("--hole-pad", Rh + 16 - pad + "px");
  }
  // Keeps every text block inside the disc: limits width to the circle's chord at the block's top edge.
  function fit() {
    const cr = cd.getBoundingClientRect(), { R, cy, pad, Rh, W } = geo;
    cd.querySelectorAll("[data-fit]").forEach(el => {
      el.style.maxWidth = "";
      const r = el.getBoundingClientRect(), dy = cy - (r.top - cr.top), left = r.left - cr.left;
      const chord = dy <= 0 ? R : dy >= R ? 0 : Math.sqrt(R * R - dy * dy);
      el.style.maxWidth = Math.max(140, Math.min(chord - left - pad, W - left - 14)) + "px";
    });
    const list = content.querySelector(".cd__list");       // the list stops above the CD hole and scrolls
    if (list) list.style.maxHeight = Math.max(110, cy - Rh - 12 - (list.getBoundingClientRect().top - cr.top)) + "px";
  }

  // Safety net: if any text still pokes past the disc edge, narrow its block until it fits.
  function enforce() {
    const { R, cy, pad } = geo, cr = cd.getBoundingClientRect();
    for (let pass = 0; pass < 4; pass++) {
      let fixed = false;
      cd.querySelectorAll("[data-fit]").forEach(box => {
        const lb = box.getBoundingClientRect();
        box.querySelectorAll("*").forEach(e => {
          if (e.children.length) return;
          const r = e.getBoundingClientRect(); if (!r.width || r.top < lb.top - 1) return;
          const y = Math.min(r.top - cr.top, cy), lim = Math.sqrt(Math.max(0, R * R - (cy - y) ** 2)) - pad, over = r.right - cr.left - lim;
          if (over > .5) { box.style.maxWidth = Math.max(110, lb.width - over) + "px"; fixed = true; }
        });
      });
      if (!fixed) break;
    }
  }

  // ---------- CD panel content ----------
  const head = inner => `<header class="cd__head" data-fit>${inner}</header>`;   // dismiss with Escape or by clicking empty map
  function listHTML() {
    const c = sel;
    return head(`<h2 class="cd__title" tabindex="-1">${esc(c.name)}</h2>`) + `<ul class="cd__list" data-fit aria-label="Artists in ${esc(c.name)}">` +
      (c.artists.length ? c.artists.map((a, i) => `<li style="--i:${i}"><button class="artist-row" type="button" data-act="open" data-i="${i}">${portrait(a.portrait)}<span class="artist-row__text"><strong>${esc(a.name)}</strong><span>${esc(a.city)}</span><span class="clamp2">${esc(a.intro)}</span></span></button></li>`).join("")
        : `<li class="artist-row__text">PLACEHOLDER: no artists added for this country yet.</li>`) + `</ul>`;
  }
  const footHTML = () => { const n = sel.artists.length; return `<div class="cd__foot">${n > 1 ? `<div class="pager" data-fit><button type="button" data-act="prev">&lsaquo; Previous</button><span class="pager__count" aria-live="polite">Artist ${artist + 1} of ${n}</span><button type="button" data-act="next">Next &rsaquo;</button></div>` : ""}</div>`; };

  // ---------- Artist detail: a big photo clipped to the CD + text slides that wipe vertically ----------
  // The photo lives INSIDE the CD disc element, so it is cut by the exact same circle and center hole as the CD (and stops just inside
  // the metallic rim). It is a separate layer from the rotating texture, so it stays upright. The country heading never changes.
  const photos = q(".cd__photos"), stage = q(".cd__stage"), scrim = q(".cd__scrim");
  let curText = null, curPhoto = null, stale = [], cleanTimer = 0, busyA = false, wLocked = false, wAcc = 0, wQuiet = 0;
  const clearSlides = () => { clearTimeout(cleanTimer); [...stale, curText, curPhoto].forEach(n => n && n.remove()); stale = []; curText = curPhoto = null; busyA = false; };
  // Old slides are hidden, not deleted, until the wheel has been quiet: a swipe is delivered to the element under the pointer when it
  // began, so deleting that element mid-swipe would swallow the next swipe until the mouse moves.
  function scheduleClean() { clearTimeout(cleanTimer); cleanTimer = setTimeout(() => { stale.splice(0).forEach(n => n.remove()); }, CD_WHEEL.cleanupMs); }
  function placeStage() {
    const { H, R, cy, pad } = geo, o = root.getBoundingClientRect().top, S0 = Math.max(0, cy - R);
    const head = content.querySelector(".cd__head"), foot = content.querySelector(".cd__foot");
    const S1 = (foot && foot.children.length ? foot.getBoundingClientRect().top - o : H - NAV_CLEAR) - 8;   // stage ends above Previous/Next
    Object.assign(stage.style, { left: pad + "px", top: S0 + "px", height: S1 - S0 + "px" });
    stage.style.setProperty("--who-top", head.getBoundingClientRect().bottom - o - S0 + 6 + "px");              // name sits right under the country
    return { S0, S1, o };
  }
  function artistSlides(i) {
    const a = sel.artists[i], zoom = Math.max(1, +a.photoZoom || 1), focus = a.photoFocus || "50% 30%";
    const text = document.createElement("div"); text.className = "cd__artist";
    text.innerHTML = `
      <div class="cd__who" data-fit><h3 class="detail__name">${esc(a.name)}</h3><p class="detail__city">${esc(a.city)}</p></div>
      <div class="cd__spacer"></div>
      <div class="cd__intro" data-fit tabindex="0" role="region" aria-label="About ${esc(a.name)}"><p>${esc(a.intro)}</p></div>
      <div class="track" data-fit>${portrait(a.track.cover)}<div class="track__text"><span>Featured track</span><strong>${esc(a.track.title)}</strong><span>${esc(a.track.info)}</span></div></div>`;
    const photo = document.createElement("div"); photo.className = "cd__photo";
    photo.innerHTML = `<div class="cd__photo-frame"><div class="cd__photo-ph"><span>PHOTO PLACEHOLDER<small>add a large photo: "photo" in js/data.js</small></span></div><img alt="" style="object-position:${esc(focus)};transform-origin:${esc(focus)};transform:translate(${Number(a.photoX) || 0}%, ${Number(a.photoY) || 0}%) scale(${zoom})"></div>`;
    const img = photo.querySelector("img"), ph = photo.querySelector(".cd__photo-ph span");
    img.addEventListener("load", () => { if (img.naturalWidth < CD_PHOTO.minWidth) { img.style.opacity = 0; ph.innerHTML = `PHOTO TOO SMALL<small>use an image at least ${CD_PHOTO.minWidth}px wide</small>`; } });
    img.addEventListener("error", () => { img.style.opacity = 0; });
    img.src = a.photo || "";
    return { text, photo };
  }
  function mountDetail(i) {
    const { S0, S1, o } = placeStage(), { text, photo } = artistSlides(i);
    stage.append(text); photos.append(photo);
    photo.style.height = S1 - S0 + "px";
    fit(); enforce();
    const who = text.querySelector(".cd__who").getBoundingClientRect(), intro = text.querySelector(".cd__intro").getBoundingClientRect();
    const avail = Math.max(60, intro.top - o - 10 - S0);                                  // photo area: CD top down to the intro paragraph
    photo.style.setProperty("--pf-start", avail * Math.min(CD_PHOTO.fadeStart, CD_PHOTO.fadeEnd) + "px");
    photo.style.setProperty("--pf-end", avail * Math.max(CD_PHOTO.fadeEnd, CD_PHOTO.fadeStart) + "px");
    scrim.style.height = who.bottom - o - S0 + 36 + "px";                                // soft silver behind country / name / city
    return { text, photo };
  }
  // Switch artist inside the CD (Next/Previous buttons and scroll). dir > 0 = next/down: new content rises from BELOW; dir < 0 reverses.
  function swapArtist(dir) {
    const n = sel ? sel.artists.length : 0;
    if (artist === null || n < 2 || busyA) return;
    const to = (artist + dir + n) % n, outT = curText, outP = curPhoto, m = mountDetail(to);
    artist = to; curText = m.text; curPhoto = m.photo;
    paint(); content.querySelector(".pager__count").textContent = `Artist ${to + 1} of ${n}`; reveal();
    [outT, outP].forEach(el => { el.inert = true; el.setAttribute("aria-hidden", "true"); });
    const retire = () => { [outT, outP].forEach(el => { el.classList.add("is-stale"); stale.push(el); }); while (stale.length > 6) stale.shift().remove(); scheduleClean(); };
    if (reduced()) { retire(); return; }                                                  // reduced motion: instant swap
    busyA = true;
    const hidden = dir > 0 ? "inset(100% 0 0 0)" : "inset(0 0 100% 0)", gone = dir > 0 ? "inset(0 0 100% 0)" : "inset(100% 0 0 0)", shown = "inset(0 0 0 0)";
    const opts = { duration: CD_WIPE_MS, easing: "cubic-bezier(.65,0,.35,1)", fill: "both" };   // identical timing = one shared edge
    [m.text, m.photo].forEach(el => { el.style.clipPath = hidden; });
    const a1 = m.text.animate([{ clipPath: hidden }, { clipPath: shown }], opts);
    m.photo.animate([{ clipPath: hidden }, { clipPath: shown }], opts);
    outT.animate([{ clipPath: shown }, { clipPath: gone }], opts); outP.animate([{ clipPath: shown }, { clipPath: gone }], opts);
    a1.onfinish = () => { retire(); [m.text, m.photo].forEach(el => { el.getAnimations().forEach(a => a.cancel()); el.style.clipPath = ""; }); busyA = false; };
  }
  function renderPanel(fade) {
    cd.setAttribute("aria-label", `Artists from ${sel.name}`);
    clearSlides();
    if (artist === null) { cd.dataset.view = "list"; content.innerHTML = listHTML(); fit(); enforce(); }
    else {
      cd.dataset.view = "detail";
      content.innerHTML = head(`<h2 class="cd__title" tabindex="-1">${esc(sel.name)}</h2>`) + footHTML(); fit();
      const m = mountDetail(artist); curText = m.text; curPhoto = m.photo;
    }
    if (fade && !reduced()) [content, stage, photos].forEach(el => el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180 }));
  }
  const focusTitle = () => content.querySelector(".cd__title")?.focus({ preventScroll: true });
  content.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const a = b.dataset.act;
    if (a === "open") { artist = +b.dataset.i; paint(); renderPanel(true); focusTitle(); reveal(); }
    else if (a === "prev" || a === "next") swapArtist(a === "next" ? 1 : -1);
  });
  // Scrolling over the CD's artist page: down = next artist, up = previous. One artist per deliberate gesture (momentum is ignored
  // until the wheel goes quiet). The country LIST keeps normal scrolling, and a text area that can scroll keeps its own scroll.
  // This listener is on the CD, not the map, so scrolling over the CD never zooms the map.
  cd.addEventListener("wheel", e => {
    if (stale.length) scheduleClean();
    if (artist === null || !sel || sel.artists.length < 2) return;
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    const intro = e.target.closest?.(".cd__intro");
    if (intro && intro.scrollHeight > intro.clientHeight + 1) return;
    if (e.target.closest?.(".cd__list")) return;
    e.preventDefault();
    clearTimeout(wQuiet); wQuiet = setTimeout(() => { wLocked = false; wAcc = 0; }, CD_WHEEL.quietMs);
    if (wLocked) return;
    wAcc += e.deltaY * (e.deltaMode === 1 ? 16 : 1);
    if (Math.abs(wAcc) >= CD_WHEEL.threshold) { const dir = wAcc > 0 ? 1 : -1; wLocked = true; wAcc = 0; swapArtist(dir); }
  }, { passive: false });

  // ---------- Open / close / roll animation ----------
  // The disc ROLLS in: the whole panel slides right while only the texture rotates (distance / radius).
  // Text lives outside the rotating layer, so it is always upright.
  function playRoll(into, done) {
    const T = geo.R * 1.05, deg = T / geo.R * 180 / Math.PI;
    const opts = { duration: reduced() ? 0 : into ? 750 : 450, easing: into ? "cubic-bezier(.18,.7,.25,1)" : "cubic-bezier(.5,0,.8,.4)", fill: "both" };
    const mv = [{ transform: "translateX(0)" }, { transform: `translateX(${-T}px)` }], rt = [{ transform: "rotate(0deg)" }, { transform: `rotate(${-deg}deg)` }];
    anims.forEach(a => a.cancel());
    anims = [roll.animate(into ? [...mv].reverse() : mv, opts), tex.animate(into ? [...rt].reverse() : rt, opts)];
    if (done) anims[0].onfinish = done;
  }
  function reveal() {                        // pan so the selected pin(s) sit in the map area the CD does not cover
    const ps = pins.filter(x => x.c === sel && (artist === null || x.idxs.includes(artist)));
    const p = { x: ps.reduce((t, x) => t + x.x, 0) / ps.length, y: ps.reduce((t, x) => t + x.y, 0) / ps.length };
    const mr = mapEl.getBoundingClientRect(), rr = root.getBoundingClientRect();
    const f = sc * view.k, mx = view.x - cw / 2 / f, my = view.y - ch / 2 / f;
    const px = mr.left - rr.left + (p.x - mx) * f, py = mr.top - rr.top + (p.y - my) * f;
    const { W, H, R, cy } = geo, top = STRIP + 30;
    const A = { x0: R + 50, x1: W - 76, y0: top, y1: H - 110 }, B = { x0: 40, x1: W - 76, y0: top, y1: cy - R - 26 };
    const area = r => Math.max(0, r.x1 - r.x0) * Math.max(0, r.y1 - r.y0), rc = area(A) >= area(B) ? A : B;
    const tx = clamp(px, rc.x0, Math.max(rc.x0, rc.x1)), ty = clamp(py, rc.y0, Math.max(rc.y0, rc.y1));
    if (tx === px && ty === py) return;
    tweenView(clampView({ x: view.x - (tx - px) / f, y: view.y - (ty - py) / f, k: view.k }, true), 500);
  }
  function select(c, pinEl, idx = null) {
    if (pinEl) lastPin = pinEl;
    const wasOpen = open;
    closeToken++; sel = c; artist = idx; open = true; cd.inert = false; paint();
    if (!wasOpen) anims.forEach(a => a.cancel());   // a finished close animation must not shift measurements on reopen
    if (!wasOpen) { layout(); cd.hidden = false; renderPanel(false); playRoll(true); }
    else renderPanel(true);                  // switching country: panel stays, content swaps
    reveal(); focusTitle();
  }
  function closePanel(returnFocus) {
    if (!open) return;
    open = false; sel = null; artist = null; paint(); cd.inert = true;
    const tok = ++closeToken;
    playRoll(false, () => { if (tok === closeToken) cd.hidden = true; });
    tweenView(clampView({ ...view }, false), 300);   // ease back inside the normal map limits
    if (returnFocus && lastPin) lastPin.focus({ preventScroll: true });
  }
  const onKey = e => { if (e.key === "Escape" && open && !e.target.closest?.(".nav")) closePanel(true); };

  const ro = new ResizeObserver(() => { measure(); if (open) { layout(); renderPanel(false); } });
  return {
    el: root,
    start() { stopDots = startDotMatrix(mapEl, { fixed: false }); document.addEventListener("keydown", onKey); ro.observe(mapEl); measure(); paint(); },
    destroy() { if (stopDots) stopDots(); clearTimeout(cleanTimer); clearTimeout(wQuiet); document.removeEventListener("keydown", onKey); ro.disconnect(); cancelAnimationFrame(raf); cancelAnimationFrame(zraf); anims.forEach(a => a.cancel()); },
  };
}