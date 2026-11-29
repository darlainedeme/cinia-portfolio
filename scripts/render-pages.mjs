import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { projects } from '../src/data/site.js';
import { films } from '../src/data/films.js';
import { enquiryPage } from './enquiry.mjs';
import { homePage, indexPage } from './home.mjs';
import { escapeHtml, layout, picture } from './layout.mjs';

const data = name => readFile(new URL('../src/data/' + name + '.json', import.meta.url), 'utf8').then(JSON.parse);
const [images, credits, hints] = await Promise.all([data('images'), data('credits'), data('feed-hints')]);
const workUrl = (root, project) => root + 'work/' + project.slug + '/';

function expandPhoto(frame, root, sizes, priority = false) {
  const large = root + frame.files.at(-1).webp;
  return `<a href="${large}" class="expand-photo" data-enlarge data-cursor="Enlarge" aria-label="Enlarge photograph. ${escapeHtml(frame.alt)}">
    ${picture(frame, root, sizes, priority)}
  </a>`;
}

function film(root, slug) {
  const item = films[slug];
  return `<figure id="film" class="film-block" data-film tabindex="-1" style="--film-ratio:${item.width}/${item.height}">
    <video width="${item.width}" height="${item.height}" preload="none" muted loop playsinline
      data-poster="${root}film/${slug}-poster.webp" data-webm="${root}film/${slug}.webm" data-mp4="${root}film/${slug}.mp4"
      aria-label="${escapeHtml(item.alt)}"></video>
    <figcaption><span>${escapeHtml(item.credit)}</span><button class="text-link film-control" type="button" hidden>Play film</button></figcaption>
    <noscript><a class="text-link" href="${root}film/${slug}.mp4">Watch the silent film excerpt</a></noscript>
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
    const sizes = narrow ? '(min-width: 800px) 38vw, 78vw' : '(min-width: 1000px) 56vw, (min-width: 650px) 70vw, 90vw';
    const still = `<figure id="photo-${frame.id}" tabindex="-1" class="plate ${group} align-${position}" style="--native:${frame.width}px;--image-ratio:${frame.width / frame.height}" data-reveal>
      ${expandPhoto(frame, root, sizes)}
    </figure>`;
    return still + (films[project.slug] && i === 1 ? film(root, project.slug) : '');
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
      <figure id="photo-${frames[0].id}" tabindex="-1" class="project-opener ${frames[0].width > frames[0].height ? 'wide-opener' : ''}" style="--image-ratio:${frames[0].width / frames[0].height}">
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

await save('index.html', homePage(projects, images, hints));
await save('work/index.html', indexPage(projects, images));
await save('work-with-me/index.html', layout({
  root: '../', page: 'enquiry', title: 'Work with me — Cinìa Pietrocola',
  description: 'Prepare a styling, talent dressing or creative direction enquiry for Cinìa Pietrocola.',
  content: enquiryPage(),
}));
for (const [index, project] of projects.entries()) {
  await save('work/' + project.slug + '/index.html', projectPage(project, projects[(index + 1) % projects.length]));
}
