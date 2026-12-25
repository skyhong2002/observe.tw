// Builds index.html, en/index.html and README.md from the shared project data.
//   node scripts/build-home.mjs
// Copy lives in demo/projects.js (zh) and demo/projects.en.js (en), styles in
// scripts/home.css and scripts/gallery.css, behavior in scripts/home.js and
// scripts/gallery.js.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { PROJECTS } from '../demo/projects.js';
import { EN } from '../demo/projects.en.js';
import { renderGallery, phrase } from './render-gallery.mjs';

const main = ['tag', 'youtube', 'blogs', 'rep0rter', 'site', 'urtube', 'myzilla', 'harmonica', 'chumei', 'unicourse', 'mayor2026', 'tally', 'puma-academic', 'plaud'];
const more = ['pocketlog', 'afterimage', 'blog', 'weave', 'infovore', 'status', 'harpscore'];
// Counts of my own watching and life-logging stay off the home page.
const personal = new Set(['urtube', 'infovore']);
// Taglines worth keeping next to the plain description; the others repeat it.
const slogans = new Set(['tag', 'youtube', 'blogs', 'urtube', 'tally', 'infovore', 'pocketlog', 'afterimage', 'weave']);
const pick = (id) => {
  const p = PROJECTS.find((p) => p.id === id && !p.hidden);
  if (!p) throw new Error(`Missing visible project: ${id}`);
  return p;
};
const projects = [...main, ...more].map(pick);

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const esc = (s) => String(s).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const css = (await read('scripts/home.css')) + (await read('scripts/gallery.css'));
async function script(path) {
  const version = createHash('sha256').update(await read(path)).digest('hex').slice(0, 12);
  return `<script defer src="/${path}?v=${version}"></script>`;
}
const scripts = [await script('scripts/home.js'), await script('scripts/gallery.js')].join('\n');

