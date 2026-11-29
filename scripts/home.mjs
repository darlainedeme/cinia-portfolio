import { aboutPortrait, site } from '../src/data/site.js';
import { chapters, openingFrames } from '../src/data/edit.js';
import { escapeHtml as esc, layout, picture } from './layout.mjs';

const homeUrl = slug => './work/' + slug + '/';
const json = value => JSON.stringify(value).replace(/</g, '\\u003c');

function cover(projects, images) {
  const sizes = '(max-width: 899px) min(calc(100vw - 2.3rem), 28rem), min(44vw, calc(80vh - 4.6rem), 55rem)';
  const selections = openingFrames.map(({ key, alt }) => {
    const [slug, id] = key.split('/');
    const project = projects.find(p => p.slug === slug);
    const original = images[slug]?.find(frame => frame.id === id);
    if (!project || !original) throw new Error('Missing opening photograph ' + key);
    const poster = original.files.find(file => file.width >= 768) || original.files.at(-1);
    const path = './cover/cutouts/' + slug + '-' + id;
    return {
      href: homeUrl(slug) + '#photo-' + id, title: project.title, alt,
      webp: path + '-480.webp', webpSet: path + '-480.webp 480w, ' + path + '-960.webp 960w',
      original: './' + poster.webp,
    };
  });
  const first = selections[0];
  return `<section class="opening" aria-labelledby="home-title">
    <div class="opening-copy">
      <h1 id="home-title"><span>Cinìa</span> <i>Pietrocola</i></h1>
      <div class="opening-meta"><p class="opening-role">Fashion stylist</p>
        <p class="opening-location">Rio de Janeiro <span>/</span> São Paulo</p></div>
    </div>
    <div class="opening-edition">
      <div class="opening-plane">
        <a class="cover-link" href="${first.href}" data-transition-poster="${first.original}" data-frame-link data-cursor="View" aria-label="View ${esc(first.title)}">
          <span class="opening-mount" id="opening-photographs" data-transition-image>
            <picture class="cover-print is-current"><img src="${first.webp}" srcset="${first.webpSet}" sizes="${sizes}" width="960" height="1200" alt="${esc(first.alt)}" fetchpriority="high" decoding="async"></picture>
          </span>
        </a>
        <button class="opening-control" type="button" aria-controls="opening-photographs" aria-label="Pause opening photographs" title="Pause opening photographs" hidden><span aria-hidden="true"></span></button>
        <div class="intro-reel" hidden data-atlas="./cover/figure-sequence.webp" style="--intro-frames:${selections.length}" aria-label="Portfolio introduction">
          <span class="intro-window" aria-hidden="true"></span><button type="button" class="intro-skip">Skip intro</button>
        </div>
      </div>
    </div>
    <script id="opening-frames" type="application/json">${json(selections)}</script>
  </section>`;
}

function chapterStamp(project, spec, frame, index, hints) {
  const key = project.slug + '/' + frame.id;
  const large = spec.spread !== 'triptych' && index === 0;
  const max = large ? (spec.spread === 'paired' ? '63vw' : '41vw') : '31vw';
  const mobile = frame.width > frame.height ? '92vw' : '68vw';
  const sizes = '(min-width: 2044px) ' + (large ? (spec.spread === 'paired' ? '1270px' : '805px') : '625px') + ', (min-width: 760px) ' + max + ', ' + mobile;
  const files = large ? frame.files : frame.files.filter(file => file.width <= 1200);
  const srcset = format => files.map(file => './' + file[format] + ' ' + file.width + 'w').join(', ');
  const fallback = files.find(file => file.width >= 480) || files.at(-1);
  const hint = hints[key];
  if (!hint) throw new Error('Missing chapter preview for ' + key);
  return `<a class="chapter-print" href="${homeUrl(project.slug)}#photo-${frame.id}" data-frame-link data-cursor="View" data-key="${key}" aria-label="${esc(project.title + '. ' + frame.alt)}" style="--photo-ratio:${frame.width / frame.height};--stagger:${index * 100}ms">
    <span class="print-mount" data-transition-image style="background-image:url(data:image/webp;base64,${hint})">
      <span class="print-pan"><span class="print-scale"><span class="print-hover"><picture><source type="image/avif" sizes="${sizes}" data-srcset="${srcset('avif')}">
      <img width="${frame.width}" height="${frame.height}" sizes="${sizes}" data-src="./${fallback.webp}" data-srcset="${srcset('webp')}" alt="${esc(frame.alt)}" loading="lazy" decoding="async"></picture>
      <noscript><img width="${frame.width}" height="${frame.height}" sizes="${sizes}" src="./${fallback.webp}" srcset="${srcset('webp')}" alt="${esc(frame.alt)}" loading="lazy"></noscript>
    </span></span></span></span></a>`;
}

