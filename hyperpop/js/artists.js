// Artist Spotlight screen ("Top artists"): one artist at a time on a big silver CD.
// Content: ARTIST_SPOTLIGHTS in js/data.js. Uses esc() from js/home.js.
// Navigation (circular): prev/next buttons, left/right arrow keys, horizontal trackpad gestures, touch swipes.
// Transition: a wipe reveals the incoming artist while the CD surface spins. The CD TEXTURE (.sp-tex) is a separate layer from
// all text and images, so only the texture rotates; content stays upright. The pink nav button never moves.
function renderArtists(s) {
  const N = ARTIST_SPOTLIGHTS.length;
  const DURATION = 520;                 // wipe + spin length in milliseconds
  const SPIN_DEG = 140;                 // how far the CD texture turns per artist change
  const MARQUEE_PX_PER_SEC = 70;        // artist-name marquee speed
  const GESTURE = {                     // gesture sensitivity (smaller numbers = more sensitive)
    wheelThreshold: 18,                 // trackpad: horizontal distance that counts as a deliberate swipe
    wheelQuietMs: 200,                  // trackpad: momentum is ignored until the wheel is quiet this long
    swipeMinPx: 30,                     // touch: normal swipe distance
    swipeFlickPx: 16, swipeFlickMs: 220,// touch: a quick flick can be shorter
    cleanupMs: 900                      // old slides are kept (hidden) this long after the last gesture event, see go()
  };
  // Where the portrait's left-section boundary runs, as (u, v) offsets from the CD center in units of the CD radius.
  // These two points are the black dividing line in your design; the portrait is cut along it, along the CD curve and around the hole.
  const DIVIDER = { top: [-.42, .87], bottom: [-.25, .29] }, HOLE = .3;
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pad2 = n => String(n).padStart(2, "0");
  const CHEV = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  let idx = 0, busy = false, rot = 0;
  let current = null, stale = [], cleanTimer = 0;       // `current` = the visible slide; `stale` = hidden old slides waiting to be removed
  const sess = SiteAudio.session(), audio = sess.el;    // shared audio (js/audio.js): releases and the other screens use the same element
  let selected = null, unavail = false;                 // selected release { a: artist index, r: release index }

  const root = document.createElement("section");
  root.className = "screen screen--artists";
  root.setAttribute("aria-label", "Artist spotlight");
  root.innerHTML = `
    <div class="sp-disc"><div class="sp-tex"></div></div>
    <div class="sp-slides"></div>
    <button class="sp-arrow sp-prev" type="button" aria-label="Previous artist">${CHEV("M15 3L6 12l9 9")}</button>
    <button class="sp-arrow sp-next" type="button" aria-label="Next artist">${CHEV("M9 3l9 9-9 9")}</button>
    <p class="sr-only" aria-live="polite"></p>`;
  const q = sel => root.querySelector(sel), slides = q(".sp-slides"), tex = q(".sp-tex"), prev = q(".sp-prev"), next = q(".sp-next"), live = q("[aria-live]");

  function slideHTML(i) {
    const a = ARTIST_SPOTLIGHTS[i], name = esc(a.name);
    const rel = a.releases.slice(0, 3).map((r, k) => {
      const inner = `<span class="sp-cover"><img src="${esc(r.cover || "")}" alt="" onerror="this.style.opacity=0"></span><span class="sp-rel__text"><strong>${esc(r.title)}</strong><span class="sp-rel__meta" data-meta="${esc(r.meta)}">${esc(r.meta)}</span></span>`;
      // The whole item (cover + text) is one button that plays r.audio. An optional link arrow sits beside it.
      return `<li class="sp-rel__li"><button class="sp-rel__item" type="button" data-a="${i}" data-r="${k}" aria-pressed="false" aria-label="Play ${esc(r.title)}">${inner}</button>${r.url ? `<a class="sp-rel__link" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${esc(r.title)} online">&#8599;</a>` : ""}</li>`;
    }).join("");
    // Marquee: two identical groups; the track slides right by exactly one group's width, so the loop never jumps.
    const fs = parseFloat(root.style.getPropertyValue("--fs")) || 90, W = Math.max(root.clientWidth, 1920), len = Math.max(1, a.name.length);
    const count = Math.max(1, Math.ceil(W * 1.1 / ((len * .5 + .35) * fs)));          // generous: a group is always wider than the screen
    const secs = Math.min(140, Math.max(20, count * (len * .66 + .35) * fs / MARQUEE_PX_PER_SEC));
    const group = hide => `<span class="sp-name__group"${hide ? ' aria-hidden="true"' : ""}>${Array.from({ length: count }, (_, k) => `<span${!hide && k ? ' aria-hidden="true"' : ""}>${name}</span>`).join("")}</span>`;
    return `
      <h1 class="sp-name" style="--marquee-secs:${secs.toFixed(1)}s"><span class="sp-name__track">${group(false)}${group(true)}</span></h1>
      <div class="sp-meta"><p title="${esc(a.era)}">${esc(a.era)}</p><p title="${esc(a.years)}">${esc(a.years)}</p><p title="${esc(a.hometown)}">${esc(a.hometown)}</p></div>
      <p class="sp-count" aria-hidden="true">${pad2(i + 1)} / ${pad2(N)}</p>
      <div class="sp-portrait"><div class="sp-portrait__box"><img src="${esc(a.portrait || "")}" alt="" style="object-position:${esc(a.portraitFocus || "50% 25%")};transform:translateY(${Number(a.portraitY) || 0}px) rotate(${Number(a.portraitRotate) || 0}deg) scale(${Number(a.portraitZoom) || 1})" onerror="this.style.opacity=0"></div></div>      <section class="sp-releases"><h2 class="sp-h">top releases</h2><ol class="sp-rel">${rel}</ol></section>
      <section class="sp-impact"><h2 class="sp-h">their impact</h2>
        <div class="sp-impact__text" tabindex="0" role="region" aria-label="Their impact: ${name}">${String(a.impact).split(/\n+/).map(t => `<p>${esc(t)}</p>`).join("")}</div></section>`;
  }
  function makeSlide(i) { const el = document.createElement("article"); el.className = "sp-slide"; el.innerHTML = slideHTML(i); return el; }
  function updateUI() {
    prev.disabled = next.disabled = N < 2;                                   // circular: arrows are never disabled when there are 2+ artists
    live.textContent = `Artist ${idx + 1} of ${N}: ${ARTIST_SPOTLIGHTS[idx].name}`;
  }

  // ---------- Keeping old slides alive ----------
  // Browsers send a whole trackpad swipe (and its momentum) to the element that was under the pointer when the swipe began. If that
  // element is deleted mid-swipe, the next swipe is lost until the mouse moves. So an old slide is hidden, not deleted, and only
  // removed once the wheel has been quiet for GESTURE.cleanupMs. This is what makes repeated swipes work with a still pointer.
  function scheduleClean() { clearTimeout(cleanTimer); cleanTimer = setTimeout(() => { stale.splice(0).forEach(n => n.remove()); }, GESTURE.cleanupMs); }
  function retire(out) { out.classList.add("is-stale"); out.inert = true; stale.push(out); while (stale.length > 3) stale.shift().remove(); scheduleClean(); }

  // ---------- Playable top releases (shared audio) ----------
  function syncReleases() {                                // selection glow + playing/unavailable state always mirror the real audio
    const playing = selected && !unavail && !audio.paused;
    root.querySelectorAll(".sp-rel__item").forEach(b => {
      const on = !!selected && +b.dataset.a === selected.a && +b.dataset.r === selected.r;
      b.classList.toggle("is-selected", on); b.classList.toggle("is-playing", on && !!playing); b.classList.toggle("is-unavailable", on && unavail);
      b.setAttribute("aria-pressed", String(on));
      const m = b.querySelector(".sp-rel__meta"); m.textContent = on && unavail ? "Audio file not found" : m.dataset.meta;
    });
  }
  function stopRelease() {                                   // changing artist stops the playing release and clears its selection
    if (!selected) return;
    audio.pause(); try { audio.currentTime = 0; } catch (_) {}
    selected = null; unavail = false; live.textContent = ""; syncReleases();
  }
  function playRelease(a, r) {
    const rel = ARTIST_SPOTLIGHTS[a].releases[r];
    if (selected && selected.a === a && selected.r === r && !unavail) {      // same release again: pause / resume
      if (audio.paused) audio.play().catch(() => { unavail = true; syncReleases(); }); else audio.pause();
      return syncReleases();
    }
    selected = { a, r }; unavail = false;
    audio.pause();                                                           // replaces whatever was playing: songs never overlap
    if (!rel.audio) { unavail = true; live.textContent = "No audio file is set for this release."; return syncReleases(); }
    SiteAudio.setSource(rel.audio);
    audio.play().catch(err => { if (err.name !== "AbortError") { unavail = true; audio.pause(); syncReleases(); } });
    live.textContent = "Playing " + rel.title; syncReleases();
  }
  sess.on("play", syncReleases); sess.on("pause", syncReleases); sess.on("ended", syncReleases);
  sess.on("error", () => { if (selected) { unavail = true; audio.pause(); live.textContent = "Audio file not found for this release."; syncReleases(); } });
  root.addEventListener("click", e => { const b = e.target.closest(".sp-rel__item"); if (b && !b.closest(".sp-slide").inert) playRelease(+b.dataset.a, +b.dataset.r); });

  // ---------- Wipe + CD spin (circular) ----------
  function go(dir) {
    if (busy || N < 2) return;
    stopRelease();
    const to = (idx + dir + N) % N;                                          // wraps: 5 -> 1 and 1 -> 5, the wipe keeps the direction you asked for
    const out = current, inn = makeSlide(to); current = inn;
    idx = to; updateUI();
    out.inert = true; out.setAttribute("aria-hidden", "true");
    if (reduced()) { retire(out); slides.append(inn); syncReleases(); return; }   // reduced motion: instant swap, no spin
    busy = true; inn.inert = true;
    // dir > 0 (next): incoming appears from the RIGHT and the edge moves left. dir < 0: the reverse.
    const hidden = dir > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)", gone = dir > 0 ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)", shown = "inset(0 0 0 0)";
    inn.style.clipPath = hidden; slides.append(inn); syncReleases();
    const opts = { duration: DURATION, easing: "cubic-bezier(.65,0,.35,1)", fill: "both" };   // identical timing = one shared edge
    const a1 = inn.animate([{ clipPath: hidden }, { clipPath: shown }], opts);
    out.animate([{ clipPath: shown }, { clipPath: gone }], opts);
    const from = rot, spin = root.classList.contains("is-narrow") ? 0 : -dir * SPIN_DEG;   // next turns the disc counter-clockwise
    rot += spin;
    if (spin) tex.animate([{ transform: `rotate(${from}deg)` }, { transform: `rotate(${rot}deg)` }], opts);
    a1.onfinish = () => {
      retire(out); inn.getAnimations().forEach(a => a.cancel()); inn.style.clipPath = ""; inn.inert = false;
      tex.getAnimations().forEach(a => a.cancel()); tex.style.transform = `rotate(${rot}deg)`; busy = false;
    };
  }
  prev.addEventListener("click", () => go(-1));
  next.addEventListener("click", () => go(1));

  // ---------- Keyboard: arrows, unless focus is in another interactive control ----------
  const onKey = e => {
    if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.target.closest?.('a[href], input, select, textarea, [contenteditable="true"], [role="slider"], .nav, button:not(.sp-arrow)')) return;
    e.preventDefault(); go(e.key === "ArrowRight" ? 1 : -1);
  };

  // ---------- Trackpad: one artist per gesture (momentum is ignored until the wheel goes quiet) ----------
  const scrollsSideways = el => { for (let n = el; n && n !== root; n = n.parentElement) if (n.scrollWidth > n.clientWidth + 1 && /(auto|scroll)/.test(getComputedStyle(n).overflowX)) return true; return false; };
  let acc = 0, locked = false, quiet = 0;
  root.addEventListener("wheel", e => {
    if (stale.length) scheduleClean();                                       // wheel still active: do not remove old slides yet
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;                   // vertical scrolling is left alone
    if (e.target.closest("input, select, textarea") || scrollsSideways(e.target)) return;   // don't fight other controls
    e.preventDefault();                                                      // also stops the browser's swipe-back gesture
    clearTimeout(quiet); quiet = setTimeout(() => { locked = false; acc = 0; }, GESTURE.wheelQuietMs);
    if (locked) return;
    acc += e.deltaX * (e.deltaMode === 1 ? 16 : 1);
    if (Math.abs(acc) >= GESTURE.wheelThreshold) { locked = true; go(acc > 0 ? 1 : -1); acc = 0; }
  }, { passive: false });

  // ---------- Touch swipe ----------
  let sw = null;
  root.addEventListener("pointerdown", e => { if (e.pointerType === "mouse" || e.target.closest("a, button, input, select, textarea")) return; sw = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId }; });
  root.addEventListener("pointerup", e => {
    if (!sw || e.pointerId !== sw.id) return;
    const dx = e.clientX - sw.x, dy = e.clientY - sw.y, dt = e.timeStamp - sw.t; sw = null;
    const far = Math.abs(dx) >= GESTURE.swipeMinPx, flick = Math.abs(dx) >= GESTURE.swipeFlickPx && dt <= GESTURE.swipeFlickMs;
    if ((far || flick) && Math.abs(dx) > 1.3 * Math.abs(dy)) go(dx < 0 ? 1 : -1);
  });
  root.addEventListener("pointercancel", () => { sw = null; });

  // ---------- Geometry: the CD is a circle centered on the bottom edge; everything scales from its radius (--R) ----------
  function layout() {
    const W = root.clientWidth, H = root.clientHeight || window.innerHeight, narrow = W < 760 || H < 520;
    root.classList.toggle("is-narrow", narrow);
    const fs = narrow ? Math.max(44, Math.min(W * .15, 84)) : Math.max(44, Math.min(H * .125, 118));
    const R = narrow ? 0 : Math.min(H - (fs * .9 + 4), W * .6);
    root.style.setProperty("--fs", fs + "px"); root.style.setProperty("--R", R + "px");
    if (narrow) { root.style.setProperty("--sp-clip", "none"); return; }
    const cx = W / 2, cy = H, Rh = HOLE * R, P = (u, v) => [cx + u * R, cy - v * R];
    // Metadata width: stop before the CD edge (white text must stay on black).
    const mf = Math.min(20, Math.max(15.2, R * .029)), yb = fs * .92 + 10 + 3 * mf * 1.3 + 4, dy = cy - yb;
    const edge = dy >= R ? W * .4 : cx - Math.sqrt(R * R - dy * dy);
    root.style.setProperty("--meta-w", Math.max(150, Math.min(edge - 24, W * .4)) + "px");
    // Portrait section = (inside the CD) ∩ (left of the divider line) − (the hole), cut to the screen.
    const p1 = P(...DIVIDER.top), p2 = P(...DIVIDER.bottom), d = [p2[0] - p1[0], p2[1] - p1[1]];
    const roots = r => { const fx = p1[0] - cx, fy = p1[1] - cy, a = d[0] ** 2 + d[1] ** 2, b = 2 * (fx * d[0] + fy * d[1]), c = fx * fx + fy * fy - r * r, D = b * b - 4 * a * c; if (D < 0) return null; const sq = Math.sqrt(D); return [(-b - sq) / (2 * a), (-b + sq) / (2 * a)]; };
    const ro1 = roots(R), rh = roots(Rh);
    const A = ro1 ? [p1[0] + ro1[0] * d[0], p1[1] + ro1[0] * d[1]] : p1;                           // divider meets the CD edge
    const tB = rh ? Math.min(...rh.filter(t => t > 0)) : 1, B = isFinite(tB) ? [p1[0] + tB * d[0], p1[1] + tB * d[1]] : p2;   // divider meets the hole
    const ang = pt => Math.atan2(cy - pt[1], pt[0] - cx), arc = (r, a0, a1, step) => { const out = [], n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / step)); for (let k = 0; k <= n; k++) { const t = a0 + (a1 - a0) * k / n; out.push([cx + r * Math.cos(t), cy - r * Math.sin(t)]); } return out; };
    const thL = R > cx ? Math.atan2(Math.sqrt(R * R - cx * cx), -cx) : Math.PI, step = Math.PI / 90;
    const pts = [A, ...arc(R, ang(A), thL, step)];
    if (R > cx) pts.push([0, cy]);
    pts.push([cx - Rh, cy], ...arc(Rh, Math.PI, ang(B), step));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys);
    root.style.setProperty("--sp-clip", `path('M${pts.map(p => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L")}Z')`);
    root.style.setProperty("--pt-x", x0 + "px"); root.style.setProperty("--pt-y", y0 + "px");
    root.style.setProperty("--pt-w", Math.max(...xs) - x0 + "px"); root.style.setProperty("--pt-h", Math.max(...ys) - y0 + "px");
  }
  const ro = new ResizeObserver(layout);

  return {
    el: root,
    start() { layout(); current = makeSlide(0); slides.append(current); syncReleases(); updateUI(); ro.observe(root); document.addEventListener("keydown", onKey); },
    destroy() { ro.disconnect(); document.removeEventListener("keydown", onKey); clearTimeout(quiet); clearTimeout(cleanTimer); sess.end(); },
  };
}