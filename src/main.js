import { setupFrameLinks } from './frame-links.js';
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
const motionDesktop = window.matchMedia('(min-width: 800px) and (hover: hover) and (pointer: fine)');

function mobileNavigation() {
  const menu = document.querySelector('.mobile-menu');
  const summary = menu.querySelector('summary');
  menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { menu.open = false; }));
  document.addEventListener('pointerdown', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape') { menu.open = false; summary.focus(); }
  });
}

function workIndex() {
  const area = document.querySelector('[data-work-index]');
  if (!area) return null;
  const entries = JSON.parse(document.querySelector('#preview-data').textContent);
  const rows = [...area.querySelectorAll('.index-row')];
  const mount = area.querySelector('#preview-link');
  const caption = area.querySelector('#preview-title');
  const paging = area.querySelector('.index-paging');
  let shown = 0;
  let request = 0;
  let pending = 0;
  rows[0].classList.add('is-active');
  paging.hidden = false;

  async function select(index) {
    if (index === pending) return;
    pending = index;
    const ticket = ++request;
    const item = entries[index];
    if (shown === index) return;
    const plate = document.createElement('span');
    plate.className = 'index-plate';
    const picture = document.createElement('picture');
    const avif = document.createElement('source');
    const img = new Image();
    const sizes = '(min-width: 800px) 36vw, 84vw';
    const files = item.photo.files.filter(file => file.width <= 1200);
    const set = key => files.map(file => area.dataset.imageRoot + file[key] + ' ' + file.width + 'w').join(', ');
    avif.type = 'image/avif'; avif.sizes = sizes; avif.srcset = set('avif');
    img.alt = item.photo.alt; img.width = item.photo.width; img.height = item.photo.height;
    img.sizes = sizes; img.decoding = 'async';
    picture.append(avif, img); plate.append(picture);
    img.srcset = set('webp'); img.src = area.dataset.imageRoot + files.at(-1).webp;
    try { await img.decode(); } catch { if (!img.naturalWidth) { if (ticket === request) pending = shown; return; } }
    if (ticket !== request) return;

    const previous = mount.lastElementChild;
    mount.append(plate);
    if (!reduceMotion.matches && plate.animate) {
      const wipe = plate.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)' }],
        { duration: 370, easing: 'cubic-bezier(.22,.7,.25,1)' });
      wipe.finished.then(() => previous?.remove()).catch(() => previous?.remove());
    } else { previous?.remove(); }
    shown = index;
    mount.href = item.href;
    mount.setAttribute('aria-label', 'View ' + item.title);
    caption.textContent = item.title;
    rows.forEach((row, i) => row.classList.toggle('is-active', i === index));
  }
  rows.forEach((row, index) => {
    row.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') select(index); });
    row.addEventListener('focusin', () => select(index));
  });
  paging.addEventListener('click', event => {
    const step = event.target.closest('button')?.dataset.step;
    if (step) { caption.setAttribute('aria-live', 'polite'); select((pending + Number(step) + entries.length) % entries.length); }
  });
  return { rows, select };
}

function viewer() {
  const dialog = document.querySelector('.lightbox');
  if (!dialog || !dialog.showModal) return;
  const links = [...document.querySelectorAll('[data-enlarge]')];
  const photo = dialog.querySelector('img');
  const count = dialog.querySelector('[data-lightbox-count]');
  let current = 0;
  let opener;
  function show(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    photo.alt = link.querySelector('img').alt;
    photo.src = link.href;
    count.textContent = 'Photograph ' + (current + 1) + ' of ' + links.length;
  }
  links.forEach((link, index) => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault(); opener = link; show(index); dialog.showModal();
    dialog.querySelector('[data-close]').focus({ preventScroll: true });
  }));
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-prev]').addEventListener('click', () => show(current - 1));
  dialog.querySelector('[data-next]').addEventListener('click', () => show(current + 1));
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault(); show(current + (event.key === 'ArrowRight' ? 1 : -1));
    }
  });
  dialog.addEventListener('click', event => { if (event.target.classList.contains('lightbox-image')) dialog.close(); });
  dialog.addEventListener('close', () => { photo.removeAttribute('src'); opener?.focus({ preventScroll: true }); });
}

function projectCredits() {
  const details = document.querySelector('.credits-section details');
  if (!details) return;
  const openHash = () => { if (location.hash === '#credits') details.open = true; };
  document.querySelector('.credits-link')?.addEventListener('click', () => { details.open = true; });
  window.addEventListener('hashchange', openHash);
  openHash();
}

