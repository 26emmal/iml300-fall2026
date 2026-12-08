// ======================================================================================
//  EDIT HERE: everything on the portfolio site comes from this file.
//  Anything marked  <<< FILL IN >>>  is a placeholder for you to replace.
//  Image files go in  assets/portfolio/  (make that folder next to index.html).
//  If an image file is missing, a plain white placeholder shows instead (nothing breaks).
// ======================================================================================

const SITE = {
  kicker: "PORTFOLIO",          // small cyan word above the name
  name: "EMMA LI",              // big pink name
  // The scrolling line of sparkles/stars. Any keyboard symbols work; it repeats automatically.
  ascii: "°.⋆ ა ɞ ⋆.˚ ✧ ˖ ✦ ·˚ ⋆｡° ✩ ₊˚ ⊹ ♡ ",
};

// THE THREE FOLDERS ON THE HOME SCREEN.
//   papers = the 3 images that fan out of the folder on hover (they are placeholders until you add files)
//            <<< FILL IN >>> paths to images, e.g. "assets/portfolio/folder-projects-1.jpg"
const FOLDERS = [
  { id: "projects",  label: "projects",  href: "#/projects",
    papers: ["assets/folder-projects-1.jpg", "assets/folder-projects-2.jpg", "assets/folder-projects-3.jpg"] },
  { id: "exercises", label: "exercises", href: "#/exercises",
    papers: ["assets/folder-exercises-1.jpg", "assets/folder-exercises-2.jpg", "assets/folder-exercises-3.jpg"] },
  { id: "about",     label: "other",     href: "#/about",
    papers: ["assets/folder-about-1.jpg", "assets/folder-about-2.jpg", "assets/folder-about-3.jpg"] },
];

// YOUR PROJECT WEBSITES (shown as scrolling thumbnails, then on the iPod page).
//   id    = short name used in the address bar (no spaces)
//   title = name shown on the page
//   thumb = <<< FILL IN >>> screenshot image of the project (put it in assets/portfolio/). Wide images (4:3) look best.
//   url   = <<< CHECK >>> where "view project" goes. A folder name ending in "/" opens that folder's index.html.
//           Leave "" and the button shows as a dashed, unclickable pill (hover for "Link coming soon") instead of linking nowhere.
//   desc  = the paragraph. Use \n\n for a new paragraph.
//   links = OPTIONAL extra buttons, e.g. [{ label: "concept", url: "..." }]
const PROJECTS = [
  { id: "music-player", title: "Music Player",
    concept: false,
    thumb: "assets/thumb-music-player.jpg",
    url: "https://editor.p5js.org/emmali-maroon/full/QkumR2Zt-",   // <<< FILL IN >>> e.g. "music-player/"
    desc: "This project is a music player with three mixes of songs that I'm currently enjoying. I tried to keep my project aesthetics consistent by incorporating emoticons, sound effects, and neon colors. I also added dynamism with the moving soundwave graphic."},
  { id: "friendship-simulator", title: "Friendship Simulator",
    thumb: "assets/thumb-friendship-simulator.jpg",
    url: "https://26emmal.github.io/iml300-fall2026/friendship-simulator/index.html",   // <<< CHECK >>> capital letters must match the folder name exactly on GitHub
    desc: "My project is a critique on dark UX patterns made to trick and deceive users, using the framework of a stereotypical \"cute\" anime Otome game. It utilizes the contrasting pink game UI from the otome game with sleek, corporate, uncolored popups typically found on corporate websites, creating a false sense of security through the wholesome aesthetics of the game and catching users off guard.",
    links: [ { label: "concept", url: "https://docs.google.com/document/d/1-7BZbzLXcxOBpqji7-6N6hOPLGiitw6lnBD8m-YOu_0/edit?tab=t.xrs7llpj9ulx" } ] },   // <<< FILL IN >>> url of your concept page (empty = dashed pill)
  { id: "hyperpop", title: "About Hyperpop",
    thumb: "assets/thumb-hyperpop.jpg",
    url: "https://26emmal.github.io/iml300-fall2026/hyperpop/index.html",
    desc: "An interactive guide to hyperpop: a winding timeline of the genre's history, a world map of artists, a spotlight on the most influential names, and a playlist builder where you can drag songs into a mix of your own.",
    links: [ { label: "concept", url: "https://docs.google.com/document/d/11VXN8L6hqW7GKjnjPb5_v0H2EceWi1qdKqhdkF0bJ0E/edit?tab=t.0" } ]},
];

// P5.JS EXERCISES (the "exercises" folder), shown as a grid of cards.
//   title = name on the card          desc  = <<< FILL IN >>> one short sentence
//   thumb = <<< FILL IN >>> screenshot (put it in assets/portfolio/; the gray box on the card until the file exists)
//   url   = <<< FILL IN >>> where "try now" goes (copy from your old index.html). "" shows a dashed, unclickable pill.
// Add or remove entries freely.
const EXERCISES = [
  { title: "Face",        desc: "short description of this exercise (FILL IN)", thumb: "assets/ex-face.jpg",        url: "https://editor.p5js.org/emmali-maroon/full/vf0ZjXltB" },
  { title: "Brush Tool",  desc: "short description of this exercise (FILL IN)", thumb: "assets/ex-brush-tool.jpg",  url: "https://editor.p5js.org/emmali-maroon/full/6o1qvIqEo" },
  { title: "For Loops",   desc: "short description of this exercise (FILL IN)", thumb: "assets/ex-for-loops.jpg",   url: "https://editor.p5js.org/emmali-maroon/full/IKA5WsC-u" },
  { title: "Music Video", desc: "short description of this exercise (FILL IN)", thumb: "assets/ex-music-video.jpg", url: "https://editor.p5js.org/emmali-maroon/full/YaBuj3hgQ" },
  { title: "Exercise 5",  desc: "short description of this exercise (FILL IN)", thumb: "assets/ex-5.jpg",           url: "https://editor.p5js.org/emmali-maroon/full/nB1WwhKc_" },   // <<< FILL IN >>> title too
];

