import { rotateOpening } from './opening.js';
import { chapterTitles } from './titles.js';
const reduce = matchMedia('(prefers-reduced-motion: reduce)');

function loadPrint(tile) {
  const picture = tile.querySelector('picture');
  if (!picture) return;
  const img = picture.querySelector('img');
  const source = picture.querySelector('source');
  const ready = () => { picture.classList.add('is-ready'); tile.classList.add('decoded'); };
  img.addEventListener('load', ready, { once: true });
  source.srcset = source.dataset.srcset;
  img.srcset = img.dataset.srcset;
  img.src = img.dataset.src;
  if (img.complete && img.naturalWidth) ready();
}

function prints() {
  const tiles = document.querySelectorAll('.chapter-print');
  if (!('IntersectionObserver' in window)) {
    tiles.forEach(tile => { loadPrint(tile); tile.classList.add('in-view'); });
    return;
  }
  const near = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) if (isIntersecting) {
      loadPrint(target); near.unobserve(target);
    }
  }, { rootMargin: '360px 0px' });
  const entering = new IntersectionObserver(entries => {
    for (const {target,isIntersecting} of entries) if (isIntersecting) {
      target.classList.add('in-view'); entering.unobserve(target);
    }
  });
  tiles.forEach(tile => { near.observe(tile); entering.observe(tile); });
}

function rollIntro() {
  const intro = document.querySelector('.intro-reel');
  if (reduce.matches || navigator.connection?.saveData || location.hash || scrollY > 8 ||
      performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return;
  try {
    if (sessionStorage.getItem('cp-intro-seen')) return;
    sessionStorage.setItem('cp-intro-seen','1');
  } catch { return; }
  const start = performance.now();
  const deadline = Math.min(start + 1660, 1890);
  if (deadline - start < 600) return;
  const edition = intro.closest('.opening-edition');
  const sprite = new Image();
  let finished = false;
  let timer;
  const stop = () => {
    if (finished) return;
    finished = true; clearTimeout(timer);
    intro.hidden = true;
    sprite.remove();
    edition.removeAttribute('data-intro');
    intro.classList.remove('running');
    window.removeEventListener('scroll',stop);
    window.removeEventListener('pagehide',stop);
    window.removeEventListener('keydown',key);
    reduce.removeEventListener('change',stop);
  };
  const key = event => { if (['Escape','Tab','PageDown','ArrowDown',' '].includes(event.key)) stop(); };
  window.addEventListener('scroll',stop,{ passive:true, once:true });
  window.addEventListener('pagehide',stop,{ once:true });
  window.addEventListener('keydown',key);
  reduce.addEventListener('change',stop);
  intro.querySelector('button').addEventListener('click',stop,{ once:true });
  timer = setTimeout(stop, Math.max(0,deadline - performance.now()));
  sprite.alt = '';
  sprite.className = 'intro-atlas';
  sprite.fetchPriority = 'low';
  sprite.decoding = 'async';
  sprite.sizes = Math.ceil(edition.clientWidth * 3) + 'px';
  sprite.srcset = intro.dataset.atlasSet;
  sprite.src = intro.dataset.atlas;
  sprite.decode().then(() => {
    const duration = Math.min(1210, deadline - performance.now() - 144);
    if (finished || duration < 580 || scrollY > 8) { stop(); return; }
    intro.querySelector('.intro-window').append(sprite);
    intro.style.setProperty('--reel-duration',duration + 'ms');
    intro.hidden = false; edition.setAttribute('data-intro',''); intro.classList.add('running');
    clearTimeout(timer);
    timer = setTimeout(stop,duration + 124);
  }).catch(stop);
}

export function setupChapters() {
  prints();
  rollIntro();
  rotateOpening(reduce);
  chapterTitles(reduce);
}
