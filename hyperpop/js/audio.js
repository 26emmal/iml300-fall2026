// SHARED AUDIO: the whole site plays through ONE <audio> element, so two songs can never play at once
// (homepage player, playlist player and the artist-spotlight releases all use it).
//   const sess = SiteAudio.session();   // at the start of a screen
//   sess.on("play", fn);                // listen to the shared element (listeners are removed automatically)
//   sess.el                             // the shared <audio> element
//   sess.end();                         // when leaving the screen: removes listeners, stops and unloads the audio
const SiteAudio = (() => {
  const el = new Audio();
  el.preload = "auto";   // download the whole song so seeking (scrubbing) works even on simple servers
  // SOURCE LOADING. Simple servers (and some Live Previews) cannot serve part of a file, so the browser can't jump to a new
  // position (the bar snaps back to 0:00) and may not know a song's length. So setSource() plays the file straight away, then
  // downloads it once and switches to that in-memory copy at the same spot, where seeking and the length always work.
  // If the download isn't possible (file missing, opened as a plain file), the song just keeps playing from its normal address.
  const blobs = new Map();   // original address -> in-memory address (kept so a song loads instantly the second time)
  let token = 0;
  function setSource(url) {
    const mine = ++token;
    if (blobs.has(url)) { el.src = blobs.get(url); el.load(); return; }
    el.src = url; el.load();
    if (!/^https?:$/.test(location.protocol)) return;
    fetch(url).then(r => { if (!r.ok) throw new Error("missing"); return r.blob(); }).then(b => {
      const u = URL.createObjectURL(b); blobs.set(url, u);
      if (mine !== token) return;                       // another song was chosen meanwhile
      const t = el.currentTime, was = !el.paused;
      el.addEventListener("loadedmetadata", function f() {
        el.removeEventListener("loadedmetadata", f);
        if (mine !== token) return;
        try { if (t > 0.05) el.currentTime = t; } catch (_) {}
        if (was) el.play().catch(() => {});
      });
      el.src = u; el.load();
    }).catch(() => {});
  }
  let ctx = null, analyser = null, state = "idle", reason = "";   // state: idle | ready | unavailable
  return {
    el, setSource,
    session() {
      const offs = [];
      return {
        el,
        on(type, fn) { el.addEventListener(type, fn); offs.push(() => el.removeEventListener(type, fn)); },
        end() { token++; offs.splice(0).forEach(f => f()); el.pause(); el.removeAttribute("src"); el.load(); },
      };
    },
    // Audio analysis for the playlist waveform. Call this from a click/tap handler right before play().
    // The analyser is only connected when the page is served over http(s) from the SAME site as the audio files. Connecting a
    // media element to Web Audio when the file is cross-origin (or opened from a file:// address) would silence it, so in those
    // cases we skip it and playback is untouched; the waveform shows a flat line and `reason` says why.
    analysis() {
      if (state === "idle") {
        try {
          if (!/^https?:$/.test(location.protocol)) throw new Error("it needs the site to run from Live Preview or a web server, not a file.");
          const AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) throw new Error("this browser has no Web Audio support.");
          const src = el.currentSrc || el.src;
          if (src && new URL(src, location.href).origin !== location.origin) throw new Error("the audio file is on a different website.");
          ctx = new AC();
          const source = ctx.createMediaElementSource(el);
          analyser = ctx.createAnalyser(); analyser.fftSize = 1024; analyser.smoothingTimeConstant = 0.55;
          source.connect(analyser); analyser.connect(ctx.destination);
          state = "ready";
        } catch (e) { state = "unavailable"; reason = e.message; }
      }
      if (state === "ready" && ctx.state === "suspended") ctx.resume();
      return { analyser: state === "ready" ? analyser : null, state, reason };
    },
  };
})();