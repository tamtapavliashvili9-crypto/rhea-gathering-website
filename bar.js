/* =========================================================
   RHEA — bar app (DEMO)
   Bartender: tap drinks → tap 💵 / 💳. Nothing else.
   Manager: warehouse → bar transfers, cash pickups, one close per
   bar per day (count sealed units, full bottles, weigh opened ones).
   The system compares what was sold vs what was used, and cash vs
   what should be in the drawer, and flags bars that look wrong.
   Real build: one shared server, offline-first tablets. Here: localStorage.
   ========================================================= */
(() => {
const C = window.RHEA, B = C.bar;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
const KEY = "rhea-demo-bar";
const DAYS = C.festivalDays, CUR = C.currency;
const STOCK = Object.fromEntries(B.stock.map(s => [s.id, s]));
const MENU = Object.fromEntries(B.menu.map(m => [m.id, m]));
const BARS = B.bars, barOf = id => BARS.find(b => b.id === id);
const UNDO_MS = 30000;

/* ---------- state ---------- */
const blank = () => ({ sales: [], moves: [], pickups: [], closes: {}, checks: [] });
const load = () => { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch(e) { return blank(); } };
let st = load();
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch(e) {} };
const save = () => { persist(); renderAll(); };
const uid = p => p + "-" + Math.random().toString(36).slice(2, 8).toUpperCase();
const pref = (k, v) => { try { if(v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch(e) { return null; } };
const time = ts => new Date(ts).toLocaleTimeString("ka-GE", { hour: "2-digit", minute: "2-digit", hour12: false });
const money = n => `${Math.round(n).toLocaleString("en-US")} ${CUR}`;
const money2 = n => `${(Math.round(n * 100) / 100).toLocaleString("en-US")} ${CUR}`;
const pct = n => isFinite(n) ? `${Math.round(n * 100)}%` : "—";
const sum = (a, f) => a.reduce((x, y) => x + f(y), 0);

/* ---------- who / where / when ---------- */
const role = () => $("#me").value;
const isMgr = () => role() === "manager";
const curBar = () => $("#barSel").value;
const curDay = () => $("#today").value;
const dayIdx = id => DAYS.findIndex(d => d.id === id);

function initSelectors(){
  BARS.forEach(b => $("#barSel").append(new Option(b.name, b.id)));
  DAYS.forEach(d => $("#today").append(new Option(d.ka, d.id)));
  const iso = new Date().toISOString().slice(0, 10);
  const real = DAYS.find(d => d.date === iso);
  $("#today").value = real ? real.id : (pref("rhea-bar-day") || DAYS[0].id);
  $("#barSel").value = pref("rhea-bar-bar") || BARS[0].id;
  $("#me").value = pref("rhea-bar-role") || "bartender";
  $("#me").addEventListener("change", () => { pref("rhea-bar-role", role()); applyRole(); });
  $("#barSel").addEventListener("change", () => { pref("rhea-bar-bar", curBar()); cart = {}; renderAll(); });
  $("#today").addEventListener("change", () => { pref("rhea-bar-day", curDay()); renderAll(); });
}
function applyRole(){
  $$("#tabs [data-mgr]").forEach(b => b.hidden = !isMgr());
  if(!isMgr()) showTab("pos");
  renderAll();
}
function showTab(v){
  $$("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.v === v));
  $$(".view").forEach(s => s.classList.toggle("on", s.id === "v-" + v));
  pref("rhea-bar-tab", v);
}
$("#tabs").addEventListener("click", e => { const b = e.target.closest("button"); if(b) showTab(b.dataset.v); });

/* ---------- maths ---------- */
const salesOf = (bar, day) => st.sales.filter(s => s.bar === bar && s.day === day && !s.voided);
const usesOf = sale => {               // stock used by one sale, in base units (pcs or ml)
  const u = {};
  Object.entries(sale.items).forEach(([mid, q]) => Object.entries(MENU[mid].uses).forEach(([sid, n]) => u[sid] = (u[sid] || 0) + n * q));
  return u;
};
const costOf = uses => sum(Object.entries(uses), ([sid, n]) => n * unitCost(sid));
const unitCost = sid => { const s = STOCK[sid]; return s.type === "ml" ? s.cost / s.size : s.cost; };
function theoUse(bar, day){
  const u = {};
  salesOf(bar, day).forEach(s => Object.entries(usesOf(s)).forEach(([k, v]) => u[k] = (u[k] || 0) + v));
  return u;
}
const received = (bar, day) => {
  const r = {};
  st.moves.filter(m => m.bar === bar && m.day === day).forEach(m => r[m.item] = (r[m.item] || 0) + m.base);
  return r;
};
const closeKey = (bar, day) => bar + "|" + day;
const opening = (bar, day) => {        // previous festival day's closing count
  const i = dayIdx(day); if(i <= 0) return {};
  const prev = st.closes[closeKey(bar, DAYS[i - 1].id)];
  return prev ? prev.counts : {};
};
function cashExpected(bar, day){
  const cash = sum(salesOf(bar, day).filter(s => s.method === "cash"), s => s.total);
  const picked = sum(st.pickups.filter(p => p.bar === bar && p.day === day), p => p.amount);
  return { cash, picked, expected: B.float + cash - picked };
}
function barReport(bar, day){
  const sales = salesOf(bar, day), paid = sales.filter(s => s.method !== "comp");
  const cash = sum(paid.filter(s => s.method === "cash"), s => s.total);
  const card = sum(paid.filter(s => s.method === "card"), s => s.total);
  const theo = theoUse(bar, day);
  const cogs = costOf(theo);
  const comps = {}; B.comps.forEach(c => comps[c.id] = sum(sales.filter(s => s.method === "comp" && s.reason === c.id), s => sum(Object.values(s.items), q => q)));
  const hours = Array(24).fill(0); paid.forEach(s => hours[new Date(s.at).getHours()] += s.total);
  const r = { bar, sales, paid, cash, card, rev: cash + card, theo, cogs, comps, hours, drinks: sum(sales, s => sum(Object.values(s.items), q => q)) };
  const cl = st.closes[closeKey(bar, day)];
  if(cl){
    const op = opening(bar, day), rc = received(bar, day);
    r.lines = B.stock.map(s => {
      const actual = (op[s.id] || 0) + (rc[s.id] || 0) - (cl.counts[s.id] || 0);
      const t = theo[s.id] || 0, diff = actual - t;
      return { s, op: op[s.id] || 0, rc: rc[s.id] || 0, close: cl.counts[s.id] || 0, actual, theo: t, diff, loss: diff * unitCost(s.id) };
    }).filter(l => l.op || l.rc || l.close || l.theo);
    r.loss = sum(r.lines, l => Math.max(0, l.loss));
    r.lossPct = cogs ? r.loss / cogs : 0;
    const ce = cashExpected(bar, day);
    r.cashDiff = cl.cashCounted - ce.expected;
    r.cardDiff = cl.posTotal - card;
    r.closed = cl;
  }
  return r;
}
const fmtQty = (sid, n) => {
  const s = STOCK[sid];
  if(s.type === "ml") return `${(n / s.size).toFixed(1)} ბოთ.`;
  return `${Math.round(n * 10) / 10} ც.`;
};

/* ---------- POS ---------- */
let cart = {}, lastSale = null, undoTimer = null;
function renderMenu(){
  const m = $("#menu"); m.replaceChildren();
  B.menu.forEach(d => {
    const b = document.createElement("button"); b.className = "drink"; b.type = "button";
    b.style.setProperty("--c", d.color || "#888");
    const logo = d.img ? `<img class="logo" src="${esc(d.img)}" alt="">` : `<em class="logo">${d.icon || "🥤"}</em>`;
    b.innerHTML = `${logo}<b>${esc(d.name)}</b><span>${d.price} ${CUR}</span>` + (cart[d.id] ? `<i>${cart[d.id]}</i>` : "");
    b.addEventListener("click", () => { cart[d.id] = (cart[d.id] || 0) + 1; renderCart(); });
    m.append(b);
  });
}
const cartTotal = () => sum(Object.entries(cart), ([id, q]) => MENU[id].price * q);
function renderCart(){
  renderMenu();
  const L = $("#lines"); L.replaceChildren();
  const ids = Object.keys(cart);
  if(!ids.length) L.innerHTML = `<span class="note">დააჭირე სასმელს</span>`;
  ids.forEach(id => {
    const m = MENU[id], row = document.createElement("div"); row.className = "line";
    row.innerHTML = `<span class="ln">${m.icon || ""} ${esc(m.name)}</span><span class="lp">${m.price * cart[id]} ${CUR}</span>
      <span class="step"><button type="button" data-d="-1" aria-label="ერთით ნაკლები">−</button><b>${cart[id]}</b><button type="button" data-d="1" aria-label="ერთით მეტი">+</button></span>`;
    row.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
      cart[id] += +b.dataset.d; if(cart[id] <= 0) delete cart[id]; renderCart();
    }));
    L.append(row);
  });
  $("#total").textContent = `${cartTotal()} ${CUR}`;
  const empty = !ids.length;
  $("#payCash").disabled = $("#payCard").disabled = empty;
  $$("#comps .btn").forEach(b => b.disabled = empty);
  $("#clear").hidden = empty;
}
function sell(method, reason){
  if(!Object.keys(cart).length) return;
  const sale = { id: uid("S"), bar: curBar(), day: curDay(), at: Date.now(), items: cart, total: method === "comp" ? 0 : cartTotal(), method, reason: reason || "" };
  st.sales.push(sale); cart = {}; lastSale = sale.id;
  persist();
  toast(method === "comp" ? `✓ უფასო · ${B.comps.find(c => c.id === reason).name}` : `✓ ${sale.total} ${CUR} · ${method === "cash" ? "ნაღდი" : "ბარათი"}`);
  renderCart(); renderRecent(); startUndo();
  if(isMgr()) renderAll();
}
function startUndo(){
  clearInterval(undoTimer);
  const s = st.sales.find(x => x.id === lastSale);
  const tick = () => {
    const left = s ? UNDO_MS - (Date.now() - s.at) : 0;
    if(!s || s.voided || left <= 0){ $("#undo").hidden = true; clearInterval(undoTimer); return; }
    $("#undo").hidden = false; $("#undoT").textContent = `· ${Math.ceil(left / 1000)}წ`;
  };
  tick(); undoTimer = setInterval(tick, 500);
}
$("#undo").addEventListener("click", () => {
  const s = st.sales.find(x => x.id === lastSale);
  if(s && Date.now() - s.at <= UNDO_MS){ s.voided = { by: "ბარმენი", at: Date.now(), reason: "გაუქმდა 30 წამში" }; persist(); toast("↩ გაუქმდა", true); }
  $("#undo").hidden = true; renderRecent(); if(isMgr()) renderAll();
});
$("#payCash").addEventListener("click", () => sell("cash"));
$("#payCard").addEventListener("click", () => sell("card"));
$("#clear").addEventListener("click", () => { cart = {}; renderCart(); });
B.comps.forEach(c => {
  const b = document.createElement("button"); b.className = "btn ghost"; b.type = "button"; b.textContent = c.name;
  b.addEventListener("click", () => sell("comp", c.id));
  $("#comps").append(b);
});
const itemsTxt = items => Object.entries(items).map(([id, q]) => `${q}× ${MENU[id].name}`).join(", ");
function renderTally(){
  const list = salesOf(curBar(), curDay()), paid = list.filter(s => s.method !== "comp");
  const cash = sum(paid.filter(s => s.method === "cash"), s => s.total), card = sum(paid.filter(s => s.method === "card"), s => s.total);
  const drinks = sum(paid, s => sum(Object.values(s.items), q => q)), comps = sum(list.filter(s => s.method === "comp"), s => sum(Object.values(s.items), q => q));
  $("#tally").innerHTML = `<div class="t-main"><small>${esc(barOf(curBar()).name)} · დღეს შემოვიდა</small><b>${money(cash + card)}</b></div>
    <div><small>💵 ნაღდი</small><b>${money(cash)}</b></div><div><small>💳 ბარათი</small><b>${money(card)}</b></div>
    <div><small>სასმელი</small><b>${drinks}</b></div><div><small>უფასო</small><b>${comps}</b></div>`;
}
function renderRecent(){
  renderTally();
  $("#posBarName").textContent = barOf(curBar()).name;
  const box = $("#recent"); box.replaceChildren();
  const list = st.sales.filter(s => s.bar === curBar() && s.day === curDay()).slice(-8).reverse();
  if(!list.length){ box.innerHTML = `<div class="empty">ჯერ არაფერი გაყიდულა.</div>`; return; }
  list.forEach(s => {
    const el = document.createElement("div"); el.className = "item";
    const how = s.method === "cash" ? "💵" : s.method === "card" ? "💳" : B.comps.find(c => c.id === s.reason).name;
    el.innerHTML = `<div class="grow"><b>${esc(itemsTxt(s.items))}</b><small>${time(s.at)} · ${how}${s.voided ? " · <span class='tag no'>გაუქმდა</span>" : ""}</small></div><b>${s.total ? money(s.total) : ""}</b>`;
    if(isMgr() && !s.voided){
      const v = document.createElement("button"); v.className = "btn red"; v.style.padding = "7px 10px"; v.textContent = "გაუქმება";
      v.addEventListener("click", () => { const why = prompt("გაუქმების მიზეზი:"); if(!why) return; s.voided = { by: "მენეჯერი", at: Date.now(), reason: why }; save(); });
      el.append(v);
    }
    box.append(el);
  });
}

/* ---------- toast ---------- */
let toastT;
function toast(text, bad){
  const t = $("#toast"); t.textContent = text; t.className = "toast" + (bad ? " no" : ""); t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 1400);
}

