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
  const links = `<a href="${home}#work">Selected work</a><a href="${root}work/"${page === 'index' ? ' aria-current="page"' : ''}>Index</a><a href="${home}#about">About</a><a href="${home}#services">Services</a><a href="${home}#contact">Contact</a>`;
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

// This classic head listener runs before the first cross-document transition snapshot.
function arriveAtPrint(event) {
  if (!/^#(?:photo-\d+|film)$/.test(location.hash) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let selected;
  try {
    selected = JSON.parse(sessionStorage.getItem('cp-open-print'));
    sessionStorage.removeItem('cp-open-print');
  } catch { return; }
  if (selected?.href !== location.href || Date.now()-selected.time > 20000) return;
  const target = document.getElementById(location.hash.slice(1));
  const media = target?.querySelector('.expand-photo,video');
  if (!media) return;
  const source = new URL(selected.src,location.href);
  if (source.origin !== location.origin) return;
  if (media.tagName === 'VIDEO') media.poster = media.dataset.poster;
  else {
    const image = media.querySelector('img');
    image.loading = 'eager'; image.fetchPriority = 'high';
    media.style.background = 'center / cover no-repeat url("' + source.href + '")';
    const clear = () => { media.style.background = ''; };
    if (image.complete && image.naturalWidth) clear(); else image.addEventListener('load',clear,{once:true});
  }
  target.scrollIntoView({block:'center',behavior:'instant'});
  if (event.viewTransition) {
    media.style.viewTransitionName = 'archive-print';
    const root = document.documentElement;
    const start = selected.box, end = media.getBoundingClientRect();
    if (start && end.width && end.height) {
      const from = 'translate3d('+start.x+'px,'+start.y+'px,0) scale('+start.w/end.width+','+start.h/end.height+')';
      const to = 'translate3d('+end.x+'px,'+end.y+'px,0)';
      root.style.setProperty('--print-from',from); root.style.setProperty('--print-to',to);
      root.classList.add('print-arrival');
    }
    event.viewTransition.finished.finally(() => {
      media.style.viewTransitionName = ''; root.classList.remove('print-arrival');
      root.style.removeProperty('--print-from'); root.style.removeProperty('--print-to');
    });
  }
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
${page === 'home' ? '<link rel="stylesheet" href="/src/home.css">' : ''}
${page === 'project' ? `<link rel="expect" href="#credits" blocking="render"><script>addEventListener('pagereveal',${arriveAtPrint.toString()});</script>` : ''}
  <script type="module" src="/src/main.js"></script>
</head>
<body data-page="${page}">
  ${header(root, page)}
  <main id="main" tabindex="-1">${content}</main>
  ${footer(root, page)}
${extra}
</body></html>`;
}
