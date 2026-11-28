/* RHEA — face control (demo). Real build: login-protected page reading from the server. */
(() => {
const S = window.RheaStore;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
let filter = "pending", focus = 0;
S.seed();

const people = () => S.all().flatMap(a => a.holders.map((h, idx) => ({ a, h, idx })))
  .sort((x, y) => x.a.createdAt - y.a.createdAt);   // oldest first = fair queue
const mask = pid => pid.length > 4 ? pid.slice(0, 3) + "•".repeat(Math.max(0, pid.length - 5)) + pid.slice(-2) : pid;
const ago = ts => { const m = Math.round((Date.now() - ts) / 60000); return m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m/60)} h ago` : `${Math.round(m/1440)} d ago`; };

function render(){
  const all = people();
  const count = s => all.filter(p => p.h.status === s).length;
  $("#cPending").textContent = count("pending"); $("#cApproved").textContent = count("approved");
  $("#cRejected").textContent = count("rejected"); $("#cAll").textContent = all.length;
  $$("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.f === filter));
  const list = filter === "all" ? all : all.filter(p => p.h.status === filter);
  const grid = $("#grid"); grid.replaceChildren();
  if(!list.length){ grid.innerHTML = `<p class="empty">Nothing here.</p>`; return; }
  focus = Math.min(focus, list.length - 1);
  const hashId = location.hash.slice(1);
  list.forEach((p, i) => {
    const { a, h, idx } = p, age = S.ageOf(h.dob);
    const c = document.createElement("article");
    c.className = "card" + (i === focus ? " focus" : "");
    c.dataset.i = i;
    c.innerHTML = `
      <div class="card__img"><img alt=""><span class="card__st ${h.status}">${h.status === "pending" ? "In review" : h.status === "approved" ? "Approved" : "Rejected"}</span></div>
      <div class="card__body">
        <div class="name"><span class="n"></span><span class="age ${age < 18 ? "minor" : ""}">${age}</span></div>
        <dl>
          <dt>Date of birth</dt><dd class="dob"></dd>
          <dt>ID / passport</dt><dd class="pid"></dd>
          <dt>Pass</dt><dd class="tier"></dd>
          <dt>Application</dt><dd class="app"></dd>
          <dt>Submitted</dt><dd>${ago(a.createdAt)}</dd>
        </dl>
        <a class="profile" target="_blank" rel="noopener"><span><span class="pl"></span><small class="url"></small></span><span>↗</span></a>
        <div class="actions"></div>
      </div>`;
    $("img", c).src = h.selfie;
    $(".n", c).textContent = h.name;
    $(".dob", c).textContent = h.dob;
    $(".pid", c).textContent = mask(h.pid);
    $(".tier", c).textContent = `${a.tierName} · ${a.year}`;
    $(".app", c).textContent = `${a.id}${a.holders.length > 1 ? ` · guest ${idx + 1}/${a.holders.length}` : ""}`;
    const pr = $(".profile", c); pr.href = h.social;
    $(".pl", c).textContent = "Open " + S.platformOf(h.social);
    $(".url", c).textContent = h.social.replace(/^https?:\/\/(www\.)?/, "");
    const act = $(".actions", c);
    if(h.status === "pending"){
      act.innerHTML = `<button class="ok">Approve</button><button class="no">Reject</button>`;
      $(".ok", act).onclick = () => decide(p, "approved");
      $(".no", act).onclick = () => decide(p, "rejected");
    } else {
      act.innerHTML = `<button class="undo">Move back to review</button>`;
      $(".undo", act).onclick = () => decide(p, "pending");
    }
    c.addEventListener("click", e => { if(!e.target.closest("button,a")){ focus = i; markFocus(); } });
    grid.append(c);
    if(hashId && a.id === hashId && i === 0) focus = 0;
  });
  if(hashId){ const t = $$(".card").find(c => $(".app", c).textContent.startsWith(hashId)); if(t){ focus = +t.dataset.i; markFocus(true); } history.replaceState(null, "", location.pathname); }
}
function markFocus(scroll){
  $$(".card").forEach((c, i) => c.classList.toggle("focus", i === focus));
  const el = $$(".card")[focus]; if(el && scroll !== false) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
function decide(p, status){
  S.setStatus(p.a.id, p.idx, status);
  toast(status === "approved" ? `Approved ${p.h.name} — payment link sent by SMS & email (simulated)`
      : status === "rejected" ? `Rejected ${p.h.name} — guest notified, nothing charged (simulated)`
      : `${p.h.name} moved back to review`);
  render();
}
let tt; function toast(msg){ const t = $("#toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2600); }

$$("#tabs button").forEach(b => b.onclick = () => { filter = b.dataset.f; focus = 0; render(); });
$("#reset").onclick = () => { S.reset(); filter = "pending"; focus = 0; render(); toast("Demo data reset"); };
addEventListener("keydown", e => {
  if(e.target.closest("input,textarea")) return;
  const cards = $$(".card"); if(!cards.length) return;
  const k = e.key.toLowerCase();
  if(k === "j" || k === "arrowdown"){ focus = Math.min(cards.length - 1, focus + 1); markFocus(); e.preventDefault(); }
  else if(k === "k" || k === "arrowup"){ focus = Math.max(0, focus - 1); markFocus(); e.preventDefault(); }
  else if(k === "a"){ const b = $(".ok", cards[focus]); b && b.click(); }
  else if(k === "r"){ const b = $(".no", cards[focus]); b && b.click(); }
  else if(k === "o"){ const a = $(".profile", cards[focus]); a && window.open(a.href, "_blank", "noopener"); }
});
addEventListener("storage", e => { if(e.key === "rhea-demo-applications") render(); });
render();
})();
