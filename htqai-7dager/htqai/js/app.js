/* HamarTech Quest AI – main app. Vanilla JS, ingen build. 7-dagers program. */
/* ---------- feilvisning på siden ---------- */
function showErr(msg) {
    let b = document.getElementById("jsErr");
    if (!b) { b = document.createElement("div"); b.id = "jsErr"; b.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:9999;background:#b00020;color:#fff;padding:10px 16px;font:14px/1.4 monospace;white-space:pre-wrap;max-height:40vh;overflow:auto"; document.body.prepend(b) }
    b.textContent += msg + "\n"
}
addEventListener("error", e => showErr("JS-feil: " + e.message + " (linje " + e.lineno + ")"));
addEventListener("unhandledrejection", e => showErr("Feil: " + (e.reason && e.reason.message || e.reason)));
["CONFIG", "STATIONS", "DAYS", "SEVEN_DAY_IDS", "TEAMS", "RULES", "FAQ"].forEach(n => { let t; try { t = new Function("return typeof " + n)() } catch { t = "undefined" } if (t === "undefined") showErr("Mangler i js/data.js: " + n) });
/* ---------- hjelpere ---------- */
const NOOP = new Proxy(function () { }, { get: () => NOOP, set: () => true, apply: () => NOOP });
const $ = (s, r = document) => { const el = r.querySelector(s); if (!el) console.warn("Mangler element i HTML:", s); return el || NOOP }, $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }, set: (k, v) => localStorage.setItem(k, JSON.stringify(v)) };
const st = id => STATIONS.find(s => s.id === id);
let curDay = 1, admin = false;
const overrides = () => store.get("htq_over", {});
function schedule() {
    return SEVEN_DAY_IDS.map((id, i) => {
        const d = DAYS.find(x => x.id === id), o = overrides()[id] || {}; const date = new Date(Date.UTC(2027, 6, 7 + i));
        return { ...d, ...(o.stations ? { stations: o.stations } : {}), num: i + 1, date, dateStr: date.toLocaleDateString("no-NO", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }).replace(/[\/]/g, "."), tt: o.tt || null }
    })
}
const dayByNum = n => schedule().find(d => d.num === n) || schedule()[0];
/* Lagene roterer gjennom dagens stasjoner slik at to lag aldri er på samme stasjon samtidig */
function route(d, ti) { const S = d.stations.filter(x => x !== d.final), n = S.length; return [S[ti % n], S[(ti + 1) % n], d.final || S[(ti + 2) % n]] }
function timetable(d) {
    if (d.tt) return d.tt; const lab = b => b === 2 && d.final ? `Alle lag: ${st(d.final).name} (Station ${d.final})` : "Lagene roterer – se lagruten";
    return [["10:00–10:30", d.num === 1 ? "Oppmøte, registrering og åpningsseremoni – Station 1 Tech Welcome Hub" : "Oppmøte og introduksjon – Station 1 Tech Welcome Hub"],
    ["10:30–12:00", `${d.activities[0]}. ${lab(0)}`], ["12:00–12:30", "Pause"], ["12:30–14:00", `${d.activities[1]}. ${lab(1)}`],
    ["14:00–15:30", `${d.activities[2]}. ${lab(2)}`], ["15:30–16:00", d.final ? `Resultater og avslutning – Station ${d.final}` : "Resultater og avslutning – Station 1"]]
}
/* nav */
const burger = $("#burger"), menu = $("#menu");
burger.onclick = () => { const o = menu.classList.toggle("open"); burger.classList.toggle("open", o); burger.setAttribute("aria-expanded", o) };
$$("#menu a").forEach(a => a.onclick = () => { menu.classList.remove("open"); burger.classList.remove("open") });
const toTop = $("#toTop"); addEventListener("scroll", () => toTop.hidden = scrollY < 600); toTop.onclick = () => scrollTo({ top: 0, behavior: "smooth" });
/* countdown */
function tick() {
    let ms = new Date(CONFIG.startISO) - Date.now(); if (ms <= 0) { $("#countdown .cdh").textContent = "Festivalen er i gang!"; ms = 0 }
    const p = (n, l) => $(l).textContent = String(n).padStart(2, "0"); p(Math.floor(ms / 864e5), "#cd-d"); p(Math.floor(ms / 36e5) % 24, "#cd-h"); p(Math.floor(ms / 6e4) % 60, "#cd-m"); p(Math.floor(ms / 1e3) % 60, "#cd-s")
}
/* program */
function renderTabs() {
    $("#dayTabs").innerHTML = schedule().map(d => `<button role="tab" class="${d.num === curDay ? "on" : ""}" data-n="${d.num}" aria-selected="${d.num === curDay}">DAY ${d.num}<br><small>${d.dateStr.slice(0, 5)}</small></button>`).join("");
    $$("#dayTabs button").forEach(b => b.onclick = () => { curDay = +b.dataset.n; renderTabs() }); renderDay()
}
function renderDay() {
    const d = dayByNum(curDay), tt = timetable(d);
    const trs = TEAMS.map((t, i) => `<div class="tr" style="border-color:${t.color}"><b>${t.symbol} ${t.name}</b><br>${[1, ...route(d, i)].map(x => "St. " + x).join(" → ")}</div>`).join("");
    $("#dayPanel").innerHTML = `<div class="card"><span class="pill">DAY ${d.num} · ${d.dateStr}</span><span class="pill">10:00–16:00</span><span class="pill">Varighet: ${esc(d.duration)}</span>
 <h3>${esc(d.theme)}</h3><p>${esc(d.intro)}</p><h4>Aktiviteter</h4><ul>${d.activities.map(a => `<li>${esc(a)}</li>`).join("")}</ul>
 <h4>Oppgave for deltakerne</h4><p>${esc(d.task)}</p><h4>Læringsmål</h4><p>${esc(d.objective)}</p>
 <h4>Stasjoner i dag</h4><p>${d.stations.map(i => `<button class="pill" style="border:0;cursor:pointer" data-st="${i}">${i} ${esc(st(i).name)}</button>`).join("")}</p>
 ${admin ? `<div class="stchips"><b>Velg aktive stasjoner (minst 4):</b><br>${STATIONS.map(s => `<label><input type="checkbox" data-sc="${s.id}" ${d.stations.includes(s.id) ? "checked" : ""}>${s.id}</label>`).join("")}</div>` : ""}
 <a class="btn sm" href="#kart" id="toMap">Se dagens rute på kartet</a></div>
 <div class="card"><h4 style="margin-top:0">Tidsplan ${admin ? "(rediger tekst – lagres automatisk)" : ""}</h4><table class="tt">${tt.map((r, i) => `<tr><td ${admin ? `contenteditable="true" data-r="${i}" data-c="0"` : ""}>${esc(r[0])}</td><td ${admin ? `contenteditable="true" data-r="${i}" data-c="1"` : ""}>${esc(r[1])}</td></tr>`).join("")}</table>
 <h4>Lagruter (rekkefølge)</h4><div class="teamroute">${trs}</div>${d.num === 1 ? `<p class="note"><b>Dag 1:</b> kl. 10:00 møter alle ved Station 1 (Tech Welcome Hub, ${esc(st(1).address)}). Registrering og åpning skjer der. Deretter går hvert lag til sin første stasjon (se rutene over).</p>` : ""}</div>`;
    $$("#dayPanel [data-st]").forEach(b => b.onclick = () => openStation(+b.dataset.st));
    $("#toMap").onclick = () => { $("#mapDay").value = d.num; drawMap() };
    $$("#dayPanel [data-sc]").forEach(c => c.onchange = () => {
        const o = overrides(), cur = new Set(d.stations); c.checked ? cur.add(+c.dataset.sc) : cur.delete(+c.dataset.sc); if (cur.size < 4) { c.checked = true; alert("Minst 4 stasjoner må være aktive, slik at lagene ikke havner på samme sted."); return }
        o[d.id] = { ...(o[d.id] || {}), stations: [...cur].sort((a, b) => a - b) }; store.set("htq_over", o); renderDay(); renderStations(); drawMap()
    });
    $$("#dayPanel [contenteditable]").forEach(c => c.onblur = () => { const o = overrides(), t = timetable(d).map(r => [...r]); t[+c.dataset.r][+c.dataset.c] = c.textContent; o[d.id] = { ...(o[d.id] || {}), tt: t }; store.set("htq_over", o) })
}
$("#editMode").onchange = e => { admin = e.target.checked; renderDay() };
/* stasjoner */
const activeDays = id => schedule().filter(d => d.stations.includes(id)).map(d => d.num);
let stFilter = 0;
function renderStations() {
    $("#stFilter").innerHTML = `<button class="${!stFilter ? "on" : ""}" data-f="0">Alle</button>` + schedule().map(d => `<button class="${stFilter === d.num ? "on" : ""}" data-f="${d.num}">Dag ${d.num}</button>`).join("");
    $$("#stFilter button").forEach(b => b.onclick = () => { stFilter = +b.dataset.f; renderStations() });
    $("#stGrid").innerHTML = STATIONS.filter(x => !stFilter || activeDays(x.id).includes(stFilter)).map(x => `<article class="card st"><div class="top"><span class="num">${x.id}</span><h3 style="margin:0">${x.icon} ${esc(x.name)}</h3></div><p>${esc(x.desc)}</p><small>📍 ${esc(x.address)}</small><small>🕙 ${x.hours} · Dager: ${activeDays(x.id).join(", ") || "ingen i 7-dagersprogrammet"}</small>
 <div class="acts"><button class="btn sm" data-see="${x.id}">SE STASJON</button><a class="btn sm alt" target="_blank" rel="noopener" href="${dir(x)}">VIS VEIEN</a></div></article>`).join("");
    $$("#stGrid [data-see]").forEach(b => b.onclick = () => openStation(+b.dataset.see))
}
const dir = x => `https://www.google.com/maps/dir/?api=1&destination=${x.lat},${x.lng}&travelmode=walking`;
const modal = $("#modal"); function openModal(h) { $("#mBody").innerHTML = h; modal.hidden = false; $("#mClose").focus() }
$("#mClose").onclick = () => modal.hidden = true; modal.onclick = e => { if (e.target === modal) modal.hidden = true }; addEventListener("keydown", e => { if (e.key === "Escape") modal.hidden = true });
function svgImg(emoji, label, c) { const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0A192F"/><stop offset="1" stop-color="${c}"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><circle cx="330" cy="60" r="70" fill="#fff" opacity=".08"/><text x="200" y="170" font-size="90" text-anchor="middle">${emoji}</text><text x="200" y="250" font-size="22" fill="#fff" text-anchor="middle" font-family="Arial">${label.replace(/&/g, "&amp;")}</text></svg>`; return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s) }
function openStation(id) {
    const x = st(id), c = ["#00E5FF", "#7B2CBF", "#1DD3B0", "#1E3A66"][id % 4]; openModal(`<img src="${svgImg(x.icon, x.name, c)}" alt="Illustrasjon: ${esc(x.name)}"><h3>Station ${x.id} – ${esc(x.name)}</h3><p>${esc(x.desc)}</p>
 <p><b>Aktivitet:</b> ${esc(x.activity)}</p><p><b>Adresse:</b> ${esc(x.address)}<br><small>Foreslått sted – ikke bekreftet. Koordinater: ${x.lat}, ${x.lng}</small></p><p><b>Åpningstid:</b> ${x.hours}</p>
 <p><b>Aktiv på dager:</b> ${activeDays(x.id).map(n => "DAY " + n).join(", ") || "ikke i dette programmet"}</p><a class="btn" target="_blank" rel="noopener" href="${dir(x)}">VIS VEIEN</a>`)
}
/* kart */
let map, layer;
function fillMapDays() { $("#mapDay").innerHTML = `<option value="0">Alle stasjoner</option>` + schedule().map(d => `<option value="${d.num}">DAY ${d.num} – ${d.dateStr.slice(0, 5)}</option>`).join("") }
function initMap() {
    fillMapDays(); $("#mapTeam").innerHTML = TEAMS.map((t, i) => `<option value="${i}">${t.name}</option>`).join("");
    if (typeof L === "undefined") { showErr("Leaflet (kartbiblioteket) er ikke lastet. Sjekk <script src=...leaflet...> i index.html."); return }
    map = L.map("map", { scrollWheelZoom: false }).setView([60.7945, 11.068], 14);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap contributors" }).addTo(map); layer = L.layerGroup().addTo(map);
    $("#mapDay").onchange = drawMap; $("#mapTeam").onchange = drawMap; $("#mapReset").onclick = () => { $("#mapDay").value = 0; drawMap() }; drawMap()
}
function drawMap() {
    if (!map) return;
    layer.clearLayers(); const n = +$("#mapDay").value, ti = +$("#mapTeam").value, d = n ? dayByNum(n) : null; const ids = d ? [...new Set([1, ...d.stations])] : STATIONS.map(s => s.id); const pts = [];
    ids.forEach(id => {
        const x = st(id); pts.push([x.lat, x.lng]);
        L.marker([x.lat, x.lng], { icon: L.divIcon({ className: "", html: `<div class="mk">${x.id}</div>`, iconSize: [30, 30] }), title: x.name }).addTo(layer)
            .bindPopup(`<b>${x.icon} ${x.id}. ${esc(x.name)}</b><br>${esc(x.activity)}<br><small>${esc(x.address)}</small><br><small>🕙 ${x.hours} · Dager: ${activeDays(x.id).join(", ") || "–"}</small><br><button class="btn sm" onclick="openStation(${x.id})">SE STASJON</button> <a class="btn sm alt" target="_blank" rel="noopener" href="${dir(x)}">VIS VEIEN</a>`)
    });
    if (d) {
        const r = route(d, ti), seq = [1, ...r], t = TEAMS[ti]; L.polyline(seq.map(i => [st(i).lat, st(i).lng]), { color: t.color, weight: 5, dashArray: "8 8" }).addTo(layer);
        const first = d.num === 1 ? `<b>10:00</b> Møt ved Station 1 – ${st(1).name} (${esc(st(1).address)}). Registrering og åpningsseremoni.` : `<b>10:00</b> Oppmøte ved Station 1 – ${st(1).name}.`;
        $("#routeBox").innerHTML = `<h3>DAY ${d.num}: ${esc(d.theme)}</h3><p><b style="color:${t.color}">${t.symbol} ${t.name}</b></p><ol><li>${first}</li>${r.map((i, k) => `<li><b>${["10:30", "12:30", "14:00"][k]}</b> Gå til Station ${i} – ${esc(st(i).name)}. <a target="_blank" rel="noopener" href="${dir(st(i))}">Veibeskrivelse</a></li>`).join("")}<li><b>15:30</b> Resultater og avslutning.</li></ol><p class="note">Rutene er laget slik at lagene ikke er på samme stasjon samtidig.</p>`;
        map.fitBounds(seq.map(i => [st(i).lat, st(i).lng]), { padding: [30, 30] })
    }
    else { $("#routeBox").innerHTML = "<h3>Rute</h3><p>Velg en dag og et lag for å se ruten steg for steg.</p>"; map.fitBounds(pts, { padding: [30, 30] }) }
}
/* lag */
const scores = () => store.get("htq_scores", {});
function renderTeams() {
    const sc = scores(); $("#teamGrid").innerHTML = TEAMS.map(t => { const s = sc[t.id] || { points: 0, done: 0 }; return `<article class="card team" style="border-color:${t.color}"><span class="sym">${t.symbol}</span><h3 style="color:${t.color}">${t.name}</h3><b>${t.tag}</b><p>${t.desc}</p><p class="sc">${s.points} p</p><small>Fullførte oppdrag: ${s.done}</small></article>` }).join("");
    const arr = TEAMS.map(t => ({ t, ...(sc[t.id] || { points: 0, done: 0 }) })).sort((a, b) => b.points - a.points), max = Math.max(1, ...arr.map(a => a.points));
    $("#lbNote").hidden = arr.some(a => a.points > 0); const ed = $("#scoreEdit").checked;
    $("#leaderboard").innerHTML = arr.map((a, i) => `<div class="lb"><b>${i + 1}</b><span style="min-width:120px">${a.t.symbol} ${a.t.name}</span><div class="bar"><i style="width:${a.points / max * 100}%;background:${a.t.color}"></i></div><b>${a.points}</b>${ed ? `<button class="btn sm alt" data-p="${a.t.id}" data-d="10">+10</button><button class="btn sm alt" data-p="${a.t.id}" data-d="-10">−10</button>` : ""}</div>`).join("");
    $$("#leaderboard [data-p]").forEach(b => b.onclick = () => { const s = scores(), c = s[b.dataset.p] || { points: 0, done: 0 }; c.points = Math.max(0, c.points + +b.dataset.d); if (+b.dataset.d > 0) c.done++; s[b.dataset.p] = c; store.set("htq_scores", s); renderTeams() });
    $("#pointsTbl").innerHTML = RULES.points.map(r => `<tr><td>${r[0]}</td><td><b>${r[1]}</b></td></tr>`).join("");
    $("#finals").innerHTML = RULES.finals.map(f => `<article class="card"><span class="num">${f.st}</span><h3>${f.title}</h3><p><b>Tid:</b> ${f.time} · <b>Lag:</b> alle fire</p><p>${f.rules}</p><button class="btn sm" data-see="${f.st}">SE STASJON ${f.st}</button></article>`).join("");
    $$("#finals [data-see]").forEach(b => b.onclick = () => openStation(+b.dataset.see)); $("#fair").textContent = RULES.fair
}
$("#scoreEdit").onchange = renderTeams;
/* påmelding */
let apiUp = false; const API = CONFIG.apiBase;
async function loadStats() { try { const r = await fetch(API + "/stats"); if (!r.ok) throw 0; apiUp = true; return await r.json() } catch { apiUp = false; return statsFrom(store.get("htq_regs", [])) } }
function statsFrom(list) { const perDay = {}, team = {}, status = {}; list.forEach(r => { r.days.forEach(d => perDay[d] = (perDay[d] || 0) + 1); team[r.team] = (team[r.team] || 0) + 1; status[r.status] = (status[r.status] || 0) + 1 }); return { total: list.length, perDay, team, status } }
function banner() { const b = $("#modeBanner"); b.className = "banner" + (apiUp ? " ok" : ""); b.innerHTML = apiUp ? "Koblet til backend-database. Tall er faktiske lagrede påmeldinger." : "<b>DEMO-MODUS:</b> Ingen backend er tilkoblet, så påmeldinger lagres kun i denne nettleseren (localStorage) og er ikke ekte påmeldinger. For ekte påmelding: kjør <code>server/server.js</code> (SQLite) – se README." }
function buildDaysPick() { $("#daysPick").innerHTML = schedule().map(d => `<label><input type="checkbox" name="days" value="${d.num}"> Dag ${d.num}<br><small>${d.dateStr.slice(0, 5)}</small></label>`).join("") }
async function dash() {
    const s = await loadStats(); banner(); $("#capLbl").textContent = CONFIG.capacityPerDay; const days = schedule(), cap = CONFIG.capacityPerDay, used = Object.values(s.perDay).reduce((a, b) => a + b, 0);
    $("#kpis").innerHTML = `<div><b>${s.total}</b><span>Påmeldte totalt</span></div><div><b>${cap * days.length}</b><span>Plasser totalt</span></div><div><b>${Math.max(0, cap * days.length - used)}</b><span>Ledige dagplasser</span></div>`;
    $("#dayBars").innerHTML = days.map(d => { const n = s.perDay[d.num] || 0; return `<div class="r"><span>Dag ${d.num}</span><div class="b"><i style="width:${Math.min(100, n / cap * 100)}%"></i></div><span>${n}/${cap}</span></div>` }).join("");
    $("#teamBars").innerHTML = TEAMS.map(t => { const n = s.team[t.id] || 0; return `<div class="r"><span>${t.name.replace("TEAM ", "")}</span><div class="b"><i style="width:${s.total ? n / s.total * 100 : 0}%;background:${t.color}"></i></div><span>${n}</span></div>` }).join("");
    $("#statusBox").innerHTML = Object.keys(s.status).length ? Object.entries(s.status).map(([k, v]) => `<span class="pill">${esc(k)}: ${v}</span>`).join("") : "<span class='muted'>Ingen påmeldinger ennå.</span>"
}
$("#refreshDash").onclick = dash;
$("#exportBtn").onclick = async () => {
    let list = store.get("htq_regs", []); if (apiUp) { const t = prompt("Admin-token:"); if (!t) return; const r = await fetch(API + "/registrations", { headers: { Authorization: "Bearer " + t } }); if (!r.ok) return alert("Ingen tilgang"); list = await r.json() }
    if (!list.length) return alert("Ingen påmeldinger å eksportere."); const rows = [["navn", "epost", "alder", "telefon", "dager", "lag", "status", "opprettet"], ...list.map(r => [r.name, r.email, r.age, r.phone || "", [].concat(r.days).join(" "), r.team, r.status, r.created])];
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n"); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "paameldinger.csv"; a.click()
};
const f = $("#regForm"); f.team.innerHTML += TEAMS.map(t => `<option value="${t.id}">${t.name}</option>`).join("");
f.age.oninput = () => { $("#guardian").hidden = !(+f.age.value > 0 && +f.age.value < 18) };
const emailOk = v => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
function setErr(el, m) { const lab = el.closest("label"); let e = lab?.querySelector(".err"); if (!e && lab?.nextElementSibling?.classList.contains("err")) e = lab.nextElementSibling; if (!e && el.nextElementSibling?.classList.contains("err")) e = el.nextElementSibling; if (e) e.textContent = m || ""; el.setAttribute("aria-invalid", !!m); return !m }
f.onsubmit = async e => {
    e.preventDefault(); let ok = true; const v = n => f[n].value.trim(), age = +f.age.value, btn = $("#regBtn");
    ok &= setErr(f.name, v("name").length < 3 || !v("name").includes(" ") ? "Skriv fullt navn (fornavn og etternavn)." : "");
    ok &= setErr(f.email, !emailOk(v("email")) ? "Ugyldig e-postadresse." : "");
    ok &= setErr(f.age, !(age >= 13 && age <= 30) ? "Alder må være mellom 13 og 30." : "");
    ok &= setErr(f.phone, v("phone") && !/^\+?[0-9 ]{8,15}$/.test(v("phone")) ? "Ugyldig telefonnummer." : "");
    const days = $$("[name=days]:checked", f).map(c => +c.value); $("#daysErr").textContent = days.length ? "" : "Velg minst én dag."; ok &= days.length > 0;
    if (age > 0 && age < 18) { ok &= setErr(f.gname, !v("gname") ? "Foresattes navn kreves." : ""); ok &= setErr(f.gemail, !emailOk(v("gemail")) ? "Foresattes e-post kreves." : ""); ok &= setErr(f.gconsent, !f.gconsent.checked ? "Foresatt må samtykke." : "") }
    ok &= setErr(f.consent, !f.consent.checked ? "Du må samtykke for å melde deg på." : "");
    if (!ok) { $("#regMsg").innerHTML = "<p class='bad'>Sjekk feltene markert i rødt.</p>"; return }
    const s = await loadStats(), full = days.filter(d => (s.perDay[d] || 0) >= CONFIG.capacityPerDay);
    if (full.length) { $("#regMsg").innerHTML = `<p class="bad">Fullt på dag ${full.join(", ")}. Velg andre dager.</p>`; return }
    let team = f.team.value || TEAMS.map(t => t.id).sort((a, b) => (s.team[a] || 0) - (s.team[b] || 0))[0];
    const rec = { name: v("name"), email: v("email"), age, phone: v("phone"), days, team, access: f.access.value.trim(), guardianName: v("gname"), guardianEmail: v("gemail"), consent: true, status: age < 18 ? "Venter på foresatt" : "Bekreftet", created: new Date().toISOString() };
    const reset = () => { btn.disabled = false; btn.textContent = "MELD DEG PÅ" }; btn.disabled = true; btn.textContent = "Sender…";
    if (apiUp) { try { const r = await fetch(API + "/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(rec) }); const j = await r.json(); if (!r.ok) throw new Error(j.error || "Feil"); rec.team = j.team || team; rec.status = j.status || rec.status } catch (err) { $("#regMsg").innerHTML = `<p class="bad">${esc(err.message)}</p>`; reset(); return } }
    else { const l = store.get("htq_regs", []); if (l.some(r => r.email.toLowerCase() === rec.email.toLowerCase())) { $("#regMsg").innerHTML = "<p class='bad'>Denne e-posten er allerede påmeldt.</p>"; reset(); return } l.push(rec); store.set("htq_regs", l) }
    const t = TEAMS.find(x => x.id === rec.team); $("#regMsg").innerHTML = `<p class="ok">Takk, ${esc(rec.name.split(" ")[0])}! Du er meldt på (${esc(rec.status)}). Ditt lag: ${t.symbol} ${t.name}.${apiUp ? "" : " (Demo – lagret kun lokalt.)"}</p>`;
    f.reset(); $("#guardian").hidden = true; reset(); dash()
};
$$("[data-open=privacy]").forEach(a => a.onclick = e => {
    e.preventDefault();
    openModal(`<h3>Personvern</h3><p>Vi samler navn, e-post, alder, valgfritt telefonnummer, dagsvalg og eventuelle tilgjengelighetsbehov kun for å gjennomføre arrangementet. Opplysningene deles ikke med tredjeparter og slettes etter arrangementet. For deltakere under 18 år kreves samtykke fra foresatt. Du kan be om innsyn og sletting ved å kontakte arrangør.</p>`);
});
/* galleri */
const GAL = [
    ["Hamar", "assets/hamar 1.jpg", "Hamar by"],
    ["Hamar", "assets/hamar 3.jpg", "Hamar by"],
    ["Hamar", "assets/mjøsa og hamar 1.jpg", "Mjøsa og Hamar"],
    ["Programmering", "assets/programmering 1.jpg", "Programmering"],
    ["Programmering", "assets/programmering 2.jpg", "Programmering"],
    ["Robotikk", "assets/robotik 1.jpg", "Robotikk"],
    ["Robotikk", "assets/robotik 2.jpg", "Robotikk"],
    ["Innovasjon", "assets/innovasjon 1.jpg", "Innovasjon"],
    ["Innovasjon", "assets/innovasjon 2.jpg", "Innovasjon"],
    ["Gaming", "assets/gaming 1.jpg", "Gaming"],
    ["Gaming", "assets/gaming 2.jpg", "Gaming"],
    ["Workshop", "assets/workshop 1.jpg", "Workshop"],
    ["Workshop", "assets/workshop 2.jpg", "Workshop"],
    ["Teamarbeid", "assets/Teamarbeid 1.jpg", "Teamarbeid"],
    ["Teamarbeid", "assets/Teamarbeid 2.jpg", "Teamarbeid"],
    ["Spillturnering", "assets/spillturnering 1.jpg", "Spillturnering"],
    ["Spillturnering", "assets/spillturnering 2.jpg", "Spillturnering"]
];
let gf = "Alle";
function renderGal() {
    $("#galFilter").innerHTML = ["Alle", ...new Set(GAL.map(g => g[0]))].map(c => `<button class="${c === gf ? "on" : ""}">${c}</button>`).join("");
    $$("#galFilter button").forEach(b => b.onclick = () => { gf = b.textContent; renderGal() });
    $("#gal").innerHTML = GAL.filter(g => gf === "Alle" || g[0] === gf).map(g => `<button data-i="${GAL.indexOf(g)}" aria-label="Åpne ${g[2]}"><img loading="lazy" src="${encodeURI(g[1])}" alt="${g[2]}"></button>`).join("");
    $$("#gal button").forEach(b => b.onclick = () => { const g = GAL[+b.dataset.i]; openModal(`<img src="${encodeURI(g[1])}" alt="${g[2]}"><p><b>${g[2]}</b></p>`) })
}
/* FAQ + kontakt */
function initFaqContact() {
    $("#faqList").innerHTML = FAQ.map(q => `<details><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join("");
    $("#ig").href = CONFIG.instagram; $("#tt").href = CONFIG.snapchat; $$("#ig,#tt,#sc").forEach(a => a.onclick = e => { if (a.getAttribute("href") === "#") { e.preventDefault(); alert("Plassholder – legg inn ekte lenke i js/data.js (CONFIG).") } });
    $("#contactForm").onsubmit = e => {
        e.preventDefault(); const c = e.target; let ok = true;
        ["cname", "subject", "message"].forEach(n => ok &= setErr(c[n], c[n].value.trim().length < 2 ? "Må fylles ut." : ""));
        ok &= setErr(c.cemail, !emailOk(c.cemail.value) ? "Ugyldig e-post." : "");
        if (!ok) return; const m = $("#cMsg");
        if (CONFIG.contactEmail.startsWith("[")) { m.innerHTML = "<p class='ok'>Takk! (Demo: meldingen er ikke sendt – skole-e-post er ikke lagt inn ennå.)</p>" }
        else { location.href = `mailto:${CONFIG.contactEmail}?subject=${encodeURIComponent(c.subject.value)}&body=${encodeURIComponent(c.message.value)}` }
        c.reset()
    }
}
/* Quest Helper */
const chat = $("#chat"), log = $("#chatLog"); const SUG = ["Hva skjer i dag?", "Where should my team go next?", "Hva gjør vi på Station 4?", "Hvor mange poeng kan vi få?", "Når er pausen?", "Jeg forstår ikke oppgaven", "Vi er helt vekk!"];
function add(who, txt, save = true) { const d = document.createElement("div"); d.className = "msg " + who; d.textContent = txt; log.append(d); log.scrollTop = log.scrollHeight; if (save) { const a = JSON.parse(sessionStorage.getItem("htqc") || "[]"); a.push([who, txt]); sessionStorage.setItem("htqc", JSON.stringify(a)) } }
function startChat() { log.innerHTML = ""; const h = sessionStorage.getItem("htqc"); if (h) JSON.parse(h).forEach(m => add(m[0], m[1], false)); else add("bot", "Hei! Jeg er Quest Helper. Jeg kan hjelpe med program, stasjoner, ruter og poeng – på norsk eller English. Jeg gir hint, ikke fasit. 😊") }
$("#chatSug").innerHTML = SUG.map(s => `<button type="button">${s}</button>`).join(""); $$("#chatSug button").forEach(b => b.onclick = () => ask(b.textContent));
$("#chatFab").onclick = () => { chat.hidden = false; $("#chatFab").hidden = true; startChat(); $("#chatIn").focus() }; $("#chatClose").onclick = () => { chat.hidden = true; $("#chatFab").hidden = false };
$("#chatClear").onclick = () => { sessionStorage.removeItem("htqc"); startChat() };
$("#chatForm").onsubmit = e => { e.preventDefault(); const v = $("#chatIn").value.trim(); if (v) { $("#chatIn").value = ""; ask(v) } };
async function ask(q) {
    add("me", q); const t = document.createElement("div"); t.className = "msg bot typing"; t.innerHTML = "<span></span><span></span><span></span>"; log.append(t); log.scrollTop = log.scrollHeight;
    let a; if (CONFIG.useChatApi) { try { const r = await fetch(API + "/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: q, day: curDay }) }); a = (await r.json()).reply } catch { } }
    a = a || localAnswer(q); await new Promise(r => setTimeout(r, 600)); t.remove(); add("bot", a)
}
const hintState = {};
function currentDay() { const diff = Math.floor((new Date() - new Date(CONFIG.startISO)) / 864e5), s = schedule(); return diff >= 0 && diff < s.length ? s[diff] : null }
function localAnswer(q) {
    const l = q.toLowerCase(), en = /\b(where|what|when|how|help|lost|next|points|today|explain|task|the|can|do)\b/.test(l) && !/(hva|hvor|når|hvordan|oppgave|poeng)/.test(l); const T = (no, e) => en ? e : no;
    const num = (l.match(/(?:station|stasjon|st\.?)\s*(\d{1,2})/) || [])[1]; const live = currentDay(), d = live || dayByNum(curDay);
    const pre = live ? "" : T(`(Arrangementet har ikke startet. Viser Dag ${d.num}.)\n`, `(The event hasn't started. Showing Day ${d.num}.)\n`);
    if (/(solution|answer|fasit|svaret|løsning)/.test(l)) return T("Jeg gir ikke fasit på konkurranseoppgaver, men jeg kan gi et hint. Si hvilken stasjon og hva du har prøvd så langt.", "I don't give answers to competition tasks, but I can give a hint. Tell me which station and what you've tried.");
    if (/(hint|tips)/.test(l)) { const k = num || "x"; hintState[k] = (hintState[k] || 0) + 1; return [T("Hint 1: Les oppgaven sakte og understrek hva du skal finne.", "Hint 1: Read the task slowly and underline what you need to find."), T("Hint 2: Del oppgaven i små steg og del dem mellom lagmedlemmene.", "Hint 2: Split it into small steps and share them in the team."), T("Hint 3: Spør stasjonsverten om en ekstra forklaring. Hint kan koste poeng (−2).", "Hint 3: Ask the station host for more explanation. Hints may cost points (−2).")][Math.min(hintState[k] - 1, 2)] }
    if (num && +num >= 1 && +num <= 15) { const x = st(+num); return T(`Station ${x.id} – ${x.name}: ${x.activity}. ${x.desc}\nSted (foreslått): ${x.address}. Åpent ${x.hours}. Dager: ${activeDays(x.id).join(", ") || "ikke i programmet"}.\nDetaljerte oppgaver gis av stasjonsverten.`, `Station ${x.id} – ${x.name}: ${x.activity}. ${x.desc}\nLocation (proposed): ${x.address}. Open ${x.hours}. Days: ${activeDays(x.id).join(", ") || "not in the program"}.\nDetailed tasks are given by the station host.`) }
    const tm = TEAMS.findIndex(t => l.includes(t.id));
    if (/(next|neste|gå videre|where should)/.test(l)) { const ti = tm >= 0 ? tm : 0, r = route(d, ti); return pre + T(`Rute for ${TEAMS[ti].name} på Dag ${d.num}:\n10:30 → Station ${r[0]} ${st(r[0]).name}\n12:30 → Station ${r[1]} ${st(r[1]).name}\n14:00 → Station ${r[2]} ${st(r[2]).name}\nSkriv lagnavn (f.eks. "purple") for annen rute. Se kartet for veien.`, `Route for ${TEAMS[ti].name} on Day ${d.num}:\n10:30 → Station ${r[0]} ${st(r[0]).name}\n12:30 → Station ${r[1]} ${st(r[1]).name}\n14:00 → Station ${r[2]} ${st(r[2]).name}\nName a team (e.g. "purple") for another route. See the map for directions.`) }
    if (/(today|i dag|idag|program)/.test(l)) return pre + T(`Dag ${d.num} (${d.dateStr}): ${d.theme}. ${d.intro}\nAktiviteter: ${d.activities.join(", ")}.\nStasjoner: ${d.stations.join(", ")}.`, `Day ${d.num} (${d.dateStr}): ${d.theme}. Activities: ${d.activities.join(", ")}. Stations: ${d.stations.join(", ")}. (Details are in Norwegian in the Program section.)`);
    if (/(break|pause|lunsj)/.test(l)) return T("Pausen er 12:00–12:30 hver dag. (Tidene kan endres av arrangør.)", "The break is 12:00–12:30 every day. (Organizers may change the times.)");
    if (/(point|poeng|score)/.test(l)) { const p = RULES.points.map(p => p[0] + " " + p[1]).join("; "); return T("Poeng: " + p + ".", "Points: " + p + ". (Norwegian labels.)") }
    if (/(lost|vekk|finner ikke)/.test(l)) return T("Ingen fare! 1) Åpne Hamar-kartet og trykk VIS VEIEN. 2) Gå til nærmeste stasjon eller Station 1 (Tech Welcome Hub). 3) Spør en arrangør. Kontakt: vikmam05@innlandetfylke.no.", "No worries! 1) Open the Hamar map and press VIS VEIEN. 2) Go to the nearest station or Station 1 (Tech Welcome Hub). 3) Ask an organizer.");
    if (/(cannot|can't|klarer ikke|stuck|ikke løse)/.test(l)) return T("Det er greit! Be om et hint (skriv «hint»), prøv som lag, og spør stasjonsverten. Du får poeng for innsats og samarbeid.", "That's okay! Ask for a hint (type 'hint'), try as a team, and ask the station host.");
    if (/(forstår|simple|enklere|explain|forklar|understand)/.test(l)) return T("Ok, steg for steg: 1) Hva skal dere finne ut? 2) Hva har dere fått? 3) Hva er første lille steg? Skriv oppgaven her (eller stasjonsnummer), så forklarer jeg med enklere ord – uten å løse den.", "Okay, step by step: 1) What do you need to find out? 2) What are you given? 3) What's the first small step? Paste the task or station number and I'll explain it simply – without solving it.");
    if (/(register|påmeld|meld)/.test(l)) return T("Gå til «Påmelding» og fyll ut skjemaet. Under 18 år trenger foresattes samtykke.", "Go to the 'Påmelding' section and fill in the form. Under 18 needs guardian consent.");
    return T("Det har jeg ikke informasjon om i arrangementsdataene. Prøv å spørre om program, stasjoner, rute, poeng eller pause – eller kontakt arrangør.", "I don't have that in the event data. Try asking about the program, stations, routes, points or the break – or contact the organizers.")
}
/* init – hver del kjører for seg, så én feil stopper ikke resten */
[tick, renderTabs, renderStations, initMap, renderTeams, buildDaysPick, renderGal, initFaqContact, dash].forEach(fn => {
    try { const r = fn(); if (r && r.catch) r.catch(e => showErr("Feil i " + fn.name + ": " + e.message)) } catch (err) { showErr("Feil i " + fn.name + ": " + err.message); console.error(err) }
});
setInterval(() => { try { tick() } catch { } }, 1000);
/* Info-kort: klikk for mer informasjon */
const INFO = {
    "Hva er det?": `<h3>Hva er HamarTech Quest AI?</h3>
<p>En Quest gjennom Hamar over 7 dager. Hver dag har et eget tema, egne stasjoner og egne oppgaver innen koding, gaming, kreativitet, logikk og samarbeid.</p>
<p>Programmet går fra kl. 10:00 til 16:00 hver dag, med pause kl. 12:00–12:30. Du kan melde deg på én eller flere dager.</p>
<p><a href="#program" onclick="modal.hidden=true">Se hele programmet</a></p>`,
    "Hvorfor?": `<h3>Hvorfor arrangerer vi dette?</h3>
<p>Vi vil gjøre teknologi tilgjengelig, morsomt og sosialt for unge i Hamar-regionen.</p>
<p>Du trenger ikke kunne noe fra før. Målet er at alle skal få prøve, lære og få nye venner på tvers av skoler og nivåer.</p>`,
    "Hva lærer du?": `<h3>Hva lærer du?</h3>
<ul><li>Programmering og grunnleggende koding</li><li>Spilldesign og gaming</li><li>Kreativ teknologi og innovasjon</li><li>Logisk tenkning og problemløsning</li><li>Samarbeid og teamarbeid</li></ul>
<p>Hver dag har et eget læringsmål, som du finner under «Program».</p>`,
    "Hvordan fungerer det?": `<h3>Slik fungerer det</h3>
<ol><li>Du melder deg på og får et lag.</li><li>Kl. 10:00 møter alle ved Station 1 (Tech Welcome Hub).</li><li>Laget følger sin rute mellom stasjonene. Lagene roterer slik at to lag aldri er på samme stasjon samtidig.</li><li>På hver stasjon løser dere oppdrag og tjener poeng.</li><li>Til slutt møtes alle lag i finalen. Vinneren kåres i Grand Final Arena (Station 7) på siste dag.</li></ol>
<p><a href="#kart" onclick="modal.hidden=true">Se ruten på kartet</a></p>`,
    "Hvem kan delta?": `<h3>Hvem kan delta?</h3>
<p>Alle mellom 13 og 30 år. Ingen forkunnskaper kreves.</p>
<p>Deltakere under 18 år trenger samtykke fra foresatt. Det fyller du ut i påmeldingsskjemaet.</p>
<p>Trenger du tilrettelegging, skriver du det i feltet for tilgjengelighetsbehov når du melder deg på.</p>
<p><a href="#pamelding" onclick="modal.hidden=true">Gå til påmelding</a></p>`,
    "Utforsk Hamar": `<h3>Utforsk Hamar</h3>
<p>Stasjonene ligger spredt rundt i byen, slik at du blir kjent med Hamar mens du løser oppdrag.</p>
<p>Stedene er foreslåtte og ikke offisielt bekreftet. Hver stasjon har en «Vis veien»-knapp som åpner veibeskrivelse til fots.</p>
<p><a href="#kart" onclick="modal.hidden=true">Åpne Hamar-kartet</a></p>`
};
$$("h3").forEach(h => {
    const key = h.textContent.trim(), html = INFO[key]; if (!html) return;
    const card = h.parentElement; card.style.cursor = "pointer"; card.tabIndex = 0; card.setAttribute("role", "button");
    card.title = "Klikk for mer informasjon";
    const open = () => openModal(html);
    card.addEventListener("click", e => { if (e.target.closest("a")) return; open() });
    card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open() } });
});
