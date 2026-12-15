# HamarTech Quest AI 2027

**7 dager med teknologi, kunstig intelligens, gaming og innovasjon**

📅 **Dato:** 7.–13. juli 2027  
📍 **Sted:** Hamar, Norge  
🤖 **Tema:** AI, teknologi, programmering og digital kreativitet

## 🚀 Oppstart av prosjektet

### 1. DEMO-modus (Live Server)

For å åpne nettsiden uten backend:

1. Åpne mappen `htqai` i Visual Studio Code.
2. Høyreklikk på `index.html`.
3. Velg **Open with Live Server**.

Alternativt kan du kjøre:

```bash
npx serve .
```

Nettsiden åpnes i nettleseren. Påmeldingssystemet kjører i DEMO-modus.

### 2. Backend-modus (ekte påmelding)

For å starte backend-serveren:

```bash
npm install
```

Start deretter serveren.

**Windows PowerShell:**

```powershell
$env:ADMIN_TOKEN="din-hemmelige-token"
npm start
```

**macOS / Linux:**

```bash
ADMIN_TOKEN="din-hemmelige-token" npm start
```

Åpne deretter:

http://localhost:3000

**Viktig:** Ikke del administrator-token eller legg den ut på GitHub. Backend og påmeldingssystem må testes før de brukes til ekte registreringer.

## ⚙️ Konfigurasjon

Festivalens informasjon kan redigeres i `js/data.js`.

Her kan du endre:

- **Stasjoner og adresser:** Alle lokasjoner er foreløpig FORESLÅTT og må bekreftes.
- **Festivaldager:** `SEVEN_DAY_IDS` styrer de syv dagene.
- **CONFIG:** E-postadresse, sosiale medier og tilgjengelige plasser.

## 🎨 Logo

Bytt ut `assets/logo.svg` med din egen HTQAI-logo.

Pass på at den nye logoen beholder filnavnet `logo.svg`, slik at nettsiden fortsatt finner bildefilen.

## 📌 Prosjektstatus

Prosjektet er under utvikling. Festivalprogram, lokasjoner og påmeldingsfunksjoner må kontrolleres og ferdigstilles før eventuell offentlig lansering.
