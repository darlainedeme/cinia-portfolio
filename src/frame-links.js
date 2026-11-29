const reduce = matchMedia('(prefers-reduced-motion: reduce)');

export function setupFrameLinks() {
  let outgoing;
  window.addEventListener('pageshow',() => {
    if (outgoing) outgoing.style.viewTransitionName = '';
    outgoing = null; document.querySelector('.print-flight')?.remove();
  });
  document.addEventListener('click',event => {
    const link=event.target.closest('a[data-frame-link]');
    if (!link || event.defaultPrevented || event.button!==0 || event.altKey || event.ctrlKey || event.shiftKey || event.metaKey || link.target || reduce.matches) return;
    const media=link.querySelector('[data-transition-image]');
    const print=media.querySelector('.is-current img, picture img');
    const src=print?.currentSrc;
    if (!src || link.origin!==location.origin) return;
    const b=media.getBoundingClientRect();
    const box={x:b.x,y:b.y,w:b.width,h:b.height};
    const poster = link.dataset.transitionPoster ? new URL(link.dataset.transitionPoster, link.baseURI).href : src;
    try { sessionStorage.setItem('cp-open-print',JSON.stringify({href:link.href,src:poster,box,time:Date.now()})); } catch { /* The native link is independently usable. */ }
    if ('onpageswap' in window) {
      outgoing=media; media.style.viewTransitionName='archive-print';
      return;
    }
    if (!Element.prototype.animate) return;
    event.preventDefault();
    const image=new Image(); image.className='print-flight'; image.alt=''; image.src=src;
    Object.assign(image.style,{left:b.x+'px',top:b.y+'px',width:b.width+'px',height:b.height+'px',transformOrigin:'top left'});
    document.body.append(image);
    const zoom=Math.min(innerWidth*.91/b.width,innerHeight*.82/b.height);
    const dx=(innerWidth-b.width*zoom)/2-b.x,dy=(innerHeight-b.height*zoom)/2-b.y;
    const flight=image.animate([{transform:'none'},{transform:'translate3d('+dx+'px,'+dy+'px,0) scale('+zoom+')'}],{duration:340,easing:'cubic-bezier(.22,.68,.25,1)',fill:'forwards'});
    flight.finished.then(()=>location.assign(link.href),()=>location.assign(link.href));
  });
}
