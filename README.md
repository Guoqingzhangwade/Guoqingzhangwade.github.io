# Guoqing Zhang Portfolio

Personal robotics portfolio for Guoqing Zhang, hosted with GitHub Pages at:

https://guoqingzhangwade.github.io

The site is a static, multi-page HTML/CSS portfolio (no build step, no framework) focused on robotics controls, estimation, real-time systems, and continuum/medical robotics research.

## Current Content

- Ph.D. in Mechanical Engineering from Stevens Institute of Technology, defended April 30, 2026
- Postdoctoral researcher at UC San Diego ECE since December 3, 2026, working with Prof. Nikolay Atanasov and Prof. Tania Morimoto on an ARPA-H-funded soft continuum robot for stroke intervention
- The current resume is `files/Resume_Guoqing_2026_v3.pdf`. Earlier versions remain in `files/`.
- Johnson & Johnson and Auris Health robotics R&D experience
- Stevens Ph.D. research projects on shape, force, and wrench estimation
- TMECH/AIM Focused Section paper published June 24, 2026 and presented at AIM 2026 (Genoa). Co-author Dr. Long Wang presented the TRO paper at IROS 2026 (Pittsburgh).
- A standalone visitor report with daily page views, country totals and estimated cities. GoatCounter is optional and remains disabled.

## File Structure

```text
Guoqingzhangwade.github.io/
|-- index.html            (Home)
|-- about.html             (About + Technical Skills)
|-- news.html              (Full dated News feed)
|-- projects.html          (Research showcase + Featured Projects & Experience)
|-- publications.html      (Selected Publications)
|-- style.css
|-- privacy.html           (Privacy disclosure and browser opt-out)
|-- page-views.js          (Counting and privacy preferences)
|-- visitors.html          (Standalone visitor report)
|-- visitors.css           (Report styles)
|-- visitor-report.js      (Read-only statistics and map controls)
|-- city-map.js           (City projection, marker layout, zoom and pan)
|-- analytics.js           (Optional GoatCounter integration)
|-- README.md
|-- files/
|   |-- Resume_Guoqing_Zhang.pdf
|   |-- Resume_Guoqing_2026_v1.pdf
|   |-- Resume_Guoqing_2026_v2.pdf
|   `-- Resume_Guoqing_2026_v3.pdf
|-- images/
|   |-- profile.jpg
|   |-- visitor-world.svg  (Natural Earth country boundaries and label points)
|   |-- favicon-32.png / favicon-192.png / favicon-512.png
|   |-- thumb-shape-estimation.jpg / thumb-shape-force.jpg  (publication thumbnails)
|   |-- Large_scale_continuum_testbed.jpg
|   |-- Small_scale_surgical_continuum_robot.jpg
|   |-- Robotic_guidewire_driving_system_rendered.png
|   |-- LAH_grasping_scenarios.png
|   |-- integrated_shape_force_sim_est.jpg
|   `-- other SVG/JPG project assets
|-- Laboratory Assistive Hand.pdf
`-- 4-26-2.mp4
```

## Editing Guide

The five portfolio pages and two utility pages share the same navigation. Update the navigation markup in all seven HTML files when changing links. Keep the report out of the navigation and the footer.

- `index.html` shows the current affiliation, research focus, and contact links. It also previews the latest three news entries and two papers with DOI and arXiv links.
- `about.html`: full bio paragraphs + Technical Skills grid.
- `news.html`: the complete dated News feed, newest first. Add entries as `<li><time datetime="YYYY-MM-DD">...</time><span>...</span></li>` inside `.news-list`; mirror the newest 2-3 into `index.html`'s `.home-news-preview` list too.
- `projects.html` features research platforms and experience. The homepage links to the current UC San Diego project at `#stroke-robot`.
- `publications.html` lists selected papers. Each published paper has DOI and arXiv links in `.publication-actions`. The two featured papers also have thumbnails.
- Contact links row: Email, LinkedIn, GitHub, Google Scholar, and Resume (hero on Home only).

Shared styles live in `style.css`. Only the report loads `visitors.css`.

