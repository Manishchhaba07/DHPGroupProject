# Design — Air Quality Insight

This is the living design record for the AQI dashboard.

- **Section 1** describes the current design as it exists in the code.
- **Section 2** lists known issues and their status.
- **Section 3** is the change log. Update it whenever the design changes, so this file always matches the site.

_Last updated: 2026-12-17 (unified theme)_

---

## 1. Current design

### 1.1 Overall look

- **One dark theme across every page**, called "Teal on charcoal": cool near-black surfaces, teal as the single brand colour, and amber for inline emphasis.
- Calm and data-first: flat cards with a 1px border, subtle shadows, and minimal motion.
- Colour carries meaning. AQI colours are used only for AQI values, never for decoration.

### 1.2 Architecture

- Pages are **Jinja templates** in `templates/`, and every page extends `templates/base.html`.
- `base.html` loads, in order:
  1. The Poppins font, Font Awesome 6.5.1, and `static/css/theme.css`.
  2. The page stylesheet (the `styles` block).
  3. Chart.js 4.6.3, only when the route passes `use_charts=True`.
  4. `static/js/site.js` (deferred), then the page script (the `scripts` block, deferred).
  5. The Google Analytics 4 tag, only when the `GA_MEASUREMENT_ID` environment variable holds a valid `G-…` ID. `app.py` injects it into every template as `ga_measurement_id`.
- Shared partials: `templates/partials/navbar.html` and `templates/partials/footer.html`.
- **`theme.css` is the single source of truth** for tokens and shared components. Page stylesheets only add page-specific layout.
- **`site.js`** provides:
  - `window.AQI`: the scale, `color()`, `label()` and `border()`.
  - `window.Theme`: chart colours and the categorical palette.
  - Chart.js theme defaults, the navbar toggle, and scroll reveal.

| Route | Template | Page CSS | Page JS |
|---|---|---|---|
| `/` | `index.html` | `home.css` | none |
| `/trends` | `trends.html` | `trends.css` | `trends.js` |
| `/graphs` | `graphs.html` | `graphs.css` | `graphs.js` |
| `/ranking` | `ranking.html` | `ranking.css` | `ranking.js` |
| `/insights` | `insights.html` | `insights.css` | `insights.js` |
| `/compare` | `compare.html` | `compare.css` | inline (region chart) |
| `/city-view` | `city_view.html` | `city_view.css` + Leaflet 1.9.4 | `city_view.js` |
| `/about` | `about.html` | `about.css` | none |

### 1.3 Colour tokens (`theme.css :root`)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#0d1117` | Page background (with a faint teal radial glow at top right) |
| `--surface` | `#151b23` | Cards, navbar menu, footer |
| `--surface-2` | `#1b222c` | Nested panels, inputs |
| `--surface-3` | `#232b36` | Rank circles, hover fills |
| `--border` / `--border-strong` | `#2a3340` / `#3a4554` | Card borders / inputs, hover borders |
| `--text` | `#f0f4f8` | Headings, strong text |
| `--text-body` | `#c9d3dd` | Body copy |
| `--text-muted` | `#8d9aa8` | Labels, captions, secondary text |
| `--brand` | `#03dac6` | Primary actions, active nav, icons, links |
| `--brand-light` / `--brand-dark` | `#5ef0de` / `#00a896` | Hover / pressed |
| `--brand-soft` | `rgba(3,218,198,.12)` | Icon tiles, active nav background, badges |
| `--info` | `#58a6ff` | Informational notes |
| `--highlight` | `#ffb454` | `.highlight` inline emphasis in text |
| `--success` / `--warning` / `--danger` | `#3fb950` / `#f2b632` / `#ff6b6b` | Trend improved / data warnings / trend worsened, health icons |

Text on `--brand` buttons is `#00201d`, which gives high contrast.

**Chart palette** (`Theme.palette`, for series with no inherent meaning such as regions and countries): `#03dac6 #58a6ff #ffb454 #ff6b6b #b48cff #7ee787 #f778ba #79c0ff`. Each series keeps the same colour when others are toggled.

Legacy variable names that older page CSS used (`--primary-color`, `--secondary-bg`, `--muted-text` and so on) are mapped onto these tokens in `theme.css`, so nothing can redefine the theme.

### 1.4 AQI category scale

The US EPA scale is defined once in CSS (`--aqi-*`) and once in JS (`AQI.scale` in `site.js`). Every chart, map marker, legend and badge uses these.