function chapter(project, images, hints) {
  const spec = chapters[project.slug];
  if (!spec || spec.frames.length < 3 || spec.frames.length > 5 || new Set(spec.frames).size !== spec.frames.length) throw new Error('Invalid home selection for ' + project.slug);
  const gallery = images[project.slug];
  const lead = gallery.find(frame => frame.id === spec.frames[0]);
  const companion = gallery.find(frame => frame.id === spec.frames[1]);
  const smallRatio = spec.frames.slice(1).reduce((sum,id) => { const frame = gallery.find(f => f.id === id); return sum + frame.height / frame.width; },0);
  const leadRatio = lead.width / lead.height;
  const smallShare = 1 / (1 + leadRatio * smallRatio);
  const landscapeDetails = spec.spread === 'folio' && companion.width > companion.height;
  const stamps = spec.frames.map((id,index) => {
    const frame = gallery.find(f => f.id === id);
    if (!frame) throw new Error('Unknown frame ' + project.slug + '/' + id);
    return chapterStamp(project, spec, frame, index, hints);
  });
  const heading = 'heading-' + project.slug;
  return `<article class="work-chapter" id="chapter-${project.slug}" aria-labelledby="${heading}">
    <header class="chapter-heading"><h2 id="${heading}">${esc(project.title)}</h2>
      <p><span>${esc(spec.outlet)}</span><span class="chapter-year"><span aria-hidden="true"> / </span>${project.year}</span></p></header>
    <div class="chapter-spread spread-${spec.spread}${spec.reverse ? ' reversed' : ''}${landscapeDetails ? ' wide-details' : ''}" style="--lead-ratio:${leadRatio};--side-share:${(smallShare*100).toFixed(4)}%;--side-gap:${(smallShare*(1+leadRatio)).toFixed(4)}">${stamps.join('')}</div>
    <footer class="chapter-end"><a data-page-link href="${homeUrl(project.slug)}" aria-label="View project (${gallery.length} images), ${esc(project.title)}">View project (${gallery.length} images)</a></footer>
  </article>`;
}

export function indexPage(projects, images) {
  const entries = projects.map(p => ({ title: p.title, context: p.context, year: p.year, href: p.slug + '/', photo: images[p.slug][0] }));
  const first = entries[0];
  const content = `<section class="wrap browse-index"><h1>Project <i>index</i></h1><div id="project-index" class="index-layout" data-work-index data-image-root="../">
    <div class="index-stage"><a class="index-mount" id="preview-link" href="${first.href}" data-page-link data-cursor="View project" aria-label="View ${esc(first.title)}">
      <span class="index-plate">${picture(first.photo, '../', '(min-width: 800px) 36vw, 84vw')}</span></a>
      <div class="index-caption"><span id="preview-title">${esc(first.title)}</span>
        <div class="index-paging" hidden><button type="button" data-step="-1" aria-label="Previous project preview">Previous</button><span aria-hidden="true">/</span><button type="button" data-step="1" aria-label="Next project preview">Next</button></div>
      </div></div>
    <ol class="index-list" aria-label="Project index">${projects.map((p,i) => `<li class="index-row" data-index="${i}"><a href="${p.slug}/" data-page-link><span class="row-title">${esc(p.title)}</span><span class="row-meta">${esc(p.context)} <span class="meta-separator">/</span> ${p.year}</span></a></li>`).join('')}</ol>
    <script type="application/json" id="preview-data">${json(entries)}</script></div></section>`;
  return layout({root:'../', page:'index', title:'Project index — Cinìa Pietrocola', description:'Browse Cinìa Pietrocola’s styling projects by title, publication and year.',content});
}

export function homePage(projects, images, hints) {
  const content = cover(projects, images) + `<section id="work" class="work-chapters" aria-label="Selected work">${projects.map(project => chapter(project,images,hints)).join('')}</section>
  <section class="about-section" id="about" aria-labelledby="about-title"><div class="wrap about-grid">
    <div class="about-photo"><figure>${picture(aboutPortrait, './', '(min-width: 800px) 208px, 36vw')}<figcaption>${esc(site.name)}</figcaption></figure></div>
    <div class="about-copy"><h2 id="about-title">About <i>Cinìa</i></h2>
    <p>Cinìa Pietrocola is an ${site.background} fashion stylist based in Rio de Janeiro and São Paulo, available worldwide.</p>
    <p>She styles editorials, campaigns and performers. She also works with Gabriel Menezes. Together they styled <a data-page-link href="./work/alma-partida/">Alma Partida</a> for Numéro Netherlands and <a data-page-link href="./work/marina-sena/">Marina Sena</a> for Cult Gaia.</p></div>
  </div></section>
  <div class="wrap directory"><section id="services" aria-labelledby="services-title"><h2 id="services-title">Services</h2>
    <ul>${site.services.map(service => '<li>'+esc(service)+'</li>').join('')}</ul><p>Rates and availability on request</p><a class="text-link" href="./work-with-me/" data-page-link>Work with me</a></section>
    <section aria-labelledby="clients-title"><h2 id="clients-title">Clients <i>&amp; press</i></h2><h3>Brands featured</h3><p>Arc, Bananarrara, Cult Gaia, L/DANA and Mormaço</p><h3>Published in</h3><p>GQ Brasil, Numéro Netherlands and Schön! Magazine</p></section></div>`;
  return layout({root:'./', page:'home', title:'Cinìa Pietrocola — Fashion stylist', description:`Cinìa Pietrocola is an ${site.background} fashion stylist based in Rio de Janeiro and São Paulo. Explore her editorials, campaigns and talent dressing.`,content});
}
