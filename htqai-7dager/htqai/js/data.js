/* ============ EVENT DATA (edit here) ============
   Steder merket "foreslått" er IKKE bekreftet. Koordinater er omtrentlige – sjekk i Google Maps. */
const CONFIG = {
  startDate: "2027-07-07", startISO: "2027-07-07T10:00:00+02:00",
  capacityPerDay: 60,            // EDIT: plasser per dag
  apiBase: "/api",               // backend (server/server.js). Uten backend = demo (localStorage)
  useChatApi: false,
  contactEmail: "vikmam05@innlandetfylke.no",
  instagram: "https://www.instagram.com/_viki_to_ria_",
  snapchat: "https://snapchat.com/t/nNlaZWsX",
};
const TEAMS = [
  { id: "cyan", name: "TEAM CYAN", color: "#00B8D4", symbol: "", tag: "Hurtige og nysgjerrige", desc: "Lag for dem som liker å teste ting raskt, prøve nye ideer og lære underveis." },
  { id: "purple", name: "TEAM PURPLE", color: "#7B2CBF", symbol: "", tag: "Kreative og modige", desc: "Lag for kreative tenkere som bruker fantasi og design for å løse oppgaver." },
  { id: "turquoise", name: "TEAM TURQUOISE", color: "#1DD3B0", symbol: "", tag: "Rolige og samarbeidende", desc: "Lag med fokus på godt samarbeid, kommunikasjon og jevn fremgang." },
  { id: "navy", name: "TEAM NAVY", color: "#1E3A66", symbol: "", tag: "Strategiske og presise", desc: "Lag for planleggere som liker logikk, strategi og detaljer." }
];
const STATIONS = [
  [1, "Tech Welcome Hub", "Stortorget, 2317 Hamar (foreslått)", 60.7946, 11.0679, "Registrering og start. Her møtes alle kl. 10:00 og får lagfarge, Quest-kort og kart.", "Registrering, åpning, utdeling av Quest-kort", "🎟️"],
  [2, "Code Lab", "Hamar Kulturhus-området (foreslått)", 60.7931, 11.0661, "Programmeringsoppgaver for nybegynnere og viderekomne.", "Kodeoppgaver i nivåer – blokkbasert og tekstbasert", "💻"],
  [3, "Game Arena", "Hamar Olympiahall / Vikingskipet-området (foreslått)", 60.7889, 11.0866, "Spill, spilldesign og turneringer på store skjermer.", "Mini-turneringer og enkel spilldesign", "🎮"],
  [4, "Creative Studio", "Hamar sentrum, kreativt lokale (foreslått)", 60.7952, 11.0705, "Digital kreativitet: design, animasjon og lyd.", "Lag en digital plakat, logo eller lydspor", "🎨"],
  [5, "Logic Quest", "Hamar Katedralskole-området (foreslått)", 60.7974, 11.0623, "Logikk og gåter. Her avgjøres Logic Final.", "Gåter, mønstre og koder (FINALE: Logic Final)", "🧩"],
  [6, "Team Mission Zone", "Domkirkeruinene / Hedmarksmuseet-området (foreslått)", 60.8004, 11.0603, "Samarbeidsoppdrag der alle i laget må bidra. Her avgjøres Team Mission Final.", "Samarbeidsoppdrag (FINALE: Team Mission Final)", "🤝"],
  [7, "Grand Final Arena", "Vikingskipet / Hamar Arena-området (foreslått)", 60.7893, 11.0903, "Storfinalen mellom alle fire lag og premieutdeling.", "Storfinale og awards ceremony", "🏆"]
].map(a => ({ id: a[0], name: a[1], address: a[2], lat: a[3], lng: a[4], desc: a[5], activity: a[6], icon: a[7], hours: "10:00–16:00", status: "proposed" }));

