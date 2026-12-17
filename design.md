# Design — Air Quality Insight

This is the living design record for the AQI dashboard. **Section 1 records the current design as it exists in the code.** Section 2 lists the problems found. Section 3 is the change log: update it every time the design changes, so this file always matches the site.

_Last updated: 2026-12-17 (baseline taken from commit `2c39393`)_

---

## 1. Current design (baseline)

### 1.1 Overall look

- A **dark theme** on every page except City View, which has a dark header but a light Leaflet map and a light legend.
- The feel is "neon on charcoal": teal and blue accents, orange highlights, and lots of hover motion (lift, slide, shine sweep).
- There's no shared design system. Each page loads `enhanced_styles.css` plus its own stylesheet, and several of those redefine the colour variables. As a result, **Insights and Ranking are purple-themed and About is blue-themed**, while the rest are teal.

### 1.2 Pages and layout

| Route | HTML | CSS loaded | JS | Navigation | Notes |
|---|---|---|---|---|---|
| `/` | `enhanced_index.html` | enhanced_styles | inline script, Chart.js | **Left sidebar** (220px fixed) with 4 links | Welcome pop-up. Long report: Overview, top countries, top Indian cities, causes (hover shows an image), health impact, conclusion |
| `/compare` | `enhanced_compare.html` | enhanced_styles, enhanced_compare | inline script, Chart.js | Top navbar (8 links, the only page that links to Graphs) | Welcome pop-up. Feature cards, featured comparison, comparison methods |
| `/trends` | `enhanced_trends.html` | enhanced_styles, enhanced_trends | enhanced_trends.js, Chart.js | Top navbar | Welcome pop-up. Search, filters, 4 stat cards, trend charts |
| `/graphs` | `graphs.html` | graphs, enhanced_styles | graphs.js, Chart.js | Top navbar | Graph type and year controls, a red-gradient "Update Graph" button, rainbow bar chart |
| `/ranking` | `ranking.html` | enhanced_styles, ranking, custom | ranking.js, Chart.js | Top navbar | **Purple theme.** AQI legend circles, charts, most and least polluted tables, Indian cities, health implications |
| `/insights` | `insights.html` | enhanced_styles, insights | insights.js, Chart.js | Top navbar (no `.main-content` wrapper) | **Purple theme.** Intro card, tabs (Key Statistics / Monthly Trends / Comparative Analysis / Key Findings), stat cards |
| `/city-view` | `city_view.html` | city_view + inline `<style>` | city_view.js, Leaflet | **None** (no way back to the site) | Standalone page: centred title, month dropdown, status pill, Leaflet map with AQI circles, light legend, info card |
| `/about` | `about.html` | about, enhanced_styles, custom + inline `<style>` | inline script | Hidden sidebar (`sidebar-hidden`) | **Blue theme.** Mission hero banner (blue gradient), vision, technology, data, features, how-to |

- Main content: `.main-content` with `padding: 40px` and `line-height: 1.8`. On sidebar pages it uses `margin-left: 260px`. On navbar pages (`body.navbar-page`) it uses `margin-left: 0` and `margin-top: 70px`.
- Top navbar: fixed, `padding: 8px 20px`, background `linear-gradient(90deg, #232526, #414345)`. The logo image is 35px with the text "AQI Dashboard" in teal. Links are Font Awesome icon plus label.
- Sidebar: fixed, 220px, `linear-gradient(180deg, #232526, #414345)`, with the logo image, a "AQI Dashboard" box and neumorphic nav buttons.

### 1.3 Colour tokens

**Main theme** (`enhanced_styles.css :root`, used on Home, Compare, Trends and Graphs):

| Token | Value | Use |
|---|---|---|
| `--primary-color` | `#03dac6` (teal) | Brand text, h2 gradient, chart title, accents |
| `--secondary-color` | `#1a73e8` (blue) | h1 underline, country links, health list |
| `--accent-color` | `#ff9800` (orange) | `.highlight`, which every page's h1 uses |
| `--background-dark` | `#121212` | Page background |
| `--card-background` | `#1e1e1e` | Cards |
| `--text-primary` | `#ffffff` | Text |
| `--text-secondary` | `#e0e0e0` | Paragraphs and lists |
| `--success-color` | `#4CAF50` | Welcome pop-up (green gradient to `#2ecc71`) |

Other recurring colours: `#64ffda` and `#91EAE4` (teal tints), `#64B5F6` (blue tint), surfaces `#1a1a1a` / `#212121` / `#232323` / `#2c2c2c` / `#333`, and `#f44336` (red) for trend-up.

**Purple theme** (`ranking.css` and `insights.css`, which redefine `:root`): backgrounds `#1e1e2e` / `#252535` / `#2d2d42`, accent `#7e57c2` (light `#9575cd`, dark `#5e35b1`), muted text `#aaaaaa`.

**Blue theme** (`about.css :root`): `#101820` / `#1f2937` surfaces, accent `#3498db` (light `#5dade2`, dark `#2980b9`), text `#f5f5f5`, muted `#adb5bd`.

**Graphs page:** gradient button `#ff416c → #ff4b2b` and amber `#ffc107`.

