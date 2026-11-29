import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { aboutPortrait, projects, site } from '../src/data/site.js';
import { enquiryPage } from './enquiry.mjs';
import { escapeHtml, layout, picture } from './layout.mjs';

const data = name => readFile(new URL('../src/data/' + name + '.json', import.meta.url), 'utf8').then(JSON.parse);
const [images, credits] = await Promise.all([data('images'), data('credits')]);
const workUrl = (root, project) => root + 'work/' + project.slug + '/';
const art = (project, index) => images[project.slug][index];
const projectBySlug = slug => projects.find(project => project.slug === slug);
const escapeJson = value => JSON.stringify(value).replace(/</g, '\\u003c');

function home() {
  const root = './';
  const feature = projectBySlug('alma-partida');
  const first = projects[0];
  const [firstName, ...family] = site.name.split(' ');
  const rows = projects.map((project, index) => `<li class="index-row" data-index="${index}">
    <a href="${workUrl(root, project)}" data-page-link>
      <span class="row-title">${escapeHtml(project.title)}</span>
      <span class="row-meta">${escapeHtml(project.context)}<span class="meta-separator"> / </span>${project.year}</span>
    </a>
  </li>`).join('');
  const previews = projects.map(project => ({
    title: project.title, context: project.context, year: project.year,
    href: workUrl(root, project), photo: art(project, 0),
  }));
  const content = `<section class="wrap home-hero" aria-labelledby="home-title">
    <div class="hero-copy">
      <p class="eyebrow hero-role">Fashion stylist</p>
      <h1 class="name" id="home-title"><span>${escapeHtml(firstName)}</span> <i>${escapeHtml(family.join(' '))}</i></h1>
      <p class="hero-location">${site.locations.map(escapeHtml).join(' <span>/</span> ')}</p>
    </div>
    <figure class="hero-figure">
      <a class="hero-image" href="${workUrl(root, feature)}" data-page-link data-cursor="View project" aria-label="View Alma Partida for Numéro Netherlands">
        ${picture(art(feature, 0), root, '(min-width: 1600px) 880px, (min-width: 800px) 57vw, 94vw', true)}
      </a>
      <figcaption><a class="caption-title" href="${workUrl(root, feature)}" data-page-link>Alma Partida</a><span>Numéro Netherlands, 2026</span></figcaption>
    </figure>
  </section>
  <section class="wrap work-section" id="work" aria-labelledby="work-title">
    <div class="section-heading"><h2 id="work-title">Selected <i>work</i></h2><span class="section-date">2025 – 2026</span></div>
    <div class="index-layout" data-work-index>
      <div class="index-stage">
        <a class="index-mount" id="preview-link" href="${workUrl(root, first)}" data-cursor="View project" data-page-link aria-label="View ${escapeHtml(first.title)}">
          <span class="index-plate" id="preview-plate">${picture(art(first, 0), root, '(min-width: 800px) 36vw, 84vw')}</span>
        </a>
        <div class="index-caption"><span id="preview-title">${escapeHtml(first.title)}</span>
          <div class="index-paging" hidden><button type="button" data-step="-1" aria-label="Previous project preview">Previous</button><span aria-hidden="true">/</span><button type="button" data-step="1" aria-label="Next project preview">Next</button></div>
        </div>
      </div>
      <ol class="index-list" aria-label="Project index">${rows}</ol>
      <script type="application/json" id="preview-data">${escapeJson(previews)}</script>
    </div>
  </section>
  <section class="about-section" id="about" aria-labelledby="about-title">
    <div class="wrap about-grid">
      <div class="about-photo"><figure>
        ${picture(aboutPortrait, root, '(min-width: 800px) 300px, 52vw')}
        <figcaption>${escapeHtml(site.name)}</figcaption>
      </figure></div>
      <div class="about-copy">
        <h2 id="about-title">About <i>${escapeHtml(firstName)}</i></h2>
        <p>${escapeHtml(site.name)} is an Italian fashion stylist based in ${escapeHtml(site.locations.join(' and '))}, ${escapeHtml(site.availability.toLowerCase())}.</p>
        <p>She styles editorials, campaigns and performers. She and Gabriel Menezes also work as a styling duo. Their collaborations include <a href="${workUrl(root, feature)}" data-page-link>Alma Partida</a> for Numéro Netherlands and <a href="${root}work/marina-sena/" data-page-link>Marina Sena</a> for Cult Gaia.</p>
      </div>
    </div>
  </section>
  <section class="wrap services-section" id="services" aria-labelledby="services-title">
    <div class="service-heading"><h2 id="services-title">Services</h2></div>
    <div class="service-body"><ul class="services-list">${site.services.map(service => `<li>${service}</li>`).join('')}</ul>
      <p>Rates and availability on request</p><a class="text-link" href="${root}work-with-me/" data-page-link>Work with me</a>
    </div>
  </section>
  <section class="wrap clients-section" aria-labelledby="clients-title"><h2 id="clients-title">Clients <i>&amp; press</i></h2>
    <div class="client-groups"><div><h3>Brands featured</h3><p>Arc, Bananarrara, Cult Gaia and L/DANA</p></div>
    <div><h3>Published in</h3><p>GQ Brasil, Numéro Netherlands and Schön! Magazine</p></div></div>
  </section>`;
  return layout({ root, page: 'home', title: 'Cinìa Pietrocola — Fashion stylist', description: 'Selected editorial and campaign styling by Cinìa Pietrocola. Based in Rio de Janeiro and São Paulo, available worldwide.', content });
}

