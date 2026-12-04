/* =========================================================
   RHEA — gate staff app (DEMO)
   Face control → cashier → wristband, pre-entered invites with QR,
   entrance scanner and a live dashboard.
   In the real build all of this lives on one server + database so
   every staff phone sees the same data. Here it is kept in this
   browser only (localStorage), like the rest of the demo.
   ========================================================= */
(() => {
const C = window.RHEA, S = window.RheaStore;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const KEY = "rhea-demo-gate";
const DAYS = C.festivalDays, CAP = C.capacity, CUR = C.currency;
const MANAGER = "მენეჯერი";
const door = C.tiers.find(t => t.id === "door");
const PRICE = { full: door.passes.find(p => p.id === "full").price, day: door.passes.find(p => p.id === "day").price };
const FEST_YEAR = +DAYS[0].date.slice(0, 4);

/* ---------- state ---------- */
const blank = () => ({ fc: [], sales: [], invites: [], entries: [], shifts: {} });
const load = () => { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch(e) { return blank(); } };
let st = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch(e) {} renderAll(); };
const uid = p => p + "-" + Math.random().toString(36).slice(2, 8).toUpperCase();
const pref = (k, v) => { try { if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch(e) { return null; } };
const time = ts => new Date(ts).toLocaleTimeString("ka-GE", { hour: "2-digit", minute: "2-digit", hour12: false });
const money = n => `${n.toLocaleString("en-US")} ${CUR}`;
const dayOf = id => DAYS.find(d => d.id === id);
const dayName = id => id === "all" ? "სამივე დღე" : (dayOf(id)?.ka || id);

/* ---------- who / which day ---------- */
const me = $("#me"), today = $("#today");
C.doorStaff.forEach(n => me.add(new Option(n, n)));
me.value = pref("rhea-gate-me") || C.doorStaff[0];
me.onchange = () => { pref("rhea-gate-me", me.value); renderAll(); };
DAYS.forEach(d => today.add(new Option(d.ka, d.id)));
// real festival date wins; outside July the day can be picked for testing
const realDay = DAYS.find(d => d.date === new Date().toISOString().slice(0, 10));
today.value = realDay ? realDay.id : (pref("rhea-gate-day") || DAYS[0].id);
today.disabled = !!realDay;
today.onchange = () => { pref("rhea-gate-day", today.value); renderAll(); };
const isManager = () => me.value === MANAGER;

/* ---------- tabs ---------- */
$$("#tabs button").forEach(b => b.onclick = () => {
  $$("#tabs button").forEach(x => x.classList.toggle("on", x === b));
  $$(".view").forEach(v => v.classList.toggle("on", v.id === "v-" + b.dataset.v));
  if(b.dataset.v !== "scan") stopCam();
  pref("rhea-gate-tab", b.dataset.v);
});

/* ---------- counting ---------- */
const liveSales = () => st.sales.filter(s => !s.voided);
const liveInvites = () => st.invites.filter(i => !i.cancelled);
function onlineTickets(){
  return S.all().filter(a => a.paidAt).flatMap(a => a.holders.filter(h => h.status === "approved" && h.ticket)
    .map(h => ({ code: h.ticket, name: h.name, pid: h.pid, tier: a.tierName })));
}
function used(dayId){
  const full = onlineTickets().length + liveSales().filter(s => s.pass === "full").length + liveInvites().filter(i => i.days === "all").length;
  const day = liveSales().filter(s => s.pass === "day" && s.day === dayId).length + liveInvites().filter(i => i.days === dayId).length;
  return full + day;
}
const left = dayId => CAP - used(dayId);
const leftAllDays = () => Math.min(...DAYS.map(d => left(d.id)));

/* =========================================================
   FACE CONTROL
   ========================================================= */
const fcForm = $("#fcForm");
function fcCheck(){
  const f = fcForm.elements, w = $("#fcWarn"); w.innerHTML = "";
  const last4 = f.last4.value.trim(), yr = +f.year.value;
  let block = false;
  if(/^\d{4}$/.test(f.year.value) && FEST_YEAR - yr < 18){
    w.innerHTML = `<div class="msg no">18 წლამდე (${FEST_YEAR - yr}) — შესვლა არ შეიძლება.</div>`; block = true;
  }
  const prev = /^\d{4}$/.test(last4) && st.fc.filter(x => x.last4 === last4 && x.decision === "no");
  if(prev && prev.length){
    w.innerHTML += `<div class="msg warn">ამ ID-ს (••${esc(last4)}) უკვე ეთქვა უარი: ${esc(prev[0].name)}, ${time(prev[0].at)}, ${esc(prev[0].by)}.${isManager() ? "" : " დამტკიცება მხოლოდ მენეჯერს შეუძლია."}</div>`;
    if(!isManager()) block = true;
  }
  fcForm.elements.ok.disabled = block;
}
fcForm.addEventListener("input", fcCheck);
fcForm.addEventListener("submit", e => {
  e.preventDefault();
  const f = fcForm.elements, decision = e.submitter?.value || "ok";
  if(decision === "ok" && f.ok.disabled) return;
  st.fc.unshift({ id: uid("FC"), name: f.name.value.trim(), last4: f.last4.value.trim(), year: +f.year.value, decision, by: me.value, at: Date.now(), day: today.value });
  fcForm.reset(); $("#fcWarn").innerHTML = ""; f.ok.disabled = false; f.name.focus();
  save();
});
function renderFC(){
  const box = $("#fcList"); box.replaceChildren();
  const list = st.fc.slice(0, 30);
  if(!list.length){ box.innerHTML = `<p class="empty">ჯერ არავინ.</p>`; return; }
  list.forEach(x => {
    const sold = st.sales.find(s => s.fcId === x.id && !s.voided);
    const el = document.createElement("div"); el.className = "item";
    el.innerHTML = `<span class="tag ${x.decision}">${x.decision === "ok" ? "✓" : "✕"}</span>
      <div class="grow"><b>${esc(x.name)}</b><small>ID ••${esc(x.last4)} · ${esc(x.by)} · ${time(x.at)}</small></div>
      ${x.decision === "ok" ? `<span class="tag">${sold ? "ბილეთი ✓" : "სალაროსკენ"}</span>` : ""}`;
    box.append(el);
  });
}

/* =========================================================
   CASHIER
   ========================================================= */
let sel = null, pass = "full", method = "cash";
const waiting = () => st.fc.filter(x => x.decision === "ok" && !st.sales.some(s => s.fcId === x.id && !s.voided));
function renderHits(){
  const q = $("#saleFind").value.trim().toLowerCase(), box = $("#saleHits"); box.replaceChildren();
  let list = waiting();
  if(q) list = list.filter(x => x.last4.includes(q) || x.name.toLowerCase().includes(q));
  if(sel && !list.some(x => x.id === sel)) sel = null;
  if(!list.length){ box.innerHTML = `<p class="note">${q ? "ვერ მოიძებნა. სალარო მხოლოდ Face control-ის მიერ დამტკიცებულს ყიდის." : "რიგში არავინაა."}</p>`; return; }
  list.slice(0, 6).forEach(x => {
    const b = document.createElement("button"); b.type = "button"; b.className = "item" + (x.id === sel ? " chip on" : "");
    b.style.textAlign = "left"; b.style.width = "100%";
    b.innerHTML = `<div class="grow"><b>${esc(x.name)}</b><small>ID ••${esc(x.last4)} · დამტკიცდა ${time(x.at)}</small></div>${x.id === sel ? "✓" : ""}`;
    b.onclick = () => { sel = x.id; renderCash(); };
    box.append(b);
  });
}
function nextBand(p){
  const pre = p === "full" ? "F-" : "D-";
  const n = Math.max(0, ...st.sales.filter(s => s.band.startsWith(pre)).map(s => parseInt(s.band.slice(2), 10) || 0)) + 1;
  return pre + String(n).padStart(4, "0");
}
function renderCash(){
  renderHits();
  const pb = $("#salePass"); pb.replaceChildren();
  const capFull = leftAllDays(), capDay = left(today.value);
  [["full", `Full Pass · 3 დღე · ${money(PRICE.full)}`, capFull], ["day", `Day Pass · ${dayName(today.value)} · ${money(PRICE.day)}`, capDay]].forEach(([id, label, cap]) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "chip" + (pass === id ? " on" : ""); b.textContent = label;
    b.disabled = cap <= 0; b.onclick = () => { pass = id; $("#saleBand").placeholder = nextBand(pass); renderCash(); };
    pb.append(b);
  });
  $("#saleCap").textContent = `დარჩენილი ადგილი: Full — ${capFull}, დღეს — ${capDay}` + (capFull <= 0 || capDay <= 0 ? " · ლიმიტი ამოიწურა" : "");
  $("#saleBand").placeholder = nextBand(pass);
  $("#receiptF").hidden = method !== "card";
  validateSale();
  renderMine();
}
function validateSale(){
  const band = $("#saleBand").value.trim().toUpperCase(), msg = $("#saleMsg"); msg.innerHTML = "";
  let ok = !!sel && !!band && (method === "cash" || $("#saleReceipt").value.trim());
  if(band && st.sales.some(s => s.band === band && !s.voided)){ msg.innerHTML = `<div class="msg no">სამაჯური ${esc(band)} უკვე გაყიდულია.</div>`; ok = false; }
  if((pass === "full" ? leftAllDays() : left(today.value)) <= 0) ok = false;
  $("#saleBtn").disabled = !ok;
}
$("#saleFind").addEventListener("input", renderHits);
["#saleBand", "#saleReceipt"].forEach(s => $(s).addEventListener("input", validateSale));
$$("#saleMethod .chip").forEach(b => b.onclick = () => { method = b.dataset.m; $$("#saleMethod .chip").forEach(x => x.classList.toggle("on", x === b)); renderCash(); });
$("#saleForm").addEventListener("submit", e => {
  e.preventDefault(); if($("#saleBtn").disabled) return;
  const g = st.fc.find(x => x.id === sel);
  st.sales.unshift({
    id: uid("S"), fcId: g.id, name: g.name, last4: g.last4, pass, day: pass === "day" ? today.value : null,
    price: PRICE[pass], method, receipt: method === "card" ? $("#saleReceipt").value.trim() : "",
    band: $("#saleBand").value.trim().toUpperCase(), cashier: me.value, at: Date.now(), soldOn: today.value
  });
  sel = null; $("#saleFind").value = ""; $("#saleBand").value = ""; $("#saleReceipt").value = "";
  save();
  $("#saleMsg").innerHTML = `<div class="msg ok">გაიყიდა ✓ ${esc(g.name)}</div>`;
});
function renderMine(){
  const mine = st.sales.filter(s => s.cashier === me.value);
  const live = mine.filter(s => !s.voided);
  const sum = m => live.filter(s => s.method === m).reduce((a, s) => a + s.price, 0);
  $("#myTitle").textContent = `ჩემი ცვლა · ${me.value}`;
  $("#myStats").innerHTML = `<div class="stat"><b>${live.length}</b><span>გაყიდვა</span></div><div class="stat"><b>${money(sum("cash"))}</b><span>ნაღდი</span></div><div class="stat"><b>${money(sum("card"))}</b><span>ბარათი</span></div>`;
  const box = $("#mySales"); box.replaceChildren();
  const list = isManager() ? st.sales : mine;
  if(!list.length){ box.innerHTML = `<p class="empty">ჯერ გაყიდვა არ არის.</p>`; return; }
  list.slice(0, 25).forEach(s => {
    const el = document.createElement("div"); el.className = "item"; if(s.voided) el.style.opacity = .45;
    el.innerHTML = `<div class="grow"><b>${esc(s.name)} · ${esc(s.band)}</b><small>${s.pass === "full" ? "Full" : "Day · " + esc(dayName(s.day))} · ${money(s.price)} · ${s.method === "cash" ? "ნაღდი" : "ბარათი #" + esc(s.receipt)} · ${esc(s.cashier)} · ${time(s.at)}${s.voided ? " · გაუქმდა" : ""}</small></div>`;
    if(isManager() && !s.voided){
      const v = document.createElement("button"); v.className = "btn red"; v.style.padding = "8px 10px"; v.textContent = "გაუქმება";
      v.onclick = () => { const r = prompt("გაუქმების მიზეზი:"); if(!r) return; s.voided = { by: me.value, reason: r, at: Date.now() }; save(); };
      el.append(v);
    }
    box.append(el);
  });
  if(!isManager()) box.insertAdjacentHTML("beforeend", `<p class="note">გაყიდვის გაუქმება მხოლოდ მენეჯერს შეუძლია.</p>`);
}

/* =========================================================
   INVITES
   ========================================================= */
const invForm = $("#invForm");
C.inviteCategories.forEach(c => $("#invCat").add(new Option(c, c)));
C.inviters.forEach(i => $("#invBy").add(new Option(i.name, i.name)));
$("#invDays").add(new Option("სამივე დღე", "all")); DAYS.forEach(d => $("#invDays").add(new Option(d.ka, d.id)));
const quotaLeft = by => (C.inviters.find(i => i.name === by)?.limit || 0) - liveInvites().filter(i => i.by === by).length;
function addInvite(o){
  if(!o.name) return "სახელი აკლია";
  if(!C.inviters.some(i => i.name === o.by)) return `უცნობი მომწვევი: ${o.by}`;
  if(quotaLeft(o.by) <= 0) return `${o.by}-ის ლიმიტი ამოწურულია`;
  if(o.days !== "all" && !dayOf(o.days)) return `უცნობი დღე: ${o.days}`;
  if((o.days === "all" ? leftAllDays() : left(o.days)) <= 0) return "ტევადობა ამოწურულია";
  if(!C.inviteCategories.includes(o.cat)) o.cat = C.inviteCategories[C.inviteCategories.length - 1];
  const inv = { id: uid("I"), code: uid("INV"), name: o.name, contact: o.contact || "", last4: o.last4 || "", cat: o.cat, by: o.by, days: o.days, addedBy: me.value, at: Date.now() };
  st.invites.unshift(inv);
  return inv;
}
invForm.addEventListener("submit", e => {
  e.preventDefault();
  const f = invForm.elements;
  const r = addInvite({ name: f.name.value.trim(), contact: f.contact.value.trim(), last4: f.last4.value.trim(), cat: f.cat.value, by: f.by.value, days: f.days.value });
  if(typeof r === "string"){ $("#invMsg").innerHTML = `<div class="msg no">${esc(r)}</div>`; return; }
  $("#invMsg").innerHTML = ""; f.name.value = ""; f.contact.value = ""; f.last4.value = "";
  save(); showQR(r);
});
$("#invBulkBtn").onclick = () => {
  const lines = $("#invBulk").value.split(/\n+/).map(l => l.trim()).filter(Boolean);
  let ok = 0; const errs = [];
  lines.forEach((l, n) => {
    const [name, contact, last4, cat, by, days] = l.split(/\t|,/).map(x => (x || "").trim());
    const r = addInvite({ name, contact, last4, cat, by: by || $("#invBy").value, days: (days || "all").toLowerCase() });
    typeof r === "string" ? errs.push(`სტრ. ${n + 1}: ${r}`) : ok++;
  });
  if(ok) $("#invBulk").value = errs.length ? $("#invBulk").value : "";
  save();
  $("#invMsg").innerHTML = `<div class="msg ${errs.length ? "warn" : "ok"}">დაემატა ${ok}${errs.length ? " · " + errs.map(esc).join(" · ") : ""}</div>`;
};
$("#invSearch").addEventListener("input", renderInvites);
function invStatus(i){
  if(i.cancelled) return `<span class="tag no">გაუქმდა</span>`;
  if(i.checkedIn) return `<span class="tag ok">მოვიდა ${time(i.checkedIn.at)}</span>`;
  return `<span class="tag">მოლოდინში</span>`;
}
function renderInvites(){
  const q = $("#invSearch").value.trim().toLowerCase();
  const rows = $("#invRows"); rows.replaceChildren();
  const list = st.invites.filter(i => !q || [i.name, i.cat, i.by, i.contact, i.code].join(" ").toLowerCase().includes(q));
  if(!list.length){ rows.innerHTML = `<tr><td colspan="6" class="empty">ინვაითები ჯერ არ არის.</td></tr>`; }
  list.forEach(i => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td><b>${esc(i.name)}</b><br><small class="note">${esc(i.contact)}${i.last4 ? " · ID ••" + esc(i.last4) : ""}</small></td><td>${esc(i.cat)}</td><td>${esc(i.by)}</td><td>${esc(dayName(i.days))}</td><td>${invStatus(i)}</td><td style="white-space:nowrap"></td>`;
    const cell = tr.lastElementChild;
    const q1 = document.createElement("button"); q1.className = "btn ghost"; q1.style.padding = "7px 10px"; q1.textContent = "QR"; q1.onclick = () => showQR(i); cell.append(q1);
    if(!i.cancelled && !i.checkedIn){
      const x = document.createElement("button"); x.className = "btn red"; x.style.cssText = "padding:7px 10px;margin-left:6px"; x.textContent = "გაუქმება";
      x.onclick = () => { if(confirm(`გავაუქმო ${i.name}-ის ინვაითი? QR აღარ იმუშავებს.`)){ i.cancelled = { by: me.value, at: Date.now() }; save(); } };
      cell.append(x);
    }
    rows.append(tr);
  });
  const qb = $("#invQuota"); qb.replaceChildren();
  C.inviters.forEach(p => {
    const n = liveInvites().filter(i => i.by === p.name).length;
    const el = document.createElement("div"); el.className = "item";
    el.innerHTML = `<div class="grow"><b>${esc(p.name)}</b><div class="meter"><i style="width:${Math.min(100, n / p.limit * 100)}%"></i></div></div><span class="note">${n} / ${p.limit}</span>`;
    qb.append(el);
  });
}
function showQR(i){
  $("#qrName").textContent = i.name;
  $("#qrMeta").textContent = `${i.cat} · ${dayName(i.days)} · ${i.code}`;
  const box = $("#qrBox"); box.replaceChildren();
  if(window.QRCode) new QRCode(box, { text: i.code, width: 220, height: 220, colorDark: "#141414", colorLight: "#ffffff" });
  else box.textContent = i.code;
  $("#qrCopy").onclick = () => { navigator.clipboard?.writeText(i.code); $("#qrCopy").textContent = "დაკოპირდა ✓"; setTimeout(() => $("#qrCopy").textContent = "კოდის კოპირება", 1500); };
  $("#qrDlg").showModal();
}

/* =========================================================
   ENTRANCE SCANNER
   ========================================================= */
function check(raw){
  const code = raw.trim().toUpperCase().split("|")[0];
  const d = today.value, out = (ok, title, sub, kind) => {
    if(ok) st.entries.unshift({ code, kind, at: Date.now(), day: d, by: me.value, name: title });
    else st.entries.unshift({ code, kind: "denied", at: Date.now(), day: d, by: me.value, name: title, why: sub });
    st.entries = st.entries.slice(0, 500); save();
    $("#scanOut").innerHTML = `<div class="result ${ok ? "ok" : "no"}"><div class="big">${ok ? "✓" : "✕"}</div><b>${esc(title)}</b><p>${esc(sub)}</p></div>`;
  };
  if(!code) return;
  if(code.startsWith("INV-")){
    const i = st.invites.find(x => x.code === code);
    if(!i) return out(false, "ინვაითი ვერ მოიძებნა", code);
    if(i.cancelled) return out(false, i.name, "ინვაითი გაუქმებულია");
    if(i.checkedIn) return out(false, i.name, `QR უკვე გამოყენებულია ${time(i.checkedIn.at)}-ზე. ხელახალი შესვლა — სამაჯურით.`);
    if(i.days !== "all" && i.days !== d) return out(false, i.name, `მოქმედებს მხოლოდ: ${dayName(i.days)}`);
    i.checkedIn = { at: Date.now(), by: me.value, day: d };
    return out(true, i.name, `ინვაითი · ${i.cat} · ${i.by}${i.last4 ? " · შეამოწმე ID ••" + i.last4 : ""} · გაუკეთე ინვაითის სამაჯური`, "invite");
  }
  if(code.startsWith("RHEA-")){
    const t = onlineTickets().find(x => x.code === code);
    if(!t) return out(false, "ბილეთი ვერ მოიძებნა", code);
    const prev = st.entries.find(e => e.code === code && e.kind === "online");
    if(prev) return out(false, t.name, `ბილეთი უკვე დასკანერდა ${time(prev.at)}-ზე. ხელახალი შესვლა — სამაჯურით.`);
    return out(true, t.name, `ონლაინ ბილეთი · ${t.tier} · შეამოწმე ID ${t.pid.slice(0, 2)}•••${t.pid.slice(-2)} · გაუკეთე სამაჯური`, "online");
  }
  const s = st.sales.find(x => x.band === code);
  if(!s) return out(false, "სამაჯური სისტემაში არ არის", `${code} — არ გაყიდულა. არ გაუშვა.`);
  if(s.voided) return out(false, s.name, "ეს გაყიდვა გაუქმებულია");
  if(s.pass === "day" && s.day !== d) return out(false, s.name, `Day Pass მოქმედებს მხოლოდ: ${dayName(s.day)} (00:00-მდე)`);
  return out(true, s.name, s.pass === "full" ? "Full Pass · სამაჯური ✓" : `Day Pass · ${dayName(s.day)} ✓`, "band");
}
$("#scanForm").addEventListener("submit", e => { e.preventDefault(); check($("#scanCode").value); $("#scanCode").value = ""; $("#scanCode").focus(); });
function renderLog(){
  const box = $("#scanLog"); box.replaceChildren();
  const list = st.entries.filter(e => e.day === today.value).slice(0, 25);
  if(!list.length){ box.innerHTML = `<p class="empty">დღეს ჯერ არავინ შემოსულა.</p>`; return; }
  const label = { invite: "ინვაითი", online: "ონლაინ", band: "სამაჯური", denied: "უარი" };
  list.forEach(e => {
    const el = document.createElement("div"); el.className = "item";
    el.innerHTML = `<span class="tag ${e.kind === "denied" ? "no" : "ok"}">${label[e.kind]}</span><div class="grow"><b>${esc(e.name)}</b><small>${esc(e.code)} · ${time(e.at)}${e.why ? " · " + esc(e.why) : ""}</small></div>`;
    box.append(el);
  });
}
// camera: native BarcodeDetector where available, jsQR everywhere else. Needs https (or localhost).
let stream = null, raf = 0, cooldown = 0;
async function startCam(){
  const v = $("#cam"), note = $("#camNote");
  if(!navigator.mediaDevices?.getUserMedia){ note.textContent = "კამერა ამ ბრაუზერში/მისამართზე მიუწვდომელია (საჭიროა https)."; return; }
  try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }); }
  catch(e){ note.textContent = "კამერაზე წვდომა არ მოგვცა."; return; }
  v.srcObject = stream; v.hidden = false; await v.play(); $("#camBtn").textContent = "კამერის გამორთვა"; note.textContent = "მიუშვირე QR კამერას.";
  const det = "BarcodeDetector" in window ? new BarcodeDetector({ formats: ["qr_code"] }) : null;
  const cv = document.createElement("canvas"), cx = cv.getContext("2d", { willReadFrequently: true });
  const tick = async () => {
    if(!stream) return;
    if(v.readyState >= 2 && Date.now() > cooldown){
      let txt = null;
      if(det){ try { const r = await det.detect(v); txt = r[0]?.rawValue; } catch(e) {} }
      else if(window.jsQR){ cv.width = v.videoWidth; cv.height = v.videoHeight; cx.drawImage(v, 0, 0); const r = jsQR(cx.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height); txt = r?.data; }
      if(txt){ cooldown = Date.now() + 2500; check(txt); }
    }
    raf = requestAnimationFrame(tick);
  };
  tick();
}
function stopCam(){ if(stream){ stream.getTracks().forEach(t => t.stop()); stream = null; } cancelAnimationFrame(raf); $("#cam").hidden = true; $("#camBtn").textContent = "📷 კამერით სკანირება"; }
$("#camBtn").onclick = () => stream ? stopCam() : startCam();

/* =========================================================
   DASHBOARD
   ========================================================= */
function renderDash(){
  const live = liveSales(), inv = liveInvites();
  const sum = m => live.filter(s => s.method === m).reduce((a, s) => a + s.price, 0);
  const fcOk = st.fc.filter(x => x.decision === "ok").length, fcNo = st.fc.filter(x => x.decision === "no").length;
  const arrived = inv.filter(i => i.checkedIn).length;
  $("#dTop").innerHTML = [
    [live.length, "კარზე გაყიდული"], [money(sum("cash")), "ნაღდი"], [money(sum("card")), "ბარათი"],
    [onlineTickets().length, "ონლაინ ბილეთი"], [`${arrived} / ${inv.length}`, "ინვაითი: მოვიდა / გაცემული"],
    [`${fcOk} / ${fcNo}`, "Face control: ✓ / ✕"]
  ].map(([b, s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`).join("");
  $("#dDays").innerHTML = DAYS.map(d => {
    const u = used(d.id), dayPasses = live.filter(s => s.pass === "day" && s.day === d.id).length, inside = new Set(st.entries.filter(e => e.day === d.id && e.kind !== "denied").map(e => e.code)).size;
    return `<div class="stat"><span><i class="dot" style="background:${d.color}"></i>${esc(d.ka)}${d.id === today.value ? " · დღეს" : ""}</span><b>${u} / ${CAP}</b><span>დარჩა ${CAP - u} · Day Pass ${dayPasses} · შემოვიდა ${inside}</span><div class="meter"><i style="width:${Math.min(100, u / CAP * 100)}%"></i></div></div>`;
  }).join("");
  const cashiers = [...new Set(st.sales.map(s => s.cashier))];
  const tb = $("#dCash"); tb.replaceChildren();
  if(!cashiers.length) tb.innerHTML = `<tr><td colspan="7" class="empty">ჯერ გაყიდვა არ არის.</td></tr>`;
  cashiers.forEach(c => {
    const l = live.filter(s => s.cashier === c), cash = l.filter(s => s.method === "cash").reduce((a, s) => a + s.price, 0), card = l.filter(s => s.method === "card").reduce((a, s) => a + s.price, 0);
    const sh = st.shifts[c] || {};
    const has = sh.cash !== undefined && sh.cash !== "" && sh.pos !== undefined && sh.pos !== "";
    const diff = has ? (+sh.cash - cash) + (+sh.pos - card) : null;
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${esc(c)}</td><td class="num">${l.length}</td><td class="num">${money(cash)}</td><td class="num"><input class="inp" data-k="cash" style="width:90px;text-align:right" inputmode="numeric" value="${esc(sh.cash ?? "")}"></td><td class="num">${money(card)}</td><td class="num"><input class="inp" data-k="pos" style="width:90px;text-align:right" inputmode="numeric" value="${esc(sh.pos ?? "")}"></td><td class="num">${diff === null ? "—" : diff === 0 ? `<span class="tag ok">0 ✓</span>` : `<span class="tag no">${diff > 0 ? "+" : ""}${diff} ${CUR}</span>`}</td>`;
    $$("input", tr).forEach(inp => inp.onchange = () => { st.shifts[c] = Object.assign(st.shifts[c] || {}, { [inp.dataset.k]: inp.value.trim() }); save(); });
    tb.append(tr);
  });
  const rows = (keys, pick, lim) => keys.map(k => { const g = inv.filter(i => pick(i) === k); return `<tr><td>${esc(k)}</td><td class="num">${g.length}${lim ? " / " + lim(k) : ""}</td><td class="num">${g.filter(i => i.checkedIn).length}</td></tr>`; }).join("");
  $("#dInvCat").innerHTML = rows(C.inviteCategories, i => i.cat);
  $("#dInvBy").innerHTML = rows(C.inviters.map(i => i.name), i => i.by, k => C.inviters.find(i => i.name === k).limit);
  const vb = $("#dVoids"); vb.replaceChildren();
  const voids = st.sales.filter(s => s.voided);
  if(!voids.length) vb.innerHTML = `<p class="empty">არცერთი.</p>`;
  voids.forEach(s => { const el = document.createElement("div"); el.className = "item"; el.innerHTML = `<div class="grow"><b>${esc(s.name)} · ${esc(s.band)} · ${money(s.price)}</b><small>გაყიდა ${esc(s.cashier)} · გააუქმა ${esc(s.voided.by)} ${time(s.voided.at)} · მიზეზი: ${esc(s.voided.reason)}</small></div>`; vb.append(el); });
}
$("#exportBtn").onclick = () => {
  const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [["type", "name", "id_last4", "pass", "day", "price", "method", "receipt", "band", "staff", "time", "status"].join(",")];
  st.sales.forEach(s => lines.push(["door", s.name, s.last4, s.pass, s.day || "all", s.price, s.method, s.receipt, s.band, s.cashier, new Date(s.at).toISOString(), s.voided ? "voided: " + s.voided.reason : "ok"].map(q).join(",")));
  st.invites.forEach(i => lines.push(["invite", i.name, i.last4, i.cat, i.days, 0, "", "", i.code, i.by, new Date(i.at).toISOString(), i.cancelled ? "cancelled" : i.checkedIn ? "arrived" : "pending"].map(q).join(",")));
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + lines.join("\n")], { type: "text/csv" })); a.download = "rhea-gate.csv"; a.click();
};
$("#resetBtn").onclick = () => { if(confirm("წავშალო ყველა დემო მონაცემი ამ ბრაუზერში?")){ st = blank(); save(); } };

/* ---------- render ---------- */
function renderAll(){ renderFC(); fcCheck(); renderCash(); renderInvites(); renderLog(); renderDash(); }
addEventListener("storage", e => { if(e.key === KEY || e.key === "rhea-demo-applications"){ st = load(); renderAll(); } });
renderAll();
const lastTab = pref("rhea-gate-tab"); if(lastTab) $(`#tabs [data-v="${lastTab}"]`)?.click();
})();
