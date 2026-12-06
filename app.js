/* ================= RHEA — app ================= */
(() => {
const C = window.RHEA;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const YEARS = Object.keys(C.editions).map(Number).sort((a, b) => a - b);
const UPCOMING = YEARS.find(y => C.editions[y].status === "upcoming") ?? YEARS[YEARS.length - 1];
const LAST_ARCHIVE = [...YEARS].reverse().find(y => C.editions[y].status === "archive");
let year = C.editions[C.current] ? C.current : UPCOMING;

/* ---------- i18n ---------- */
const KA = {
  "nav.about":"შესახებ","dock.hint":"გადაათრიე და დაათვალიერე","dock.tickets":"ბილეთები",
  "meta.place":"ანაკლიის კუნძული","nav.tickets":"ბილეთები",
  "h.lineup":"ლაინაპი","h.videos":"ვიდეოები","lineup.soon":"ლაინაპი მალე გამოცხადდება.","videos.soon":"ამ წლის ვიდეოები აქ გამოჩნდება.",
  "tickets.lead":"პერსონალური, ვერიფიცირებული ბილეთები. თითოეული მიბმულია მფლობელზე და იგზავნება დაცული QR კოდით.",
  "about.title":"RHEA-ს შესახებ","about.tag":"კურირებული ელექტრონული შეკრება ბუნებაში.",
  "about.p1":"RHEA არის 48-საათიანი ელექტრონული შეკრება ბუნებაში. ორი სცენა, ერთი უწყვეტი მოგზაურობა — ადგილობრივი და საერთაშორისო არტისტები ენერგიას ერთმანეთს გადასცემენ, დაისიდან განთიადამდე და ისევ. პირველი ციკლი 2026 წელს ანაკლიის კუნძულზე გაიმართა; 2027-ის ლოკაცია მალე გამოცხადდება.",
  "about.p2":"სახელი მომდინარეობს რეასგან — ბერძნული მითოლოგიის ტიტანისგან, ღმერთების დედისგან, დინების, დაბადებისა და მარადიული დაბრუნების ძალისგან. ეს იდეა ყველაფერს განსაზღვრავს: RHEA ცალკეული შოუების ჩამონათვალი კი არა, ერთი ციკლია.",
  "f.h":"საათი","f.s":"სცენა","f.a":"არტისტი 2026-ში","f.g":"სტუმარი",
  "h.cycle":"ენერგიის ციკლი","cycle.lead":"ყველა სეტს თავისი ადგილი აქვს. ყველა გადასვლას — თავისი მიზანი. შაბათ-კვირა ოთხ ფაზას გადის.",
  "p1.t":"გაღვიძება","p1.d":"პარასკევი ღამე. ღრმა, ჰიპნოტური, მოთმინებით.",
  "p2.t":"აღმასვლა","p2.d":"გრუვი მჭიდროვდება, ტემპი იზრდება.",
  "p3.t":"პიკი","p3.d":"ჰედლაინერების დრო ღამის ცის ქვეშ.",
  "p4.t":"განთავისუფლება","p4.d":"მზის ამოსვლა ზღვაზე, შემდეგ დახურვის აუზის აფტერპარტი.",
  "h.place":"ადგილი",
  "c0.t":"2027 · ლოკაცია მალე","c0.d":"ახალი ადგილი მალე გამოცხადდება — თვალი ადევნე RHEA Community-ს.","c00.t":"2026 · ანაკლიის კუნძული","c00.d":"პირველი ციკლი: კუნძული, ზუგდიდის მუნიციპალიტეტი — სადაც მდინარე შავ ზღვას ხვდება.",
  "c5.t":"როგორ მოვხვდე","c5.d":"ტრანსფერები, განთავსება და ჩამოსვლის რჩევები — RHEA Community-ში.",
  "c3.t":"დახურვის აუზის აფტერპარტი","c3.d":"Universe Studio-ში, ჩვენს ოფიციალურ ჰოსპიტალითი პარტნიორთან.",
  "c4.t":"კვება და სასმელი","c4.d":"კურირებული კვების, ყავისა და კოქტეილის კონცეფციები Bar Academy-სთან ერთად.",
  "h.editions":"გამოცემები","h.timetable":"თაიმთეიბლი","_timetable":"თაიმთეიბლი","h.follow":"გამოგვყევი","comm.d":"დახურული Facebook ჯგუფი — ტრანსპორტი, განთავსება და სიახლეები","_community":"საინფორმაციო ჯგუფი","h.join":"შემოგვიერთდი","h.contact":"კონტაქტი და პარტნიორები",
  "j1.t":"მოხალისეები","j1.d":"ორი მულტიპასი, ტრანსპორტი, გამოცდილება კულისებს მიღმა.",
  "j2.t":"კვებისა და სასმელის ვენდორები","j2.d":"Bar Academy-სთან თანამშრომლობით.",
  "j3.t":"RHEA Community","j3.d":"ტრანსპორტი, განთავსება, სიახლეები.",
  "q1":"სად არის RHEA?","a1":"RHEA 2027-ის ლოკაცია მალე გამოცხადდება — თვალი ადევნე RHEA Community-ს. მიმართულებები და ტრანსფერები ბილეთის მფლობელებს ეგზავნებათ.",
  "q2":"ჩემი ბილეთი პერსონალურია?","a2":"დიახ. ყველა ბილეთი გაიცემა სახელობით. შესასვლელთან დოკუმენტი QR კოდთან ერთად მოწმდება.",
  "q3":"შემიძლია ბილეთის გადაცემა?","a3":"სახელის შეცვლა შესაძლებელია ბილეთის ანგარიშიდან გადაცემის ვადამდე.",
  "q4":"არის ასაკობრივი შეზღუდვა?","a4":"RHEA 18+ ღონისძიებაა. შესასვლელთან საჭიროა პირადობის დოკუმენტი.",
  "foot.terms":"წესები და კონფიდენციალურობა",
  "co.demo":"დემო — რეალური გადახდა არ ხდება","co.s1":"შენი ბილეთები","co.qty":"რაოდენობა","co.limit":"მაქსიმუმ 4 ბილეთი ერთ ვერიფიცირებულ პირზე.","co.total":"ჯამი","co.next":"გაგრძელება",
  "co.s2":"ბილეთის მფლობელები","co.s2d":"თითოეული ბილეთი გაიცემა სახელობით. დოკუმენტი შესასვლელთან მოწმდება.",
  "co.email":"ელ-ფოსტა","co.phone":"მობილური (SMS ვერიფიკაცია)","co.terms":"ვეთანხმები წესებს და კონფიდენციალურობის პოლიტიკას","co.sendcode":"კოდის გაგზავნა",
  "co.s3":"დაადასტურე ნომერი","co.s3d":"შეიყვანე 4-ნიშნა კოდი, გაგზავნილი ნომერზე","co.democode":"დემო კოდი:","co.verify":"დადასტურება და გადახდა",
  "co.s4":"გადახდა","co.s4d":"გადამისამართდები ბანკის დაცულ გვერდზე.","co.done":"შენ შიგნით ხარ.","co.sent":"ბილეთები ელ-ფოსტაზეც გამოგეგზავნა.",
  "_name":"სახელი და გვარი","_id":"პირადი ნომერი / პასპორტი","_dob":"დაბადების თარიღი","_ticket":"ბილეთი","_buy":"ყიდვა","_onsale":"იყიდება","_door":"მხოლოდ კარზე","_soldout":"გაყიდულია","_soon":"მალე","_price_tba":"ფასი მალე",
  "_err_fields":"გთხოვ, შეავსო ყველა ველი სწორად.","_err_age":"ყველა მფლობელი უნდა იყოს 18+.","_err_terms":"დაეთანხმე წესებს.","_err_otp":"კოდი არასწორია.",
  "_dates_soon":"თარიღები მალე","_lineup":"ლაინაპი","_tickets":"ბილეთები","_get":"ბილეთის ყიდვა","_more":"მეტის ნახვა",
  "_hours":"48 საათი · 2 სცენა","_island":"ანაკლიის კუნძული","_archive":"არქივი","_upcoming":"მომავალი","_videos":"ვიდეოები","_watch":"ნახე","_about":"RHEA-ს შესახებ",
  "_artists":"არტისტი","_tba":"მალე","_prev":"წინა","_next":"შემდეგი","_organizer":"ორგანიზატორი","_hosp":"ჰოსპიტალითი პარტნიორი","_fb":"კვების პარტნიორი","_email":"ელ-ფოსტა","_ig":"Instagram","_open":"გახსნა",
  "_photo":"ფოტო","_soon_video":"ვიდეო მალე დაემატება",
  "co.s1":"ბილეთზე განაცხადი","co.s1d":"RHEA-ს ბილეთები პერსონალურია. ყველა სტუმარს გადახდამდე ჩვენი face control ამოწმებს.","co.qty":"სტუმრები","co.limit":"მაქსიმუმ 4 სტუმარი ერთ განაცხადზე.","co.total":"ჯამი დადასტურების შემთხვევაში",
  "how.1":"შეავსე თითოეული სტუმრის მონაცემები, პროფილი და სელფი","how.2":"ჩვენი გუნდი განიხილავს განაცხადს","how.3":"დადასტურებულ სტუმრებს SMS-ით და მეილით მოუვათ გადახდის ლინკი",
  "co.s2":"სტუმრების მონაცემები","co.s2d":"ყველა სტუმარი უნდა იყოს 18+. იგივე დოკუმენტი შესასვლელთან მოწმდება.",
  "co.review":"ვეთანხმები, რომ RHEA განიხილავს ზემოთ მითითებულ პროფილებს და სელფებს. მონაცემები ფესტივალის შემდეგ იშლება.",
  "co.submit":"დადასტურება და განაცხადის გაგზავნა","co.demo":"დემო — რეალური გადახდა არ ხდება, მონაცემები მხოლოდ ამ ბრაუზერში რჩება",
  "st.id":"განაცხადი","st.admin":"Face control-ის გახსნა (დემო) ↗","st.refresh":"სტატუსის განახლება","co.s4d":"დადასტურებული სტუმრები:",
  "_guest":"სტუმარი","_you":"შენ","_social":"Instagram ან Facebook პროფილი","_social_hint":"პროფილი უნდა იყოს ღია, ან დაადასტურე @rhea_gathering-ის follow request.",
  "_selfie_add":"+ სელფის ატვირთვა","_selfie_hint":"მკაფიო სელფი, სახე კარგად ჩანდეს. კარზე პირადობის ფოტოს შეედრება.",
  "_err_social":"მიუთითე Instagram ან Facebook პროფილის ლინკი (ან @სახელი).","_err_selfie":"ყველა სტუმარს სჭირდება სელფი.","_err_store":"ვერ შეინახა — ბრაუზერის მეხსიერება სავსეა.",
  "_st_pending":"განხილვაშია","_st_approved":"დადასტურდა","_st_rejected":"ვერ დადასტურდა",
  "_st_pending_t":"განაცხადი მიღებულია","_st_pending_d":"ჩვენი გუნდი განიხილავს განაცხადს. შედეგს SMS-ით და მეილით გაცნობებთ, დადასტურების შემთხვევაში გადახდის ლინკით.",
  "_st_ok_t":"დადასტურდა","_st_ok_d":"გადაიხადე 48 საათში, რომ ბილეთები შენზე დარჩეს.","_st_no_t":"სამწუხაროდ, ამჯერად ვერა","_st_no_d":"განაცხადი ვერ დადასტურდა. თანხა არ ჩამოგეჭრა.",
  "_st_paid_t":"გადახდილია","_st_paid_d":"ბილეთები გამოგზავნილია ელ-ფოსტაზე.","_pay_now":"გადახდა"
};
const EN = {"_name":"Full name","_id":"Personal ID / passport no.","_dob":"Date of birth","_ticket":"Ticket","_buy":"BUY","_onsale":"On sale","_door":"At the gate","_soldout":"Sold out","_soon":"Soon","_price_tba":"Price TBA",
  "_err_fields":"Please fill in every field correctly.","_err_age":"Every ticket holder must be 18+.","_err_terms":"Please accept the terms.","_err_otp":"That code is not correct.",
  "_dates_soon":"Dates soon","_lineup":"Lineup","_tickets":"Tickets","_get":"Get tickets","_more":"Read more",
  "_hours":"48 hours · 2 stages","_island":"Anaklia Island","_archive":"Archive","_upcoming":"Upcoming","_videos":"Videos","_watch":"Watch","_about":"About RHEA",
  "_artists":"artists","_tba":"TBA","_prev":"Previous","_next":"Next","_organizer":"Organizer","_hosp":"Hospitality partner","_fb":"Food & beverage partner","_email":"Email","_ig":"Instagram","_open":"Open",
  "_photo":"Photo","_soon_video":"Video coming soon","_timetable":"Timetable","_community":"Info updates",
  "_guest":"Guest","_you":"you","_social":"Instagram or Facebook profile","_social_hint":"Your profile must be public, or accept a follow request from @rhea_gathering.",
  "_selfie_add":"+ Add a selfie","_selfie_hint":"A clear selfie with your face visible. It is matched to your ID at the door.",
  "_err_social":"Add an Instagram or Facebook profile link (or @handle).","_err_selfie":"Every guest needs a selfie.","_err_store":"Could not save — browser storage is full.",
  "_st_pending":"In review","_st_approved":"Approved","_st_rejected":"Not approved",
  "_st_pending_t":"Application received","_st_pending_d":"Our team is reviewing your application. You'll get the result by SMS and email — with a payment link if approved.",
  "_st_ok_t":"Approved","_st_ok_d":"Pay within 48 hours to secure the passes.","_st_no_t":"Not this time","_st_no_d":"The application was not approved. Nothing was charged.",
  "_st_paid_t":"Paid","_st_paid_d":"Tickets have been sent to your email.","_pay_now":"Pay now"};
let lang = "en";
try { lang = localStorage.getItem("rhea-lang") || "en"; } catch(e) {}
const orig = new Map();
const t = k => (lang === "ka" ? KA[k] : EN[k]) ?? EN[k] ?? k;
const L = o => (o && typeof o === "object") ? (o[lang] ?? o.en) : o;
const ed = y => C.editions[y];
const datesOf = y => ed(y).dates ? L(ed(y).dates) : `${y} · ${t("_dates_soon")}`;
const lineupOf = y => {
  const l = ed(y).lineup;
  const list = l === "all" ? C.artists : (l || []).map(n => C.artists.find(a => a.name === n) || { name: n, tier: 3, origin: "ge" });
  return [...list].sort((a, b) => a.tier - b.tier);
};

function applyLang(){
  root.lang = lang;
  $$("[data-i18n]").forEach(el => {
    if(!orig.has(el)) orig.set(el, el.textContent);
    const k = el.dataset.i18n;
    el.textContent = lang === "ka" && KA[k] ? KA[k] : orig.get(el);
  });
  $$("[data-lang] [data-l]").forEach(s => s.classList.toggle("on", s.dataset.l === lang));
  renderTimeline(); renderEdition(); renderInfo(); renderTiers(); buildSphere();
}
$$("[data-lang]").forEach(b => b.addEventListener("click", () => {
  lang = lang === "en" ? "ka" : "en";
  try { localStorage.setItem("rhea-lang", lang); } catch(e) {}
  applyLang();
}));

/* ---------- static bits ---------- */
$("#year").textContent = new Date().getFullYear();
$$("[data-link]").forEach(a => { const u = C.links[a.dataset.link]; if(u && u !== "#"){ a.href = u; a.target = "_blank"; a.rel = "noopener"; } });
$("#dockCta").href = `#/${UPCOMING}/tickets`;
function setCover(box, src, phText){
  box.replaceChildren();
  if(src && /\.(mp4|webm|mov)$/i.test(src)){
    const v = document.createElement("video"); Object.assign(v, { src, autoplay: true, muted: true, loop: true, playsInline: true }); box.append(v);
  } else if(src){ const i = new Image(); i.src = src; i.alt = ""; box.append(i); }
  else { const s = document.createElement("span"); s.className = "cover__ph"; s.textContent = phText; box.append(s); }
  box.classList.toggle("has-media", !!src);
  box.classList.toggle("is-logo", !!src && /\.(png|svg)$/i.test(src));   // transparent logo: no frame
}

/* ---------- timeline ---------- */
function renderTimeline(){
  const nav = $("#timeline"); nav.replaceChildren();
  [...YEARS].reverse().forEach(y => {
    const a = document.createElement("a");
    a.href = `#/${y}`;
    a.className = "tl" + (y === year ? " on" : "") + (ed(y).status === "upcoming" ? " tl--next" : "");
    a.innerHTML = `<span class="tl__dot"></span><span><b>${y}</b><small>${ed(y).status === "upcoming" ? t("_upcoming") : t("_archive")}</small></span>`;
    nav.append(a);
  });
}

/* ---------- edition view ---------- */
function renderEdition(){
  const e = ed(year), up = e.status === "upcoming";
  setCover($("#edCover"), e.cover, String(year));
  const chip = $("#edStatus"); chip.textContent = up ? t("_upcoming") : t("_archive"); chip.classList.toggle("up", up);
  $("#edTitle").innerHTML = `RHEA<br>${year}`;
  $("#edDates").textContent = datesOf(year);
  $("#edPlace").textContent = L(e.place) || "";

  const links = $("#edLinks"); links.replaceChildren();
  const addLink = (label, href, ext) => { const a = document.createElement("a"); a.href = href; if(ext){ a.target = "_blank"; a.rel = "noopener"; } a.innerHTML = `<span></span> <i>↗</i>`; a.firstChild.textContent = label; links.append(a); };
  if(up){ addLink(t("_tickets"), `#/${year}/tickets`); if(C.links.tktge) addLink("tkt.ge", C.links.tktge, true); if(C.links.biletebi) addLink("biletebi.ge", C.links.biletebi, true); }
  else if(e.videos && e.videos.length) addLink(t("_videos"), `#/${year}/videos`);
  addLink(t("_lineup"), `#/${year}/lineup`);
  addLink(t("_about"), "#/info");
  if(C.links.instagram) addLink("Instagram", C.links.instagram, true);
  if(C.links.facebook) addLink("Facebook", C.links.facebook, true);

  // lineup
  const list = lineupOf(year), ul = $("#edLineup"); ul.replaceChildren();
  list.forEach(a => {
    const li = document.createElement("li"), b = document.createElement("button");
    b.textContent = a.name; b.className = "t" + a.tier;
    b.addEventListener("click", () => openLightbox({ type: "artist", a }));
    li.append(b); ul.append(li);
  });
  $("#edLineupSoon").hidden = list.length > 0;

  // timetable
  const tt = $("#edTimetable"); tt.replaceChildren();
  if(e.timetable){ const i = new Image(); i.src = e.timetable; i.alt = `RHEA ${year} timetable`; tt.append(i); tt.onclick = () => openLightbox({ type: "photo", src: e.timetable, title: `RHEA ${year} — ${t("_timetable")}` }); }
  $("#ed-timetable").hidden = !e.timetable;

  // videos
  const vids = e.videos || [], vb = $("#edVideos"); vb.replaceChildren();
  vids.forEach(v => {
    const card = document.createElement("button"); card.className = "video";
    if(v.poster) card.style.backgroundImage = `url("${v.poster}")`;
    card.innerHTML = `<span class="video__play"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span><span class="video__cap"><span></span><small></small></span>`;
    $(".video__cap span", card).textContent = v.title;
    $(".video__cap small", card).textContent = v.link ? "Instagram ↗" : (v.youtube || v.src) ? "" : t("_soon_video");
    card.addEventListener("click", () => openVideo(v));
    vb.append(card);
  });
  $("#edVideosSoon").hidden = vids.length > 0;
  $("#ed-videos").hidden = up && !vids.length;
  $("#ed-tickets").hidden = !up;

  // prev / next
  const i = YEARS.indexOf(year), nav = $("#edNav"); nav.replaceChildren();
  const mk = (y, cls, lab) => { const a = document.createElement("a"); a.href = `#/${y}`; a.className = cls; a.innerHTML = `<small>${lab}</small><b>RHEA ${y}</b>`; nav.append(a); };
  if(YEARS[i-1]) mk(YEARS[i-1], "prev", "← " + t("_prev")); else nav.append(document.createElement("span"));
  if(YEARS[i+1]) mk(YEARS[i+1], "next", t("_next") + " →");
}

/* ---------- about view ---------- */
function renderInfo(){
  if(!$("#infoCover img, #infoCover video")) setCover($("#infoCover"), C.infoCover, "RHEA");
  const arch = LAST_ARCHIVE ? lineupOf(LAST_ARCHIVE).length : C.artists.length;
  $("#artistCount").textContent = arch;
  const box = $("#infoEditions"); box.replaceChildren();
  [...YEARS].reverse().forEach(y => {
    const a = document.createElement("a"); a.href = `#/${y}`;
    a.innerHTML = `<span><b>RHEA ${y}</b><small></small></span><i>→</i>`;
    $("small", a).textContent = `${datesOf(y)} · ${ed(y).status === "upcoming" ? t("_upcoming") : t("_archive")}`;
    box.append(a);
  });
  const kv = $("#infoContact"); kv.replaceChildren();
  const row = (k, v, href) => { const d = document.createElement("div"); const s = document.createElement("span"); s.textContent = k; const b = document.createElement(href ? "a" : "b"); b.textContent = v; if(href){ b.href = href; if(/^http/.test(href)){ b.target = "_blank"; b.rel = "noopener"; } } d.append(s, b); kv.append(d); };
  if(C.organizer) row(t("_organizer"), C.organizer);
  row(t("_hosp"), "Universe Studio");
  row(t("_fb"), "Bar Academy");
  if(C.links.instagram) row(t("_ig"), "@rhea_gathering ↗", C.links.instagram);
  if(C.links.facebook) row("Facebook", "Rhea Gathering ↗", C.links.facebook);
  if(C.links.community && C.links.community !== "#") row(t("_community"), "RHEA Community ↗", C.links.community);
  if(C.contactEmail) row(t("_email"), C.contactEmail, "mailto:" + C.contactEmail);
}

/* ---------- panel + routing ---------- */
const menuBtn = $("#menuBtn"), panelScroll = $("#panelScroll");
function showPanel(view, section){
  $("#viewEdition").hidden = view !== "edition";
  $("#viewInfo").hidden = view !== "info";
  $(".pill__link").classList.toggle("on", view === "info");
  root.classList.add("menu-open");
  menuBtn.setAttribute("aria-expanded", true); menuBtn.setAttribute("aria-label", "Close");
  $("#panel").setAttribute("aria-hidden", false);
  closeLightbox();
  requestAnimationFrame(() => {
    const el = section && $("#" + section);
    panelScroll.scrollTo({ top: el ? el.offsetTop - 80 : 0, behavior: el ? "smooth" : "auto" });
  });
}
function hidePanel(){
  root.classList.remove("menu-open");
  $(".pill__link").classList.remove("on");
  menuBtn.setAttribute("aria-expanded", false); menuBtn.setAttribute("aria-label", "Open edition");
  $("#panel").setAttribute("aria-hidden", true);
}
function route(){
  const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
  if(parts[0] === "apply" && parts[1]){ hidePanel(); appId = parts[1]; showStatus(); return; }
  if(parts[0] === "info"){ showPanel("info", parts[1] ? "info-" + parts[1] : null); return; }
  const y = Number(parts[0]);
  if(y && ed(y)){
    if(y !== year){ year = y; renderTimeline(); renderEdition(); renderTiers(); buildSphere(); }
    showPanel("edition", parts[1] ? "ed-" + parts[1] : null);
    return;
  }
  hidePanel();
}
addEventListener("hashchange", route);
const goHome = () => { if(location.hash && location.hash !== "#/") location.hash = "#/"; else hidePanel(); };
menuBtn.addEventListener("click", () => root.classList.contains("menu-open") ? goHome() : (location.hash = `#/${year}`));
$("#brand").addEventListener("click", e => { e.preventDefault(); goHome(); });
$("#panel").addEventListener("click", e => { if(e.target === $("#panel")) goHome(); });

/* ---------- lightbox ---------- */
const lbCard = $("#lbCard");
function openLightbox(item){
  lbCard.replaceChildren();
  lbCard.classList.toggle("lb__card--wide", !!(item.type === "artist" && item.a.slides && item.a.slides.length > 1));
  if(item.type === "artist" && item.a.slides && item.a.slides.length){
    // both Instagram spotlight slides: poster + bio
    const g = document.createElement("div"); g.className = "lb__slides";
    item.a.slides.forEach((src, k) => { const i = new Image(); i.src = src; i.alt = `${item.a.name} — ${k + 1}`; g.append(i); });
    lbCard.append(g);
    if(item.a.slides.length > 1){
      const dots = document.createElement("div"); dots.className = "lb__dots";
      item.a.slides.forEach((_, k) => { const d = document.createElement("span"); if(!k) d.className = "on"; dots.append(d); });
      g.addEventListener("scroll", () => { const k = Math.round(g.scrollLeft / g.clientWidth); [...dots.children].forEach((d, j) => d.classList.toggle("on", j === k)); }, { passive: true });
      lbCard.append(dots);
    }
  } else {
    const img = document.createElement("div"); img.className = "lb__img";
    const src = item.type === "artist" ? item.a.photo : item.src;
    if(src){ const i = new Image(); i.src = src; i.alt = item.title || (item.a && item.a.name) || ""; img.append(i); }
    else { img.classList.add("ph"); img.textContent = item.type === "artist" ? item.a.name : (item.title || "RHEA"); }
    lbCard.append(img);
  }
  const body = document.createElement("div"); body.className = "lb__body";
  if(item.type === "artist"){
    const a = item.a;
    const h = document.createElement("h3"); h.textContent = a.name;
    const f = document.createElement("div"); f.className = "from"; f.textContent = [a.from, a.origin === "intl" ? "International" : "Georgia"].filter(Boolean).join(" · ");
    body.append(h, f);
    if(a.bio && !(a.slides && a.slides.length > 1)){ const p = document.createElement("p"); p.textContent = a.bio; body.append(p); }
    if(a.ig){ const l = document.createElement("a"); l.href = `https://www.instagram.com/${a.ig}/`; l.target = "_blank"; l.rel = "noopener"; l.textContent = "@" + a.ig + " ↗"; body.append(l); }
  } else if(item.title || item.credit){
    if(item.title){ const h = document.createElement("h3"); h.textContent = item.title; body.append(h); }
    if(item.credit){ const f = document.createElement("div"); f.className = "from"; f.textContent = item.credit; body.append(f); }
  }
  if(body.childNodes.length) lbCard.append(body);
  root.classList.add("lb-open"); $("#lb").setAttribute("aria-hidden", false);
}
function openVideo(v){
  if(v.link && !v.youtube && !v.src){ window.open(v.link, "_blank", "noopener"); return; }
  lbCard.replaceChildren();
  const box = document.createElement("div"); box.className = "lb__video";
  if(v.youtube){ const f = document.createElement("iframe"); f.src = v.youtube + (v.youtube.includes("?") ? "&" : "?") + "autoplay=1"; f.allow = "autoplay; encrypted-media; fullscreen"; f.allowFullscreen = true; box.append(f); }
  else if(v.src){ const vid = document.createElement("video"); Object.assign(vid, { src: v.src, controls: true, autoplay: true, playsInline: true }); box.append(vid); }
  else { box.classList.add("lb__img", "ph"); box.textContent = t("_soon_video"); }
  const body = document.createElement("div"); body.className = "lb__body";
  const h = document.createElement("h3"); h.textContent = v.title; body.append(h);
  lbCard.append(box, body);
  root.classList.add("lb-open"); $("#lb").setAttribute("aria-hidden", false);
}
function closeLightbox(){ root.classList.remove("lb-open"); $("#lb").setAttribute("aria-hidden", true); setTimeout(() => { if(!root.classList.contains("lb-open")) lbCard.replaceChildren(); }, 350); }
$("#lbClose").addEventListener("click", closeLightbox);
$("#lb").addEventListener("click", e => { if(e.target === $("#lb")) closeLightbox(); });
addEventListener("keydown", e => { if(e.key === "Escape"){ if(root.classList.contains("lb-open")) closeLightbox(); else goHome(); } });

/* ---------- sphere ---------- */
const stage = $("#stage"), sphere = $("#sphere");
let R = 600, rotX = -6, rotY = 0, velX = 0, velY = 0.04, dragging = false;

function contentItems(){
  const e = ed(year), up = e.status === "upcoming";
  let artists = lineupOf(year).map(a => ({ type: "artist", a }));
  // no lineup yet → show the last edition's artists so the sphere stays full
  if(!artists.length && LAST_ARCHIVE) artists = lineupOf(LAST_ARCHIVE).map(a => ({ type: "artist", a }));
  if(!artists.length) artists = Array.from({ length: 10 }, () => ({ type: "tba" }));
  let photosSrc = (e.photos && e.photos.length) ? e.photos : (LAST_ARCHIVE ? ed(LAST_ARCHIVE).photos : []);
  const photoYear = (e.photos && e.photos.length) ? year : LAST_ARCHIVE;
  let photos = photosSrc.map((g, i) => ({ type: "photo", ...(typeof g === "string" ? { src: g } : (g || {})), idx: i, year: photoYear }));
  // skip empty photo placeholders once there are real artist photos to show
  if(artists.some(x => x.a && x.a.photo)) photos = photos.filter(p => p.src);
  const n = lineupOf(year).length;
  const infos = [
    { type: "info", top: "RHEA", big: String(year), small: e.dates ? L(e.dates) : t("_dates_soon"), href: `#/${year}` },
    up ? { type: "info", dark: true, top: t("_tickets"), big: t("_get") + " ↗", small: "rheagathering.com", href: `#/${year}/tickets` }
       : { type: "info", dark: true, top: t("_videos"), big: `${t("_watch")} ${year} ↗`, small: `${(e.videos || []).length} ${t("_videos").toLowerCase()}`, href: `#/${year}/videos` },
    { type: "info", top: t("_lineup"), big: n ? `${n} ${t("_artists")}` : t("_tba"), small: t("_more") + " ↗", href: `#/${year}/lineup` },
    { type: "info", dark: true, top: "RHEA", big: t("_about") + " ↗", small: t("_hours"), href: "#/info" },
    { type: "info", top: "48H", big: t("_hours"), small: (L(e.place) || "").split(" · ")[0], href: "#/info/place" }
  ];
  const out = []; let ai = 0, pi = 0, ii = 0;
  const total = artists.length + photos.length + infos.length;
  for(let k = 0; k < total; k++){
    if(k % 6 === 2 && ii < infos.length) out.push(infos[ii++]);
    else if(k % 2 === 0 && ai < artists.length) out.push(artists[ai++]);
    else if(pi < photos.length) out.push(photos[pi++]);
    else if(ai < artists.length) out.push(artists[ai++]);
    else if(ii < infos.length) out.push(infos[ii++]);
  }
  return out;
}

function makeTile(item, w, h, n){
  const el = document.createElement("button");
  el.className = "tile"; el.tabIndex = -1;
  el.style.width = w + "px"; el.style.height = h + "px";
  el.style.marginLeft = (-w/2) + "px"; el.style.marginTop = (-h/2) + "px";
  if(item.type === "info"){
    el.classList.add("tile--info"); if(item.dark) el.classList.add("tile--dark");
    if(!item.dark && C.brandTile){ el.classList.add("tile--brand"); el.style.backgroundImage = `url("${C.brandTile}")`; }
    el.innerHTML = `<span class="ti__top"></span><span class="ti__big"></span><span class="ti__small"></span>`;
    $(".ti__top", el).textContent = item.top; $(".ti__big", el).textContent = item.big; $(".ti__small", el).textContent = item.small;
    const s = Math.min(1, w / 190); $(".ti__big", el).style.fontSize = (item.big.length > 12 ? 22 : 30) * s + "px";
  } else if(item.type === "tba"){
    el.classList.add("tile--ph"); if(n % 3 === 1) el.classList.add("alt");
    const cap = document.createElement("span"); cap.className = "tile__cap";
    cap.innerHTML = `<b>${t("_tba")}</b><small>RHEA ${year}</small>`; el.append(cap);
  } else {
    const src = item.type === "artist" ? item.a.photo : item.src;
    if(src){ const i = new Image(); i.src = src; i.alt = ""; i.loading = "lazy"; i.draggable = false; el.append(i); el.classList.add("tile--photo"); }
    else { el.classList.add("tile--ph"); if(n % 3 === 1) el.classList.add("alt"); }
    const cap = document.createElement("span"); cap.className = "tile__cap";
    const b = document.createElement("b"); const sm = document.createElement("small");
    if(item.type === "artist"){ b.textContent = item.a.name; sm.textContent = item.a.from || (item.a.origin === "intl" ? "International" : "Georgia"); }
    else { b.textContent = item.title || `RHEA ${item.year}`; sm.textContent = item.credit || (src ? "" : `${t("_photo")} ${String(item.idx + 1).padStart(2, "0")}`); }
    cap.append(b, sm); el.append(cap);
  }
  el._item = item;
  return el;
}

function buildSphere(){
  const vw = innerWidth, vh = innerHeight;
  const mobile = vw < 700;
  const tw = Math.max(120, Math.min(250, vw / (mobile ? 2.9 : 4.6)));
  const cols = Math.max(mobile ? 18 : 24, Math.ceil(2 * Math.PI * vh * 0.68 / (tw / 0.88)));
  const arc = tw / 0.88;
  R = arc * cols / (2 * Math.PI);
  const th = tw * 1.24, gap = arc - tw;
  const latStep = (th + gap) / R * 180 / Math.PI;
  const items = contentItems();
  const frag = document.createDocumentFragment();
  let n = 0;
  const rows = Math.floor(68 / latStep);
  for(let r = -rows; r <= rows; r++){
    const lat = r * latStep;
    const cnt = Math.max(5, Math.round(cols * Math.cos(lat * Math.PI / 180)));
    const off = (r % 2 ? 0.5 : 0);
    for(let j = 0; j < cnt; j++){
      const lon = (j + off) * 360 / cnt;
      const el = makeTile(items[n % items.length], tw, th, n);
      el.style.transform = `rotateY(${lon}deg) rotateX(${-lat}deg) translateZ(${R}px)`;
      frag.append(el); n++;
    }
  }
  sphere.replaceChildren(frag);
  stage.style.perspective = (R * 1.7) + "px";
  render();
}
function render(){ sphere.style.transform = `translateZ(${-R}px) rotateX(${rotX}deg) rotateY(${rotY}deg)`; }

let px = 0, py = 0, moved = 0, lastT = 0, downTile = null;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
stage.addEventListener("pointerdown", e => {
  dragging = true; moved = 0; px = e.clientX; py = e.clientY; lastT = performance.now();
  downTile = e.target.closest(".tile");
  velX = velY = 0; stage.setPointerCapture(e.pointerId); stage.classList.add("dragging");
});
stage.addEventListener("pointermove", e => {
  if(!dragging) return;
  const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY;
  moved += Math.abs(dx) + Math.abs(dy);
  const k = 60 / R;
  rotY += dx * k; rotX -= dy * k;
  rotX = Math.max(-42, Math.min(42, rotX));
  const now = performance.now(), dt = Math.max(1, now - lastT); lastT = now;
  velY = dx * k / dt * 16; velX = -dy * k / dt * 16;
  render();
});
const endDrag = () => {
  if(!dragging) return;
  dragging = false; stage.classList.remove("dragging");
  if(moved < 6 && downTile){ velX = velY = 0; onTile(downTile._item); }
  downTile = null;
};
stage.addEventListener("pointerup", endDrag);
stage.addEventListener("pointercancel", endDrag);
stage.addEventListener("wheel", e => {
  e.preventDefault();
  const k = 30 / R;
  rotY -= (e.deltaX || 0) * k; rotX += (e.deltaY || 0) * k * 0.6;
  rotX = Math.max(-42, Math.min(42, rotX)); render();
}, { passive: false });
function loop(){
  if(!dragging && !root.classList.contains("menu-open") && !root.classList.contains("lb-open")){
    rotY += velY; rotX += velX;
    velY *= 0.95; velX *= 0.95;
    if(Math.abs(velY) < 0.03) velY += (0.03 - Math.abs(velY)) * 0.02 * Math.sign(velY || 1);
    rotX += (-6 - rotX) * 0.004;
    rotX = Math.max(-42, Math.min(42, rotX));
    render();
  }
  requestAnimationFrame(loop);
}
function onTile(item){
  if(item.type === "info"){ location.hash = item.href; return; }
  if(item.type === "tba"){ location.hash = `#/${year}/lineup`; return; }
  openLightbox(item);
}
let rT; addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(buildSphere, 150); });

