import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { SCREENSHOTS } from '../demo/screenshots.js';
import { EN } from '../demo/projects.en.js';

const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const versions = new Map();
async function asset(src) {
  if (!versions.has(src)) versions.set(src, createHash('sha256').update(await readFile(new URL(`../assets/${src}`, import.meta.url))).digest('hex').slice(0, 12));
  return `/assets/${esc(src)}?v=${versions.get(src)}`;
}

export async function renderGallery(p, lang = 'zh') {
  const english = lang === 'en';
  const name = english ? EN[p.id]?.name ?? p.name : p.name;
  const shots = SCREENSHOTS[p.id];
  if (!shots?.length) throw new Error(`Missing gallery: ${p.id}`);
  const labels = shots.map((s) => english ? s.en : s.label);
  const caption = english ? EN[p.id]?.shotCaption : p.shotCaption;
  if (p.shotCaption && !caption) throw new Error(`Missing gallery caption: ${p.id}/${lang}`);
  const slides = await Promise.all(shots.map(async (s, i) => {
    const src = await asset(s.src);
    const alt = english ? `${name}: ${labels[i]}` : `${name}：${labels[i]}截圖`;
    return `          <img class="gallery-slide" ${i ? 'data-src' : 'src'}="${src}" data-url="${esc(s.url)}" alt="${esc(alt)}" width="${s.width}" height="${s.width * 5 / 8}" loading="lazy" decoding="async" draggable="false"${i ? ' hidden' : ''}>`;
  }));
  const open = english ? 'Open this page' : '開啟這一頁';
  return `<!-- gallery:${p.id} -->
  <div class="shot gallery" role="region" data-name="${esc(name)}" aria-label="${esc(name)} ${english ? 'screenshots' : '功能截圖'}">
    <a class="gallery-stage" id="${p.id}-shot" href="${esc(shots[0].url)}" target="_blank" rel="noopener" aria-label="${open} · ${esc(name)} · ${esc(labels[0])}">
      <span class="shot-bar" aria-hidden="true"><i></i><i></i><i></i><span>${open} ↗</span></span>
      <span class="gallery-frame">
        <span class="gallery-images">
${slides.join('\n')}
        </span>
      </span>
    </a>
    <div class="gallery-controls" role="group" aria-label="${english ? 'Choose a screenshot' : '選擇截圖'}" hidden>
${labels.map((label, i) => `      <button type="button" data-slide="${i}" aria-controls="${p.id}-shot" aria-pressed="${i === 0}">${esc(label)}</button>`).join('\n')}
    </div>${caption ? `\n    <span class="shot-caption">${esc(caption)}</span>` : ''}
    <span class="gallery-status" role="status" aria-atomic="true"></span>
  </div>
  <!-- /gallery:${p.id} -->`;
}