function setupFilm(figure) {
  const video = figure.querySelector('video');
  const button = figure.querySelector('.film-control');
  let visible = false;
  let wantsPlayback = !reduceMotion.matches && !navigator.connection?.saveData;
  let loaded = false;
  button.hidden = false;
  function load() {
    if (loaded) return;
    loaded = true;
    for (const [type, src] of [['video/webm', video.dataset.webm], ['video/mp4', video.dataset.mp4]]) {
      const source = document.createElement('source'); source.type = type; source.src = src; video.append(source);
    }
    video.muted = true;
    video.load();
  }
  function sync() {
    if (!visible || document.hidden || !wantsPlayback) { video.pause(); return; }
    load();
    video.play().catch(() => { button.textContent = 'Play film'; });
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= .35;
    sync();
  }, { threshold: [0, .35] }).observe(video);
  const poster = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) { video.poster = video.dataset.poster; poster.disconnect(); }
  }, { rootMargin: '300px' });
  poster.observe(video);
  button.addEventListener('click', () => { wantsPlayback = video.paused; sync(); });
  function buttonState(playing) {
    const label = playing ? 'Pause film' : 'Play film';
    button.textContent = label; button.setAttribute('aria-label',label);
    button.toggleAttribute('data-playing',playing);
  }
  video.addEventListener('play', () => { if (!visible || document.hidden) video.pause(); else buttonState(true); });
  video.addEventListener('pause', () => buttonState(false));
  document.addEventListener('visibilitychange', sync);
  reduceMotion.addEventListener('change', () => {
    wantsPlayback = !reduceMotion.matches && !navigator.connection?.saveData; sync();
  });
}

function imageCursor() {
  const cursor = document.createElement('span');
  cursor.className = 'image-cursor'; cursor.setAttribute('aria-hidden', 'true');
  document.body.append(cursor);
  let raf = 0;
  let x = 0, y = 0, label = '';
  const hide = () => { cursor.classList.remove('visible'); };
  const enabled = () => finePointer.matches && !reduceMotion.matches;
  function configure() { document.body.classList.toggle('has-cursor', enabled()); if (!enabled()) hide(); }
  document.addEventListener('pointermove', e => {
    if (!enabled() || e.pointerType === 'touch') return;
    const target = e.target.closest('[data-cursor]');
    if (!target) { hide(); return; }
    x = e.clientX; y = e.clientY;
    if (label !== target.dataset.cursor) { label = target.dataset.cursor; cursor.textContent = label; }
    if (!raf) raf = requestAnimationFrame(() => {
      cursor.style.transform = 'translate3d(' + (x + 12) + 'px,' + (y + 12) + 'px,0)'; raf = 0;
    });
    cursor.classList.add('visible');
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', hide);
  window.addEventListener('scroll', hide, { passive: true });
  document.addEventListener('pointerdown', hide);
  finePointer.addEventListener('change', configure); reduceMotion.addEventListener('change', configure); configure();
}

function pageTransitions() {
  if ('onpageswap' in window || !document.body.animate) return;
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-page-link]');
    if (!link || reduceMotion.matches || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.target || link.origin !== location.origin || link.pathname === location.pathname) return;
    event.preventDefault();
    const animation = document.body.animate([{ opacity: 1 }, { opacity: .12 }], { duration: 130, easing: 'ease-out' });
    animation.finished.then(() => location.assign(link.href)).catch(() => location.assign(link.href));
  });
}

mobileNavigation();
workIndex();
setupFrameLinks();
if (document.querySelector('.work-chapters')) import('./feed.js').then(module => module.setupChapters());
viewer();
projectCredits();
document.querySelectorAll('[data-film]').forEach(setupFilm);
pageTransitions();
if (finePointer.matches) imageCursor();
if (document.querySelector('#enquiry-form')) import('./enquiry.js').then(module => module.setupEnquiry());

let motionCleanup;
let motionVersion = 0;
async function configureMotion() {
  const version = ++motionVersion;
  motionCleanup?.(); motionCleanup = undefined;
  if (reduceMotion.matches) return;
  const { startMotion } = await import('./motion.js');
  if (version === motionVersion && !reduceMotion.matches) motionCleanup = startMotion();
}
// Touch scrolling stays native. Load the reveal engine when a touch reader first
// moves into the story; nothing above the fold depends on the motion library.
let motionRequested = false;
function requestMotion() {
  if (motionRequested) return;
  motionRequested = true;
  configureMotion();
}
reduceMotion.addEventListener('change', () => { if (motionRequested) configureMotion(); });
motionDesktop.addEventListener('change', () => {
  if (motionRequested) configureMotion();
  else if (motionDesktop.matches) requestMotion();
});
if (motionDesktop.matches) {
  if ('requestIdleCallback' in window) window.requestIdleCallback(requestMotion, { timeout: 1200 });
  else window.setTimeout(requestMotion, 80);
} else if (['home','project'].includes(document.body.dataset.page)) {
  window.addEventListener('scroll', requestMotion, { once: true, passive: true });
}