/* ---------- tickets (upcoming edition) ---------- */
function renderTiers(){
  const box = $("#tiers"); box.replaceChildren();
  C.tiers.forEach(tr => {
    const closed = tr.status === "on" && C.salesOpen === false;   // online sales not live yet
    const on = tr.status === "on" && !closed;
    const row = document.createElement("div");
    row.className = "tier" + (on ? " tier--on" : tr.status === "door" ? " tier--door" : " tier--off");
    row.innerHTML = `<div class="tier__head"><div class="tier__name"><b></b><small></small></div><span class="tier__state"></span></div><div class="tier__passes"></div>`;
    $(".tier__name b", row).textContent = L(tr.name);
    $(".tier__name small", row).textContent = L(tr.note) || "";
    $(".tier__state", row).textContent = closed ? t("_soon") : on ? t("_onsale") : tr.status === "soldout" ? t("_soldout") : tr.status === "door" ? t("_door") : t("_soon");
    tr.passes.forEach(ps => {
      const r = document.createElement("div"); r.className = "pass";
      r.innerHTML = `<span class="pass__name"></span><span class="pass__price">${C.showPrices === false ? t("_price_tba") : ps.price + " " + C.currency}</span>`;
      $(".pass__name", r).textContent = L(ps.name);
      if(on){
        const btn = document.createElement("button"); btn.className = "tier__btn"; btn.textContent = t("_buy");
        btn.addEventListener("click", () => openCheckout({
          id: `${tr.id}-${ps.id}`, price: ps.price,
          name: { en: `${tr.name.en} · ${ps.name.en}`, ka: `${tr.name.ka} · ${ps.name.ka}` }
        }));
        r.append(btn);
      } else if(closed){
        const btn = document.createElement("button"); btn.className = "tier__btn"; btn.disabled = true; btn.textContent = t("_soon");
        r.append(btn);
      }
      $(".tier__passes", row).append(r);
    });
    box.append(row);
  });
}

