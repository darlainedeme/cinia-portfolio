export function rotateOpening(reduce) {
  const edition = document.querySelector('.opening-edition');
  const link = edition.querySelector('.cover-link');
  const mount = link.querySelector('.opening-mount');
  const control = edition.querySelector('.opening-control');
  const frames = JSON.parse(document.querySelector('#opening-frames').textContent);
  let position = 0, timer = 0, version = 0;
  let visible = false, paused = false, hovering = false, focused = false;
  let animation;
  const canRotate = () => visible && !paused && !hovering && !focused && !document.hidden &&
    !reduce.matches && !navigator.connection?.saveData;
  function schedule() {
    clearTimeout(timer);
    if (canRotate()) timer = setTimeout(advance, 5400);
  }
  async function advance() {
    if (!canRotate()) return;
    const serial = ++version;
    const next = (position + 1) % frames.length;
    const item = frames[next];
    const picture = document.createElement('picture');
    picture.className = 'cover-print'; picture.setAttribute('aria-hidden','true');
    const source = document.createElement('source');
    source.type = 'image/avif'; source.sizes = '(min-width: 760px) 150px, 98px'; source.srcset = item.avifSet;
    const img = new Image(); img.alt = item.alt; img.decoding = 'async'; img.sizes = source.sizes;
    img.width = item.width; img.height = item.height;
    picture.append(source,img); img.srcset = item.webpSet; img.src = item.webp;
    try { await img.decode(); } catch { schedule(); return; }
    if (serial !== version || !canRotate()) { schedule(); return; }
    const previous = mount.querySelector('.is-current');
    mount.append(picture);
    animation = picture.animate([{opacity:0},{opacity:1}],{duration:1050,easing:'ease-in-out',fill:'both'});
    try { await animation.finished; } catch { picture.remove(); schedule(); return; }
    previous.remove(); picture.classList.add('is-current'); picture.removeAttribute('aria-hidden');
    animation.cancel(); animation = null; position = next;
    link.href = item.href; link.setAttribute('aria-label','View '+item.title);
    schedule();
  }
  function syncControl() {
    control.hidden = reduce.matches || !!navigator.connection?.saveData;
    control.setAttribute('aria-label',paused ? 'Play opening photographs' : 'Pause opening photographs');
    control.toggleAttribute('data-paused',paused);
    if (!canRotate()) { version++; animation?.finish(); }
    schedule();
  }
  new IntersectionObserver(([entry]) => { visible=entry.isIntersecting; syncControl(); }).observe(edition);
  control.addEventListener('click',() => { paused=!paused; syncControl(); });
  link.addEventListener('focus',() => { focused=true; syncControl(); });
  link.addEventListener('blur',() => { focused=false; syncControl(); });
  link.addEventListener('pointerenter',event => { if (event.pointerType==='mouse') { hovering=true; syncControl(); } });
  link.addEventListener('pointerleave',() => { hovering=false; syncControl(); });
  document.addEventListener('visibilitychange',syncControl);
  window.addEventListener('pagehide',() => { visible=false; syncControl(); });
  window.addEventListener('pageshow',() => { const r=edition.getBoundingClientRect(); visible=r.bottom>0 && r.top<innerHeight; syncControl(); });
  reduce.addEventListener('change',syncControl);
  syncControl();
}
