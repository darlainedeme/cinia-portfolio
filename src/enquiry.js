import { site } from './data/site.js';

const types = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'application/pdf']);
const byExtension = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif', gif: 'image/gif', pdf: 'application/pdf' };

async function pdfThumbnail(file) {
  const [{ getDocument, GlobalWorkerOptions }, { default: worker }] = await Promise.all([
    import('pdfjs-dist/build/pdf.mjs'), import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
  ]);
  GlobalWorkerOptions.workerSrc = worker;
  const task = getDocument({ data: new Uint8Array(await file.arrayBuffer()), useWorkerFetch: false, useSystemFonts: true });
  task.onPassword = () => { task.destroy(); };
  try {
    const doc = await task.promise;
    const page = await doc.getPage(1);
    const original = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: 180 / Math.max(original.width, original.height) });
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(viewport.width); canvas.height = Math.ceil(viewport.height);
    await page.render({ canvas, viewport }).promise;
    return canvas;
  } finally { await task.destroy(); }
}

export function setupEnquiry() {
  const form = document.querySelector('#enquiry-form');
  const files = document.querySelector('#files');
  const drop = document.querySelector('#drop-zone');
  const list = document.querySelector('#attachments');
  const status = document.querySelector('#file-status');
  const thanks = document.querySelector('#thanks');
  const references = new Map();
  let dragDepth = 0;
  let previewQueue = Promise.resolve();

  function addFiles(fileList) {
    const messages = [];
    let added = 0;
    for (const file of fileList) {
      const type = file.type || byExtension[file.name.split('.').pop().toLowerCase()];
      if (!types.has(type)) { messages.push('Use JPEG, PNG, GIF, WebP, AVIF or PDF for ' + file.name + '.'); continue; }
      const key = [file.name, file.size, file.lastModified].join('/');
      if (references.has(key)) { messages.push(file.name + ' is already attached.'); continue; }
      const row = document.createElement('li');
      const thumb = document.createElement('span'); thumb.className = 'file-thumb'; thumb.setAttribute('aria-hidden', 'true');
      const name = document.createElement('span'); name.className = 'file-name'; name.textContent = file.name;
      const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'text-link'; remove.textContent = 'Remove';
      remove.setAttribute('aria-label', 'Remove ' + file.name);
      row.append(thumb, name, remove); list.append(row);
      const entry = { file, url: null }; references.set(key, entry); added++;
      if (type === 'application/pdf') {
        thumb.textContent = 'PDF';
        previewQueue = previewQueue.then(async () => {
          if (!row.isConnected) return;
          try {
            const canvas = await pdfThumbnail(file);
            canvas.className = 'file-thumb'; canvas.setAttribute('aria-hidden', 'true');
            if (row.isConnected) thumb.replaceWith(canvas);
          } catch {
            if (row.isConnected) thumb.title = 'PDF attached. A thumbnail could not be rendered.';
          }
        });
      } else {
        entry.url = URL.createObjectURL(file);
        const image = new Image(); image.alt = ''; image.className = 'file-thumb'; image.decoding = 'async';
        image.addEventListener('error', () => { thumb.textContent = 'Image'; image.replaceWith(thumb); });
        image.src = entry.url; thumb.replaceWith(image);
      }
      remove.addEventListener('click', () => {
        const focusTarget = row.nextElementSibling?.querySelector('button') || row.previousElementSibling?.querySelector('button') || files;
        if (entry.url) URL.revokeObjectURL(entry.url);
        references.delete(key); row.remove(); status.textContent = file.name + ' removed.'; focusTarget.focus();
      });
    }
    if (added) messages.unshift(added === 1 ? 'One reference added.' : added + ' references added.');
    status.textContent = messages.join(' ');
  }

  files.addEventListener('change', () => { addFiles(files.files); files.value = ''; });
  drop.addEventListener('dragenter', event => { event.preventDefault(); dragDepth++; drop.classList.add('dragging'); });
  drop.addEventListener('dragover', event => { event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; });
  drop.addEventListener('dragleave', event => { event.preventDefault(); if (--dragDepth <= 0) drop.classList.remove('dragging'); });
  drop.addEventListener('drop', event => {
    event.preventDefault(); dragDepth = 0; drop.classList.remove('dragging'); addFiles(event.dataTransfer.files);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(form));
    for (const field of ['name', 'description']) {
      if (!values[field].trim()) {
        const element = form.elements.namedItem(field);
        element.setCustomValidity('Please enter ' + (field === 'name' ? 'your name.' : 'a project description.'));
        element.reportValidity(); element.addEventListener('input', () => element.setCustomValidity(''), { once: true }); return;
      }
    }
    const details = [
      ['Name', values.name], ['Email', values.email], ['Phone / WhatsApp', values.phone], ['Brand / company', values.company],
      ['Project type', values.type], ['Dates', values.dates], ['Location', values.location], ['Budget', values.budget],
      ['Project description', values.description], ['Links', values.links],
      ['References to attach', [...references.values()].map(entry => entry.file.name).join(', ')],
    ];
    const body = details.filter(([,value]) => value?.trim()).map(([label, value]) => label + '\n' + value.trim()).join('\n\n');
    const subject = values.type + ' enquiry from ' + values.name.trim();
    document.querySelector('#draft-email').href = 'mailto:' + site.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    document.querySelector('#thanks-title i').textContent = 'you, ' + values.name.trim().split(/\s+/)[0] + '.';
    form.hidden = true; thanks.hidden = false; form.closest('.enquiry-layout').classList.add('is-complete');
    document.querySelector('#thanks-title').focus({ preventScroll: true });
    thanks.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  document.querySelector('#edit-enquiry').addEventListener('click', () => {
    thanks.hidden = true; form.hidden = false; form.closest('.enquiry-layout').classList.remove('is-complete'); form.elements.namedItem('name').focus();
  });
  window.addEventListener('pagehide', event => {
    if (!event.persisted) for (const item of references.values()) if (item.url) URL.revokeObjectURL(item.url);
  });
  form.querySelector('[type=submit]').disabled = false;
}
