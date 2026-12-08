// EDIT HERE: site name, nav labels, and the text on each screen.
// Everything marked PLACEHOLDER is sample text, not final copy.
const SITE_NAME = "Hyperpop";

// route = URL hash, label = nav text, theme = "dark"/"light",
// navVariant = "center" (most screens) or "right" (playlist), cd = show CD shape.
// The pink note button in the nav is Home, so Home has no entry in the pill.
const SCREENS = [
  { route: "/",         label: "Home",     title: "Home",             theme: "dark",  navVariant: "center", cd: false,
    lead: "so what is", heading: "Hyperpop?",
    text: "Hyperpop is an exaggerated, high-energy style of pop music that pushes electronic production, catchy hooks, and genre-blending to extremes. Rather than sticking to strict musical rules, it treats pop tropes as raw material to stretch, distort, and remix. The sound relies on heavily processed vocals, brash synths and distorted bass, glitchy, fast percussion, and genre maximalism and short lengths. Overall, songs explore themes of Internet and Y2K nostalgia, as well as gender fluidity, identity, and self-expression." },
  { route: "/map",      label: "Map",      title: "World map",        theme: "dark",  navVariant: "center", cd: false,
    heading: "Hyperpop gone global",
    text: "PLACEHOLDER: Stage 3 adds the interactive world map and artists by country." },
  { route: "/artists",  label: "Artists",  title: "Top artists",      theme: "dark",  navVariant: "center", cd: true,
    heading: "Top artists",
    text: "Artist spotlights: see ARTIST_SPOTLIGHTS below." },
  { route: "/playlist", label: "Playlist", title: "Build a playlist", theme: "dark",  navVariant: "right",  cd: false,
    heading: "Build a playlist",
    text: "PLACEHOLDER: Stage 5 adds track selection, reordering, removal and playback." },
  { route: "/about",    label: "About",    title: "About this website", theme: "dark", navVariant: "center", cd: false,
    heading: "About this website",
    text: "The About text lives in ABOUT_PAGE at the bottom of this file." },
];

// HOME PLAYER TRACKS. Replace the paths with your own files in assets/.
// If a file is missing, the player says so instead of pretending to play.
// ===== EDITED (this round) =====
// Each track now has a `year` field: the release year shown under the song title and artist.
// I only filled in years that YOUR OWN data.js already states (BIPP 2013, Vroom Vroom 2016, money machine = 1000 gecs 2019).
// The rest are left as "" for you to fill in, e.g. year: "1997". An empty year simply hides that line.
const PLAYER_TRACKS = [
  { title: "Pluto", artist: "Bjork", bpm: 148, year: "1997",   // <-- FILL IN year  (EDITED)
    cover: "assets/images/bjorkpluto.jpg", audio: "assets/audio/bjorkpluto.mp3" },
  { title: "BIPP", artist: "Sophie", bpm: 124, year: "2013",   // (EDITED: year from your SOPHIE entries)
    cover: "assets/images/sophiebipp.jpg", audio: "assets/audio/sophiebipp.mp3" },
  { title: "Vroom Vroom", artist: "Charli xcx", bpm: 151, year: "2016",   // (EDITED: year from your timeline text)
    cover: "assets/images/charlivroom.jpg", audio: "assets/audio/charlixcxvroomvroom.mp3" },
  { title: "money machine", artist: "100 gecs", bpm: 99, year: "2019",   // (EDITED: 1000 gecs, 2019, from your timeline text)
    cover: "assets/images/100gecsmoneymachine.jpg", audio: "assets/audio/100gecsmoneymachine.mp3" },
  { title: "astrid", artist: "glaive", bpm: 170, year: "2020",   // <-- FILL IN year  (EDITED)
    cover: "assets/images/glaiveastrid.jpg", audio: "assets/audio/glaiveastrid.mp3" },
  { title: "iPod Touch", artist: "Ninajirachi", bpm: 138, year: "2025",   // <-- FILL IN year  (EDITED)
    cover: "assets/images/ninajirachiipod.png", audio: "assets/audio/ninajirachiipod.mp3" },
  { title: "MAKGEOLLI BANGER", artist: "Effie", bpm: 139, year: "2025",   // <-- FILL IN year  (EDITED)
    cover: "assets/images/effiemakgeolli.jpg", audio: "assets/audio/effiemakgeolli.mp3" },
];
// ===== end of EDITED section =====

