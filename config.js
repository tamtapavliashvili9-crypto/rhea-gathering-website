/* =========================================================
   RHEA — site content config
   Edit this file to change dates, lineup, tickets, media.
   ========================================================= */
window.RHEA = {
  // --- Editions (one entry per year → shows in the side timeline) -----
  // current: which year opens by default.
  current: 2027,
  editions: {
    2026: {
      status: "archive",                         // "archive" | "upcoming"
      dates: { en: "24–26 July 2026", ka: "24–26 ივლისი, 2026" },
      place: { en: "Anaklia Island", ka: "ანაკლიის კუნძული" },
      cover: "assets/rhea-logo.svg",   // image, transparent logo (.png/.svg) or .mp4
      lineup: "all",                              // "all" = every artist below, or a list of names
      // Videos: { title, youtube: "https://www.youtube.com/embed/ID" } or { title, src: "assets/x.mp4" }
      //         or { title, link: "https://www.instagram.com/reel/..." } (opens in a new tab)
      videos: [
        { title: "Teaser 2026 — Not every fairytale is fiction", src: "assets/video/teaser-2026.mp4", poster: "assets/video/teaser-2026.jpg" },
        { title: "The closing moment — by Schacke", src: "assets/video/closing-moment-2026.mp4", poster: "assets/video/closing-moment-2026.jpg" }
      ],
      // Photos for the sphere. null = placeholder.
      // "assets/2026/01.jpg" or { src, title, credit: "Photo: @batsodouglas" }
      photos: [null, null, null, null, null, null, null, null]
    },
    2027: {
      status: "upcoming",
      dates: { en: "23–24–25 July 2027", ka: "23–24–25 ივლისი, 2027" },
      place: { en: "Location TBA", ka: "ლოკაცია მალე" },   // hidden for now; was: Saguramo · Former Institute of Space Structures
      cover: "assets/rhea-logo.svg",
      lineup: [],                                 // empty = "Lineup announced soon"
      videos: [],
      photos: []
    }
  },

  // --- General media ---------------------------------------------------
  infoCover: "assets/rhea-logo.svg",   // image for the About page
  brandTile: "assets/rhea-logo.svg",   // RHEA logo used on the RHEA tiles in the sphere

  // --- About page facts (confirm before launch) -------------------------
  organizer: "Veldor Agency",
  contactEmail: null,           // e.g. "info@rhea.ge"

  // --- Links -----------------------------------------------------------
  links: {
    instagram: "https://www.instagram.com/rhea_gathering/",
    facebook: "https://www.facebook.com/1045247528678806",
    volunteer: "https://forms.gle/QGVizcLgJvhpJDZVA",
    vendors: "#",
    community: "https://www.facebook.com/groups/rheacommunity/",   // private Facebook group for info updates
    tktge: "https://tkt.ge/RHEAGATHERING",
    biletebi: "https://bilete.bi/rhea"
  },

  // --- Artists (bios are shared across years) --------------------------------------------
  // tier: 1 = headliner (biggest type), 2 = main, 3 = rest
  // origin: "intl" or "ge"
  artists: [
    { name: "REGAL", photo: "assets/artists/regal-1.jpg", slides: ["assets/artists/regal-1.jpg", "assets/artists/regal-2.jpg"], tier: 1, origin: "intl", from: "KHIDI resident", ig: "regal_music",
      bio: "Over a decade at the forefront of global techno. Powerful, emotionally charged sets blending driving rhythms, hypnotic grooves and genre-crossing energy — from Berghain and RSO to Awakenings and Tomorrowland. Releases on BPitch and Figure; today leads Backspin Records." },
    { name: "TIGERHEAD", photo: "assets/artists/tigerhead-1.jpg", slides: ["assets/artists/tigerhead-1.jpg", "assets/artists/tigerhead-2.jpg"], tier: 1, origin: "intl", from: "Berlin", ig: "tigerheadj",
      bio: "Raw. Unpredictable. Electrifying. From Berghain and Tresor to Awakenings, her sets balance surgical precision with instinctive chaos. DJ, producer, vocalist and founder of 66.CIRCUIT; her HÖR Berlin vinyl set passed 2.5 million views." },
    { name: "SCHACKE", photo: "assets/artists/schacke-1.jpg", slides: ["assets/artists/schacke-1.jpg", "assets/artists/schacke-2.jpg"], tier: 1, origin: "intl", from: "Copenhagen", ig: "schackedelic",
      bio: "A defining voice of contemporary techno and a key figure behind the FAST FORWARD collective. Techno, trance, industrial and rave energy — balancing intensity with emotion. Founder of SACRED INTERFACE." },
    { name: "MAC DECLOS", photo: "assets/artists/mac-declos-1.jpg", slides: ["assets/artists/mac-declos-1.jpg", "assets/artists/mac-declos-2.jpg"], tier: 1, origin: "intl", from: "France", ig: "mac.declos",
      bio: "One of the most exciting names of the new French techno generation. Intense, precise, high-energy sets defined by groove, rhythm and unpredictability. Releases include Cuir En Cage, Endless Cycle and Nothing Stands Still." },

    { name: "KANCHELI", photo: "assets/artists/kancheli-1.jpg", slides: ["assets/artists/kancheli-1.jpg", "assets/artists/kancheli-2.jpg"], tier: 2, origin: "ge", from: "Tbilisi · BASSIANI", ig: "dj_kancheli",
      bio: "Producer, DJ and longtime BASSIANI resident — one of the key figures behind the evolution of Georgia's electronic scene. Trained as a percussionist; co-founder of STARE AT DJ, with releases on Bassiani Records." },
    { name: "HAMATSUKI", photo: "assets/artists/hamatsuki-1.jpg", slides: ["assets/artists/hamatsuki-1.jpg", "assets/artists/hamatsuki-2.jpg"], tier: 2, origin: "ge", from: "Tbilisi · BASSIANI", ig: "hamatsukiii",
      bio: "Known for long-form, genre-transcending sets and extended closing sessions. BASSIANI resident since 2017; releases on Fabric Records, Apnea, Horoom, Further Electronix, Fantastic Planet and his own label UNFORESEEN." },
    { name: "SOPHIE PHARE", photo: "assets/artists/sophie-phare-1.jpg", slides: ["assets/artists/sophie-phare-1.jpg", "assets/artists/sophie-phare-2.jpg"], tier: 2, origin: "ge", from: "Batumi · BASSIANI/HOROOM", ig: "sophie__phare",
      bio: "Born in Batumi's underground basements and classically trained. Every set is an emotional dialogue with the dancefloor — rich melodies, lush vocal textures and hypnotic grooves." },
    { name: "LY SAS", photo: "assets/artists/ly-sas-1.jpg", slides: ["assets/artists/ly-sas-1.jpg", "assets/artists/ly-sas-2.jpg"], tier: 2, origin: "ge", from: "Berlin / Tbilisi", ig: "lysas106",
      bio: "Hypnotic techno, deep ambient textures and immersive synth work. Played BASSIANI/HOROOM, KHIDI, Unfold, Open Ground and RSO; releases on Fiedeltwo, Observant and Different Sound." },
    { name: "SEQTA", photo: "assets/artists/seqta-1.jpg", slides: ["assets/artists/seqta-1.jpg", "assets/artists/seqta-2.jpg"], tier: 2, origin: "ge", from: "Berlin / Tbilisi · TES", ig: "seqta_",
      bio: "Early-2000s progressive trance and techno meets contemporary progressive house and acid. TES CLUB resident and member of Copenhagen's HUTLER TIL BUTLER collective." },
    { name: "VULKANSKI", photo: "assets/artists/vulkanski-1.jpg", slides: ["assets/artists/vulkanski-1.jpg", "assets/artists/vulkanski-2.jpg"], tier: 2, origin: "ge", from: "Tbilisi", ig: "vulkanski",
      bio: "From dark club spaces to Europe's most respected dancefloors — one of the defining voices of Georgia's electronic music scene. He opens the cycle." },
    { name: "GIO SHENGELIA", photo: "assets/artists/gio-shengelia-1.jpg", slides: ["assets/artists/gio-shengelia-1.jpg", "assets/artists/gio-shengelia-2.jpg"], tier: 2, origin: "ge", from: "Tbilisi", ig: "gioshengelia",
      bio: "Shaping Georgia's underground since the early 2000s. Long-standing resident and core member of the 4GB Festival family." },
    { name: "UVÄLL", photo: "assets/artists/uvall-1.jpg", slides: ["assets/artists/uvall-1.jpg", "assets/artists/uvall-2.jpg"], tier: 2, origin: "ge", from: "Tbilisi · FACTION", ig: "uvall__",
      bio: "Deep grooves, hypnotic rhythms and uncompromising energy. Releases on WSNWG, Float, Inguma, Oecus and Canticle; played BASSIANI, Radion, Jasna 1 and FVTVR. Co-founder of FACTION." },

    { name: "SEVDA", photo: "assets/artists/sevda-1.jpg", slides: ["assets/artists/sevda-1.jpg", "assets/artists/sevda-2.jpg"], tier: 3, origin: "ge", ig: "sevda.msc", from: "KIBE Batumi",
      bio: "The progressive trance and house project of Ladouka Ninua (OTHR). Releases on Second Sight and Fantastic Planet." },
    { name: "SCRIPT", photo: "assets/artists/script-1.jpg", slides: ["assets/artists/script-1.jpg", "assets/artists/script-2.jpg"], tier: 3, origin: "ge", ig: "script.ms", from: "Tbilisi · FACTION",
      bio: "Alias of Levan Mkheidze — hypnotic grooves and driving techno. Releases on BCCO, Different Sound and Calosc." },
    { name: "GWÄN", photo: "assets/artists/gwan-1.jpg", slides: ["assets/artists/gwan-1.jpg", "assets/artists/gwan-2.jpg"], tier: 3, origin: "ge", ig: "gwan.msc", from: "Berlin / Tbilisi",
      bio: "Resident of FLUID VISION and co-founder of FACTION TBILISI. Raw. Hypnotic. Unrelenting." },
    { name: "DJ SENSE", photo: "assets/artists/dj-sense-1.jpg", slides: ["assets/artists/dj-sense-1.jpg", "assets/artists/dj-sense-2.jpg"], tier: 3, origin: "ge", ig: "gaxxara", from: "TES CLUB",
      bio: "Founder of U.F.O. and curator of TEARS IN CLUB radio. Sets built on control, tension and precision." },
    { name: "ONIANI", photo: "assets/artists/oniani-1.jpg", slides: ["assets/artists/oniani-1.jpg", "assets/artists/oniani-2.jpg"], tier: 3, origin: "ge", ig: "bekaoniani", from: "Tbilisi Crew",
      bio: "Founder of Georgian Rave Community and Tbilisi Crew. House, progressive, Italo and trance." },
    { name: "GSG", photo: "assets/artists/gsg-1.jpg", slides: ["assets/artists/gsg-1.jpg", "assets/artists/gsg-2.jpg"], tier: 3, origin: "ge", ig: "gsg.music", from: "Tbilisi",
      bio: "God Save Guys — deep and hypnotic techno by Anri Jokharidze." },
    { name: "VFY", photo: "assets/artists/vfy-1.jpg", slides: ["assets/artists/vfy-1.jpg", "assets/artists/vfy-2.jpg"], tier: 3, origin: "ge", ig: "visionfromyesterday", from: "KIBE Batumi",
      bio: "Vision From Yesterday — the melodic trance, progressive and breakbeat side of Tobako Tween." },
    { name: "ZAPA", photo: "assets/artists/zapa-1.jpg", slides: ["assets/artists/zapa-1.jpg", "assets/artists/zapa-2.jpg"], tier: 3, origin: "ge", ig: "djzapa_greenmood", from: "BUDE",
      bio: "Two decades in the scene; co-founder, resident and promoter of BUDE since 2011." },
    { name: "KANKO", photo: "assets/artists/kanko-1.jpg", slides: ["assets/artists/kanko-1.jpg", "assets/artists/kanko-2.jpg"], tier: 3, origin: "ge", ig: "kanko.msc", from: "MAKERSPACE",
      bio: "Italo body, Italo disco, trance, house and EBM rooted in the spirit of the '80s and '90s." },
    { name: "MEMOTECH", photo: "assets/artists/memotech-1.jpg", slides: ["assets/artists/memotech-1.jpg", "assets/artists/memotech-2.jpg"], tier: 3, origin: "ge", ig: "memotech._.l", from: "LEFT BANK · .CLIME",
      bio: "Groovy trance, progressive gems, breakbeat and electro." },
    { name: "GENERALI MINERALI", photo: "assets/artists/generali-minerali-1.jpg", slides: ["assets/artists/generali-minerali-1.jpg", "assets/artists/generali-minerali-2.jpg"], tier: 3, origin: "ge", ig: "generali_minerali", from: "TES CLUB",
      bio: "Between electro and techno. Bold. Playful. Uncompromising." },
    { name: "DALI", photo: "assets/artists/dali-1.jpg", slides: ["assets/artists/dali-1.jpg", "assets/artists/dali-2.jpg"], tier: 3, origin: "ge", ig: "_dali_________", from: "LEFT BANK",
      bio: "DJ, producer and LEFT BANK resident, active in Tbilisi's dance music scene since 2014. Known for diverse selections and a distinctive approach to dancefloor storytelling." },
    { name: "DADU", photo: "assets/artists/dadu-1.jpg", slides: ["assets/artists/dadu-1.jpg", "assets/artists/dadu-2.jpg"], tier: 3, origin: "ge", ig: "dadujanelidze", from: "Tbilisi",
      bio: "DADU (David Janelidze) blends progressive trance, house and acid into energetic, emotionally engaging sets built on melodic atmospheres and driving grooves." },
    { name: "JAX", photo: "assets/artists/jax-1.jpg", slides: ["assets/artists/jax-1.jpg", "assets/artists/jax-2.jpg"], tier: 3, origin: "ge", ig: "jax.msc___", from: "Tbilisi",
      bio: "DJ and producer bridging the roots of trance with a forward-thinking approach — progressive, psychedelic and Goa influences in hypnotic journeys." },
    { name: "LI SHOU", photo: "assets/artists/li-shou-1.jpg", slides: ["assets/artists/li-shou-1.jpg", "assets/artists/li-shou-2.jpg"], tier: 3, origin: "ge", ig: "shotaormotsadze", from: "ALBTRAUM",
      bio: "Founder of the ALBTRAUM movement. Deep house, dub house and groove-driven rhythms with hypnotic breakbeat influences." },
    { name: "OBRI", photo: "assets/artists/obri-1.jpg", slides: ["assets/artists/obri-1.jpg", "assets/artists/obri-2.jpg"], tier: 3, origin: "ge", ig: "obritech", from: "TREEBAL · TRYGONFAM",
      bio: "Tbilisi-based DJ and producer at the intersection of psytrance, psytechno and hypnotic techno. Active since the mid-2000s; member of TREEBAL and co-founder of TRYGONFAM." },
    { name: "LASHA", photo: "assets/artists/lasha-1.jpg", slides: ["assets/artists/lasha-1.jpg", "assets/artists/lasha-2.jpg"], tier: 3, origin: "ge", ig: "lasha_natroshvili", from: "MAKERSPACE",
      bio: "Founder and core member of MAKERSPACE. Reads the room and shapes its energy in real time, moving between house, minimal house and tech house." },
    { name: "YAMOC", photo: "assets/artists/yamoc-1.jpg", slides: ["assets/artists/yamoc-1.jpg", "assets/artists/yamoc-2.jpg"], tier: 3, origin: "ge", ig: "yamoc__", from: "Tbilisi",
      bio: "DJ, producer and vinyl collector moving between progressive trance, progressive house and selected breakbeat." },
    { name: "COMETHISFAR", photo: "assets/artists/comethisfar-1.jpg", slides: ["assets/artists/comethisfar-1.jpg", "assets/artists/comethisfar-2.jpg"], tier: 3, origin: "ge", ig: "comethisfar", from: "Tbilisi",
      bio: "A techno devotee focused on the raw energy of late-1990s scenes. Plays exclusively on vinyl — from playful and rhythmic to intense, hypnotic techno." }
  ],

  // --- Tickets (PLACEHOLDER prices — set real ones) --------------------
  currency: "₾",
  maxPerPerson: 4,
  // false = prices are shown but online buying is closed (button reads "Soon").
  // Set to true once the bank payment + face-control backend is live.
  salesOpen: false,

  // --- Gate / door staff app (door.html) --------------------------------
  capacity: 7000,                          // max guests on site per day
  // A Day Pass is valid only on its own day, until 00:00.
  festivalDays: [
    { id: "fri", date: "2027-07-23", ka: "პარასკევი · 23 ივლისი", color: "#e0b04a" },
    { id: "sat", date: "2027-07-24", ka: "შაბათი · 24 ივლისი",   color: "#5aa9e6" },
    { id: "sun", date: "2027-07-25", ka: "კვირა · 25 ივლისი",    color: "#d46ab0" }
  ],
  inviteCategories: ["არტისტი", "არტისტის +1", "პრესა", "პარტნიორი", "სტაფი", "მეგობარი"],
  // who can invite, and how many guests each may add
  inviters: [
    { name: "RHEA team", limit: 120 },
    { name: "Veldor Agency", limit: 50 },
    { name: "არტისტები", limit: 60 },
    { name: "პარტნიორები", limit: 40 }
  ],
  doorStaff: ["მოლარე 1", "მოლარე 2", "Face control 1", "Face control 2", "დაცვა · შესასვლელი", "მენეჯერი"],

  // --- Bars (bar.html demo · PLACEHOLDER prices & costs) ---------------
  bar: {
    bars: [
      { id: "b1", name: "ბარი 1", color: "#e0b04a" },
      { id: "b2", name: "ბარი 2", color: "#5aa9e6" },
      { id: "b3", name: "ბარი 3", color: "#d46ab0" },
      { id: "b4", name: "ბარი 4", color: "#7cc58a" } ],
    float: 200,                       // change money in each drawer at day start
    // stock: unit = sealed can/bottle counted by piece; ml = spirit/wine bottle,
    // counted as full sealed bottles + opened bottles weighed (grams).
    stock: [
      { id: "beer",   name: "ლუდი 0.5 ქილა",   type: "unit", cost: 2.6, case: 24 },
      { id: "cider",  name: "სიდრი ქილა",      type: "unit", cost: 3.2, case: 24 },
      { id: "energy", name: "ენერგეტიკი ქილა", type: "unit", cost: 2.2, case: 24 },
      { id: "tonic",  name: "ტონიკი ქილა",     type: "unit", cost: 1.4, case: 24 },
      { id: "cola",   name: "კოლა ქილა",       type: "unit", cost: 1.3, case: 24 },
      { id: "water",  name: "წყალი 0.5",       type: "unit", cost: 0.6, case: 12 },
      { id: "lemon",  name: "ლიმონათი",        type: "unit", cost: 1.2, case: 12 },
      { id: "gin",    name: "ჯინი 0.7",   type: "ml", size: 700, cost: 48, empty: 520, full: 1185 },
      { id: "vodka",  name: "არაყი 0.7",  type: "ml", size: 700, cost: 30, empty: 500, full: 1165 },
      { id: "whisky", name: "ვისკი 0.7",  type: "ml", size: 700, cost: 55, empty: 540, full: 1205 },
      { id: "wine",   name: "ღვინო 0.75", type: "ml", size: 750, cost: 14, empty: 480, full: 1230 } ],
    // icon = emoji sticker; add img: "assets/bar/xxx.png" to show a real logo instead
    menu: [
      { id: "beer",  name: "ლუდი", icon: "🍺", color: "#e0b04a",              price: 10, uses: { beer: 1 } },
      { id: "cider", name: "სიდრი", icon: "🍏", color: "#8cc152",             price: 12, uses: { cider: 1 } },
      { id: "gt",    name: "ჯინ-ტონიკი", icon: "🍸", color: "#5aa9e6",        price: 16, uses: { gin: 50, tonic: 1 } },
      { id: "wc",    name: "ვისკი-კოლა", icon: "🥃", color: "#b5651d",        price: 16, uses: { whisky: 50, cola: 1 } },
      { id: "ve",    name: "არაყი-ენერგეტიკი", icon: "⚡", color: "#d46ab0",  price: 16, uses: { vodka: 50, energy: 1 } },
      { id: "shot",  name: "შოტი", icon: "🔥", color: "#e06c66",              price: 8,  uses: { vodka: 40 } },
      { id: "wine",  name: "ღვინო ჭიქა", icon: "🍷", color: "#9b2d4a",        price: 10, uses: { wine: 150 } },
      { id: "energy",name: "ენერგეტიკი", icon: "🔋", color: "#7c5ce0",        price: 8,  uses: { energy: 1 } },
      { id: "lemon", name: "ლიმონათი", icon: "🍋", color: "#f2d33c",          price: 6,  uses: { lemon: 1 } },
      { id: "water", name: "წყალი", icon: "💧", color: "#4fc3f7",             price: 4,  uses: { water: 1 } } ],
    comps: [ { id: "artist", name: "🎤 არტისტი", limit: 40 },
             { id: "staff",  name: "👕 სტაფი",   limit: 40 },
             { id: "broken", name: "💥 გატყდა",   limit: 15 } ]   // limit = per bar per day
  },

  showPrices: false,   // false = prices hidden on the site ("Price TBA"); set true once prices are final
  tiers: [
    // Prices = RHEA 2026 (from Instagram). Update for 2027.
    // status: "on" (can apply) · "soon" · "soldout" · "door" (only at the gate, no online sale)
    { id: "early", name: { en: "Early Bird", ka: "Early Bird" }, status: "on",
      note: { en: "Limited quantity", ka: "შეზღუდული რაოდენობა" },
      passes: [ { id: "full", name: { en: "Full Pass · 3 days", ka: "სრული პასი · 3 დღე" }, price: 90 } ] },
    { id: "b1", name: { en: "I Basket", ka: "I კალათა" }, status: "soon",
      note: { en: "Opens after Early Bird sells out", ka: "იხსნება Early Bird-ის ამოწურვის შემდეგ" },
      passes: [ { id: "full", name: { en: "Full Pass · 3 days", ka: "სრული პასი · 3 დღე" }, price: 120 } ] },
    { id: "b2", name: { en: "II Basket", ka: "II კალათა" }, status: "soon",
      note: { en: "Last online basket", ka: "ბოლო ონლაინ კალათა" },
      passes: [ { id: "full", name: { en: "Full Pass · 3 days", ka: "სრული პასი · 3 დღე" }, price: 160 },
                { id: "day",  name: { en: "Day Pass", ka: "დღის პასი" }, price: 90 } ] },
    { id: "door", name: { en: "Door", ka: "კარზე" }, status: "door",
      note: { en: "Only at the gate, if passes remain", ka: "მხოლოდ შესასვლელთან, თუ პასები დარჩა" },
      passes: [ { id: "full", name: { en: "Full Pass · 3 days", ka: "სრული პასი · 3 დღე" }, price: 200 },
                { id: "day",  name: { en: "Day Pass", ka: "დღის პასი" }, price: 120 } ] }
  ]
};