- Colors and spacing are defined in the `:root` block.
- Nav styling is under `.sitenav` (the current page gets `.active`); the Home hero is `.hero` / `.hero-identity` / `.hero-photo`; inner-page banners use `.page-header`; News entries are under `.news-list` (full) / `.home-news-preview` (Home teaser).
- Responsive behavior is handled by the media queries at the bottom.
- Project, showcase, and publication thumbnail sizing is controlled by `.showcase-image`, `.project-image`, `.publication-thumb`, and related utility classes.

If a large image needs to be reused as a small thumbnail (as with the publication cards), render/resize it down first — don't link the original asset directly if it's multiple MB; see `images/thumb-shape-estimation.jpg` for an example (rendered down from a 23 MB SVG to 23 KB).

## Visitor map

The five portfolio pages load `page-views.js` with `data-count`. Each visible page load, including a refresh, records one view on the production domain. The [privacy page](https://guoqingzhangwade.github.io/privacy.html) lets visitors exclude future views from the current browser. The choice uses the existing `portfolio.disableViews` key. Excluded browsers, Do Not Track, Global Privacy Control and automated previews skip both the GeoJS lookup and counting.

Open `/visitors.html` directly to check the report. Old bookmarks to `/#visitors` redirect there without counting a view. The page requests `noindex` and has no link in the portfolio. Anyone with the URL can still read the report. Neither the report nor the privacy page counts views or looks up a city.

The map shows country totals as shading, with one dot per identified city. Select a city from the list or the map to zoom in. Drag the enlarged map or use the zoom controls. Nearby dots separate for readability, with fine lines back to their locations. The map uses [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) public-domain outlines and the Equal Earth projection.

For eligible loads the browser requests an estimate from [GeoJS](https://www.geojs.io/privacy/), which sees the connecting IP and uses MaxMind GeoLite. The counter receives only the estimated city, region, country code and coordinates rounded to tenths of a degree. Lookups that fail, take over 1.8 seconds, report a radius over 100 km or disagree with the edge country fall back to a country count. Earlier country-only views cannot be assigned to cities. VPNs and mobile networks can affect estimates.

The [counter](https://guoqing-portfolio-views.musicalhost.chatgpt.site/stats) is a separate public ChatGPT Sites Worker. Its D1 tables are `daily_views` (UTC date, country, count) and `daily_city_views` (UTC date, country, region, city, approximate grid coordinates and count). City counts are a subset of the country totals. The counter does not persist visitor IPs, device IDs or request-level logs.

- `GET /stats` reads aggregate counts including daily totals for the last 30 days. Only the report reads this endpoint. The five portfolio pages use `POST /view`.
- If the domain changes, update the allowed origin in both the Worker and `page-views.js`. The browser origin check and location validation cannot exclude all bots or forged reports.

## Optional GoatCounter integration

The portfolio includes optional GoatCounter analytics for:

- Home page visits
- Email, LinkedIn, GitHub, and resume clicks
- Laboratory Assistive Hand report and demo video clicks

GoatCounter is disabled by default. To enable it on a page, update its configuration block.

```html
<script>
    window.portfolioAnalytics = {
        goatcounterSite: "guoqing-portfolio",
        allowLocal: false
    };
</script>
```

`goatcounterSite` can be a site code such as `guoqing-portfolio`, a host such as `guoqing-portfolio.goatcounter.com`, or a full endpoint such as `https://guoqing-portfolio.goatcounter.com/count`.

Keep `allowLocal: false` unless local test traffic should appear in analytics.

## Local Preview

Because this is a static site, opening `index.html` directly in a browser is usually enough.

For a closer GitHub Pages-style preview, run a simple local server from the repo root:

```powershell
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

## Pre-Deployment Checklist

- Confirm the resume link opens the newest PDF.
- Check project images on desktop and mobile widths.
- Verify external links for email, LinkedIn, GitHub, report, and demo video.
- Proofread publication statuses and news dates before sending the site with job applications.
- Verify navigation on all seven pages and check that the portfolio footers link to Privacy.

## Last Updated

December 2026
