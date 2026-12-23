(() => {
  const en = document.documentElement.lang === 'en';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fold = (s) => s.toLowerCase().normalize('NFKC').replace(/\s+/g, ' ').trim();

  const index = $('#index');
  const topics = $$('.topics button');
  const input = $('#q');
  const sites = $$('.site');
  const more = $('#more');
  const bar = $('.bar');
  const jump = $('#jump');
  const topicCount = new Map(topics.map((b) => [b, $('span', b)]));
  const topicName = Object.fromEntries(topics.map((b) => [b.dataset.tag, b.firstChild.textContent.trim()]));
  const tiles = Object.fromEntries($$('.tiles li').map((li) => [li.dataset.id, li]));
  const haystack = new Map(sites.map((s) => [s, fold([
    s.dataset.alias, $('.info', s).textContent, ...$$('[data-label]', s).map((el) => el.dataset.label),
  ].join(' '))]));
  let tag = '';
  let query = '';

  /* Filter: topic and search words narrow the directory and the sections together. */
  function apply() {
    const words = fold(query).split(' ').filter(Boolean);
    const found = sites.filter((s) => words.every((w) => haystack.get(s).includes(w)));
    for (const [b, el] of topicCount) {
      const n = found.filter((s) => !b.dataset.tag || s.dataset.tags.split(' ').includes(b.dataset.tag)).length;
      el.textContent = n;
      b.classList.toggle('zero', !n);
    }
    let shown = 0;
    let shownMore = 0;
    for (const site of sites) {
      const match = (!tag || site.dataset.tags.split(' ').includes(tag)) && found.includes(site);
      site.hidden = !match;
      tiles[site.id].hidden = !match;
      site.classList.toggle('flip', match && shown % 2 === 1);
      if (match) {
        shown++;
        if (more.compareDocumentPosition(site) & Node.DOCUMENT_POSITION_FOLLOWING) shownMore++;
      }
    }
    more.hidden = !shownMore;
    for (const g of $$('.index-group')) {
      const n = $$('li:not([hidden])', g).length;
      g.hidden = !n;
      $('h3 span', g).textContent = n;
    }
    for (const b of topics) b.setAttribute('aria-pressed', String(b.dataset.tag === tag));
    $('.empty').hidden = shown > 0;
    $('.search-clear').hidden = !query;

    const text = query.trim();
    const active = [tag && topicName[tag], text && (en ? `“${text}”` : `「${text}」`)].filter(Boolean).join(' · ');
    $('.result').textContent = !active ? '' : en ? `${active}: ${shown} ${shown === 1 ? 'project' : 'projects'}` : `${active}：${shown} 個專案`;
    $('.result').classList.toggle('none', !shown);
    const chip = $('.bar-filter');
    chip.hidden = !active;
    $('span', chip).textContent = active;
    chip.setAttribute('aria-label', en ? `Clear filter ${active}` : `清除篩選 ${active}`);
  }
  function writeURL(push = false) {
    const url = new URL(location.href);
    tag ? url.searchParams.set('tag', tag) : url.searchParams.delete('tag');
    query.trim() ? url.searchParams.set('q', query.trim()) : url.searchParams.delete('q');
    if (push) {
      url.hash = '';
      history.replaceState({ y: scrollY }, '');
      history.pushState(null, '', url);
    } else history.replaceState(history.state, '', url);
  }
  function readURL() {
    const params = new URL(location.href).searchParams;
    tag = topics.find((b) => b.dataset.tag === params.get('tag'))?.dataset.tag ?? '';
    query = input.value = params.get('q') ?? '';
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches('.site')) {
      apply();
      if (target.hidden) clear();
    } else apply();
  }
  function clear() {
    tag = query = input.value = '';
    apply();
    writeURL();
  }

  $('.topics').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    tag = b.dataset.tag === tag ? '' : b.dataset.tag;
    apply();
    writeURL();
  });
  input.addEventListener('input', () => {
    query = input.value;
    apply();
    writeURL();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing) input.blur();
  });
  $('.search-clear').addEventListener('click', () => {
    query = input.value = '';
    apply();
    writeURL();
    input.focus();
  });
  $('.reset').addEventListener('click', () => {
    clear();
    topics[0].focus();
  });

  // A topic inside a section leads back to the directory; Back returns here.
  $('.sites').addEventListener('click', (e) => {
    const b = e.target.closest('.tags button');
    if (!b) return;
    tag = b.dataset.tag;
    query = input.value = '';
    writeURL(true);
    apply();
    index.scrollIntoView({ behavior: 'instant' });
    const chip = topics.find((t) => t.dataset.tag === tag);
    chip.focus({ preventScroll: true });
    chip.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' });
  });
  addEventListener('popstate', (e) => {
    readURL();
    if (e.state?.y != null) requestAnimationFrame(() => scrollTo({ top: e.state.y, behavior: 'instant' }));
  });

  // Clearing from the bar keeps the section being read in place.
  $('.bar-filter').addEventListener('click', () => {
    const site = current ?? sites.find((s) => !s.hidden);
    const top = site?.getBoundingClientRect().top;
    clear();
    if (site) scrollBy({ top: site.getBoundingClientRect().top - top, behavior: 'instant' });
    $('.bar-jump').focus({ preventScroll: true });
  });

  /* Going to a section: show it if filtered out, unfold it, move focus. */
  const narrow = matchMedia('(max-width: 800px)');
  narrow.addEventListener('change', () => $$('.about').forEach((d) => { d.open = !narrow.matches; }));
  document.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href^="#"]');
    const target = a && document.getElementById(a.hash.slice(1));
    if (target && jump.matches(':popover-open')) jump.hidePopover();
    if (!target?.matches('.site')) return;
    if (target.hidden) clear();
    $('.about', target).open = true;
    // Not left to the browser: Firefox drops the focus when it follows the link itself.
    e.preventDefault();
    history.pushState(null, '', a.hash);
    target.scrollIntoView();
    $('h3', target).focus({ preventScroll: true });
  });

  /* Bar: appears once the directory is out of view and names the current section. */
  let current = null;
  function track() {
    const on = index.getBoundingClientRect().bottom < 56;
    if (on !== bar.classList.contains('on')) {
      bar.classList.toggle('on', on);
      bar.inert = !on;
      if (!on && jump.matches(':popover-open')) jump.hidePopover();
    }
    const line = innerHeight * 0.4;
    const next = on ? sites.findLast((s) => !s.hidden && s.getBoundingClientRect().top < line) ?? null : null;
    if (next === current) return;
    current = next;
    $('.bar-current').textContent = current ? $('h3', current).textContent : '';
    for (const a of $$('li a', jump)) {
      if (current && a.hash === `#${current.id}`) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    }
  }
  let queued = false;
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; track(); });
  };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);

  // Switching language keeps the filter and the section.
  for (const a of $$('.other-lang')) a.addEventListener('click', () => {
    a.search = location.search;
    a.hash = current ? current.id : location.hash;
  });

  /* Readings published hourly in pulse.json. */
  const number = (n) => {
    if (n >= 1e8) return en ? `${(n / 1e9).toFixed(2)}B` : `${(n / 1e8).toFixed(1)} 億`;
    return n.toLocaleString('en-US');
  };
  const DAY = 864e5;
  function when(at) {
    const age = Date.now() - new Date(at);
    const minutes = Math.max(1, Math.round(age / 6e4));
    if (minutes < 60) return en ? `read ${minutes} min ago` : `${minutes} 分鐘前讀取`;
    if (age < DAY) return en ? `read ${Math.round(minutes / 60)} h ago` : `${Math.round(minutes / 60)} 小時前讀取`;
    const date = new Date(at).toLocaleDateString(en ? 'en-US' : 'zh-TW', { month: en ? 'short' : 'long', day: 'numeric', timeZone: 'Asia/Taipei' });
    return en ? `last read ${date}` : `停在 ${date}的讀數`;
  }
  const readings = $$('.reading');
  readings.forEach((el) => el.classList.add('pending'));
  (async () => {
    let items = {};
    try {
      const res = await fetch('/pulse.json', { cache: 'no-cache', signal: AbortSignal.timeout?.(10000) });
      if (res.ok) items = (await res.json()).items ?? {};
    } catch { /* shown as unavailable below */ }
    for (const el of readings) {
      const item = items[el.dataset.pulse];
      const ok = typeof item?.value === 'number' && !Number.isNaN(Date.parse(item.at));
      el.classList.remove('pending');
      el.classList.toggle('failed', !ok);
      $('b', el).textContent = ok ? number(item.value) : en ? 'Reading unavailable right now' : '目前無法取得讀數';
      if (!ok) continue;
      el.classList.toggle('stale', Boolean(item.stale) || Date.now() - new Date(item.at) >= DAY);
      $('.when', el).textContent = when(item.at);
    }
  })();

  readURL();
  if (tag) {
    // On phones the topics scroll sideways; bring the chosen one into view.
    const row = $('.topics');
    const chip = topics.find((b) => b.dataset.tag === tag);
    row.scrollLeft = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2;
  }
  track();
})();