// HOME TIMELINE. Each entry is one dropdown on the home screen. Add, remove or reorder entries freely;
// left/right sides alternate automatically. Everything marked PLACEHOLDER is sample text to replace.
//   label   = text on the pill
//   text    = the description shown when the dropdown opens
//   artists = highlighted artist names, shown as small pills under the description
//   songs   = TWO highlighted songs, shown as two square images side by side under the artist pills:
//               title  = first centered line under the square
//               artist = second centered line under the square
//               cover  = the square image. Put your file in assets/images/ and change the path.
//                        (A gray placeholder square shows until the file exists.)
const TIMELINE = [
  { label: "Pre-2013 (Early Seeds)",
    // The text below was copied from your design reference. Please check it before publishing.
    text: "Internet nightcore edits (sped-up, pitch-shifted tracks), late-1990s/2000s Europop and bubblegum pop, crunkcore, and maximalist UK electronic/club sound design set up pitch-shifted vocals and synthetic excess.",
    artists: ["Bjork", "Ke$ha", "M.I.A"],   // <-- FILL IN: highlighted artists for this period
    songs: [   // <-- FILL IN: exactly two highlighted songs for this period
      { title: "Pluto", artist: "Bjork", cover: "assets/images/bjorkpluto.jpg" },
      { title: "XXXO", artist: "M.I.A", cover: "assets/images/miaxxxo.png" },
    ] },
  { label: "2013–2015 (PC Music & Bubblegum Bass)",
    text: "A. G. Cook launches the London label PC Music in 2013, turning hyper-sweet, artificial pop tropes into an avant-garde art project. SOPHIE releases 'BIPP' (2013) and builds metallic, rubbery sound design.",
    artists: ["SOPHIE", "A. G. Cook", "Hannah Diamond"],   // <-- FILL IN: highlighted artists for this period
    songs: [   // <-- FILL IN: exactly two highlighted songs for this period
      { title: "BIPP", artist: "SOPHIE", cover: "assets/images/sophiebipp.jpg" },
      { title: "Beatiful", artist: "A. G. Cook", cover: "assets/images/agcookbeautiful.jpg" },
    ] },
  { label: "2016–2018 (Mainstream Bridge)",
    text: "Charli xcx links up with SOPHIE and A. G. Cook on the Vroom Vroom EP (2016) and Pop 2 (2017), bringing experimental production closer to pop audiences. SOPHIE releases Oil of Every Pearl's Un-Insides (2018).",
    artists: ["Charli xcx"],   // <-- FILL IN: highlighted artists for this period
    songs: [   // <-- FILL IN: exactly two highlighted songs for this period
      { title: "Vroom Vroom", artist: "Charli xcx", cover: "assets/images/charlivroom.jpg" },
      { title: "Faceshopping", artist: "SOPHIE", cover: "assets/images/sophiefaceshopping.jpg" },
    ] },
  { label: "2019 (The Boom)",
    text: "Spotify launches a hyperpop playlist around 2019 as SoundCloud scenes coalesce. 100 gecs drop 1000 gecs (2019), pushing distorted guitars, ska/emo energy, and chaotic pitch shifts to a wide cult audience.",
    artists: ["100 gecs", "Dorian Electra"],   // <-- FILL IN: highlighted artists for this period
    songs: [   // <-- FILL IN: exactly two highlighted songs for this period
      { title: "money machine", artist: "100 gecs", cover: "assets/images/100gecsmoneymachine.jpg" },
      { title: "Flamboyant", artist: "Dorian Electra", cover: "assets/images/dorianelectraflamboyant.jpg" },
    ] },
  { label: "2020–2022 (SoundCloud, Digicore & TikTok)",
    text: "Pandemic-era bedroom and Discord scenes expand into digicore (heavier trap drums, 808s, and emo/rap crossover) while TikTok drives viral hits like ElyOtto's 'SugarCrash!'. ",
    artists: ["glaive", "ericdoa", "midwxst"],   // <-- FILL IN: highlighted artists for this period
    songs: [   // <-- FILL IN: exactly two highlighted songs for this period
      { title: "astrid", artist: "glaive", cover: "assets/images/glaiveastrid.jpg" },
      { title: "2008", artist: "ericdoa", cover: "assets/images/ericdoa2008.jpg" },
    ] },
  { label: "2023–Present (Post-Label Era & Mainstream Absorption)",
    text: "A. G. Cook shifts PC Music from new releases to archival work in 2023, while hyperpop's production DNA blends into mainstream pop, rap, and regional microgenres (like dariacore, hexD, and hyper mandelão). Key milestones: Charli XCX's Brat (2024) and SOPHIE's posthumous self-titled album (2024).",
    artists: ["Ninajirachi", "Jane Remover", "Underscores"],   // <-- FILL IN: highlighted artists for this period
    songs: [   // <-- FILL IN: exactly two highlighted songs for this period
      { title: "iPod Touch", artist: "Ninajirachi", cover: "assets/images/ninajirachiipod.png" },
      { title: "JRJRJR", artist: "Jane Remover", cover: "assets/images/janejrjrjr.jpg" },
    ] },
  { label: "The Future of Hyperpop",
    text: "The next wave of hyperpop artists are releasing tracks that splinter and fuse outward into various genres, ranging from rave & electronic crossover, to post-genre & hyper-personal pop, to underground rap and digicore.",
    artists: ["Effie", "Frost Children", "Tiffany Day"],   // <-- FILL IN: highlighted artists for this period
    songs: [   // <-- FILL IN: exactly two highlighted songs for this period
      { title: "MAKGEOLLI BANGER", artist: "Effie", cover: "assets/images/effiemakgeolli.jpg" },
      { title: "Falling", artist: "Frost Children", cover: "assets/images/frostchildrenfalling.jpg" },
    ] },
];