// ABOUT PAGE
const ABOUT = {
  text: "This website is a portfolio containing three projects and four p5.js exercises I made for my IML 300 class. I tried to keep my project aesthetics consistent by incorporating emoticons, sound effects, and neon colors. I also added dynamism with the moving soundwave graphic.",
  links: [ { label: "view Pecha Kucha presentation", url: "https://www.canva.com/design/DAHVBkBQDp4/Egci4x4Jxp38kYinKNhBXg/view" } ],
  pechaInfo: "Your short paragraph about the presentation.",   vibeInfo: "These nine websites were built through vibe coding: describing what I wanted in plain language, then iterating with an AI coding assistant instead of writing every line by hand. Each one started as a quick idea, like a tiny game, a moodboard, or an interactive toy, and grew through rounds of prompting, testing, and tweaking until it felt right. I treated the AI as a collaborator, steering the look, feel, and behavior while learning how the code worked along the way. Click any thumbnail to open the site and explore it yourself. (PLACEHOLDER: replace this paragraph with your own words.)",   // <<< FILL IN >>> about 100 words about the vibe coding sites
  pechaEmbed: "https://www.canva.com/design/DAHVBkBQDp4/Egci4x4Jxp38kYinKNhBXg/view?embed",
};

// <<< PLACEHOLDER TITLE >>> this is the big title at the top of every vibe coding page (it replaces "About" there). Change it!
const VIBE_PAGE_TITLE = "Vibe Coding Websites";
const VIBES = [
  { title: "1: RPG Site", desc: "I prompted claude.ai to make a retro video game-themed guide website for fans of retro RPG fantasy video games, with sections covering topics like leveling, needed items, and more. It utilized a pixellated style and font with its graphics.", thumb: "assets/vibe-1.jpg", url: "vibe/site-1/index.html" },   // <<< FILL IN >>> title, desc, url
  { title: "2: Witchcraft Journal", desc: "I prompted claude.ai to make a voodoo doll / 'Death Note' inspired site where users could make malicious choices and endanger others by entering their information into the site. This concept was inspired by the 'Desktopization of War' reading in which weapon/war interfaces pose the risk of being gamified or desktopified, desensitizing users to the deadliness of these tools and the real deaths that they have caused. My site was meant to serve the same purpose in that real harm could be brought to others with a few simple button clicks or just by entering peoples information into the site. However, Claude's guidelines made the end result into more of a journaling/venting site with a spooky aesthetic.", thumb: "assets/vibe-2.jpg", url: "vibe/site-2/index.html" },
  { title: "3: Site That Ages", desc: "Inspired by Maya Man's websites that constantly update over time, I prompted Claude to create a constantly updating website that erodes/grows old + forms wrinkles, grow moss and plants and gets moldy / rusts over time, just any signs of age. it also constantly updates with messages just talking to itself about mudnane subjects like the weather that type across the screen and layer over each other. also add an option to clean the site by wiping everything blank, but the signs of growth/change will build up again over time", thumb: "assets/vibe-3.jpg", url: "vibe/site-3/index.html" },
  { title: "4: Surveillance", desc: "I prompted claude to create a surveillance site that mimics the instagram formatting, except instead of likes, it shows number of views, and the photo is footage / image capture of the chosen person from the nearest public surveillance camera.", thumb: "assets/vibe-4.jpg", url: "vibe/site-4/index.html" },
  { title: "5: Minorities in Tech", desc: "Inspired by readings about the overlooked/invisible sacrifices made to create tech, I created this site highlighting the contributions of minorities such as people of color, LGBTQ+ individuals and women in the 20th century to the computer hardware and programming technology of today.", thumb: "assets/vibe-5.jpg", url: "vibe/site-5/index.html" },
  { title: "6: Glitchy Site", desc: "Inspired by the Glitch Studies Manifesto, I created this glitchy and broken website using Claude that features moving and glitchy text, glitch effects, and broken links and images. ", thumb: "assets/vibe-6.jpg", url: "vibe/site-6/index.html" },
  { title: "7: Dyslexic PDF Converter", desc: "Inspired by readings about designing websites for accessibility, I created this website using Claude that allows people with dyslexia to upload PDFs and other text items, and the site converts the pdf text into a more readable font and format. The site itself uses more symbols and easy-to-read font to make the process of using the site itself easy. It features clean fonts for increased readability. ", thumb: "assets/vibe-7.jpg", url: "vibe/site-7/index.html" },
  { title: "8: Social Judgments", desc: "Inspired by the reading about racist LAPD algorithms, I asked Claude to generate a website where the user can upload a picture and the site will spit out some generalizations / assumptions / stereotypes about the person based on the image uploaded, as a commentary on appearance based assumptions.", thumb: "assets/vibe-8.jpg", url: "vibe/site-8/index.html" },
  /*{ title: "Vibe Site 9 (PLACEHOLDER)", desc: "Short paragraph about this website (FILL IN)", thumb: "assets/portfolio/vibe-9.jpg", url: "" },*/
];