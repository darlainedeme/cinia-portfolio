import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function startMotion(index) {
  const lenis = new Lenis({
    autoRaf: false, lerp: .13, smoothWheel: true, syncTouch: false,
    anchors: true, stopInertiaOnNavigate: true,
    prevent: node => node.matches?.('dialog, textarea, select, input'),
  });
  const tick = time => lenis.raf(time * 1000);
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);

  const context = gsap.context(() => {
    document.querySelectorAll('[data-reveal]').forEach(figure => {
      if (figure.getBoundingClientRect().top < innerHeight * .98) return;
      gsap.fromTo(figure, { clipPath: 'inset(0 0 18% 0)' }, {
        clipPath: 'inset(0 0 0% 0)', duration: .8, ease: 'power2.out', clearProps: 'clipPath',
        scrollTrigger: { trigger: figure, start: 'top 87%', once: true },
      });
    });
    document.querySelectorAll('.about-copy h2, .service-heading h2, .next-project > a').forEach(text => {
      if (text.getBoundingClientRect().top < innerHeight) return;
      gsap.from(text, { y: 12, opacity: .55, duration: .65, ease: 'power2.out', clearProps: 'transform,opacity',
        scrollTrigger: { trigger: text, start: 'top 91%', once: true } });
    });
  });
  const media = gsap.matchMedia();
  media.add('(min-width: 800px)', () => {
    const inset = document.querySelector('.about-photo figure');
    if (inset) gsap.fromTo(inset, { y: 9 }, { y: -9, ease: 'none',
      scrollTrigger: { trigger: '.about-section', start: 'top bottom', end: 'bottom top', scrub: true } });
    index?.rows.forEach((row, i) => {
      const select = () => { if (!row.parentElement.contains(document.activeElement)) index.select(i); };
      ScrollTrigger.create({ trigger: row, start: 'top 49%', end: 'bottom 49%', onEnter: select, onEnterBack: select });
    });
  });
  const refresh = () => ScrollTrigger.refresh();
  document.fonts.ready.then(() => { if (!lenis.isStopped && document.documentElement.classList.contains('lenis')) refresh(); });
  window.addEventListener('pageshow', refresh);
  return () => {
    window.removeEventListener('pageshow', refresh);
    media.revert(); context.revert(); gsap.ticker.remove(tick); lenis.destroy();
  };
}