function expandPhoto(frame, root, sizes, priority = false) {
  const large = root + frame.files.at(-1).webp;
  return `<a href="${large}" class="expand-photo" data-enlarge data-cursor="Enlarge" aria-label="Enlarge photograph. ${escapeHtml(frame.alt)}">
    ${picture(frame, root, sizes, priority)}
  </a>`;
}

function film(root) {
  return `<figure class="film-block" data-film>
    <video width="960" height="720" preload="none" muted loop playsinline
      data-poster="${root}film/gq-hype-poster.webp" data-webm="${root}film/gq-hype.webm" data-mp4="${root}film/gq-hype.mp4"
      aria-label="Lucas Pinheiro Braathen in olive tailoring, from the film directed by Tansi Makele"></video>
    <figcaption><span>Film by Tansi Makele</span><button class="text-link film-control" type="button" hidden>Play film</button></figcaption>
    <noscript><a class="text-link" href="${root}film/gq-hype.mp4">Watch the silent film excerpt</a></noscript>
  </figure>`;
}

function projectPage(project, next) {
  const root = '../../';
  const frames = images[project.slug];
  const team = credits[project.slug];
  const plates = frames.slice(1).map((frame, i) => {
    const narrow = frame.width < 800;
    const landscape = frame.width > frame.height;
    const position = ['left', 'right', 'center', 'left'][i % 4];
    const group = narrow ? 'detail' : (landscape ? 'landscape' : 'portrait');
    const sizes = narrow ? '(min-width: 800px) 31vw, 78vw' : '(min-width: 1000px) 52vw, (min-width: 650px) 70vw, 90vw';
    const still = `<figure class="plate ${group} align-${position}" style="--native:${frame.width}px" data-reveal>
      ${expandPhoto(frame, root, sizes)}
    </figure>`;
    return still + (project.slug === 'gq-hype' && i === 1 ? film(root) : '');
  }).join('');
  const content = `<article class="project">
    <div class="wrap project-intro">
      <div class="project-copy">
        <a class="breadcrumb" href="${root}#work">Selected work</a>
        <p class="eyebrow">${escapeHtml(project.context)} <span>/</span> ${project.year}</p>
        <h1>${escapeHtml(project.title)}</h1>
        <p class="project-description">${escapeHtml(project.description)}</p>
        <p class="byline"><span>${escapeHtml(team[0][0])}</span>${escapeHtml(team[0][1])}</p>
        <a class="text-link credits-link" href="#credits">Full credits</a>
      </div>
      <figure class="project-opener ${frames[0].width > frames[0].height ? 'wide-opener' : ''}" style="--image-ratio:${frames[0].width / frames[0].height}">
        ${expandPhoto(frames[0], root, '(min-width: 1600px) 840px, (min-width: 800px) 52vw, 93vw', true)}
      </figure>
    </div>
    <div class="wrap project-gallery">${plates}</div>
    <section class="wrap credits-section" id="credits" aria-labelledby="credits-title">
      <details><summary><h2 id="credits-title">Full <i>credits</i></h2><span class="disclosure" aria-hidden="true"></span></summary>
        <dl class="credit-list">${team.map(([role, name]) => `<div><dt>${escapeHtml(role)}</dt><dd>${escapeHtml(name)}</dd></div>`).join('')}</dl>
      </details>
    </section>
  </article>
  <div class="wrap next-project"><p class="eyebrow">Next project</p><a href="${workUrl(root, next)}" data-page-link>${escapeHtml(next.title)}</a><span>${escapeHtml(next.context)}</span></div>`;
  const extra = `<dialog class="lightbox" aria-label="Photograph viewer">
    <div class="lightbox-bar"><span data-lightbox-count aria-live="polite"></span><button type="button" data-close>Close</button></div>
    <div class="lightbox-image"><img alt=""></div>
    <div class="lightbox-nav"><button type="button" data-prev>Previous</button><button type="button" data-next>Next</button></div>
  </dialog>`;
  return layout({ root, page: 'project', title: project.title + ' — Cinìa Pietrocola', description: project.description, content, extra });
}

async function save(relative, html) {
  const path = fileURLToPath(new URL('../' + relative, import.meta.url));
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, html + '\n', 'utf8');
}

await save('index.html', home());
await save('work-with-me/index.html', layout({
  root: '../', page: 'enquiry', title: 'Work with me — Cinìa Pietrocola',
  description: 'Prepare a styling, talent dressing or creative direction enquiry for Cinìa Pietrocola.',
  content: enquiryPage(),
}));
for (const [index, project] of projects.entries()) {
  await save('work/' + project.slug + '/index.html', projectPage(project, projects[(index + 1) % projects.length]));
}
