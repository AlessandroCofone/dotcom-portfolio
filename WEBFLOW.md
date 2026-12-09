# Pubblicare il portfolio dentro un sito Webflow

Il portfolio vive su **GitHub Pages**; la pagina Webflow lo carica con due righe di codice.
Ogni `git push` aggiorna anche il sito Webflow, senza ripubblicarlo.

Requisito Webflow: un **Site plan** a pagamento sul sito, oppure un **Workspace plan**
(Core, Growth, Agency o Freelancer). Senza, i campi di codice personalizzato non sono disponibili.

---

## 1. Metti il progetto su GitHub

1. Su github.com → **New repository** (es. `dotcom-portfolio`), pubblico, senza README.
2. Nel terminale, dentro la cartella del progetto:

   ```bash
   git init
   git add .
   git commit -m "Portfolio Dotcom"
   git branch -M main
   git remote add origin https://github.com/USERNAME/dotcom-portfolio.git
   git push -u origin main
   ```

   (`node_modules`, `dist` e `models-src` sono già esclusi da `.gitignore`.)

## 2. Attiva GitHub Pages

1. Nel repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Vai su **Actions**: parte "Deploy to GitHub Pages" (se non parte, **Run workflow**).
3. Al termine (1–2 minuti) il sito è su:
   `https://USERNAME.github.io/dotcom-portfolio/`
   Aprilo e controlla che funzioni: è anche la versione standalone del portfolio.

Facoltativo: **Settings → Secrets and variables → Actions → New secret** `SKETCHFAB_TOKEN`
per scaricare i modelli da Sketchfab a ogni build (vedi README).

## 3. Collega la pagina Webflow

1. Nel Designer apri la pagina (es. Home) e lasciala **vuota**: il portfolio copre tutta la pagina.
2. **Page settings** (ingranaggio della pagina) → **Custom code**:

   **Inside `<head>` tag**
   ```html
   <link rel="stylesheet" href="https://USERNAME.github.io/dotcom-portfolio/portfolio.css">
   ```

   **Before `</body>` tag**
   ```html
   <script type="module" src="https://USERNAME.github.io/dotcom-portfolio/portfolio.js"></script>
   ```

   Sostituisci `USERNAME/dotcom-portfolio` con il tuo indirizzo del punto 2.
3. **Save**, poi **Publish**. Il codice personalizzato gira solo sul sito pubblicato
   (`*.webflow.io` o il tuo dominio), non dentro il Designer.

Suggerimenti:
- Nella stessa sezione SEO della pagina imposta titolo e descrizione (es. "Dotcom — 3D Game Visualizer").
- Con un Site plan puoi nascondere il badge "Made in Webflow" in **Site settings → General**.
- Se usi più pagine Webflow, metti i due tag solo nella pagina del portfolio, non in Site settings.

## 4. Aggiornare

Modifica testi o modelli, poi:

```bash
git add .
git commit -m "Aggiornamento"
git push
```

L'Action ripubblica GitHub Pages e la pagina Webflow mostra la nuova versione da sola.
GitHub Pages può tenere in cache i file fino a circa 10 minuti: se non vedi subito
la modifica, ricarica la pagina dopo qualche minuto.

## Se qualcosa non va

| Sintomo | Causa probabile |
| --- | --- |
| Pagina Webflow vuota/bianca | Indirizzo nei tag sbagliato: apri l'URL di `portfolio.js` nel browser, deve mostrare codice |
| Funziona su github.io ma non su Webflow | Sito non ripubblicato dopo aver salvato il codice, oppure piano senza custom code |
| Modelli sostituiti da forme semplici | File `.glb` mancante in `public/models/` o percorso errato in `projects.js` |
| Modifiche non visibili | Action ancora in corso (scheda Actions) o cache: attendi qualche minuto |