/* ---------- warehouse ---------- */
B.stock.forEach(s => $("#moveItem").append(new Option(s.name, s.id)));
function renderMoveUnit(){
  const s = STOCK[$("#moveItem").value], q = $("#moveQuick"); q.replaceChildren();
  $("#moveUnitLbl").textContent = s.type === "ml" ? "სავსე ბოთლი (ც.)" : "ცალი";
  const opts = s.type === "ml" ? [1, 3, 6] : [s.case, s.case * 5, s.case * 10];
  opts.forEach(n => {
    const c = document.createElement("button"); c.type = "button"; c.className = "chip";
    c.textContent = s.type === "ml" ? `${n} ბოთ.` : `${n / s.case} ყუთი`;
    c.addEventListener("click", () => $("#moveQty").value = n);
    q.append(c);
  });
}
$("#moveItem").addEventListener("change", renderMoveUnit);
$("#moveForm").addEventListener("submit", e => {
  e.preventDefault();
  const s = STOCK[$("#moveItem").value], n = +$("#moveQty").value;
  if(!(n > 0)) return;
  st.moves.push({ id: uid("M"), bar: curBar(), day: curDay(), at: Date.now(), item: s.id, qty: n, base: s.type === "ml" ? n * s.size : n });
  $("#moveQty").value = "";
  $("#moveMsg").innerHTML = `<div class="msg ok">✓ ${esc(barOf(curBar()).name)}: ${n} ${s.type === "ml" ? "ბოთ." : "ც."} ${esc(s.name)}</div>`;
  save();
});
function renderMoves(){
  $("#moveBar").textContent = $("#moveBar2").textContent = barOf(curBar()).name;
  const box = $("#moveList"); box.replaceChildren();
  const op = opening(curBar(), curDay());
  const opTxt = Object.entries(op).filter(([, v]) => v > 0).map(([k, v]) => `${STOCK[k].name}: ${fmtQty(k, v)}`).join(" · ");
  if(dayIdx(curDay()) > 0) box.insertAdjacentHTML("beforeend", `<div class="item"><div class="grow"><b>გუშინდელი ნაშთი</b><small>${opTxt ? esc(opTxt) : "წინა დღე ჯერ არ დახურულა"}</small></div></div>`);
  const list = st.moves.filter(m => m.bar === curBar() && m.day === curDay()).reverse();
  if(!list.length){ box.insertAdjacentHTML("beforeend", `<div class="empty">დღეს ჯერ არაფერი გადაცემულა.</div>`); return; }
  list.forEach(m => {
    const el = document.createElement("div"); el.className = "item";
    el.innerHTML = `<div class="grow"><b>${esc(STOCK[m.item].name)}</b><small>${time(m.at)}</small></div><b>${m.qty} ${STOCK[m.item].type === "ml" ? "ბოთ." : "ც."}</b>`;
    const x = document.createElement("button"); x.className = "btn red"; x.style.padding = "7px 10px"; x.textContent = "✕";
    x.addEventListener("click", () => { if(confirm("წავშალო ეს ჩანაწერი?")){ st.moves = st.moves.filter(y => y !== m); save(); } });
    el.append(x); box.append(el);
  });
}

