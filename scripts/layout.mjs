import { site } from '../src/data/site.js';

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
}

export function picture(frame, root, sizes, priority = false) {
  const set = format => frame.files.map(file => root + file[format] + ' ' + file.width + 'w').join(', ');
  const fallback = frame.files.find(file => file.width >= 768) || frame.files.at(-1);
  return `<picture>
    <source type="image/avif" srcset="${set('avif')}" sizes="${sizes}" width="${frame.width}" height="${frame.height}">
    <img src="${root}${fallback.webp}" srcset="${set('webp')}" sizes="${sizes}"
      width="${frame.width}" height="${frame.height}" alt="${escapeHtml(frame.alt)}"
      decoding="async" loading="${priority ? 'eager' : 'lazy'}"${priority ? ' fetchpriority="high"' : ''}>
  </picture>`;
}

function header(root, page) {
  const home = root === './' ? '' : root;
  const links = `<a href="${home}#work">Selected work</a><a href="${home}#about">About</a><a href="${home}#services">Services</a><a href="${home}#contact">Contact</a>`;
  return `<a class="skip-link" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="wrap mast">
      <a class="monogram" href="${root}" aria-label="cp. — ${escapeHtml(site.name)}, home">cp<span>.</span></a>
      <nav aria-label="Main" class="desktop-nav">${links}</nav>
      <a class="enquire-link" data-page-link href="${root}work-with-me/"${page === 'enquiry' ? ' aria-current="page"' : ''}>Work with me</a>
      <details class="mobile-menu">
        <summary><span class="menu-closed">Menu</span><span class="menu-open">Close</span></summary>
        <nav aria-label="Mobile">${links}</nav>
      </details>
    </div>
  </header>`;
}

function footer(root, page) {
  const contact = page === 'enquiry' ? '' : `<a class="footer-title" href="${root}work-with-me/" data-page-link>Work <i>with me.</i></a>`;
  return `<footer class="site-footer" id="contact">
    <div class="wrap footer-inner">
      <div class="footer-contact"><p class="eyebrow">Contact</p>${contact}</div>
      <div class="contact-links"><a href="mailto:${site.email}">${site.email}</a><a href="${site.instagram}">Instagram <span>@ciniapietrocola</span></a></div>
    </div>
    <div class="wrap colophon"><span>${escapeHtml(site.name)}</span><span>${escapeHtml(site.locations.join(' / '))}</span><a href="#top">Back to top</a></div>
  </footer>`;
}

export function layout({ root, page, title, description, content, extra = '' }) {
  return `<!doctype html>
<html lang="en" id="top">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f8f7f3">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${escapeHtml(description)}">
  <link rel="icon" type="image/png" href="${root}favicon.png">
  <link rel="preload" as="font" type="font/woff2" crossorigin href="/node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2">
  <link rel="stylesheet" href="/src/site.css">
  <script type="module" src="/src/main.js"></script>
</head>
<body data-page="${page}">
  ${header(root, page)}
  <main id="main" tabindex="-1">${content}</main>
  ${footer(root, page)}
${extra}
</body></html>`;
}