// MAP DATA. Countries, artist names and cities are filled in. Intros, portraits and featured tracks are PLACEHOLDERS.
// Country: id = ISO numeric code (matches the shapes in js/world-data.js), name = heading shown in the CD panel.
// Artist:  city + lat/lng = where their pin sits. Artists with the SAME city name share ONE pin.
//          Clicking a pin opens the first artist at that city (previous/next then steps through the country's artists).
//          Clicking a country on the map opens that country's artist list.
// To fill in an artist, edit the fields in the A(...) call, or replace it with a full { name, city, ... } object:
//   intro    = FILL IN: one or two sentences about the artist
//   portrait = FILL IN: SMALL square image used in the country's artist list (gray square until the file exists)
//   photo    = FILL IN: LARGE photo for the artist page on the CD (a clearly marked placeholder shows until the file exists).
//              Use a big image (at least 800px wide); smaller images show the placeholder instead of being stretched.
//   photoFocus = where to keep the crop, as "x% y%" (CSS object-position). "50% 30%" favors the upper middle; for a group photo
//              try "50% 35%" or move x to keep the faces you want. Adjust per artist.
//   photoZoom  = zoom into the photo around the focus point: 1 = fit, 1.3 = closer, 0.9 not allowed (keep it 1 or more)
//   track    = FILL IN: featured track { title, info, cover }
const A = (name, city, lat, lng, slug) => ({ name, city, lat, lng,
  intro: `PLACEHOLDER: one or two sentences introducing ${name}.`,
  portrait: `assets/images/artist-${slug}.jpg`,
  photo: `assets/images/photo-${slug}.jpg`, photoFocus: "50% 30%", photoZoom: 1,
  track: { title: "PLACEHOLDER track title", info: "PLACEHOLDER: album, year or other track info.", cover: `assets/images/track-${slug}.jpg` } });
// City coordinates (lat, lng):
const LONDON = ["London", 51.5074, -0.1278], CHICAGO = ["Chicago", 41.8781, -87.6298], STLOUIS = ["St Louis", 38.627, -90.1994],
  ASHEVILLE = ["Asheville, NC", 35.5951, -82.5515], SF = ["San Francisco", 37.7749, -122.4194], TOKYO = ["Tokyo", 35.6762, 139.6503],
  SHANGHAI = ["Shanghai", 31.2304, 121.4737], BEIJING = ["Beijing", 39.9042, 116.4074], MADRID = ["Madrid", 40.4168, -3.7038],
  CENTRAL_COAST = ["Central Coast, New South Wales", -33.4269, 151.3428];