| AQI | Category | Colour | CSS class |
|---|---|---|---|
| 0–50 | Good | `#00e400` | `.aqi-good` |
| 51–100 | Moderate | `#ffff00` (outline `#b3b300`) | `.aqi-moderate` |
| 101–150 | Unhealthy for Sensitive Groups | `#ff7e00` | `.aqi-usg` |
| 151–200 | Unhealthy | `#ff0000` | `.aqi-unhealthy` |
| 201–300 | Very Unhealthy | `#8f3f97` | `.aqi-very-unhealthy` |
| 301+ | Hazardous | `#7e0023` | `.aqi-hazardous` |

- Each `.aqi-*` class sets `--aqi`. Components then use `var(--aqi)` for borders, swatches and tinted fills (`color-mix(... 16%, transparent)`).
- On dark backgrounds, the Very Unhealthy and Hazardous text colours are lightened with `color-mix(var(--aqi) 55%, white)` so they stay readable.
- `.aqi-legend` is the shared legend component, used on Rankings, Graphs and City Map.

### 1.5 Typography

- **Poppins** (400/500/600/700) everywhere, falling back to `system-ui`.
- Page title (`.page-header h1`): `clamp(1.8rem, 3.5vw, 2.5rem)`, weight 700, `--text`, with a teal Font Awesome icon before it.
- Lead paragraph (`.lead`): 1.05rem, `--text-muted`, at most 760px wide.
- Section heading (`.main-content h2`): 1.5rem, weight 600, a 1px `--border` underline, and a teal icon. Inside cards, h2 is 1.2–1.35rem with no underline.
- Body text: 16px with 1.65 line-height. Labels are 0.82–0.9rem.
- Icons are Font Awesome only; there are no emoji in the UI.

### 1.6 Layout

- **Navbar** (`.site-nav`):
  - Fixed, 64px high, translucent `--bg` with a 12px backdrop blur and a bottom border.
  - Holds the logo, "AQI **Dashboard**", and all 8 links: Dashboard, Trends, Graphs, Rankings, Insights, Compare, City Map, About.
  - The active page gets `aria-current="page"` and is shown in teal on `--brand-soft`.
  - **Below 1180px** the links collapse into a hamburger menu: a full-width dropdown that closes when you tap a link.
- **Content**: `.main-content` is centred, at most 1200px wide (1400px with `.main-content--wide` on City Map), with 40px/24px padding (28px/16px on mobile).
- **Page header**: `.page-header` contains an h1 and a `.lead`, with 32px of space below.
- **Footer** (`.site-footer`): three columns (about with a GitHub link, Explore, More) above a bottom line crediting AQI.in, IQAir, AirNow and the inspiration video, with a link to `/about#credits`. It becomes two columns below 720px.
- Breakpoints: **1180px** (navbar), **900px** (two-column grids become one), **720px** (mobile spacing, footer), **560px** (small phones).

### 1.7 Components

- **`.card`**: `--surface` background, 1px `--border`, 14px radius, 24px padding and `--shadow-sm`. With `.card--interactive`, hovering lifts it 2px and strengthens the border.
- **Buttons**:
  - `.btn-primary`: teal fill, dark text.
  - `.btn-ghost`: transparent with a `--border-strong` outline that turns teal on hover.
  - Both have a 6px radius and use weight 600.
- **Form controls**: all `select` and text inputs are styled globally with a `--surface-2` fill and `--border-strong` border. On focus they get a teal border and a 3px `--brand-soft` ring. Checkboxes use the teal `accent-color`.
- **Icon tile**: a 38–48px square with `--brand-soft` background and a teal icon. Used on stat cards, causes, tools and findings.
- **Stat**: a large teal or white number above a muted label.
- **Segmented control** (Rankings view switcher): a pill container. The active segment is teal-filled.
- **Tabs** (Insights): underline style; the active tab is teal text with a 2px teal underline.
- **Modals** (Trends, Rankings): a blurred dark overlay, a `--surface` panel with a strong border, and a round close button at top right.
- **Callout** (Home conclusion): a teal-to-blue tinted gradient with a teal border.
- **Source note**: 0.82rem muted text below sections.
- **Credit card** (About `#credits`): an icon tile, source name, what it was used for, and an external-link URL. The inspiration callout uses a soft red YouTube-style tint.
- Anchor targets get `scroll-margin-top` so they clear the fixed navbar.

### 1.8 Charts and maps

- Chart.js defaults come from `site.js`:
  - Text uses `--text-body`, gridlines are `rgba(255,255,255,.06)`, and the font is Poppins.
  - Legends use point markers.
  - Tooltips are dark with a subtle border.