const STRINGS = {
  zh: {
    lang: 'zh-Hant-TW', path: '/', locale: 'zh_TW', og: 'og-home.jpg',
    title: 'observe.tw — 觀測站群',
    description: '自動化觀測站與個人工具：新聞、部落格、網站流量、校園與口琴活動、跨校查課、地方選舉與開票畫面、YouTube 興趣，以及 PocketLog 活動日誌、AfterImage 視覺記憶庫與 HarpScore 口琴編譜 skill。',
    ogDescription: '一群自動化觀測站：持續收集、整理、公開各種值得被記錄的事。',
    tagline: (n, m) => `<a href="https://skyhong.tw">Sky Hong</a> 製作與參與的 ${n} 個專案，其中 ${m} 個是自動化的<b>觀測站</b><span class="wide-only">：持續收集、整理、公開某個值得被記錄的主題</span>。`,
    skip: '跳到專案目錄', other: { href: '/en/', hreflang: 'en', lang: 'en', text: 'English' },
    index: '專案目錄', search: '搜尋專案', placeholder: '名稱、主題或功能', clearSearch: '清除搜尋',
    topics: '依主題篩選', all: '全部', reset: '顯示全部專案',
    empty: '沒有符合的專案', emptyHint: '換個關鍵字，或回到全部專案。',
    main: '觀測站', more: '更多專案', moreNote: '不在 observe.tw 底下，但同樣是最近在做的東西。',
    open: '前往', openLabel: (label, n) => `${label} ${n}（新分頁）`,
    visit: '前往網站', signIn: '登入使用', project: '在 GitHub 查看', demo: '試用公開示範', demoShort: '示範', newTab: '（新分頁）',
    reading: '最新讀數', cadence: '網站更新', outputs: '產出', loading: '讀取中…',
    hint: '點名稱看介紹與截圖，或直接前往網站。', moreTopics: '全部主題',
    topicLinks: '主題', back: '目錄', jumpLabel: '所有專案', prev: '上一個', next: '下一個', turn: '前後專案', onward: '接著看',
    access: { login: '需登入', invite: '邀請制', dev: '開發中' },
    accessNote: { invite: '訪客可以看介紹；使用需要邀請碼。', dev: '目前沒有公開服務，原始碼在 GitHub。' },
    quoteBy: '赫密士，對梅蒂恩 · <cite>Final Fantasy XIV：曉月之終途</cite>',
    source: '這一頁本身也是開源的',
    tags: {
      news: '新聞媒體', politics: '選舉政治', civic: '公民科技', social: '社群貼文', youtube: 'YouTube', blog: '部落格',
      campus: '校園', harmonica: '口琴', lifelog: '個人數位足跡', ai: 'AI 應用', selfhost: '自架維運', meeting: '會議工具',
    },
  },
  en: {
    lang: 'en', path: '/en/', locale: 'en_US', og: 'og-home-en.jpg',
    title: 'observe.tw — a cluster of observatories',
    description: 'Automated observatories and personal tools: news, blogs, website traffic, campus and harmonica events, university courses, local elections and tally broadcasts, YouTube interests, PocketLog activity journals, AfterImage visual memories and the HarpScore harmonica arranging skill.',
    ogDescription: 'Automated observatories that keep collecting, organizing and publishing things worth keeping a record of.',
    tagline: (n, m) => `${n} projects that <a href="https://skyhong.tw">Sky Hong</a> built or helped build, ${m} of them automated <b>observatories</b><span class="wide-only"> that keep collecting, organizing and publishing something worth keeping a record of</span>.`,
    skip: 'Skip to the project directory', other: { href: '/', hreflang: 'zh-Hant', lang: 'zh-Hant', text: '中文' },
    index: 'Projects', search: 'Search projects', placeholder: 'Name, topic or feature', clearSearch: 'Clear search',
    topics: 'Filter by topic', all: 'All', reset: 'Show all projects',
    empty: 'No matching projects', emptyHint: 'Try another word, or go back to all projects.',
    main: 'Observatories', more: 'More projects', moreNote: 'Not under observe.tw, but also things I’ve been building lately.',
    open: 'Visit', openLabel: (label, n) => `${label} ${n} (new tab)`,
    visit: 'Visit site', signIn: 'Sign in', project: 'View on GitHub', demo: 'Try the public demo', demoShort: 'Demo', newTab: ' (new tab)',
    reading: 'Latest reading', cadence: 'Site updates', outputs: 'Outputs', loading: 'Loading…',
    hint: 'Pick a name for details and screenshots, or visit the site directly.', moreTopics: 'All topics',
    topicLinks: 'Topics', back: 'Projects', jumpLabel: 'All projects', prev: 'Previous', next: 'Next', turn: 'Neighboring projects', onward: 'Continue with',
    access: { login: 'Sign-in only', invite: 'Invite only', dev: 'In development' },
    accessNote: { invite: 'Anyone can read the introduction; using it takes an invite code.', dev: 'No public service yet. The source is on GitHub.' },
    quoteBy: 'Hermes, to Meteion · <cite>Final Fantasy XIV: Endwalker</cite>',
    source: 'This page is open source too',
    tags: {
      news: 'News', politics: 'Elections', civic: 'Civic tech', social: 'Social posts', youtube: 'YouTube', blog: 'Blogs',
      campus: 'Campus', harmonica: 'Harmonica', lifelog: 'Life-logging', ai: 'AI', selfhost: 'Self-hosting', meeting: 'Meetings',
    },
  },
};

const icon = (name, size = 16) => `<svg class="icon" width="${size}" height="${size}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const SPRITE = `<svg class="sprite" aria-hidden="true">
  <symbol id="i-out" viewBox="0 0 16 16"><path d="M5 11 11 5M6 5h5v5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-search" viewBox="0 0 16 16"><path d="M7 12A5 5 0 1 0 7 2a5 5 0 0 0 0 10Zm3.6-1.4L14 14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-close" viewBox="0 0 16 16"><path d="m4 4 8 8m0-8-8 8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
  <symbol id="i-prev" viewBox="0 0 16 16"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-next" viewBox="0 0 16 16"><path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-down" viewBox="0 0 16 16"><path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-github" viewBox="0 0 16 16"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></symbol>