// ===== EDITED (this round): new city markers for Dorian Electra, Frost Children, Effie and kimj =====
const LOS_ANGELES = ["Los Angeles", 34.0522, -118.2437], NYC = ["New York City", 40.7128, -74.006],
  SEOUL = ["Seoul", 37.5665, 126.978], BUSAN = ["Busan", 35.1796, 129.0756];
// ===== end of EDITED section =====
const MAP_COUNTRIES = [
  { id: "826", name: "United Kingdom", artists: [{
  ...A("SOPHIE", ...LONDON, "sophie"),
  intro: 'Sophie Xeon, known as Sophie, was a British music producer, singer-songwriter, and DJ. Her distinctive musical style incorporated experimental sound design, "sugary" synthesised textures, and underground dance elements. She helped pioneer the 2010s hyperpop and bubblegum bass genres.',
  photo: "assets/images/sophie.webp",
  photoFocus: "90% 10%",
  photoZoom: 1.3,
  photoX: -15,
  photoY: 10, 
  track: { title: "Faceshopping", info: "Oil of Every Pearl's Un-Insides, 2018.", cover: `assets/images/sophiefaceshopping.jpg` }
}, 
  {
  ...A("A.G. Cook", ...LONDON, "ag-cook"),
  intro: 'English producer A. G. Cook is widely considered a foundational figure and "godfather" of hyperpop. Through his 2013 record label PC Music, his solo releases, and his work with Charli XCX, he helped turn exaggerated pop tropes, glitchy electronics, and maximalist production into a defining modern sound.',
  photo: "assets/images/agcook.jpg",
  photoFocus: "0% 10%",
  photoZoom: 1,
  photoX: -15,
  photoY: 10, 
  track: { title: "Beautiful", info: "Beautiful, 2013.", cover: `assets/images/agcookbeautiful.jpg` }
  },
   {
  ...A("Charli xcx", ...LONDON, "charli-xcx"),
  intro: 'Charli XCX is widely credited with bringing experimental, PC Music-inspired hyperpop from underground internet spaces into mainstream pop culture.',
  photo: "assets/images/charlixcx.jpg",
  photoFocus: "0% 10%",
  photoZoom: 1,
  photoX: 0,
  photoY: 10, 
  track: { title: "Vroom Vroom", info: "Vroom Vroom, 2016", cover: `assets/images/charlivroom.jpg` }
  }, ] },
  
 { id: "840", name: "United States",  artists: [A("jane remover", ...CHICAGO, "jane-remover"), A("100 gecs", ...STLOUIS, "100-gecs"), A("glaive", ...ASHEVILLE, "glaive"), A("underscores", ...SF, "underscores"), A("Dorian Electra", ...LOS_ANGELES, "dorian-electra"), A("Frost Children", ...NYC, "frost-children")] },
  { id: "392", name: "Japan",          artists: [A("4s4ki", ...TOKYO, "4s4ki"), A("starkids", ...TOKYO, "starkids"), A("Pas tasta", ...TOKYO, "pas-tasta")] },
  { id: "156", name: "China",          artists: [A("Gao Jiafeng", ...SHANGHAI, "gao-jiafeng"), A("Billionhappy", ...SHANGHAI, "billionhappy"), A("Bloodz Boi", ...BEIJING, "bloodz-boi")] },
  { id: "724", name: "Spain",          artists: [A("Putochinomaricón", ...MADRID, "putochinomaricon"), A("Sticky M.A.", ...MADRID, "sticky-ma")] },
  { id: "036", name: "Australia",      artists: [A("Ninajirachi", ...CENTRAL_COAST, "ninajirachi")] },   // one artist: no previous/next controls
  { id: "410", name: "South Korea",    artists: [A("Effie", ...SEOUL, "effie"), A("kimj", ...BUSAN, "kimj")] },
];

// PLAYLIST BUILDER
//   maxTracks  = how many tracks "Your mix" can hold
//   startingMix = ids of tracks already in the mix when the page loads (use [] to start empty)
// ===== EDITED (latest round): maxTracks raised to 5 (was 3, then 4) =====
const PLAYLIST_SETTINGS = { maxTracks: 5, startingMix: ["p1", "p2"] };
// ===== end of EDITED line =====