- **Colour rules:**
  - Bars and points that show an AQI value use the AQI category colour.
  - Line series use the brand colour or the categorical palette.
  - Bars have a 4px corner radius.
- Charts that set `maintainAspectRatio: false` get their height from their container.
- **City Map** (Leaflet 1.9.4):
  - OpenStreetMap tiles darkened with a CSS filter on `.leaflet-tile-pane`, so no API key is needed and the markers aren't affected.
  - Circle markers in AQI colours, sized by AQI.
  - Dark legend, popups and zoom controls.
  - The legend is hidden below 720px; the legend card below the map covers it.

### 1.9 Motion

- `.fade-in` (0.6s) on page headers. `.scroll-animate` reveals sections once, through an IntersectionObserver in `site.js`.
- Hover effects are limited to cards (a 2px lift), links, buttons and table rows (a background change).
- `prefers-reduced-motion: reduce` turns off animations and transitions and shows everything immediately.

### 1.10 Assets

- `static/img/logo.jpeg` (navbar brand) and `static/img/logo.svg` (favicon).

---

## 2. Known design issues

| # | Issue | Status |
|---|---|---|
| 1 | Three competing themes and multiple font stacks | **Fixed**: a single token set in `theme.css`; Poppins everywhere |
| 2 | Inconsistent navigation (sidebar, navbar or none; only 4 of 8 links) | **Fixed**: shared navbar partial on every page with all 8 links and an active state |
| 3 | Navbar not responsive | **Fixed**: hamburger menu below 1180px |
| 4 | Welcome pop-ups block content | **Fixed**: removed |
| 5 | Excessive hover motion, no reduced-motion support | **Fixed**: hover limited to cards and controls; `prefers-reduced-motion` respected |
| 6 | City View off-system | **Fixed**: shared layout, dark map, dark legend and popups |
| 7 | Arbitrary chart colours (rainbow) | **Fixed**: AQI colours for AQI values, categorical palette for series |
| 8 | Unpinned CDN libraries | **Fixed**: Chart.js 4.6.3 and Leaflet 1.9.4 pinned |
| 9 | Inline styles and dead CSS/JS files | **Fixed**: inline `<style>` blocks removed; 7 unused files deleted |
| 10 | Very Unhealthy colour not EPA standard | **Fixed**: `#8f3f97` |
| 11 | Trends page used a 4-level AQI scale with mismatched health text | **Fixed**: uses the 6-level EPA scale and matching health guidance |
| 12 | Insights "global average AQI" finding was computed wrongly (operator precedence) | **Fixed** |
| 13 | Trends year-by-year table compared each year with the newer year, so improvements and declines read backwards | **Fixed**: each year is compared with the closest older year that has data |
| 14 | Country "AQI" figures are PM2.5 concentrations (µg/m³) from the IQAir report, labelled as AQI | Open: content and labelling decision |

---

## 3. Change log

| Date | Change | Files | Reason |
|---|---|---|---|
| 2026-12-17 | Baseline recorded | `design.md` | Starting point before the redesign |
| 2026-12-17 | **Unified theme and layout.** Moved pages to Jinja templates with a shared base, navbar and footer. Added `theme.css` tokens and components and `site.js` (AQI helpers, chart defaults, nav toggle, scroll reveal). Removed welcome pop-ups. Restyled every page on the shared system. Home and About were rebuilt. Rankings and Insights moved from purple to teal, and About from blue to teal. Graphs bars are coloured by AQI. City Map is dark with a themed legend. CDNs pinned. Dead files removed. | `app.py`, `templates/*`, `static/css/*`, `static/js/*` | Fix design issues 1–13 and make all pages one product |
| 2026-12-17 | Added data source credits (AQI.in, IQAir, AirNow) and the inspiration video credit to a new About section, the footer and the README. Anchor links now clear the navbar. | `templates/about.html`, `templates/partials/footer.html`, `static/css/about.css`, `static/css/theme.css`, `README.md` | Credit the scraped data sources and the project's inspiration |
| 2026-12-17 | Removed the link to the inspiration video; the credit stays as plain text. | `templates/about.html`, `templates/partials/footer.html`, `README.md` | Requested by the project owner |
| 2026-12-17 | Added optional Google Analytics 4. The tag loads only when `GA_MEASUREMENT_ID` is set; a privacy note then appears on the About page (`#privacy`) and in the footer. | `app.py`, `templates/base.html`, `templates/about.html`, `templates/partials/footer.html`, `README.md` | Count visits on the live site |