const DAYS = [
  ["Opening Day", "Velkommen til HamarTech Quest AI! Dagen starter på Tech Welcome Hub med registrering og åpning, før lagene sendes ut på første oppdrag.", [2, 3, 4, 5], ["Åpningsseremoni", "Quest-kort og lagfarger", "Første kjenn på stasjonene"], "Fullfør ett startoppdrag på hver av dine tre stasjoner og få første stempel.", "Bli kjent med Hamar, laget og hvordan Questen fungerer.", "6 timer"],
  ["Programming Challenge", "Fra første kodelinje til små spill. Alle nivåer er velkomne.", [2, 3, 5, 6], ["Blokkbasert koding", "Tekstkoding for viderekomne", "Debug-duellen"], "Løs 3 kodeoppgaver i økende vanskelighetsgrad. Hint er tilgjengelig før fasit.", "Lære variabler, løkker og feilsøking.", "6 timer"],
  ["Game Design", "Lag din egen spillidé: regler, mål, figurer og poeng.", [3, 4, 5, 6], ["Papirprototype", "Spillregler og balanse", "Playtest-runde"], "Design et enkelt spill på papir og la et annet lag teste det.", "Forstå spilldesign og tilbakemeldingsarbeid.", "6 timer"],
  ["Creative Technology", "Teknologi møter kunst: lyd, bilde og interaktivitet.", [2, 4, 5, 6], ["Lydlandskap av Hamar", "Interaktiv plakat", "Fotojakt i sentrum"], "Lag et lite interaktivt kunstverk og presenter det på 1 minutt.", "Bruke teknologi som kreativt uttrykk.", "6 timer"],
  ["Logic Day", "Logikk, mønstre og gåter. Dagen avsluttes med Logic Final på Station 5.", [1, 2, 4, 5, 6], ["Gåter og mønstre", "Kodeknekking", "Logic Final"], "Løs gåteserien sammen og delta i Logic Final.", "Logisk tenkning og problemløsing under tidspress.", "6 timer", 5],
  ["Team Mission Day", "Samarbeid er nøkkelen. Dagen avsluttes med Team Mission Final på Station 6.", [2, 3, 4, 5, 6], ["Informasjonsdeling", "Bygg sammen", "Team Mission Final"], "Løs et oppdrag der hvert lagmedlem har kun en del av infoen.", "Kommunikasjon og rollefordeling.", "6 timer", 6],
  ["Grand Final and Awards Ceremony", "Den store finalen! Alle fire lag konkurrerer. Premieutdeling på Grand Final Arena.", [1, 2, 3, 4, 7], ["Oppvarming", "Grand Final", "Awards Ceremony"], "Delta i storfinalen. Beste lag kåres til Quest-vinner.", "Prestere sammen og feire læringen.", "6 timer", 7]
].map((d, i) => ({ id: i + 1, theme: d[0], intro: d[1], stations: d[2], activities: d[3], task: d[4], objective: d[5], duration: d[6], final: d[7] || null }));
const SEVEN_DAY_IDS = [1, 2, 3, 4, 5, 6, 7];
const RULES = {
  points: [["Fullført oppdrag på stasjon", "10 poeng"], ["Bonus for beste løsning", "+5 poeng"], ["Bruk av hint", "−2 poeng per hint"], ["Logic Final (Station 5)", "1.: 40 · 2.: 30 · 3.: 20 · 4.: 10"], ["Team Mission Final (Station 6)", "1.: 50 · 2.: 35 · 3.: 25 · 4.: 15"], ["Grand Final (Station 7)", "1.: 100 · 2.: 70 · 3.: 50 · 4.: 30"]],
  finals: [
    { st: 5, title: "Logic Final", time: "45 min", rules: "Lagene løser logiske gåter og mønstre i 3 runder. Alle får samme oppgaver. Hint koster poeng." },
    { st: 6, title: "Team Mission Final", time: "60 min", rules: "Samarbeidsoppdrag der hvert lagmedlem har ulik informasjon. Poeng for tid og kommunikasjon." },
    { st: 7, title: "Grand Final", time: "90 min", rules: "Blandet finale: rask quiz, praktisk teknologioppgave og kreativ pitch. Alle fire lag deltar samtidig." }],
  fair: "Rettferdig spill: samme oppgaver for alle lag, dommere på hver stasjon, ingen eksterne hjelpemidler uten tillatelse, og lagene roteres så det ikke blir kø."
};
const FAQ = [
  ["Hva er HamarTech Quest AI?", "En interaktiv teknologifestival i Hamar der du utforsker stasjoner, løser oppdrag og konkurrerer i lag."],
  ["Hvem kan delta?", "Ungdom og unge voksne mellom 13 og 30 år. Deltakere under 18 trenger samtykke fra foresatt."],
  ["Er deltakelse gratis?", "Pris er ikke fastsatt. [EDIT: legg inn pris/gratis når arrangør har bestemt dette.]"],
  ["Når starter arrangementet?", "7. juli 2027 kl. 10:00 ved Tech Welcome Hub. Daglig tid er 10:00–16:00."],
  ["Hvor mange dager varer det?", "7 dager, fra 7. juli til 13. juli 2027."],
  ["Trenger jeg programmeringserfaring?", "Nei. Oppgavene har flere nivåer, og laget hjelper hverandre."],
  ["Hvordan fungerer lagene?", "Alle deles inn i Team Cyan, Purple, Turquoise eller Navy. Lagene tjener poeng på stasjonene og møtes i finalene."],
  ["Hva skjer hvis jeg ikke klarer en oppgave?", "Be om et hint først. Stasjonsverten kan forklare oppgaven på nytt. Du mister ikke deltakelsen."],
  ["Hvor finner jeg stasjonene?", "Se Hamar-kartet. Alle steder er foreslåtte og må bekreftes av arrangør."],
  ["Hvordan melder jeg meg på?", "Fyll ut skjemaet under Påmelding. Under 18 år krever foresattes samtykke."],
  ["Kan jeg delta på utvalgte dager?", "Ja, velg dagene du ønsker i påmeldingen."]
];