// PLAYLIST TRACKS: every song you can pick from in the carousel. All values below are PLACEHOLDERS.
//   id     = unique short name (don't repeat; startingMix refers to these)
//   title / artist / bpm / stats = text shown in the carousel, the mix rows and the player
//   cover  = <<< WHERE THE ALBUM COVER GOES >>> Put the image file in the folder  assets/images/  and write its path here.
//            This one image is used in the carousel, in the mix row, and in the big player box. Square images look best.
//            Until the file exists, a gray square shows.
//   audio  = <<< WHERE THE SONG FILE GOES >>> Put the audio file in the folder  assets/audio/  and write its path here.
//            (.mp3 works everywhere.) Until the file exists, the player says "No playable audio found".
const PLAYLIST_TRACKS = [
  { id: "p1", title: "BIPP", artist: "SOPHIE", bpm: 124, stats: "2013",
    cover: "assets/images/sophiebipp.jpg", audio: "assets/audio/sophiebipp.mp3" },
  { id: "p2", title: "Faceshopping", artist: "SOPHIE", bpm: 140, stats: "2018",
    cover: "assets/images/sophiefaceshopping.jpg", audio: "assets/audio/playlist-track-2.mp3" },
  { id: "p3", title: "Beautiful", artist: "A. G. Cook", bpm: 150, stats: "2013",
    cover: "assets/images/agcookbeautiful.jpg", audio: "assets/audio/playlist-track-3.mp3" },
  { id: "p4", title: "Britpop", artist: "A. G. Cook", bpm: 160, stats: "2024",
    cover: "assets/images/britpop.jpg", audio: "assets/audio/playlist-track-4.mp3" },
  { id: "p5", title: "Vroom Vroom", artist: "Charli xcx", bpm: 170, stats: "2016",
    cover: "assets/images/charlivroom.jpg", audio: "assets/audio/charlixcxvroomvroom.mp3" },
  { id: "p6", title: "party 4 u", artist: "Charli xcx", bpm: 180, stats: "2020",
    cover: "assets/images/party4u.jpeg", audio: "assets/audio/playlist-track-6.mp3" },
  { id: "p7", title: "Unlock it (Lock It)", artist: "Charli xcx", bpm: 190, stats: "2017",
    cover: "assets/images/unlockit.jpeg", audio: "assets/audio/playlist-track-7.mp3" },
  { id: "p8", title: "money machine", artist: "100 Gecs", bpm: 99, stats: "2019",
    cover: "assets/images/100gecsmoneymachine.jpg", audio: "assets/audio/100gecsmoneymachine.mp3" },
  { id: "p9", title: "Flamboyant", artist: "Dorian Electra", bpm: 102, stats: "2019",
    cover: "assets/images/dorianelectraflamboyant.jpg", audio: "assets/audio/playlist-track-7.mp3" },
  { id: "p10", title: "astrid", artist: "glaive", bpm: 170, stats: "2020",
    cover: "assets/images/glaiveastrid.jpg", audio: "assets/audio/glaiveastrid.mp3" },
  { id: "p11", title: "iPod Touch", artist: "Ninajirachi", bpm: 138, stats: "2025",
    cover: "assets/images/ninajirachiipod.png", audio: "assets/audio/ninajirachiipod.mp3" },
  { id: "p12", title: "JRJRJR", artist: "Jane Remover", bpm: 153, stats: "2025",
    cover: "assets/images/janejrjrjr.jpg", audio: "assets/audio/playlist-track-7.mp3" },
  { id: "p13", title: "MAKGEOLLI BANGER", artist: "Effie", bpm: 139, stats: "2025",
    cover: "assets/images/effiemakgeolli.jpg", audio: "assets/audio/effiemakgeolli.mp3" },
  { id: "p13", title: "Do It", artist: "Underscores", bpm: 124, stats: "2026",
    cover: "assets/images/ualbum.jpg", audio: "assets/audio/playlist-track-7.mp3" },
  { id: "p13", title: "AMERICAN GIRL", artist: "Tiffany Day", bpm: 132, stats: "2026",
    cover: "assets/images/tiffanyday.jpeg", audio: "assets/audio/playlist-track-7.mp3" },
];

