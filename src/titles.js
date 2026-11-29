// Measure the natural line breaks so a long title animates by line at any width.
function maskLines(heading) {
  const title = heading.dataset.title;
  const text = document.createTextNode(title);
  heading.replaceChildren(text);
  const range = document.createRange();
  const rows = [];
  let lastY;
  for (const match of title.matchAll(/\S+/g)) {
    range.setStart(text,match.index); range.setEnd(text,match.index+match[0].length);
    const y = range.getBoundingClientRect().top;
    if (lastY === undefined || Math.abs(y-lastY)>2) rows.push([]);
    rows.at(-1).push(match[0]); lastY=y;
  }
  const fragment = document.createDocumentFragment();
  for (const [i,words] of rows.entries()) {
    const mask=document.createElement('span'), line=document.createElement('span');
    mask.className='title-mask'; mask.setAttribute('aria-hidden','true');
    line.textContent=words.join(' '); line.style.setProperty('--line-delay',i*85+'ms');
    mask.append(line); fragment.append(mask);
  }
  heading.setAttribute('aria-label',title); heading.replaceChildren(fragment);
}

export function chapterTitles(reduce) {
  const headings=[...document.querySelectorAll('.chapter-heading h2')];
  let resizeTimer;
  headings.forEach(h => { h.dataset.title=h.textContent; });
  function prepare(heading) {
    if (reduce.matches) return;
    maskLines(heading);
    heading.dataset.measuredWidth=String(heading.clientWidth);
    if (heading.dataset.entered) return;
    heading.dataset.entered='true'; heading.classList.add('title-entering');
    setTimeout(()=>heading.classList.remove('title-entering'),1100);
  }
  const entering=new IntersectionObserver(entries=>{
    for (const e of entries) if (e.isIntersecting) { prepare(e.target); entering.unobserve(e.target); }
  },{rootMargin:'0px 0px 5% 0px'});
  for (const h of headings) entering.observe(h);
  const reflow = () => {
    clearTimeout(resizeTimer);
    resizeTimer=setTimeout(()=>{
      for (const h of headings) if (h.dataset.entered && Number(h.dataset.measuredWidth)!==h.clientWidth) {
        h.classList.remove('title-entering'); maskLines(h); h.dataset.measuredWidth=String(h.clientWidth);
      }
    },120);
  };
  window.addEventListener('resize',reflow,{passive:true});
  document.fonts.ready.then(()=>{ for (const h of headings) if (h.dataset.entered) { maskLines(h); h.dataset.measuredWidth=String(h.clientWidth); } });
  reduce.addEventListener('change',()=>{
    for (const h of headings) {
      h.classList.remove('title-entering');
      if (reduce.matches) { h.textContent=h.dataset.title; }
      else if (h.getBoundingClientRect().bottom>0 && !h.dataset.entered) entering.observe(h);
    }
  });
}