</svg>`;

async function page(lang) {
  const t = STRINGS[lang];
  const local = (p) => {
    if (lang === 'zh') return p;
    const e = EN[p.id] ?? {};
    return { ...p, ...e, visit: undefined, label: { ...p.label, ...e.label } };
  };
  const logo = (p, size) => `<img class="logo${p.boxed ? ' boxed' : ''}" src="/${esc(p.logo)}" alt="" width="${size}" height="${size}">`;
  const badge = (p) => (p.access ? `<span class="badge">${t.access[p.access]}</span>` : '');
  const out = (href, label, cls) => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${label}${icon('out')}<span class="sr-only">${t.newTab}</span></a>`;

  const tile = (raw) => {
    const p = local(raw);
    // The quick link goes where a visitor without an account can get in.
    const [href, label] = p.demoUrl ? [p.demoUrl, t.demoShort] : p.url ? [p.url, t.open] : [p.repoUrl, 'GitHub'];
    return `        <li data-id="${p.id}">
          <a class="tile" href="#${p.id}">${logo(p, 40)}<span class="tile-text"><span class="tile-name">${phrase(p.name)}&NoBreak;${icon('next', 13)}${badge(p)}</span><span class="tile-sub">${esc(p.what)}</span></span></a>
          <a class="tile-open" href="${esc(href)}" target="_blank" rel="noopener" aria-label="${esc(t.openLabel(label, p.name))}"><span>${label}${icon('out')}</span></a>
        </li>`;
  };
  const group = (id, title, ids, note = '') => `      <section class="index-group"${id === 'more' ? ' id="more"' : ''} aria-labelledby="index-${id}">
        <h3 id="index-${id}">${title} <span>${ids.length}</span></h3>${note ? `<p>${note}</p>` : ''}
        <ul class="tiles">
${ids.map((id) => tile(pick(id))).join('\n')}
        </ul>
      </section>`;

  const actions = (p) => {
    if (!p.url) return out(p.repoUrl, t.project, 'visit');
    if (p.demoUrl) return out(p.demoUrl, t.demo, 'visit') + out(p.url, t.signIn, 'visit quiet');
    return out(p.url, t.visit, p.access ? 'visit quiet' : 'visit');
  };
  const section = async (raw) => {
    const p = local(raw);
    // Searchable without being read from the page: the id, the name in the other
    // language, and the outputs, except that nearly every project has a website.
    const outputs = p.label.outputs.filter((o) => !['網站', 'Web'].includes(o));
    const alias = [p.id, raw.name, EN[p.id]?.name, EN[p.id]?.sub, raw.sub, ...outputs].filter(Boolean).join(' ');
    const pulse = raw.pulse && !personal.has(p.id) && `<p class="reading" data-pulse="${p.id}"><span class="sr-only">${t.reading} </span><b>${t.loading}</b> <span class="unit">${esc(p.pulseLabel ?? raw.pulse.label)}</span> <span class="when"></span></p>`;
    return `<section class="site" id="${p.id}" data-tags="${p.tags.join(' ')}" data-alias="${esc(alias)}" aria-labelledby="${p.id}-name">
  <div class="site-head">
    ${logo(p, 64)}
    <div class="site-head-text">
      <h2 id="${p.id}-name" tabindex="-1">${phrase(p.name)}</h2>
      <span class="domain">${esc(p.domain)}${badge(p)}</span>
    </div>
    <div class="links">${actions(p)}</div>
  </div>
  <div class="lead">
    <p class="what">${esc(p.what)}</p>
    ${pulse || ''}
    ${t.accessNote[p.access] ? `<p class="access-note">${t.accessNote[p.access]}</p>` : ''}
  </div>
  ${await renderGallery(raw, lang)}
  <div class="about">
    <div>
      ${slogans.has(p.id) ? `<p class="slogan">${p.sub}</p>` : ''}
      <p class="desc">${p.desc}</p>
    </div>
    <ul class="feats">
${p.feats.map(([title, text]) => `      <li><b>${title}</b>${text}</li>`).join('\n')}
    </ul>
  </div>
  <dl class="spec">
    <div><dt>${t.cadence}</dt><dd>${esc(p.label.cadence)}</dd></div>
    <div><dt>${t.outputs}</dt><dd>${esc(p.label.outputs.join(' · '))}</dd></div>
    <div><dt>GitHub</dt><dd><a class="repo" href="${esc(p.repoUrl)}" target="_blank" rel="noopener">${esc(p.repo)}<span class="sr-only">${t.newTab}</span></a></dd></div>
    <div class="tags"><dt>${t.topicLinks}</dt><dd>${p.tags.map((tag) => `<button type="button" data-tag="${tag}">${t.tags[tag]}</button>`).join('')}</dd></div>
  </dl>
</section>`;
  };
  const sections = await Promise.all(projects.map(section));
  const count = (tag) => projects.filter((p) => p.tags.includes(tag)).length;

  return `<!DOCTYPE html>
<html lang="${t.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="canonical" href="https://observe.tw${t.path}">
<title>${t.title}</title>
<meta name="description" content="${t.description}">
<meta name="theme-color" content="#070a14">
<meta property="og:type" content="website">
<meta property="og:url" content="https://observe.tw${t.path}">
<meta property="og:locale" content="${t.locale}">
<meta property="og:title" content="${t.title}">
<meta property="og:description" content="${t.ogDescription}">
<meta property="og:image" content="https://observe.tw/assets/${t.og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="alternate" hreflang="zh-Hant" href="https://observe.tw/">
<link rel="alternate" hreflang="en" href="https://observe.tw/en/">
<link rel="icon" href="data:image/svg+xml,&lt;svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'&gt;&lt;text y='.9em' font-size='90'&gt;✦&lt;/text&gt;&lt;/svg&gt;">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Noto+Serif+TC:wght@700&display=swap">
<script>document.documentElement.className = /^#(?!index$|top$|more$)./.test(location.hash) ? 'js project' : 'js'</script>
<style>
${css.trim()}
</style>
</head>
<body>
${SPRITE}
<a class="skip" href="#index">${t.skip}</a>

<header class="bar">
  <div class="wrap">
    <a class="back" href="#index">${icon('prev')}${t.back}</a>
    <a class="bar-home" href="#index" tabindex="-1" aria-hidden="true">observe<span class="tld">.tw</span></a>
    <nav class="turn" aria-label="${t.turn}">
      <a class="go-prev" aria-label="${t.prev}">${icon('prev', 20)}</a>
      <span class="place" role="status"></span>
      <a class="go-next" aria-label="${t.next}">${icon('next', 20)}</a>
    </nav>
    <a class="other-lang" href="${t.other.href}" hreflang="${t.other.hreflang}" lang="${t.other.lang}">${t.other.text}</a>
  </div>
</header>

<header class="hero" id="top">
  <div class="wrap">
    <a class="lang-switch other-lang" href="${t.other.href}" hreflang="${t.other.hreflang}" lang="${t.other.lang}">${t.other.text}</a>
    <img class="starbird" src="/assets/starbird.webp" alt="" width="290" height="290">
    <h1>observe<span class="tld">.tw</span></h1>
    <p class="tagline">${t.tagline(projects.length, main.length)}</p>
  </div>
</header>

<main class="wrap">
  <section class="index" id="index" aria-labelledby="index-title" tabindex="-1">
    <div class="index-head">
      <div><h2 id="index-title">${t.index}</h2><p class="hint">${t.hint}</p></div>
      <search class="search">
        <label class="sr-only" for="q">${t.search}</label>
        ${icon('search')}
        <input id="q" type="search" placeholder="${t.placeholder}" autocomplete="off" spellcheck="false" enterkeyhint="search">
        <button type="button" class="search-clear" aria-label="${t.clearSearch}" hidden>${icon('close')}</button>
      </search>
    </div>
    <div class="topic-bar">
    <div class="topics" id="topics" role="group" aria-label="${t.topics}">
      <button type="button" data-tag="" aria-pressed="true">${t.all} <span>${projects.length}</span></button>
${Object.entries(t.tags).map(([tag, label]) => `      <button type="button" data-tag="${tag}" aria-pressed="false">${label} <span>${count(tag)}</span></button>`).join('\n')}
    </div>
    <button type="button" class="topics-more" aria-controls="topics" aria-expanded="false" aria-label="${t.moreTopics}" hidden>${icon('down')}</button>
    </div>
    <div class="result" role="status"></div>
    <div class="index-groups">
${group('main', t.main, main)}
${group('more', t.more, more, t.moreNote)}
    </div>
    <div class="empty" hidden>
      <p><b>${t.empty}</b><br>${t.emptyHint}</p>
      <button type="button" class="reset">${t.reset}</button>
    </div>
  </section>

  <div class="console">
    <nav class="rail" aria-label="${t.jumpLabel}">
      <p class="rail-filter" hidden><span></span><button type="button">${t.reset}</button></p>
${[[t.main, main], [t.more, more]].map(([title, ids]) => `      <div>
        <h2>${title}</h2>
        <ul>