const ARTIST_SPOTLIGHTS = [
  { name: "SOPHIE", era: "2013–2015 (PC Music & Bubblegum Bass)", years: "Active since 2008", hometown: "London, England",
    portrait: "assets/images/sophie.webp", portraitFocus: "70% 50%",
    impact: "SOPHIE was a foundational pioneer of hyperpop who reshaped modern pop and electronic music through maximalist sound design, tactile synthetic textures, and fearless artistic expression. SOPHIE treated synthetic sound like physical material—shaping textures that evoked latex, metal, plastic, elastic, and popping bubbles. SOPHIE fused underground club and electronic styles with bubblegum and dance-pop sensibility, proving avant-garde production could drive mainstream hooks.",
    releases: [
      { title: "BIPP", meta: "'Product', 2013", cover: "assets/images/sophiebipp.jpg", audio: "assets/audio/sophiebipp.mp3", url: "" },
      { title: "Faceshopping", meta: "'Oil of Every Pearl's Un-Insides', 2018", cover: "assets/images/sophiefaceshopping.jpg", audio: "assets/audio/spotlight-1-release-2.mp3", url: "" },
      { title: "It's Okay To Cry", meta: "'Oil of Every Pearl's Un-Insides', 2018", cover: "assets/images/sophiefaceshopping.jpg", audio: "assets/audio/spotlight-1-release-3.mp3", url: "" },
    ] },
  { name: "A.G. Cook", era: "2013–2015 (PC Music & Bubblegum Bass)", years: "Active since 2011", hometown: "London, England",
    portrait: "assets/images/agcook.jpg", portraitFocus: "25% 150%",
    impact: "A. G. Cook is widely regarded as a foundational architect and 'godfather' of hyperpop, primarily through his 2013 launch of the PC Music label and his extensive production work with Charli XCX. His exaggerated, glossy, and high-energy approach to pop tropes—initially dubbed 'bubblegum bass'—helped establish the core sound and aesthetic of the genre.",
    releases: [
      { title: "Beautiful", meta: "'Beautiful', 2013", cover: "assets/images/agcookbeautiful.jpg", audio: "assets/audio/spotlight-2-release-1.mp3", url: "" },
      { title: "2021", meta: "'7G', 2020", cover: "assets/images/7g.jpg", audio: "assets/audio/spotlight-2-release-2.mp3", url: "" },
      { title: "Britpop", meta: "'Britpop', 2024", cover: "assets/images/britpop.jpg", audio: "assets/audio/spotlight-2-release-3.mp3", url: "" },
    ] },
  { name: "Charli xcx", era: "2016–2018 (Mainstream Bridge)", years: "Active since 2008", hometown: "London, England",
    portrait: "assets/images/charlixcx.jpg", portraitFocus: "50% 50%",
    impact: "Charli XCX helped pioneer, shape, and mainstream hyperpop by pairing experimental PC Music production with catchy pop songwriting and underground collaborations. Her 2017 mixtape Pop 2 brought maximalist synths, pitched/Auto-Tune-treated vocals, and chaotic arrangements to wider audiences despite label pushback. Across her mixtapes, albums, and features (such as 100 gecs' 'Ringtone' remix), she spotlighted emerging and queer electronic/hyperpop artists, helping build a tight-knit community.",
    releases: [
      { title: "Vroom Vroom", meta: "'Vroom Vroom', 2016", cover: "assets/images/charlivroom.jpg", audio: "assets/audio/charlixcxvroomvroom.mp3", url: "" },
      { title: "Unlock it (Lock It)", meta: "'Pop 2', 2017", cover: "assets/images/unlockit.jpeg", audio: "assets/audio/spotlight-3-release-2.mp3", url: "" },
      { title: "party 4 u", meta: "'How I'm Feeling Now', 2020", cover: "assets/images/party4u.jpeg", audio: "assets/audio/spotlight-3-release-3.mp3", url: "" },
    ] },
  { name: "100 gecs", era: "2019 (The Boom)", years: "Active since 2016", hometown: "St. Louis, USA",
    portrait: "assets/images/100gecs2.jpg", portraitFocus: "50% 0%", portraitY: 30, portraitRotate:-20,
    impact: " (Laura Les and Dylan Brady) reshaped hyperpop by turning chaotic, internet-native sound collages and heavy vocal processing into a defining mainstream reference point. Starting with their 2019 debut 1000 gecs and continuing through 10,000 gecs, the duo pushed the genre past sleek pop polish toward maximalist abrasion, irony, and cross-genre collisions.  Their playful embrace of intentional absurdity and meme culture encouraged artists and listeners to treat clashing genres and raw digital textures as expressive rather than flawed.",
    releases: [
      { title: "money machine", meta: "'1000 Gecs', 2019X", cover: "assets/images/100gecsmoneymachine.jpg", audio: "assets/audio/spotlight-4-release-1.mp3", url: "" },
      { title: "745 sticky", meta: "'1000 Gecs', 2019", cover: "assets/images/100gecsmoneymachine.jpg", audio: "assets/audio/spotlight-4-release-2.mp3", url: "" },
      { title: "Hollywood Baby", meta: "'10,000 Gecs', 2023", cover: "assets/images/10000gecs.jpg", audio: "assets/audio/spotlight-4-release-3.mp3", url: "" },
    ] },
  { name: "Underscores", era: "2023–Present (Mainstream Absorption)", years: "Active since 2013", hometown: "San Francisco, USA",
    portrait: "assets/images/underscores.webp", portraitFocus: "50% 25%",
    impact: "Underscores (April Harper Grey) has expanded hyperpop by blending its frenetic, maximalist production with rock, folk, dubstep, and tight pop songwriting. Rather than staying confined to internet niche tropes, she helped push hyperpop-adjacent sounds toward broader pop and electronic audiences.  Her third album paired hook-heavy pop songwriting and liminal consumer themes with EDM, electropop, and chop-and-change sensory overload, earning her a Grammy nomination for the single 'Music'.",
    releases: [
      { title: "Music", meta: "'U', 2026", cover: "assets/images/ualbum.jpg", audio: "assets/audio/spotlight-5-release-1.mp3", url: "" },
      { title: "Do It", meta: "'U', 2026", cover: "assets/images/ualbum.jpg", audio: "assets/audio/spotlight-5-release-2.mp3", url: "" },
      { title: "Locals (Girls like us)", meta: "'Wallsocket', 2023", cover: "assets/images/locals.jpg", audio: "assets/audio/spotlight-5-release-3.mp3", url: "" },
    ] },
];

