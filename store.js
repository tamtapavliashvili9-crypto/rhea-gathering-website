/* =========================================================
   RHEA — DEMO application store
   In the real build this is a server + database. Here it keeps
   applications in this browser only (localStorage), so the
   public site and the face-control page can talk to each other.
   ========================================================= */
window.RheaStore = (() => {
  const KEY = "rhea-demo-applications";
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch(e) { return []; } };
  const write = list => { try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch(e) { return false; } };
  const uid = () => "A" + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).slice(2, 4).toUpperCase();

  function normalizeSocial(v){
    v = (v || "").trim();
    if(/^@[\w.]{2,30}$/.test(v)) return "https://www.instagram.com/" + v.slice(1) + "/";
    if(/^(https?:\/\/)?(www\.|m\.)?(instagram\.com|facebook\.com|fb\.com)\/[\w.\-]{2,}/i.test(v))
      return /^https?:\/\//i.test(v) ? v : "https://" + v;
    return null;
  }
  const platformOf = url => /instagram/i.test(url) ? "Instagram" : "Facebook";
  const ageOf = dob => { const d = new Date(dob), n = new Date(); let a = n.getFullYear() - d.getFullYear(); if(n < new Date(n.getFullYear(), d.getMonth(), d.getDate())) a--; return a; };

  // demo seed so the face-control page is not empty on first open
  function seed(){
    try { if(localStorage.getItem(KEY + "-seeded")) return; localStorage.setItem(KEY + "-seeded", "1"); } catch(e) { return; }
    const ph = (txt, hue) => {
      const c = document.createElement("canvas"); c.width = c.height = 240; const x = c.getContext("2d");
      const g = x.createLinearGradient(0, 0, 240, 240); g.addColorStop(0, `hsl(${hue},4%,32%)`); g.addColorStop(1, `hsl(${hue},4%,14%)`);
      x.fillStyle = g; x.fillRect(0, 0, 240, 240);
      x.fillStyle = "rgba(255,255,255,.18)"; x.beginPath(); x.arc(120, 100, 46, 0, 7); x.fill(); x.beginPath(); x.ellipse(120, 230, 86, 70, 0, 0, 7); x.fill();
      x.fillStyle = "rgba(255,255,255,.75)"; x.font = "600 22px sans-serif"; x.textAlign = "center"; x.fillText(txt, 120, 108);
      return c.toDataURL("image/jpeg", .8);
    };
    const people = [
      ["Demo Guest One", "1996-04-12", "@demo.guest.one", 0],
      ["Demo Guest Two", "1999-09-03", "facebook.com/demo.guest.two", 30],
      ["Demo Guest Three", "2001-01-22", "@demo.guest.three", 60],
      ["Demo Guest Four", "1993-06-30", "@demo.guest.four", 90],
      ["Demo Guest Five", "2002-11-08", "facebook.com/demo.guest.five", 120]
    ];
    const now = Date.now();
    const list = people.map((p, i) => ({
      id: uid() + i, createdAt: now - (i + 1) * 3600e3, year: 2027, tier: "early-full", tierName: "Early Bird · Full Pass · 3 days", price: 90,
      email: `guest${i+1}@example.com`, phone: "+995 555 00 00 0" + i,
      holders: [{ name: p[0], pid: "0100100" + (1000 + i * 137), dob: p[1], social: normalizeSocial(p[2]), selfie: ph(p[0].split(" ").map(w => w[0]).join(""), p[3]), status: "pending" }]
    }));
    write(read().concat(list));
  }

  return {
    all: read,
    get: id => read().find(a => a.id === id),
    add(app){ const list = read(); app.id = uid(); app.createdAt = Date.now(); list.unshift(app); return write(list) ? app : null; },
    setStatus(id, idx, status){ const list = read(); const a = list.find(x => x.id === id); if(!a) return; a.holders[idx].status = status; a.holders[idx].reviewedAt = Date.now(); write(list); },
    setTicket(id, idx, code){ const list = read(); const a = list.find(x => x.id === id); if(!a) return; a.holders[idx].ticket = code; write(list); },
    markPaid(id){ const list = read(); const a = list.find(x => x.id === id); if(!a) return; a.paidAt = Date.now(); write(list); },
    reset(){ write([]); try { localStorage.removeItem(KEY + "-seeded"); } catch(e) {} seed(); },
    seed, normalizeSocial, platformOf, ageOf
  };
})();
