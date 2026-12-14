// Backend: registreringer (SQLite) + sikker chat-proxy.  Kjør: npm install && npm start
// Env: ADMIN_TOKEN (kreves for /api/registrations), OPENAI_API_KEY (valgfri), CAPACITY (standard 60)
const express = require("express"), Database = require("better-sqlite3"), path = require("path"), rate = require("express-rate-limit");
const app = express(), db = new Database(path.join(__dirname, "htq.db"));
db.exec(`CREATE TABLE IF NOT EXISTS reg(id INTEGER PRIMARY KEY,name TEXT,email TEXT UNIQUE,age INT,phone TEXT,days TEXT,team TEXT,access TEXT,gname TEXT,gemail TEXT,status TEXT,created TEXT)`);
const CAP = +process.env.CAPACITY || 60, TEAMS = ["cyan", "purple", "turquoise", "navy"], DAYS = 7;
app.use(express.json({ limit: "20kb" })); app.use(rate({ windowMs: 60000, limit: 60 }));
app.use(express.static(path.join(__dirname, "..")));
const all = () => db.prepare("SELECT * FROM reg").all().map(r => ({ ...r, days: JSON.parse(r.days) }));
app.get("/api/stats", (q, r) => { const l = all(), perDay = {}, team = {}, status = {}; l.forEach(x => { x.days.forEach(d => perDay[d] = (perDay[d] || 0) + 1); team[x.team] = (team[x.team] || 0) + 1; status[x.status] = (status[x.status] || 0) + 1 }); r.json({ total: l.length, perDay, team, status }) });
app.post("/api/register", (q, r) => {
  const b = q.body || {}, em = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  if (!b.name || !em.test(b.email) || !(b.age >= 13 && b.age <= 30) || !Array.isArray(b.days) || !b.days.length || b.consent !== true || b.days.some(d => !(d >= 1 && d <= DAYS))) return r.status(400).json({ error: "Ugyldige data" });
  if (b.age < 18 && (!b.guardianName || !em.test(b.guardianEmail))) return r.status(400).json({ error: "Foresattes samtykke kreves" });
  const l = all(), perDay = {}, cnt = {}; l.forEach(x => { x.days.forEach(d => perDay[d] = (perDay[d] || 0) + 1); cnt[x.team] = (cnt[x.team] || 0) + 1 });
  if (b.days.some(d => (perDay[d] || 0) >= CAP)) return r.status(409).json({ error: "En valgt dag er full" });
  const team = TEAMS.includes(b.team) ? b.team : [...TEAMS].sort((a, c) => (cnt[a] || 0) - (cnt[c] || 0))[0], status = b.age < 18 ? "Venter på foresatt" : "Bekreftet";
  try { db.prepare("INSERT INTO reg(name,email,age,phone,days,team,access,gname,gemail,status,created) VALUES(?,?,?,?,?,?,?,?,?,?,?)").run(String(b.name).slice(0, 100), b.email.toLowerCase(), b.age, String(b.phone || "").slice(0, 20), JSON.stringify(b.days.map(Number)), team, String(b.access || "").slice(0, 500), b.guardianName || "", b.guardianEmail || "", status, new Date().toISOString()) }
  catch { return r.status(409).json({ error: "E-posten er allerede påmeldt" }) } r.json({ ok: true, team, status })
});
app.get("/api/registrations", (q, r) => { if (!process.env.ADMIN_TOKEN || q.get("authorization") !== "Bearer " + process.env.ADMIN_TOKEN) return r.sendStatus(401); r.json(all()) });
app.post("/api/chat", async (q, r) => {
  if (!process.env.OPENAI_API_KEY) return r.status(501).json({ error: "Not configured" });
  const sys = "You are Quest Helper for HamarTech Quest AI 2027. Answer briefly in the user's language (Norwegian or English). Only use the event data provided; if unknown, say so. Give hints before solutions and never reveal competition answers. Event data: " + JSON.stringify(require("./eventData.json"));
  try {
    const x = await fetch("https://api.openai.com/v1/chat/completions", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + process.env.OPENAI_API_KEY }, body: JSON.stringify({ model: "gpt-4o-mini", messages: [{ role: "system", content: sys }, { role: "user", content: String(q.body.message || "").slice(0, 500) }] }) });
    const j = await x.json(); r.json({ reply: j.choices?.[0]?.message?.content || "Beklager, prøv igjen." })
  } catch { r.status(502).json({ error: "upstream" }) }
});
app.listen(process.env.PORT || 3000, () => console.log("HTQAI: http://localhost:3000"));