/* ---------- apply → face control → pay (front-end demo) ---------- */
const co = $("#checkout"), S = window.RheaStore;
let order = null, code = "", appId = null;
const NSTEPS = 5;
function goStep(n){
  $$(".step", co).forEach(s => s.classList.toggle("is-on", +s.dataset.step === n));
  $$("#steps span").forEach((s, i) => s.classList.toggle("is-on", i < n));
  co.scrollTop = 0;
}
function openCheckout(tier){
  order = { tier, qty: 1 };
  const a = document.createElement("span"); a.textContent = `${L(tier.name)} · RHEA ${year}`;
  const b = document.createElement("b"); b.textContent = `${tier.price} ${C.currency}`;
  $("#coTier").replaceChildren(a, b);
  updQty(); goStep(1);
  if(!co.open) co.showModal();
}
function updQty(){ $("#qVal").textContent = order.qty; $("#coTotal").textContent = `${order.qty * order.tier.price} ${C.currency}`; }
$("#qMinus").onclick = () => { order.qty = Math.max(1, order.qty-1); updQty(); };
$("#qPlus").onclick = () => { order.qty = Math.min(C.maxPerPerson, order.qty+1); updQty(); };

// downscale a photo to keep it light (real build: upload to private storage)
function shrink(file){
  return new Promise((res, rej) => {
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const m = 420, s = Math.min(1, m / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      res(c.toDataURL("image/jpeg", .82));
    };
    img.onerror = rej; img.src = url;
  });
}