// ABOUT PAGE. Edit the paragraph and the carousel covers here.
//   text   = the paragraph above the carousel (draft copy, about 170 words: please rewrite it in your own words)
//   covers = the album-cover squares that scroll across the page. Each needs:
//              src = <<< WHERE EACH COVER IMAGE GOES >>> image file in assets/images/ (gray square until the file exists)
//              alt = short description for screen readers, e.g. "Cover of <album title>"
//            Add or remove entries freely; the row repeats seamlessly however many you list.
const ABOUT_PAGE = {
  text: "This website was created by Emma Li for the IML 300 Fall 2026 course." +
  "Hyperpop is a loud, playful and always-changing corner of pop music, and this website is a place to explore it. " +
    "Start on the home page, where an interactive timeline walks through different periods of hyperpop history, with highlighted artists and songs for each one. " +
    "Open the map to see where artists are based around the world: choose a pin to meet an artist from a particular city, or choose a country to browse everyone placed there. " +
    "The Top Artists page spotlights one artist at a time, showing their era, where they come from, standout releases you can play, and what they mean to the genre. " +
    "Finally, the playlist builder lets you drag songs into a mix of your own, reorder them, and listen as you build. " +
    "Much of the text, imagery and audio you see right now is placeholder content that will be replaced as the project grows, so treat it as a sketch rather than a finished history. " +
    "Take your time, follow whatever catches your ear, and discover something new.",
  covers: [
    { src: "assets/images/sophiefaceshopping.jpg", alt: "Album cover 1 (placeholder)" },
    { src: "assets/images/janejrjrjr.jpg", alt: "Album cover 2 (placeholder)" },
    { src: "assets/images/frostchildrenfalling.jpg", alt: "Album cover 3 (placeholder)" },
    { src: "assets/images/ninajirachiipod.png", alt: "Album cover 4 (placeholder)" },
    { src: "assets/images/dorianelectraflamboyant.jpg", alt: "Album cover 5 (placeholder)" },
    { src: "assets/images/ualbum.jpg", alt: "Album cover 6 (placeholder)" },
  ],
};