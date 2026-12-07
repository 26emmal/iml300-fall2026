// Builds the page and the navigation. You usually don't need to edit this file.
const main = document.getElementById("main");

// ---------- Navigation ----------
// The pink note button is Home. Click once to open the menu; click it again to go home.
const nav = document.createElement("nav");
nav.className = "nav";
nav.setAttribute("aria-label", "Main");
nav.dataset.variant = "center";
nav.dataset.open = "false";
nav.innerHTML = `
  <ul class="nav__pill" id="site-nav" inert>
    ${SCREENS.filter(s => s.route !== "/").map(s => `<li class="nav__item"><a class="nav__link" href="#${s.route}" data-route="${s.route}">${s.label}</a></li>`).join("")}
  </ul>
  <button class="nav__toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Open navigation">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/></svg>
  </button>`;
document.body.appendChild(nav);

const toggle = nav.querySelector(".nav__toggle");
const pill = nav.querySelector(".nav__pill");

function setOpen(open, returnFocus) {
  nav.dataset.open = String(open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Go to home" : "Open navigation");
  toggle.title = open ? "Home" : "";
  pill.inert = !open;
  if (!open && returnFocus) toggle.focus();
}
toggle.addEventListener("click", () => {
  if (nav.dataset.open !== "true") return setOpen(true);
  if (location.hash && location.hash !== "#/") location.hash = "#/";   // second click = home
  setOpen(false);
});
nav.addEventListener("keydown", e => { if (e.key === "Escape") setOpen(false, true); });
document.addEventListener("click", e => { if (!nav.contains(e.target)) setOpen(false); });
pill.addEventListener("click", e => { if (e.target.closest("a")) setOpen(false); });

// ---------- Screens ----------
// Screens with their own script. Each returns { el, start(), destroy() }.
const RENDERERS = { "/": renderHome, "/map": renderMap, "/playlist": renderPlaylist, "/artists": renderArtists, "/about": renderAbout };
let current = null; // the active screen object, so it can clean up when you leave

function show() {
  if (current) { current.destroy(); current = null; }
  const route = location.hash.replace(/^#/, "") || "/";
  const s = SCREENS.find(x => x.route === route) || SCREENS[0];

  if (RENDERERS[s.route]) {
    current = RENDERERS[s.route](s);       // js/home.js, js/map.js, js/playlist.js, js/artists.js, js/about.js
    main.replaceChildren(current.el);
    current.start();
  } else {
    main.innerHTML = `
      <section class="screen">
        <h1 class="screen__title" data-glitch>${s.heading}</h1>
        <div class="placeholder"><strong>Placeholder</strong><p>${s.text}</p></div>
        ${s.cd ? '<div class="cd-shape" aria-hidden="true"></div>' : ""}
      </section>`;
  }

  applyGlitch(main);                      // heading glitch hover (js/effects.js)
  document.body.dataset.theme = s.theme;
  nav.dataset.variant = s.navVariant;
  nav.querySelectorAll(".nav__link").forEach(a => {
    if (a.dataset.route === s.route) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  document.title = s.title + " | " + SITE_NAME;
  window.scrollTo(0, 0);
  main.focus(); // moves keyboard focus to the new screen
}
startClickBurst();                          // pink click burst on every page (js/effects.js)
window.addEventListener("hashchange", show);
show();