$("[data-step='1'] [data-next]").onclick = () => {
  const h = $("#holders"); h.innerHTML = "";
  for(let i=0;i<order.qty;i++){
    h.insertAdjacentHTML("beforeend", `<div class="holder" data-i="${i}"><div class="holder__t">${t("_guest")} ${i+1}${i === 0 ? " · " + t("_you") : ""}</div>
      <label class="field"><span>${t("_name")}</span><input name="name${i}" required autocomplete="${i?"off":"name"}"></label>
      <div class="row2"><label class="field"><span>${t("_id")}</span><input name="pid${i}" required minlength="6"></label>
      <label class="field"><span>${t("_dob")}</span><input type="date" name="dob${i}" required></label></div>
      <label class="field"><span>${t("_social")}</span><input name="social${i}" required placeholder="instagram.com/… · facebook.com/… · @…" autocomplete="off" autocapitalize="off"></label>
      <p class="hint-s">${t("_social_hint")}</p>
      <div class="selfie">
        <label class="selfie__box"><input type="file" name="selfie${i}" accept="image/*" capture="user" required><span class="selfie__ph">${t("_selfie_add")}</span><img alt="" hidden></label>
        <p class="hint-s">${t("_selfie_hint")}</p>
      </div></div>`);
  }
  $$("#holders input[type=file]").forEach(inp => inp.addEventListener("change", async () => {
    const f = inp.files[0], box = inp.closest(".selfie__box"); if(!f) return;
    try { const d = await shrink(f); inp._data = d; const im = $("img", box); im.src = d; im.hidden = false; $(".selfie__ph", box).hidden = true; box.classList.remove("bad"); }
    catch(e){ box.classList.add("bad"); }
  }));
  $("#holdersErr").textContent = "";
  goStep(2);
};