### 1.4 AQI category scale (data colours)

Used in `city_view.js`, `ranking.js` and the ranking legend. It follows the US EPA breakpoints.

| AQI | Category | Colour |
|---|---|---|
| 0–50 | Good | `#00e400` |
| 51–100 | Moderate | `#ffff00` (chart border `#999900`) |
| 101–150 | Unhealthy for Sensitive Groups | `#ff7e00` |
| 151–200 | Unhealthy | `#ff0000` |
| 201–300 | Very Unhealthy | `#99004c` (EPA's standard is `#8f3f97`) |
| 301+ | Hazardous | `#7e0023` |

### 1.5 Typography

- **Poppins** (300–700) is imported from Google Fonts in `enhanced_styles.css` and used as the body font with a Segoe UI fallback.
- Ranking and Insights override this with `'Segoe UI', Tahoma, Geneva, Verdana`. Other files use Arial or Inter (Inter is never loaded).
- `h1`: 2.6em, styled with `.highlight` (orange, bold) plus an emoji prefix and a 100×4px blue gradient underline.
- `h2`: 1.8em, teal, with a 1px `#2e2e2e` bottom border.
- Body text: 1.05em with `line-height: 1.8`.
- Icons: Font Awesome 6.5.1 (CDN). Emoji are also used in headings (🌐 📊 📈 🏆 ℹ️ 🌍 🛑 🏥 ✅).

### 1.6 Components

- **Cards:** dark gradient (`145deg, #1a1a1a → #212121` or `#1e1e1e → #2c2c2c`), radius 10–15px, heavy shadow, lift on hover.
- **Stat cards** (Trends, Insights): icon, label and big number.
- **Chart container:** `#chart-container` with padding 25px, radius 15px, a shine sweep and a 10px lift on hover.
- **Welcome pop-up** (`.welcome-box`): a fixed, centred green gradient box with a "Get Started" button. It appears on Home, Compare and Trends.
- **Nav buttons:** neumorphic shadows, a shine sweep on hover, and a slide-right animation.
- **List items:** every `li` sitewide gets a hover background, slides right and shows a `→` marker.
- **Conclusion box:** teal-to-blue tinted gradient with a 4px teal left border.
- **Cause hover cards** (Home): an image pops out to the right of the cause on hover.
- **Tabs** (Insights): underlined active tab in purple.
- **Buttons/controls:** dark `<select>` elements. Graphs uses a red-gradient button and Welcome uses a white button.

### 1.7 Charts and maps

- **Chart.js** (latest version from the jsDelivr CDN, not pinned) for bar, line and doughnut charts. Colours vary per page: rainbow bars (Graphs), AQI scale colours (Ranking), purple `#7e57c2` (Insights), teal `#03dac6` and `#3490dc` elsewhere.
- **Leaflet** (latest version from unpkg, not pinned) with OpenStreetMap tiles for City View. Circle markers are coloured by AQI category.

### 1.8 Motion

- `fadeIn` on load (1.5s, translateY 20px), `.scroll-animate` reveal (1s), and an unused `pulse` keyframe.
- Hover transforms are on almost everything (h1, h2, paragraphs, list items, cards, nav). Most transitions take 0.3s.
- There's no `prefers-reduced-motion` handling.

### 1.9 Responsive

- Breakpoints are inconsistent: 480, 768, 992, 1024 and 1200px.
- At 768px the sidebar becomes static and full width.
- The top navbar never collapses. Links overflow on narrow screens; at 800px width "About" is already cut off.

### 1.10 Assets

- `static/img/logo.jpeg` (cartoon person in a mask) and `logo.svg`.
- Unused files: `css/styles.css`, `css/compare.css`, `css/export_data.css`, `js/main.js`, `js/export_preview.js`.

---

## 2. Known design issues (from the baseline audit)

1. **Three competing themes** (teal, purple, blue) and three-plus font stacks, so pages don't feel like one product.
2. **Inconsistent navigation:** Home uses a sidebar, About has a hidden sidebar, most pages use a top navbar, and City View has none. The Graphs link only appears on Compare, and the navbars show only 4 of the 8 pages.
3. **Navbar isn't responsive:** there's no hamburger menu and links overflow on tablet and mobile.
4. **Welcome pop-ups** block content on three pages every visit.
5. **Too much hover motion:** paragraphs, headings and every list item move on hover. It's distracting, there's no reduced-motion support, and `li:hover` is a global rule.
6. **City View doesn't match the rest of the site:** it has no navbar and a light legend on a dark page.
7. **Chart colours have no system:** the rainbow bars on Graphs aren't tied to meaning.
8. **CDN libraries aren't pinned** (Chart.js, Leaflet), so a future major release could break the pages.
9. **Inline `<style>` blocks** in `about.html` and `city_view.html`, plus dead CSS and JS files.
10. **Very Unhealthy colour** differs from the EPA standard (`#99004c` vs `#8f3f97`).

---

## 3. Design decisions and change log

Add an entry for every design change: date, what changed, files touched, and why.

| Date | Change | Files | Reason |
|---|---|---|---|
| 2026-12-17 | Baseline recorded | `design.md` | Starting point before the redesign |
