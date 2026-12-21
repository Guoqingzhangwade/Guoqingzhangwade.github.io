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
- A visitor map with daily page views and country-level totals. GoatCounter is optional and remains disabled.

## File Structure

```text
Guoqingzhangwade.github.io/
|-- index.html            (Home)
|-- about.html             (About + Technical Skills)
|-- news.html              (Full dated News feed)
|-- projects.html          (Research showcase + Featured Projects & Experience)
|-- publications.html      (Selected Publications)
|-- style.css
|-- visitors.js           (Visitor map and page-view requests)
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

The site is split into five pages that each repeat the same `<nav class="sitenav">` and `<footer>` markup (copy/paste, no templating) — if you change the nav links, update it in all five files.

- `index.html` shows the current affiliation, research focus, and contact links. It also previews the latest three news entries and two papers with DOI and arXiv links.
- `about.html`: full bio paragraphs + Technical Skills grid.
- `news.html`: the complete dated News feed, newest first. Add entries as `<li><time datetime="YYYY-MM-DD">...</time><span>...</span></li>` inside `.news-list`; mirror the newest 2-3 into `index.html`'s `.home-news-preview` list too.
- `projects.html` features research platforms and experience. The homepage links to the current UC San Diego project at `#stroke-robot`.
- `publications.html` lists selected papers. Each published paper has DOI and arXiv links in `.publication-actions`. The two featured papers also have thumbnails.
- Contact links row: Email, LinkedIn, GitHub, Google Scholar, and Resume (hero on Home only).

Visual styling lives in `style.css`.

- Colors and spacing are defined in the `:root` block.
- Nav styling is under `.sitenav` (the current page gets `.active`); the Home hero is `.hero` / `.hero-identity` / `.hero-photo`; inner-page banners use `.page-header`; News entries are under `.news-list` (full) / `.home-news-preview` (Home teaser).
- Responsive behavior is handled by the media queries at the bottom.
- Project, showcase, and publication thumbnail sizing is controlled by `.showcase-image`, `.project-image`, `.publication-thumb`, and related utility classes.

If a large image needs to be reused as a small thumbnail (as with the publication cards), render/resize it down first — don't link the original asset directly if it's multiple MB; see `images/thumb-shape-estimation.jpg` for an example (rendered down from a 23 MB SVG to 23 KB).

## Visitor map

The five portfolio pages load `visitors.js`. Each visible page load on `https://guoqingzhangwade.github.io` sends one anonymous request, including refreshes. The counter excludes automated previews, prefetches, and browsers that signal Do Not Track or Global Privacy Control. The map at `/#visitors` shows all-time or 30-day totals, a country and region list, and daily history for the last 30 days. Switching filters does not add a view.

The [portfolio counter](https://guoqing-portfolio-views.musicalhost.chatgpt.site/stats) runs separately as a public ChatGPT Sites Worker. Its D1 table `daily_views` holds only the UTC date, country code, and count. The Worker infers the approximate country from Cloudflare request metadata. It does not write IP addresses or visitor identifiers to the database. Unlocated views (`ZZ`) count toward total views. The browser sends no credentials, referrer, page URL, or persistent visitor ID.

- `GET /stats` reads aggregate counts. The homepage requests `POST /view?summary=1` to include the new view in the returned totals. Other pages use `POST /view` without a summary.
- If the portfolio domain changes, update the allowed origin in both the Worker and `visitors.js`. The origin check prevents cross-site browser writes. Like other public counters, it cannot exclude all bots or forged requests.
- The map uses [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) public-domain country boundaries and representative points in the Equal Earth projection. Dots represent regions, not exact visitor locations.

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
- If you edited the nav or footer, confirm all five pages still match.

## Last Updated

December 2026
