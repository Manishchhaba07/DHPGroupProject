/* Shared behaviour for every page: navbar toggle, scroll reveal,
   AQI colour helpers and Chart.js theme defaults. Load before page scripts. */

(function () {
  // ---------- AQI scale (US EPA) ----------
  const AQI_SCALE = [
    { max: 50, key: 'good', label: 'Good', color: '#00e400' },
    { max: 100, key: 'moderate', label: 'Moderate', color: '#ffff00' },
    { max: 150, key: 'usg', label: 'Unhealthy for Sensitive Groups', color: '#ff7e00' },
    { max: 200, key: 'unhealthy', label: 'Unhealthy', color: '#ff0000' },
    { max: 300, key: 'very-unhealthy', label: 'Very Unhealthy', color: '#8f3f97' },
    { max: Infinity, key: 'hazardous', label: 'Hazardous', color: '#7e0023' }
  ];

  function level(aqi) {
    return AQI_SCALE.find(l => aqi <= l.max) || AQI_SCALE[AQI_SCALE.length - 1];
  }

  // Theme colours for charts, read from CSS so there is one source of truth.
  const css = getComputedStyle(document.documentElement);
  const token = name => css.getPropertyValue(name).trim();

  window.Theme = {
    brand: token('--brand') || '#03dac6',
    info: token('--info') || '#58a6ff',
    highlight: token('--highlight') || '#ffb454',
    danger: token('--danger') || '#ff6b6b',
    success: token('--success') || '#3fb950',
    text: token('--text') || '#f0f4f8',
    textBody: token('--text-body') || '#c9d3dd',
    textMuted: token('--text-muted') || '#8d9aa8',
    grid: 'rgba(255, 255, 255, 0.06)',
    surface: token('--surface') || '#151b23',
    // Categorical palette for series with no inherent meaning (regions, countries)
    palette: ['#03dac6', '#58a6ff', '#ffb454', '#ff6b6b', '#b48cff', '#7ee787', '#f778ba', '#79c0ff'],
    alpha(hex, a) {
      const h = hex.replace('#', '');
      const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
      return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
    }
  };

  window.AQI = {
    scale: AQI_SCALE,
    level,
    color: aqi => level(aqi).color,
    label: aqi => level(aqi).label,
    // Yellow needs a darker outline to stay visible on light map tiles / bars
    border: aqi => (level(aqi).key === 'moderate' ? '#b3b300' : level(aqi).color)
  };

  // ---------- Chart.js defaults ----------
  function applyChartDefaults() {
    if (!window.Chart || !Chart.defaults) return;
    const T = window.Theme;
    Chart.defaults.color = T.textBody;
    Chart.defaults.borderColor = T.grid;
    Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
    Chart.defaults.font.size = 12;
    Chart.defaults.plugins.legend.labels.usePointStyle = true;
    Chart.defaults.plugins.legend.labels.boxWidth = 8;
    Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(13, 17, 23, 0.95)';
    Chart.defaults.plugins.tooltip.borderColor = 'rgba(255, 255, 255, 0.1)';
    Chart.defaults.plugins.tooltip.borderWidth = 1;
    Chart.defaults.plugins.tooltip.padding = 10;
    Chart.defaults.plugins.tooltip.titleColor = T.text;
    Chart.defaults.plugins.tooltip.bodyColor = T.textBody;
    Chart.defaults.plugins.title.color = T.text;
  }
  applyChartDefaults();

  // ---------- Navbar toggle ----------
  document.addEventListener('DOMContentLoaded', function () {
    const nav = document.querySelector('.site-nav');
    const toggle = document.querySelector('.site-nav__toggle');
    if (nav && toggle) {
      toggle.addEventListener('click', function () {
        const open = nav.classList.toggle('is-open');
        toggle.setAttribute('aria-expanded', String(open));
        toggle.querySelector('i').className = open ? 'fas fa-times' : 'fas fa-bars';
      });
      nav.querySelectorAll('.site-nav__links a').forEach(a =>
        a.addEventListener('click', () => nav.classList.remove('is-open'))
      );
    }

    // ---------- Scroll reveal ----------
    const items = document.querySelectorAll('.scroll-animate');
    if (!('IntersectionObserver' in window)) {
      items.forEach(el => el.classList.add('visible'));
      return;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(el => io.observe(el));
  });
})();