$("#holdersForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target, err = $("#holdersErr");
  let ok = true;
  $$("input:not([type=checkbox]):not([type=file])", f).forEach(inp => { const bad = !inp.checkValidity(); inp.classList.toggle("bad", bad); if(bad) ok = false; });
  if(!ok){ err.textContent = t("_err_fields"); return; }
  const adult = new Date(); adult.setFullYear(adult.getFullYear() - 18);
  const holders = [];
  for(let i=0;i<order.qty;i++){
    if(new Date(f[`dob${i}`].value) > adult){ f[`dob${i}`].classList.add("bad"); err.textContent = t("_err_age"); return; }
    const social = S.normalizeSocial(f[`social${i}`].value);
    if(!social){ f[`social${i}`].classList.add("bad"); err.textContent = t("_err_social"); return; }
    const sf = f[`selfie${i}`];
    if(!sf._data){ sf.closest(".selfie__box").classList.add("bad"); err.textContent = t("_err_selfie"); return; }
    holders.push({ name: f[`name${i}`].value.trim(), pid: f[`pid${i}`].value.trim(), dob: f[`dob${i}`].value, social, selfie: sf._data, status: "pending" });
  }
  if(!f.review.checked || !f.terms.checked){ err.textContent = t("_err_terms"); return; }
  order.holders = holders; order.email = f.email.value.trim(); order.phone = f.phone.value.trim();
  code = String(Math.floor(1000 + Math.random()*9000));   // real build: server sends SMS
  $("#demoCode").textContent = code;
  $("#otpPhone").textContent = order.phone;
  $$("#otp input").forEach(i => i.value = ""); $("#otpErr").textContent = "";
  goStep(3); setTimeout(() => $("#otp input").focus(), 50);
});
$$("#otp input").forEach((inp, i, all) => {
  inp.addEventListener("input", () => { inp.value = inp.value.replace(/\D/g,"").slice(0,1); if(inp.value && all[i+1]) all[i+1].focus(); });
  inp.addEventListener("keydown", e => { if(e.key === "Backspace" && !inp.value && all[i-1]) all[i-1].focus(); });
  inp.addEventListener("paste", e => { const d = (e.clipboardData.getData("text")||"").replace(/\D/g,""); if(d.length >= 4){ e.preventDefault(); all.forEach((x,j)=>x.value=d[j]||""); all[3].focus(); } });
});
$("#otpBtn").onclick = () => {
  if($$("#otp input").map(i => i.value).join("") !== code){ $("#otpErr").textContent = t("_err_otp"); return; }
  const saved = S.add({ year, tier: order.tier.id, tierName: L(order.tier.name), price: order.tier.price,
    email: order.email, phone: order.phone, holders: order.holders });
  if(!saved){ $("#otpErr").textContent = t("_err_store"); return; }
  appId = saved.id;
  history.replaceState(null, "", `#/apply/${appId}`);
  showStatus();
};

