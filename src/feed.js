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

export function setupChapters() {
  prints();
  chapterTitles(reduce);
}
