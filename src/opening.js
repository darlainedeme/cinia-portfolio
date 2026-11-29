export function rotateOpening(reduce) {
  const edition = document.querySelector('.opening-edition');
  const link = edition.querySelector('.cover-link');
  const mount = link.querySelector('.opening-mount');
  const control = edition.querySelector('.opening-control');
  const sizes = mount.querySelector('img').sizes;
  const frames = JSON.parse(document.querySelector('#opening-frames').textContent);
  let position = 0, timer = 0, version = 0;
  let visible = false, paused = false, hovering = false, focused = false;
  let finishTransition;
  const canRotate = () => visible && !paused && !hovering && !focused && !document.hidden &&
    !reduce.matches && !navigator.connection?.saveData;
  function schedule() {
    clearTimeout(timer);
    if (canRotate() && !finishTransition) timer = setTimeout(advance, 5400);
  }
  async function advance() {
    if (!canRotate()) return;
    const serial = ++version;
    const next = (position + 1) % frames.length;
    const item = frames[next];
    const picture = document.createElement('picture');
    picture.className = 'cover-print is-current';
    const img = new Image(960,1200);
    img.alt = item.alt;
    img.decoding = 'async';
    img.sizes = sizes;
    img.srcset = item.webpSet;
    img.src = item.webp;
    picture.append(img);
    try { await img.decode(); } catch { schedule(); return; }
    if (serial !== version || !canRotate()) { schedule(); return; }
    const previous = mount.querySelector('.is-current');
    previous.classList.remove('is-current');
    previous.setAttribute('aria-hidden','true');
    mount.append(picture);
    position = next;
    link.href = item.href;
    link.dataset.transitionPoster = item.original;
    link.setAttribute('aria-label','View '+item.title);

    // Sum the two premultiplied silhouettes for the dissolve, including overlaps.
    mount.setAttribute('data-dissolving','');
    const timing = { duration:640, easing:'ease-in-out', fill:'both' };
    const incoming = picture.animate([{opacity:0},{opacity:1}],timing);
    const outgoing = previous.animate([{opacity:1},{opacity:0}],timing);
    const finish = () => {
      if (finishTransition !== finish) return;
      finishTransition = undefined;
      previous.remove();
      incoming.cancel();
      outgoing.cancel();
      mount.removeAttribute('data-dissolving');
      schedule();
    };
    finishTransition = finish;
    incoming.finished.then(finish,finish);
  }
  function syncControl() {
    control.hidden = reduce.matches || !!navigator.connection?.saveData;
    const label = paused ? 'Play opening photographs' : 'Pause opening photographs';
    control.setAttribute('aria-label',label);
    control.title = label;
    control.toggleAttribute('data-paused',paused);
    if (!canRotate()) { version++; finishTransition?.(); }
    schedule();
  }
  new IntersectionObserver(([entry]) => { visible=entry.isIntersecting; syncControl(); }).observe(edition);
  control.addEventListener('click',() => { paused=!paused; syncControl(); });
  link.addEventListener('pointerdown',() => finishTransition?.(),{passive:true});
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
