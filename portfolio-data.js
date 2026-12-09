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
  // The little window below the first screen on the home page. Title bar text, then the text inside (\n\n = new paragraph). The pink line in it is ABOUT.intro.
  dragHint: "\u2727 drag the folders around \u2727",   // tiny hint under the top banner on the home page; it fades out after the first drag. "" = no hint
  windowTitle: "about_this_site.txt",
  windowText: "This portfolio is a collection of digital projects I made over the Fall 2026 semester for my IML 300 Creative Web Programming class, including three web projects and five p5.js exercises.\n\nAesthetically, my main inspirations are hyperpop music, y2k styles such as frutiger metro, maximalist websites from the early 2000s, and fandom culture. I kept a consistent visual language throughout, incorporating emoticons and early-internet aesthetics, and pairing neon colors with black.",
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
  { title: "Face",        desc: "The first project, an interactive face made on p5.js, in which I established my signature neon and black color palette.", spotlight: "The first project, an interactive face made on p5.js, in which I established my signature neon and black color palette. \n\nThe face is interactive: Move your mouse around, and its eyes will follow. Click and the face will blink. This was my first time using p5.js, and figuring out how to resize the shapes was a learning curve.", thumb: "assets/ex-face.jpg",        url: "https://editor.p5js.org/emmali-maroon/full/vf0ZjXltB" },
  { title: "Brush Tool",  desc: "A drawing tool made of emoticons! I would go on to use the visual motif of emoticons often throughout my projects.", spotlight: "A drawing tool made of emoticons! I would go on to use the visual motif of emoticons often throughout my projects. \n\nFollow the instructions that initially appear, and have fun drawing! I decided to add a trembling hover mode effect to add some more interactivity and movement to the piece.", thumb: "assets/ex-brush-tool.jpg",  url: "https://editor.p5js.org/emmali-maroon/full/6o1qvIqEo" },
  { title: "For Loops",   desc: "Maintaining the neon blue color palette, I created this dynamic, interactive pattern using iterative for loops.", spotlight: "Maintaining the neon blue color palette, I created this dynamic, interactive pattern using iterative for loops. \n\nI was trying to go for a flowing texture, similar to flowing fur or scales.", thumb: "assets/ex-for-loops.jpg",   url: "https://editor.p5js.org/emmali-maroon/full/IKA5WsC-u" },
  { title: "Music Video", desc: "A 30-second lyric video I made for 'Music' by Underscores. I kept it bright and fast-paced to match the song.", spotlight: "A 30-second lyric video I made for 'Music' by Underscores. I kept it bright and fast-paced to match the song. \n\nThe visuals were inspired by the medium of the music itself. The intro features equalizer bars. In creating the strobe lights featured later on in the animation, I was inspired by the music video for the song, which features a strobing grid of LED lights behind the singer.", thumb: "assets/ex-music-video.jpg", url: "https://editor.p5js.org/emmali-maroon/full/YaBuj3hgQ" },
  { title: "Creative Tool",  desc: "A text tool I made, in which users can alter the text and make it move in various ways.", spotlight: "A text tool I made, in which users can alter the text and make it move in various ways.", thumb: "assets/ex-5.jpg", url: "https://editor.p5js.org/emmali-maroon/full/nB1WwhKc_" },   // <<< FILL IN >>> title too
];

// ABOUT PAGE
const ABOUT = {
  intro: "I'm Emma, a Media Arts student @ USC SCA.",
  text: "This portfolio is a collection of digital projects I made over the Fall 2026 semester for my IML 300 Creative Web Programming class, including three web projects and five p5.js exercises. I kept a consistent visual language throughout my projects, incorporating emoticons and early-internet aesthetics, drawing inspiration from music, and pairing neon colors with black.",
  links: [ { label: "view Pecha Kucha presentation", url: "https://www.canva.com/design/DAHVBkBQDp4/Egci4x4Jxp38kYinKNhBXg/view" } ],
  pechaInfo: "A presentation I created on Maya Man, an artist who creates websites and installations involving technology exploring the concepts of femininity, pop culture, and authenticity online. She also experiments with technology in out-of-the box ways, using generative AI technology to create randomized, striking artworks.",   vibeInfo: "Admittedly, at the very beginning of the course, I struggled to see the use in making these vibe coded projects. The AI output was poor in quality, and I failed to see the purpose. To me, it just seemed like a sloppy shortcut, in which lazily-made websites could be churned out. However, as the course went on, my view on vibecoding shifted, and I began to see it for what it truly is: a tool for creatives like me. Sometimes, when hand-coding a project, my output often could not live up to my initial vision because of the gap between my skill level and what I wanted to make. However, with AI, I could now see my ideas come to life. Though I had initially believed vibe coding to be throwing up one’s hands and allowing the AI to make all of the visual decisions, I realized that what I was doing, directing the AI every step of the way while also staying true to my initial ideas, was also a form of vibe coding. Thus, I began to see vibe coding not as a mundane exercise producing nothing but sloppy, fully-AI generated outputs, but as a tool through which my ideas and designs could be brought to life.",   // <<< FILL IN >>> about 100 words about the vibe coding sites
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