${ids.map(pick).map(local).map((p) => `          <li data-id="${p.id}"><a href="#${p.id}">${logo(p, 24)}<span>${esc(p.name)}</span></a></li>`).join('\n')}
        </ul>
      </div>`).join('\n')}
    </nav>
    <div class="sites">
${sections.join('\n\n')}
      <nav class="pager" aria-label="${t.onward}">
        <a class="go-prev"><span>${icon('prev')}${t.prev}</span><b></b></a>
        <a class="go-next"><span>${t.next}${icon('next')}</span><b></b></a>
      </nav>
    </div>
  </div>
</main>

<footer>
  <div class="wrap">
    <figure>
      <blockquote lang="en">“Though I gave you wings to soar the heavens, I did not teach you how to walk the earth.”</blockquote>
      <figcaption>${t.quoteBy}</figcaption>
    </figure>
    <p class="source">${t.source}${lang === 'zh' ? '：' : ': '}<a href="https://github.com/skyhong2002/observe.tw" target="_blank" rel="noopener">skyhong2002/observe.tw</a></p>
    <div class="colophon">
      <a href="#index">✦ observe.tw</a>
      <span>
        <a href="https://skyhong.tw" target="_blank" rel="noopener">Sky Hong</a>
        <a href="https://github.com/skyhong2002" target="_blank" rel="noopener">GitHub</a>
        <a href="https://github.com/skyhong2002/observe.tw/blob/main/LICENSE" target="_blank" rel="noopener">MIT</a>
      </span>
    </div>
  </div>
</footer>

${scripts}
</body>
</html>
`.replace(/^[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n');
}

const zh = await page('zh');
const en = await page('en');

// Anything still in Chinese on the English page that is not a deliberate
// language name, a search alias or CSS (which has its own :lang(en) text) is a
// missing translation.
const untranslated = en.replace(/ data-alias="[^"]*"/g, '').replace(/<style>[\s\S]*?<\/style>/, '').split('\n')
  .filter((line) => /[一-鿿]/.test(line.replace(/繁體中文|日本語|中文/g, '')));
if (untranslated.length) throw new Error(`Untranslated on /en/:\n${untranslated.join('\n')}`);

await writeFile(new URL('index.html', root), zh);
await mkdir(new URL('en/', root), { recursive: true });
await writeFile(new URL('en/index.html', root), en);

const row = (id) => {
  const p = pick(id);
  return `| ${p.url ? `[${p.domain}](${p.url})` : p.domain} | ${p.name} — ${p.sub} | [${p.repo}](${p.repoUrl}) |`;
};
const readme = `# observe.tw 🔭

observe.tw 的入口頁，介紹觀測站群與最近在做的個人工具。

純靜態 HTML，透過既有的 GitHub Pages workflow 部署。中英文首頁使用同一份專案資料，保留既有星鳥版型。

## 觀測站一覽

| 網址 | 說明 | 專案 |
|---|---|---|
${main.map(row).join('\n')}

## 更多專案

| 網址／平台 | 說明 | 專案 |
|---|---|---|
${more.map(row).join('\n')}

PocketLog 目前沒有公開服務網址；按鈕連到開源 repo。OmniObserve 與 StanceLab 保留在專案資料中，維持首頁隱藏。

## 更新內容

- 繁中專案介紹：\`demo/projects.js\`；英文：\`demo/projects.en.js\`。版面文字與兩頁的結構在 \`scripts/build-home.mjs\`，樣式在 \`scripts/home.css\`、\`scripts/gallery.css\`。不要直接改 \`index.html\` 或 \`en/index.html\`。
- 每個專案三張功能截圖：\`demo/screenshots.js\`；拍攝來源與示範資料說明：\`.github/SCREENSHOTS.md\`。全部以 1600 × 1000（16:10）瀏覽器畫面重拍並輸出 AVIF。頁面上只顯示各圖最有代表性的範圍（\`wide\`、\`phone\`），點圖可看完整畫面並連回原頁。分頁標出每張內容，也支援左右鍵與手機滑動。
- 首頁先列目錄，選了專案才顯示該專案（網址為 \`#專案代號\`）；關閉 JavaScript 時所有專案依序列在目錄下方。
- 執行 \`node scripts/build-home.mjs\`，同步中英首頁、主題數量、目錄及本 README。
- 執行 \`node scripts/pulse.mjs\` 更新首頁與 demo 使用的公開讀數。部署 workflow 每小時取得新讀數，失敗的項目保留上次數值並標為過期，首頁會顯示那次讀數的日期。
- \`demo/5\`、\`demo/6\`、\`demo/7\`、\`demo/8\` 是歷史版型快照，不隨內容更新重建。

## 授權

[MIT](LICENSE)
`;
await writeFile(new URL('README.md', root), readme);
console.log(`wrote index.html, en/index.html and README.md (${projects.length} projects)`);
