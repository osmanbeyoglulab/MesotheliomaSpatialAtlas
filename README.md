# Mesothelioma Spatial Atlas — React

React (Vite) rewrite of <https://osmanbeyoglulab.github.io/MesotheliomaSpatialAtlas/>,
the Osmanbeyoglu Lab's web resource of multiplex immunofluorescence (mIF) and H&E images
of malignant pleural and peritoneal mesothelioma tissue microarrays.

Same content, data sources and links as the original static site (`index.html` / `app.js` in
[osmanbeyoglulab/MesotheliomaSpatialAtlas](https://github.com/osmanbeyoglulab/MesotheliomaSpatialAtlas)),
with a redesigned, responsive interface.

## Pages

| Route | Content |
|---|---|
| `#about` | Overview, dataset stats (computed from `cores.json`), imaging panels, study figure, paper link |
| `#data` | Data browser: 10 clinical filters, core picker (with ID search), 15 image types (H&E, Panel-Marker, Panel-Protein), full-size image, download, copy link, core features |
| `#contact` | Address, team e-mails, map |
| `#citation` | Citation guidelines, site URL, APA / MLA copy & download (+ BibTeX / RIS, proposed) |
| `#data?view=stats` | Statistics tab of the Data page (proposed) |
| `#visitors` | Site visitors (proposed; see below) |

Deep links from the original site keep working, e.g. `#data?core=MESO_TMA4_img_0&image=CD8`
(the hash format is unchanged, so existing citations stay valid).

Images are not stored here: thumbnails come from `osmanbeyoglulab/MesotheliomaSpatialAtlas_webapp`
and full-size images from `xim2016/MesotheliomaSpatialAtlas_data` (URLs in `src/config.js`).

## Develop

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve dist/ locally
```

Project layout:

```
public/            cores.json (core metadata), logo_NA.png, favicon, optimized images (img/*.webp)
src/config.js      data URLs, filters, image types, citation text
src/pages/         About, Data, Contact, Citation (Data/Contact/Citation are lazy-loaded)
src/components/    Header, Footer, ErrorBoundary, icons
src/hooks/         hash routing, cores.json loader
src/styles.css     design tokens and all styles
```

## Deploy to GitHub Pages

The build uses relative paths (`base: './'` in `vite.config.js`) and hash routing, so it works at
any Pages path with no 404 workaround.

**Option A — GitHub Actions (recommended).** Put this folder's contents at the root of the repo
(e.g. replacing the old static files in `osmanbeyoglulab/MesotheliomaSpatialAtlas`), then:

1. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Push to `main`. `.github/workflows/deploy.yml` runs `npm ci && npm run build` and publishes `dist/`.

**Option B — manual.** Run `npm run build` and publish the contents of `dist/` to the branch/folder
Pages serves from (e.g. a `gh-pages` branch, Source: "Deploy from a branch").

Before replacing the live site, it is worth deploying to a test repo or branch first and checking
`#data` deep links and image downloads there.

## Visitor statistics

**Counting (approved, on).** Every page view on the live site is counted with
[GoatCounter](https://www.goatcounter.com): free for non-commercial sites, no cookies, no personal data.
The site code is `osmanbeyoglulab` (`ANALYTICS.goatcounter` in `src/config.js`); visitors' browsers
load GoatCounter's script and record one view per page (`src/analytics.js`). The local dev server
(`localhost`) is never counted.

**Viewing the numbers:** sign in at <https://osmanbeyoglulab.goatcounter.com> (private dashboard:
pages, referrers, countries, browsers, systems, screen sizes, by day or hour, any date range).
Lab members can be added under the dashboard's Settings → Users.

**Public "Site visitors" page (proposal, feature `visits`).** An optional page on the site itself
(`#visitors`) charting visits per day, week and month, plus a visit counter in the footer. Once a day
(and on every push) the deploy workflow runs `scripts/fetch-visitor-stats.mjs`, which reads GoatCounter's
API and writes `public/visitor-stats.json` into the build; the page draws its charts from that file, so the
API key never reaches the browser. Only needed if this proposal is approved:

1. In GoatCounter, open your user menu → **API**, create a key with permission to read statistics.
2. In the GitHub repo: **Settings → Secrets and variables → Actions**
   - **Variables** tab: add `GOATCOUNTER_CODE` = `osmanbeyoglulab`.
   - **Secrets** tab: add `GOATCOUNTER_TOKEN` = the API key.
3. For the footer counter: in GoatCounter **Settings**, tick *Allow adding visitor counts on your website*.
4. Run the *Deploy to GitHub Pages* workflow once by hand (Actions tab → Run workflow), or wait for the daily run.

To see real numbers on the local preview, run the fetch script once by hand:

```bash
GOATCOUNTER_CODE=osmanbeyoglulab GOATCOUNTER_TOKEN=your-key node scripts/fetch-visitor-stats.mjs
```

Without the file, the page shows clearly labeled sample data while previewing (local dev or `?review`),
and "not available yet" on the live site.

## Reviewing proposed features

New features are listed in `src/features.js`, each with `approved: false` until accepted. They are on
while previewing (`npm run dev`, or `?review` in the URL), where a **Review new features** panel switches
each one on or off, and off in a normal production build. To accept one, set `approved: true`.
