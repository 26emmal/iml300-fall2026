// Home screen: intro, sticky music player, and winding timeline.
// Data comes from js/data.js (SCREENS[0], PLAYER_TRACKS, TIMELINE).
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const TRI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5H21L12 20Z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/></svg>';
const SKIP = (flip) => `<svg viewBox="0 0 48 32" aria-hidden="true"${flip ? ' style="transform:scaleX(-1)"' : ""}><path d="M22 4L4 16L22 28ZM44 4L26 16L44 28Z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>`;

let homeAutoplayDone = false;   // the player auto-starts only the FIRST time the home screen appears after the site loads

function renderHome(s) {
  const root = document.createElement("section");
  root.className = "screen screen--home";
  root.innerHTML = `
    <header class="intro">
      <p class="screen__lead">${esc(s.lead)}</p>
      <h1 class="screen__title" data-glitch>${esc(s.heading)}</h1>
      <p class="intro__text">${esc(s.text)}</p>
    </header>
    <div class="player-sentinel" aria-hidden="true"></div>
    <div class="player" role="group" aria-label="Music player">
      <div class="player__track">
        <span class="player__cover"><img alt=""></span>
        <div><span class="player__title"></span><span class="player__artist"></span><span class="player__year" hidden></span></div>
      </div>
      <div class="player__controls">
        <button class="player__btn" data-act="prev" type="button" aria-label="Previous track">${SKIP(false)}</button>
        <button class="player__btn player__play" data-act="play" type="button" aria-label="Play">
          <svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4.5L8 19.5L19.5 12Z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/></svg>
          <svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true" style="display:none"><path d="M8 5V19M16 5V19" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>
        </button>
        <button class="player__btn" data-act="next" type="button" aria-label="Next track">${SKIP(true)}</button>
      </div>
      <div class="player__meta"><div class="player__bpm"></div><div class="player__time"></div></div>
      <p class="player__status" role="status"></p>
    </div>
    <div class="timeline">
      <svg class="timeline__line" aria-hidden="true">
        <path d=""/>
      </svg>
      <ol class="timeline__list">
        ${TIMELINE.map((t, i) => { const side = i % 2 === 0 ? "right" : "left"; return `
        <li class="timeline__item timeline__item--${side}">
          <article class="entry" data-open="false">
            <button class="entry__head" type="button" aria-expanded="false" aria-controls="entry-${i}" data-side="${side}"><span>${esc(t.label)}</span>${TRI}</button>
            <div class="entry__panel" id="entry-${i}" hidden>
              <p>${esc(t.text)}</p>
              ${(t.artists || []).length ? `<div class="entry__notable"><span class="entry__label">Notable Artists:</span><ul class="entry__artists" role="list" aria-label="Notable artists">${t.artists.map(a => `<li>${esc(a)}</li>`).join("")}</ul></div>` : ""}
              ${(t.songs || []).length ? `<div class="entry__songs">${t.songs.slice(0, 2).map(g => `<figure class="song"><span class="song__cover"><img src="${esc(g.cover || "")}" alt="" onerror="this.style.opacity=0"></span><figcaption><strong>${esc(g.title)}</strong><span>${esc(g.artist)}</span></figcaption></figure>`).join("")}</div>` : ""}
            </div>
          </article>
        </li>`; }).join("")}
      </ol>
    </div>`;

  const q = sel => root.querySelector(sel);
  const observers = [];
  let stopDots = null;   // LED dot-matrix background (js/effects.js)
  const sess = SiteAudio.session(), audio = sess.el;   // shared audio (js/audio.js)

  // ---------- Player (state always mirrors the real <audio> element) ----------
  const playBtn = q(".player__play"), status = q(".player__status"), timeEl = q(".player__time");
  let idx = 0, ready = false;
  const fmt = n => isFinite(n) ? Math.floor(n / 60) + ":" + String(Math.floor(n % 60)).padStart(2, "0") : "--:--";
  const showTime = () => { timeEl.textContent = fmt(audio.currentTime) + " / " + (ready ? fmt(audio.duration) : "--:--"); };
  function setPlaying(on) {
    q(".i-play").style.display = on ? "none" : ""; q(".i-pause").style.display = on ? "" : "none";
    playBtn.setAttribute("aria-label", on ? "Pause" : "Play");
  }
  function setReady(ok, msg) {
    ready = ok;
    playBtn.setAttribute("aria-disabled", String(!ok));
    status.textContent = msg || "";
    showTime();
  }
  function load(i, autoplay) {
    idx = (i + PLAYER_TRACKS.length) % PLAYER_TRACKS.length;
    const t = PLAYER_TRACKS[idx];
    audio.pause(); setPlaying(false); setReady(false, "");
    q(".player__title").textContent = t.title;
    q(".player__artist").textContent = t.artist;
    q(".player__bpm").textContent = t.bpm + " BPM";
    const yr = q(".player__year"); yr.textContent = t.year || ""; yr.hidden = !t.year;   // release year (PLAYER_TRACKS[].year in js/data.js)
    const img = q(".player__cover img");
    img.style.opacity = "0";                            // gray box shows until a real cover loads
    img.onload = () => { img.style.opacity = "1"; };
    img.onerror = () => { img.style.opacity = "0"; };
    img.src = t.cover;
    SiteAudio.setSource(t.audio);
    if (autoplay) tryPlay();
  }
  // PLAYBACK STATE: skipping tracks keeps the state. `wantPlay` means "the player should be playing": it is true on first load,
  // turns false when YOU press pause, and true again when you press play. Next/previous/ended continue playing only if it is true.
  let wantPlay = false, disarm = null;
  function tryPlay() {
    audio.play().catch(err => {
      if (err.name === "NotAllowedError") armFirstGesture();               // browser blocked autoplay: start on the first permitted interaction
      else if (err.name !== "AbortError") setReady(false, status.textContent || "This audio file could not be played.");
    });
  }
  function armFirstGesture() {
    if (disarm) return;
    const evs = ["pointerdown", "pointerup", "keydown", "touchend"];
    const go = e => {
      if (e.target.closest && e.target.closest(".player__btn")) return;      // the player's own buttons handle themselves
      stop(); if (wantPlay && audio.paused) tryPlay();                        // if the browser still refuses (e.g. touch pointerdown), it re-arms
    };
    const stop = () => { evs.forEach(t => window.removeEventListener(t, go, true)); disarm = null; };
    evs.forEach(t => window.addEventListener(t, go, true)); disarm = stop;
  }
  sess.on("loadedmetadata", () => setReady(true, ""));
  sess.on("durationchange", () => showTime());
  sess.on("error", () => setReady(false, "No playable audio found. Add a file at " + PLAYER_TRACKS[idx].audio));
  sess.on("play", () => { setPlaying(true); if (disarm) disarm(); });
  sess.on("pause", () => setPlaying(false));
  sess.on("timeupdate", showTime);
  sess.on("ended", () => load(idx + 1, true));   // a finished song moves on to the next one and keeps playing
  q(".player").addEventListener("click", e => {
    const b = e.target.closest("[data-act]"); if (!b) return;
    if (b.dataset.act === "prev") load(idx - 1, wantPlay || !audio.paused);     // playing stays playing, paused stays paused
    else if (b.dataset.act === "next") load(idx + 1, wantPlay || !audio.paused);
    else if (!ready) { status.textContent = "No playable audio found. Add a file at " + PLAYER_TRACKS[idx].audio; wantPlay = true; }
    else if (audio.paused) { wantPlay = true; audio.play().catch(() => setReady(false, "This audio file could not be played.")); }
    else { wantPlay = false; audio.pause(); }
  });

  // ---------- Timeline expand/collapse ----------
  q(".timeline__list").addEventListener("click", e => {
    const head = e.target.closest(".entry__head"); if (!head) return;
    const open = head.getAttribute("aria-expanded") !== "true";
    head.setAttribute("aria-expanded", String(open));
    const entry = head.closest(".entry");
    entry.dataset.open = String(open);
    entry.querySelector(".entry__panel").hidden = !open;
    entry.closest(".timeline__item").classList.toggle("is-open", open);
    // the ResizeObserver below redraws the line after the layout changes
  });

  // ---------- Winding line: measured from the real entry positions ----------
  const tl = q(".timeline"), path = q(".timeline__line path");
  const wiggle = createLineWiggle(path, tl);   // gentle wire ripple on hover (js/effects.js)
  function drawLine() {
    const W = tl.clientWidth, H = tl.clientHeight;
    if (!W || !tl.querySelector(".entry__head")) return;
    const w = Math.max(32, Math.min(90, W * 0.07));
    tl.style.setProperty("--spine", w + "px");           // same value the CSS uses for entry placement
    const top = tl.getBoundingClientRect().top;
    const x = { left: W / 2 - w, right: W / 2 + w };
    const pts = [...tl.querySelectorAll(".entry__head")].map(h => {
      const r = h.getBoundingClientRect();
      return { x: x[h.dataset.side], y: r.top - top + r.height / 2 };
    });
    let d = `M${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], m = (a.y + b.y) / 2;
      d += ` C${a.x} ${m} ${b.x} ${m} ${b.x} ${b.y}`;
    }
    const last = pts[pts.length - 1], other = last.x === x.left ? x.right : x.left, tailEnd = H - 20, m = (last.y + tailEnd) / 2;
    d += ` C${last.x} ${m} ${other} ${m} ${other} ${tailEnd}`;  // tail fades out below the last entry
    wiggle.setBase(d);
  }

  // ---------- Sticky state (visual only; sticking itself is pure CSS) ----------
  const ioStick = new IntersectionObserver(([en]) => {
    q(".player").classList.toggle("is-stuck", !en.isIntersecting && en.boundingClientRect.top < 0);
  });
  ioStick.observe(q(".player-sentinel"));
  const ro = new ResizeObserver(drawLine);
  observers.push(ioStick, ro);

  return {
    el: root,
    start() { stopDots = startDotMatrix(root); wantPlay = !homeAutoplayDone; load(0, wantPlay); homeAutoplayDone = true;   // default state: playing (starts on first interaction if the browser blocks autoplay)
       ro.observe(tl); drawLine(); if (document.fonts) document.fonts.ready.then(drawLine); },
    destroy() { if (disarm) disarm(); if (stopDots) stopDots(); wiggle.destroy(); sess.end(); observers.forEach(o => o.disconnect()); },
  };
}