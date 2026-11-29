import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Only visible prints receive a transform. Geometry is measured on entry or resize, never per frame.
function chapterParallax(desktop) {
  const prints = document.querySelectorAll('.chapter-print');
  if (!prints.length) return () => {};
  const active = new Map();
  const travel = desktop ? 6.2 : 5;
  const scale = 1 + travel / 100 + .003;
  let screen = innerHeight;
  function measure(item) {
    const b = item.link.getBoundingClientRect();
    item.top = b.top + scrollY; item.height = b.height;
  }
  function update() {
    const scroll = scrollY;
    for (const item of active.values()) {
      const progress = Math.min(1, Math.max(0, (scroll + screen - item.top) / (screen + item.height)));
      const y = ((.5-progress)*travel).toFixed(3);
      if (y === item.last) continue;
      item.last = y;
      item.pan.style.transform = 'translate3d(0,'+y+'%,0) scale('+scale+')';
    }
  }
  const near = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const link = entry.target;
      const pan = link.querySelector('.print-pan');
      if (entry.isIntersecting) {
        const item = {link,pan,last:null};
        measure(item); active.set(link,item); pan.style.willChange = 'transform';
      } else {
        active.delete(link); pan.style.transform = ''; pan.style.willChange = '';
      }
    }
    update();
  }, {rootMargin:'80px 0px'});
  prints.forEach(link => near.observe(link));
  const trigger = ScrollTrigger.create({ start:0, end:'max', onUpdate:update, onRefresh:() => {
    screen=innerHeight; for (const item of active.values()) measure(item); update();
  }});
  return () => { near.disconnect(); trigger.kill(); for (const {pan} of active.values()) { pan.style.transform=''; pan.style.willChange=''; } active.clear(); };
}

export function startMotion() {
  const desktop = matchMedia('(min-width: 800px) and (hover: hover) and (pointer: fine)').matches;
  const lenis = desktop ? new Lenis({
    autoRaf:false, lerp:.09, smoothWheel:true, syncTouch:false,
    anchors:true, stopInertiaOnNavigate:true,
    prevent:node => node.matches?.('dialog, textarea, select, input'),
  }) : null;
  const tick = time => lenis?.raf(time*1000);
  if (lenis) { lenis.on('scroll',ScrollTrigger.update); gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0); }
  const clearParallax=chapterParallax(desktop);
  const context=gsap.context(()=>{
    document.querySelectorAll('[data-reveal]').forEach(figure=>{
      if (figure.matches(':target') || figure.getBoundingClientRect().top < innerHeight*.98) return;
      gsap.fromTo(figure,{clipPath:'inset(70% 0 0 0)'},{clipPath:'inset(0)',duration:1.05,ease:'power4.out',clearProps:'clipPath',
        scrollTrigger:{trigger:figure,start:'top 96%',once:true}});
    });
    document.querySelectorAll('.about-copy h2, .next-project > a').forEach(text=>{
      if (text.getBoundingClientRect().top < innerHeight) return;
      gsap.from(text,{y:9,opacity:.65,duration:.55,ease:'power2.out',clearProps:'transform,opacity',
        scrollTrigger:{trigger:text,start:'top 93%',once:true}});
    });
  });
  let live=true;
  const refresh=()=>{ if (live) ScrollTrigger.refresh(); };
  document.fonts.ready.then(refresh);
  window.addEventListener('pageshow',refresh);
  return ()=>{
    live=false; window.removeEventListener('pageshow',refresh); clearParallax(); context.revert();
    if (lenis) { gsap.ticker.remove(tick); lenis.destroy(); }
  };
}
