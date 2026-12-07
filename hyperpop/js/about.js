bout// About page: heading, a paragraph, and a slowly scrolling row of album covers. Content: ABOUT_PAGE in js/data.js.
// The covers loop seamlessly (two identical copies of the row, wrapped by exactly one copy's width) and the whole row
// eases to a stop while a cover is hovered or focused, then eases back up to speed.
function renderAbout(s) {
  const SPEED = 36;          // scroll speed, px per second
  const EASE_MS = 350;       // how long it takes to slow down / speed up when hovering
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const covers = ABOUT_PAGE.covers;

  const root = document.createElement("section");
  root.className = "screen screen--about";
  const cell = (c, hidden) => `<div class="about-cover"${hidden ? ' aria-hidden="true" tabindex="-1"' : ` tabindex="0" role="img" aria-label="${esc(c.alt)}"`}><img src="${esc(c.src)}" alt="" onerror="this.style.opacity=0"></div>`;
  root.innerHTML = `
    <h1 class="screen__title about__title" data-glitch>${esc(s.heading)}</h1>
    <p class="about__text">${esc(ABOUT_PAGE.text)}</p>
    <div class="about__rail" role="group" aria-label="Album covers"><div class="about__track"></div></div>`;
  const rail = root.querySelector(".about__rail"), track = root.querySelector(".about__track");

  let stopDots = null, raf = 0, offset = 0, speed = SPEED, last = 0, setW = 0, hover = false, focus = false;
  // Build two identical sets; repeat the covers inside a set until one set is wider than the screen (no empty gap when it loops).
  function build() {
    const need = Math.max(window.innerWidth * 1.3, 600);
    let n = 1, setHTML;
    track.innerHTML = "";
    do {
      setHTML = Array.from({ length: n }, () => covers.map(c => cell(c, false)).join("")).join("");
      track.innerHTML = `<div class="about__set">${setHTML}</div>`;
      n++;
    } while (track.firstElementChild.getBoundingClientRect().width < need && n < 12 && covers.length);
    const first = track.firstElementChild;
    const clone = document.createElement("div"); clone.className = "about__set"; clone.setAttribute("aria-hidden", "true");
    clone.innerHTML = first.innerHTML.replace(/ tabindex="0" role="img" aria-label="[^"]*"/g, ' tabindex="-1"');
    track.append(clone);
    setW = first.getBoundingClientRect().width;
    offset = setW ? offset % setW : 0;
  }
  function frame(now) {
    raf = 0;
    const dt = Math.min(64, now - (last || now)); last = now;
    const target = hover || focus ? 0 : SPEED;
    speed += (target - speed) * (1 - Math.exp(-dt / EASE_MS));            // smooth stop and start
    offset = (offset + speed * dt / 1000) % (setW || 1);
    track.style.transform = `translate3d(${-offset}px,0,0)`;
    raf = requestAnimationFrame(frame);
  }
  const onOver = e => { if (e.target.closest(".about-cover")) hover = true; };
  const onOut = e => { if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest(".about-cover")) hover = false; };
  const onFocusIn = e => { if (e.target.closest(".about-cover")) focus = true; };
  const onFocusOut = () => { focus = false; };
  rail.addEventListener("pointerover", onOver); rail.addEventListener("pointerout", onOut);
  rail.addEventListener("focusin", onFocusIn); rail.addEventListener("focusout", onFocusOut);
  const ro = new ResizeObserver(() => { if (!reduced()) build(); });

  return {
    el: root,
    start() {
      stopDots = startDotMatrix(root);                                    // LED dot grid behind the page (js/effects.js)
      if (reduced()) { root.classList.add("is-static"); track.innerHTML = `<div class="about__set">${covers.map(c => cell(c, false)).join("")}</div>`; return; }   // static, scrollable row
      build(); ro.observe(root); last = 0; raf = requestAnimationFrame(frame);
    },
    destroy() {
      cancelAnimationFrame(raf); ro.disconnect(); if (stopDots) stopDots();
      rail.removeEventListener("pointerover", onOver); rail.removeEventListener("pointerout", onOut);
      rail.removeEventListener("focusin", onFocusIn); rail.removeEventListener("focusout", onFocusOut);
    },
  };
}