/* ---------- day close ---------- */
$("#pickForm").addEventListener("submit", e => {
  e.preventDefault();
  const n = +$("#pickAmt").value; if(!(n > 0)) return;
  st.pickups.push({ id: uid("P"), bar: curBar(), day: curDay(), at: Date.now(), amount: n });
  $("#pickAmt").value = ""; save();
});
const parseWeights = txt => String(txt || "").split(/[,\s;]+/).map(Number).filter(n => n > 0);
const mlFromWeights = (s, ws) => sum(ws, g => Math.max(0, Math.min(1, (g - s.empty) / (s.full - s.empty))) * s.size);
function renderClose(){
  const bar = curBar(), day = curDay(), cl = st.closes[closeKey(bar, day)];
  $("#closeBar").textContent = `${barOf(bar).name} · ${DAYS[dayIdx(day)].ka}`;
  const pl = $("#pickList"); pl.replaceChildren();
  st.pickups.filter(p => p.bar === bar && p.day === day).forEach(p => pl.insertAdjacentHTML("beforeend", `<div class="item"><div class="grow"><b>${money(p.amount)}</b><small>${time(p.at)}</small></div></div>`));
  const ce = cashExpected(bar, day);
  $("#cashBox").innerHTML = `<h3>ყუთში ახლა უნდა იყოს</h3>
    <table><tr><td>ხურდა დასაწყისში</td><td class="num">${money(B.float)}</td></tr>
    <tr><td>+ ნაღდი გაყიდვები</td><td class="num">${money(ce.cash)}</td></tr>
    <tr><td>− აღებული</td><td class="num">${money(ce.picked)}</td></tr>
    <tr><th>= უნდა იყოს</th><th class="num" style="color:var(--ink);font-size:1rem">${money(ce.expected)}</th></tr></table>`;
  // count table
  const op = opening(bar, day), rc = received(bar, day), th = theoUse(bar, day);
  const t = $("#countTbl");
  t.innerHTML = `<tr><th>პროდუქტი</th><th class="num">ჰქონდა + მიიღო</th><th class="num">გაიყიდა</th><th>დახურული / სავსე (ც.)</th><th>გახსნილი ბოთლები (გრ.)</th><th class="num">დარჩა</th></tr>`;
  B.stock.forEach(s => {
    const prev = cl && cl.raw ? cl.raw[s.id] : null;
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${esc(s.name)}</td><td class="num">${fmtQty(s.id, (op[s.id] || 0) + (rc[s.id] || 0))}</td><td class="num">${fmtQty(s.id, th[s.id] || 0)}</td>
      <td><input class="inp cnt" type="number" min="0" inputmode="numeric" data-full="${s.id}" value="${prev ? prev.full : ""}" placeholder="0"></td>
      <td>${s.type === "ml" ? `<input class="inp w" data-w="${s.id}" inputmode="decimal" placeholder="მაგ. 830, 610" value="${prev ? esc(prev.w) : ""}">` : `<span class="note">—</span>`}</td>
      <td class="num" data-left="${s.id}">—</td>`;
    t.append(tr);
  });
  const upd = () => B.stock.forEach(s => {
    const full = +($(`[data-full="${s.id}"]`).value || 0);
    const ml = s.type === "ml" ? full * s.size + mlFromWeights(s, parseWeights($(`[data-w="${s.id}"]`).value)) : full;
    $(`[data-left="${s.id}"]`).textContent = fmtQty(s.id, ml);
  });
  t.oninput = upd; upd();
  $("#cashCounted").value = cl ? cl.cashCounted : "";
  $("#posTotal").value = cl ? cl.posTotal : "";
  renderCloseResult();
}
$("#closeForm").addEventListener("submit", e => {
  e.preventDefault();
  const counts = {}, raw = {};
  B.stock.forEach(s => {
    const full = +($(`[data-full="${s.id}"]`).value || 0);
    const w = s.type === "ml" ? $(`[data-w="${s.id}"]`).value : "";
    raw[s.id] = { full, w };
    counts[s.id] = s.type === "ml" ? full * s.size + mlFromWeights(s, parseWeights(w)) : full;
  });
  st.closes[closeKey(curBar(), curDay())] = { counts, raw, cashCounted: +$("#cashCounted").value, posTotal: +$("#posTotal").value, at: Date.now() };
  save();
  $("#closeResult").scrollIntoView({ behavior: "smooth", block: "start" });
});
const cls = (v, warn, bad) => v >= bad ? "bad" : v >= warn ? "warn" : "good";
function renderCloseResult(){
  const r = barReport(curBar(), curDay()), box = $("#closeResult");
  if(!r.closed){ box.hidden = true; return; }
  box.hidden = false;
  const rows = r.lines.map(l => `<tr><td>${esc(l.s.name)}</td><td class="num">${fmtQty(l.s.id, l.actual)}</td><td class="num">${fmtQty(l.s.id, l.theo)}</td>
    <td class="num ${cls(l.actual ? l.diff / l.actual : 0, .03, .06)}">${l.diff > 0 ? "−" : l.diff < 0 ? "+" : ""}${fmtQty(l.s.id, Math.abs(l.diff))}</td><td class="num">${l.loss > 0 ? money2(l.loss) : "—"}</td></tr>`).join("");
  box.innerHTML = `<h3>შედეგი</h3>
    <div class="stats">
      <div class="stat"><b class="${r.cashDiff < -10 ? "bad" : ""}" style="color:${r.cashDiff < -10 ? "var(--red)" : r.cashDiff > 10 ? "var(--amber)" : "var(--green)"}">${r.cashDiff > 0 ? "+" : ""}${money(r.cashDiff)}</b><span>ნაღდის სხვაობა</span></div>
      <div class="stat"><b style="color:${Math.abs(r.cardDiff) > 1 ? "var(--red)" : "var(--green)"}">${r.cardDiff > 0 ? "+" : ""}${money(r.cardDiff)}</b><span>ბარათი: POS vs სისტემა</span></div>
      <div class="stat"><b style="color:${r.lossPct >= .06 ? "var(--red)" : r.lossPct >= .03 ? "var(--amber)" : "var(--green)"}">${money(r.loss)}</b><span>მარაგის დანაკლისი · ${pct(r.lossPct)} თვითღირ.-დან</span></div>
    </div>
    <div class="scroll"><table><tr><th>პროდუქტი</th><th class="num">დაიხარჯა</th><th class="num">გაყიდვით უნდა</th><th class="num">სხვაობა</th><th class="num">ზარალი</th></tr>${rows}</table></div>
    <p class="note" style="margin-top:10px">ნორმა: 3%-მდე მწვანე, 3–6% ყვითელი, 6%+ წითელი. „−" = აკლია, „+" = მეტია (ჩვეულებრივ დათვლის შეცდომა).</p>`;
}

/* ---------- dashboard ---------- */
function renderDash(){
  const day = curDay();
  $("#dashDay").textContent = DAYS[dayIdx(day)].ka;
  const reps = BARS.map(b => barReport(b.id, day));
  const T = { rev: sum(reps, r => r.rev), cash: sum(reps, r => r.cash), card: sum(reps, r => r.card), cogs: sum(reps, r => r.cogs), drinks: sum(reps, r => r.drinks), comps: sum(reps, r => sum(Object.values(r.comps), x => x)), loss: sum(reps, r => r.loss || 0) };
  $("#dStats").innerHTML = [
    [money(T.rev), "შემოსავალი"], [money(T.cash), `ნაღდი · ${pct(T.cash / T.rev)}`], [money(T.card), `ბარათი · ${pct(T.card / T.rev)}`],
    [money(T.rev - T.cogs), `მოგება სასმელზე · ${pct((T.rev - T.cogs) / T.rev)}`], [T.drinks.toLocaleString("en-US"), "სასმელი სულ"], [T.comps, "უფასო"], [money(T.loss), "მარაგის დანაკლისი"]
  ].map(([b, s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`).join("");

  // flags
  const flags = [];
  reps.forEach(r => {
    const name = barOf(r.bar).name;
    const others = reps.filter(o => o !== r && o.rev > 0);
    const share = r.rev ? r.cash / r.rev : 0;
    const avg = others.length ? sum(others, o => o.cash) / Math.max(1, sum(others, o => o.rev)) : share;
    if(r.paid.length >= 20 && avg - share >= .12) flags.push(["red", `${name}: ნაღდის წილი საეჭვოდ დაბალია`, `${pct(share)}, სხვა ბარებში ${pct(avg)}. შეიძლება ნაღდს ღილაკის გარეშე იღებენ. გაგზავნე საიდუმლო მყიდველი.`]);
    if(r.closed){
      if(r.lossPct >= .06) flags.push(["red", `${name}: მარაგის დიდი დანაკლისი`, `${money(r.loss)} (${pct(r.lossPct)}). ${r.lines.filter(l => l.actual && l.diff / l.actual >= .06).map(l => l.s.name).join(", ")}`]);
      else if(r.lossPct >= .03) flags.push(["amber", `${name}: მარაგის დანაკლისი ${pct(r.lossPct)}`, `${money(r.loss)}. ჯერ ნორმის ზღვარზეა.`]);
      if(r.cashDiff <= -10) flags.push(["red", `${name}: ყუთს აკლია ${money(-r.cashDiff)}`, "დათვლილი ნაღდი ნაკლებია, ვიდრე სისტემით უნდა იყოს."]);
      if(Math.abs(r.cardDiff) > 1) flags.push(["amber", `${name}: ბარათის ჯამი არ ემთხვევა`, `POS-ში ${money(r.closed.posTotal)}, სისტემაში ${money(r.card)}. ხშირად = ბარმენმა 💳 დააჭირა, სტუმარმა ნაღდით გადაიხადა (ან პირიქით).`]);
    }
    B.comps.forEach(c => { if(r.comps[c.id] > c.limit) flags.push(["amber", `${name}: ${c.name} ლიმიტს გადასცდა`, `${r.comps[c.id]} / ${c.limit}`]); });
    const voids = st.sales.filter(s => s.bar === r.bar && s.day === day && s.voided).length;
    if(r.paid.length >= 20 && voids / r.paid.length > .05) flags.push(["amber", `${name}: ბევრი გაუქმება`, `${voids} გაუქმებული ${r.paid.length} გაყიდვაზე.`]);
  });
  $("#dFlags").innerHTML = flags.length ? flags.map(([c, b, p]) => `<div class="flag ${c}"><b>${esc(b)}</b>${esc(p)}</div>`).join("") : `<div class="flag ok">ყველაფერი ნორმაშია.</div>`;

  // bars table
  const maxH = Math.max(1, ...reps.flatMap(r => r.hours));
  const order = [18,19,20,21,22,23,0,1,2,3,4,5,6];
  $("#dBars").innerHTML = `<tr><th>ბარი</th><th class="num">შემოსავალი</th><th class="num">გაყიდვა</th><th class="num">ნაღდი %</th><th class="num">თვითღირ.</th><th class="num">მოგება %</th><th class="num">უფასო</th><th>საათობრივად (18→06)</th><th class="num">ნაღდის სხვ.</th><th class="num">დანაკლისი</th></tr>` +
    reps.map(r => {
      const others = reps.filter(o => o !== r && o.rev > 0);
      const avg = others.length ? sum(others, o => o.cash) / Math.max(1, sum(others, o => o.rev)) : 0;
      const share = r.rev ? r.cash / r.rev : 0;
      return `<tr><td><span class="dot" style="background:${barOf(r.bar).color}"></span>${esc(barOf(r.bar).name)}</td>
      <td class="num">${money(r.rev)}</td><td class="num">${r.paid.length}</td>
      <td class="num ${r.paid.length >= 20 && avg - share >= .12 ? "bad" : ""}">${pct(share)}</td>
      <td class="num">${money(r.cogs)}</td><td class="num">${r.rev ? pct((r.rev - r.cogs) / r.rev) : "—"}</td>
      <td class="num">${B.comps.map(c => r.comps[c.id]).join(" / ")}</td>
      <td><div class="hours">${order.map(h => `<i style="height:${Math.round(r.hours[h] / maxH * 100)}%" title="${h}:00 · ${money(r.hours[h])}"></i>`).join("")}</div></td>
      <td class="num ${r.closed ? (r.cashDiff <= -10 ? "bad" : "good") : ""}">${r.closed ? money(r.cashDiff) : "ღიაა"}</td>
      <td class="num ${r.closed ? cls(r.lossPct, .03, .06) : ""}">${r.closed ? `${money(r.loss)} · ${pct(r.lossPct)}` : "ღიაა"}</td></tr>`;
    }).join("");

  // drinks
  const dq = {}; reps.forEach(r => r.sales.forEach(s => Object.entries(s.items).forEach(([id, q]) => { dq[id] = dq[id] || { q: 0, rev: 0 }; dq[id].q += q; if(s.method !== "comp") dq[id].rev += q * MENU[id].price; })));
  $("#dDrinks").innerHTML = `<tr><th>სასმელი</th><th class="num">რაოდ.</th><th class="num">შემოსავალი</th><th class="num">თვითღირ. 1</th><th class="num">მოგება %</th></tr>` +
    B.menu.filter(m => dq[m.id]).sort((a, b) => dq[b.id].rev - dq[a.id].rev).map(m => {
      const c = costOf(m.uses);
      return `<tr><td>${esc(m.name)}</td><td class="num">${dq[m.id].q}</td><td class="num">${money(dq[m.id].rev)}</td><td class="num">${money2(c)}</td><td class="num">${pct((m.price - c) / m.price)}</td></tr>`;
    }).join("") || `<tr><td colspan="5" class="empty">ჯერ არაფერი.</td></tr>`;

  // stock variance across closed bars
  const closed = reps.filter(r => r.closed);
  if(!closed.length){ $("#dStock").innerHTML = `<tr><td class="empty">დღეს ჯერ არცერთი ბარი არ დახურულა.</td></tr>`; return; }
  $("#dStock").innerHTML = `<tr><th>პროდუქტი</th>${closed.map(r => `<th class="num">${esc(barOf(r.bar).name)}</th>`).join("")}</tr>` +
    B.stock.map(s => `<tr><td>${esc(s.name)}</td>${closed.map(r => { const l = r.lines.find(x => x.s.id === s.id); if(!l) return `<td class="num">—</td>`; const p = l.actual ? l.diff / l.actual : 0; return `<td class="num ${cls(p, .03, .06)}">${pct(p)}</td>`; }).join("")}</tr>`).join("");
}

/* ---------- mystery shopper ---------- */
BARS.forEach(b => $("#chkBar").append(new Option(b.name, b.id)));
B.menu.forEach(m => $("#chkDrink").append(new Option(m.name, m.id)));
$("#chkForm").addEventListener("submit", e => {
  e.preventDefault();
  const bar = $("#chkBar").value, drink = $("#chkDrink").value, [h, mi] = $("#chkTime").value.split(":").map(Number);
  const target = h * 60 + mi;
  const near = st.sales.filter(s => s.bar === bar && s.day === curDay() && !s.voided && s.method === "cash" && s.items[drink]).filter(s => {
    const d = new Date(s.at), m = d.getHours() * 60 + d.getMinutes();
    return Math.min(Math.abs(m - target), 1440 - Math.abs(m - target)) <= 10;
  });
  const ok = near.length > 0;
  st.checks.push({ at: Date.now(), bar, drink, time: $("#chkTime").value, ok });
  persist();
  $("#chkOut").innerHTML = ok
    ? `<div class="result ok"><div class="big">✓</div><b>ჩაწერილია</b><p>${near.map(s => `${time(s.at)} · ${esc(itemsTxt(s.items))} · ${money(s.total)}`).join("<br>")}</p></div>`
    : `<div class="result no"><div class="big">✕</div><b>ჩაწერილი არ არის</b><p>${esc(barOf(bar).name)}-ში ${$("#chkTime").value}-ის ±10 წუთში ნაღდი „${esc(MENU[drink].name)}" არ გაყიდულა.</p></div>`;
  renderChecks();
});
function renderChecks(){
  const box = $("#chkLog"); box.replaceChildren();
  if(!st.checks.length){ box.innerHTML = `<div class="empty">ჯერ არ შეგიმოწმებია.</div>`; return; }
  st.checks.slice().reverse().forEach(c => box.insertAdjacentHTML("beforeend", `<div class="item"><div class="grow"><b>${esc(barOf(c.bar).name)} · ${esc(c.time)} · ${esc(MENU[c.drink].name)}</b><small>შემოწმდა ${time(c.at)}</small></div><span class="tag ${c.ok ? "ok" : "no"}">${c.ok ? "✓ ჩაწერილია" : "✕ არ არის"}</span></div>`));
}

/* ---------- demo simulation ---------- */
$("#simBtn").addEventListener("click", () => {
  if(!confirm(`${DAYS[dayIdx(curDay())].ka}: წავშალო ამ დღის მონაცემები და ჩავსვა ერთი ღამის სიმულაცია?`)) return;
  const day = curDay(), d0 = new Date(DAYS[dayIdx(day)].date + "T18:00:00");
  st.sales = st.sales.filter(s => s.day !== day); st.moves = st.moves.filter(m => m.day !== day); st.pickups = st.pickups.filter(p => p.day !== day);
  BARS.forEach(b => delete st.closes[closeKey(b.id, day)]);
  const weights = { beer: 30, cider: 6, gt: 12, wc: 9, ve: 10, shot: 10, wine: 5, energy: 6, lemon: 4, water: 8 };
  const pick = () => { let r = Math.random() * sum(Object.values(weights), x => x); for(const [k, w] of Object.entries(weights)){ if((r -= w) < 0) return k; } return "beer"; };
  const curve = h => [.3,.5,.8,1,1,1,.9,.8,.6,.4,.2,.1][h] || .1;   // 18:00 → 05:00
  BARS.forEach((b, bi) => {
    const n = [900, 750, 820, 600][bi];
    const skim = b.id === "b3" ? .28 : 0;              // bar 3 pockets part of cash sales
    const hidden = {};
    for(let i = 0; i < n; i++){
      let h; do { h = Math.floor(Math.random() * 12); } while(Math.random() > curve(h));
      const at = d0.getTime() + h * 3600e3 + Math.floor(Math.random() * 3600e3);
      const items = {}; const k = Math.random() < .7 ? 1 : Math.random() < .8 ? 2 : 3;
      for(let j = 0; j < k; j++){ const id = pick(); items[id] = (items[id] || 0) + 1; }
      const total = sum(Object.entries(items), ([id, q]) => MENU[id].price * q);
      const r = Math.random();
      if(r < .03){ const c = B.comps[Math.floor(Math.random() * 3)].id; st.sales.push({ id: uid("S"), bar: b.id, day, at, items, total: 0, method: "comp", reason: c }); continue; }
      const method = Math.random() < .52 ? "cash" : "card";
      if(method === "cash" && Math.random() < skim){   // poured, cash taken, never rung up
        const u = usesOf({ items }); Object.entries(u).forEach(([kk, v]) => hidden[kk] = (hidden[kk] || 0) + v); continue;
      }
      st.sales.push({ id: uid("S"), bar: b.id, day, at, items, total, method, reason: "" });
    }
    // stock in: enough to cover, in cases / bottles
    const used = theoUse(b.id, day); Object.entries(hidden).forEach(([k, v]) => used[k] = (used[k] || 0) + v);
    const op = opening(b.id, day);
    B.stock.forEach(s => {
      const need = Math.max(0, (used[s.id] || 0) * 1.25 - (op[s.id] || 0));
      if(!need) return;
      const qty = s.type === "ml" ? Math.ceil(need / s.size) : Math.ceil(need / s.case) * s.case;
      st.moves.push({ id: uid("M"), bar: b.id, day, at: d0.getTime() - 3600e3, item: s.id, qty, base: s.type === "ml" ? qty * s.size : qty });
    });
    // pickups
    const ce = cashExpected(b.id, day);
    [0.35, 0.35].forEach((f, i) => st.pickups.push({ id: uid("P"), bar: b.id, day, at: d0.getTime() + (3 + i * 3) * 3600e3, amount: Math.floor(ce.cash * f / 100) * 100 }));
    // close: real usage = theo + small waste (+ hidden for bar 3)
    const rc = received(b.id, day), counts = {}, raw = {};
    B.stock.forEach(s => {
      const waste = 1 + (Math.random() * .03);
      const real = (theoUse(b.id, day)[s.id] || 0) * waste + (hidden[s.id] || 0);
      let left = Math.max(0, (op[s.id] || 0) + (rc[s.id] || 0) - real);
      if(s.type === "ml"){
        const full = Math.floor(left / s.size), rest = left - full * s.size;
        const g = Math.round(s.empty + rest / s.size * (s.full - s.empty));
        raw[s.id] = { full, w: rest > 0 ? String(g) : "" };
        counts[s.id] = full * s.size + mlFromWeights(s, parseWeights(raw[s.id].w));
      } else { left = Math.round(left); raw[s.id] = { full: left, w: "" }; counts[s.id] = left; }
    });
    const ce2 = cashExpected(b.id, day);
    const card = sum(salesOf(b.id, day).filter(s => s.method === "card"), s => s.total);
    st.closes[closeKey(b.id, day)] = { counts, raw, cashCounted: Math.round(ce2.expected + (b.id === "b2" ? -40 : Math.round((Math.random() - .5) * 10))), posTotal: card, at: d0.getTime() + 11 * 3600e3 };
  });
  save(); toast("✓ სიმულაცია მზადაა");
});
$("#resetBtn").addEventListener("click", () => { if(confirm("წავშალო ბარის ყველა დემო მონაცემი?")){ st = blank(); save(); } });
$("#csvBtn").addEventListener("click", () => {
  const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lines = [["bar", "day", "time", "items", "total", "method", "comp_reason", "status"].join(",")];
  st.sales.forEach(s => lines.push([barOf(s.bar).name, s.day, new Date(s.at).toISOString(), itemsTxt(s.items), s.total, s.method, s.reason, s.voided ? "voided: " + s.voided.reason : "ok"].map(q).join(",")));
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + lines.join("\n")], { type: "text/csv" })); a.download = "rhea-bar.csv"; a.click();
});

/* ---------- render ---------- */
function renderAll(){
  renderCart(); renderRecent();
  if(isMgr()){ renderMoves(); renderClose(); renderDash(); renderChecks(); }
}
initSelectors();
renderMoveUnit();
$$("#tabs [data-mgr]").forEach(b => b.hidden = !isMgr());
renderAll();
const lastTab = pref("rhea-bar-tab");
if(lastTab && isMgr() && $("#v-" + lastTab)) showTab(lastTab);
})();