// status screen — what the guest sees from the SMS/email link
function showStatus(){
  const a = S.get(appId);
  if(!a){ goStep(1); return; }
  $("#stId").textContent = a.id;
  const box = $("#stGuests"); box.replaceChildren();
  a.holders.forEach(h => {
    const r = document.createElement("div"); r.className = "guest";
    r.innerHTML = `<img alt=""><span><b></b><small></small></span><em class="badge badge--${h.status}"></em>`;
    $("img", r).src = h.selfie; $("b", r).textContent = h.name; $("small", r).textContent = S.platformOf(h.social);
    $("em", r).textContent = t("_st_" + h.status);
    box.append(r);
  });
  const approved = a.holders.filter(h => h.status === "approved").length;
  const pending = a.holders.filter(h => h.status === "pending").length;
  const title = $("#stTitle"), text = $("#stText"), pay = $("#stPay");
  if(a.paidAt){ title.textContent = t("_st_paid_t"); text.textContent = t("_st_paid_d"); pay.hidden = true; }
  else if(pending){ title.textContent = t("_st_pending_t"); text.textContent = t("_st_pending_d"); pay.hidden = true; }
  else if(approved){ title.textContent = t("_st_ok_t"); text.textContent = t("_st_ok_d"); pay.hidden = false; pay.textContent = `${t("_pay_now")} · ${approved * a.price} ${C.currency}`; }
  else { title.textContent = t("_st_no_t"); text.textContent = t("_st_no_d"); pay.hidden = true; }
  $("#stAdmin").href = `admin.html#${a.id}`;
  goStep(4);
  if(!co.open) co.showModal();
}
$("#stRefresh").onclick = showStatus;
$("#stPay").onclick = () => {
  const a = S.get(appId), ok = a.holders.filter(h => h.status === "approved");
  $("#payCount").textContent = ok.length; $("#payTotal").textContent = `${ok.length * a.price} ${C.currency}`;
  $("#payStage").hidden = false; $("#ticketStage").hidden = true;
  goStep(5);
};
$$(".pay").forEach(b => b.addEventListener("click", () => {
  // real build: POST /api/orders/{id}/pay → bank payment page (BOG / TBC) → webhook marks paid and issues signed tickets
  const a = S.get(appId); S.markPaid(appId);
  const box = $("#eticket"); box.innerHTML = "";
  a.holders.filter(h => h.status === "approved").forEach(h => {
    const id = h.ticket || "RHEA-" + Math.random().toString(36).slice(2,8).toUpperCase();
    if(!h.ticket) S.setTicket(appId, a.holders.indexOf(h), id);
    const one = document.createElement("div"); one.className = "eticket__one";
    const qr = document.createElement("div"); qr.className = "eticket__qr";
    const info = document.createElement("div");
    const n = document.createElement("div"); n.className = "eticket__name"; n.textContent = h.name;
    const m = document.createElement("div"); m.className = "eticket__meta";
    m.textContent = `${a.tierName} · RHEA ${a.year} · ID ${h.pid.slice(0,2)}•••••${h.pid.slice(-2)} · ${id}`;
    info.append(n, m); one.append(qr, info); box.append(one);
    if(window.QRCode) new QRCode(qr, { text: `${id}|demo-signature`, width: 200, height: 200, colorDark:"#141414", colorLight:"#ffffff" });
  });
  $("#payStage").hidden = true; $("#ticketStage").hidden = false;
}));
// status also refreshes when face control changes something in another tab
addEventListener("storage", e => { if(e.key === "rhea-demo-applications" && appId && co.open && $("[data-step='4']").classList.contains("is-on")) showStatus(); });
co.addEventListener("click", e => {
  if(e.target.closest("[data-close]")) return co.close();
  if(e.target !== co) return;
  const r = co.getBoundingClientRect();
  if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) co.close();
});
co.addEventListener("close", () => { if(/^#\/apply\//.test(location.hash)) history.replaceState(null, "", "#/"); });

/* ---------- init ---------- */
{ const y = Number((location.hash.match(/^#\/(\d{4})/) || [])[1]); if(y && ed(y)) year = y; }
applyLang();
route();
if(!reduce) loop();
})();
