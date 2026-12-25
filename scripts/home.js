(() => {
  const root = document.documentElement;
  const en = root.lang === 'en';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const fold = (s) => s.toLowerCase().normalize('NFKC').replace(/\s+/g, ' ').trim();

  const topics = $$('.topics button');
  const input = $('#q');
  const sites = $$('.site');
  const title = document.title;
  const topicName = Object.fromEntries(topics.map((b) => [b.dataset.tag, b.firstChild.textContent.trim()]));
  const entries = $$('.tiles li, .rail li');
  const nameOf = (site) => $('h2', site).textContent;
  const hasTag = (site, t) => !t || site.dataset.tags.split(' ').includes(t);
  // What describes the project, without the button labels and notes they all share.
  const haystack = new Map(sites.map((s) => [s, fold([
    s.dataset.alias, ...$$('h2, .domain, .what, .about, .tags button, .gallery-controls button', s).map((el) => el.textContent),
  ].join(' '))]));
  let tag = '';
  let query = '';
  let shown = sites; // what the topic and the search leave
  let current = null; // the open project; null while the directory is showing
  let indexY = 0;

  /* Topic and search narrow the directory, the side list and previous/next alike. */
  function filter() {
    const words = fold(query).split(' ').filter(Boolean);
    const found = sites.filter((s) => words.every((w) => haystack.get(s).includes(w)));
    shown = found.filter((s) => hasTag(s, tag));
    const ids = new Set(shown.map((s) => s.id));
    for (const li of entries) li.hidden = !ids.has(li.dataset.id);
    for (const g of $$('.index-group, .rail > div')) {
      const n = $$('li:not([hidden])', g).length;
      g.hidden = !n;
      const count = $('h3 span', g);
      if (count) count.textContent = n;
    }
    for (const b of topics) {
      const n = found.filter((s) => hasTag(s, b.dataset.tag)).length;
      $('span', b).textContent = n;
      b.hidden = !n && b.dataset.tag !== tag && b.dataset.tag !== '';
      b.setAttribute('aria-pressed', String(b.dataset.tag === tag));
    }
    fitTopics();
    $('.empty').hidden = shown.length > 0;
    $('.search-clear').hidden = !query;
    const text = query.trim();
    const active = [tag && topicName[tag], text && (en ? `“${text}”` : `「${text}」`)].filter(Boolean).join(' · ');
    const n = shown.length;
    $('.result').textContent = !active ? '' : en ? `${active}: ${n} ${n === 1 ? 'project' : 'projects'}` : `${active}：${n} 個專案`;
    $('.result').classList.toggle('none', !n);
    $('.rail-filter').hidden = !active;
    $('.rail-filter span').textContent = $('.result').textContent;
  }

  /* One project at a time, or the directory. */
  function view(site) {
    current = site;
    root.classList.toggle('project', Boolean(site));
    for (const s of sites) s.classList.toggle('open', s === site);
    for (const a of $$('.rail a')) {
      if (site && a.hash === `#${site.id}`) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
    document.title = site ? `${nameOf(site)} — observe.tw` : title;
    if (!site) return fitTopics();
    // The wordmark heading is out of view here, so the project takes its place.
    $('h2', site).setAttribute('aria-level', '1');
    const i = shown.indexOf(site);
    $('.place').textContent = `${tag ? `${topicName[tag]} ` : ''}${i + 1} / ${shown.length}`;
    for (const [selector, other] of [['.go-prev', shown[i - 1]], ['.go-next', shown[i + 1]]]) {
      for (const a of $$(selector)) {
        a.classList.toggle('off', !other);
        if (other) a.href = `#${other.id}`;
        else a.removeAttribute('href');
        // An address-less link is announced as one that is unavailable.
        for (const [k, v] of [['role', 'link'], ['aria-disabled', 'true']]) other ? a.removeAttribute(k) : a.setAttribute(k, v);
        const name = $('b', a);
        if (name) name.textContent = other ? nameOf(other) : '';
        else a.setAttribute('aria-label', `${a.classList.contains('go-prev') ? (en ? 'Previous' : '上一個') : (en ? 'Next' : '下一個')}${other ? `${en ? ': ' : '：'}${nameOf(other)}` : ''}`);
      }
    }
    $(`.rail a[href="#${site.id}"]`)?.scrollIntoView({ block: 'nearest' });
  }

  function address(hash = '') {
    const url = new URL(location.href);
    tag ? url.searchParams.set('tag', tag) : url.searchParams.delete('tag');
    query.trim() ? url.searchParams.set('q', query.trim()) : url.searchParams.delete('q');
    url.hash = hash;
    return url;
  }
  const top = (y = 0) => scrollTo({ top: y, behavior: 'instant' });
  const leave = () => {
    if (!current) indexY = scrollY;
    history.replaceState({ y: scrollY }, '');
  };
  const refresh = () => history.replaceState(history.state, '', address(current?.id));

  function openProject(site) {
    if (site === current) return top();
    leave();
    view(site);
    history.pushState(null, '', address(site.id));
    top();
    $('h2', site).focus({ preventScroll: true });
  }
  function openIndex() {
    const from = current;
    if (from) {
      leave();
      view(null);
      history.pushState(null, '', address());
    }
    top(from ? indexY : 0);
    $(from ? `.tile[href="#${from.id}"]` : '#index')?.focus({ preventScroll: indexY > 0 });
  }
  function clear() {
    tag = query = input.value = '';
    filter();
    if (current) view(current);
    refresh();
  }

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const site = sites.find((s) => `#${s.id}` === a.hash);
    if (!site && !(a.hash === '#index' && current)) return;
    e.preventDefault();
    if (site) openProject(site);
    else openIndex();
  });

  function readURL() {
    const params = new URL(location.href).searchParams;
    tag = topics.find((b) => b.dataset.tag === params.get('tag'))?.dataset.tag ?? '';
    query = input.value = params.get('q') ?? '';
    filter();
    const site = sites.find((s) => `#${s.id}` === location.hash) ?? null;
    if (site && !shown.includes(site)) {
      tag = query = input.value = '';
      filter();
      history.replaceState(history.state, '', address(site.id));
    }
    view(site);
  }
  history.scrollRestoration = 'manual';
  addEventListener('popstate', (e) => {
    const before = current;
    readURL();
    // Closing or opening the screenshot viewer stays on the same project.
    if (current && current === before) return;
    top(e.state?.y);
    if (current) $('h2', current).focus({ preventScroll: true });
  });
  addEventListener('pagehide', () => history.replaceState({ ...history.state, y: scrollY }, ''));

  $('.topics').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    tag = b.dataset.tag === tag ? '' : b.dataset.tag;
    filter();
    refresh();
  });
  input.addEventListener('input', () => {
    // Half-typed Zhuyin matches nothing; search for the finished characters.
    query = input.value.replace(/[\u3105-\u312F\u02CA\u02C7\u02CB\u02D9]/g, '');
    filter();
    refresh();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.isComposing) input.blur();
  });
  $('.search-clear').addEventListener('click', () => {
    query = input.value = '';
    filter();
    refresh();
    input.focus();
  });
  $('.reset').addEventListener('click', () => {
    clear();
    topics[0].focus();
  });
  $('.rail-filter button').addEventListener('click', () => {
    clear();
    $('.rail a[aria-current]').focus();
  });

  // A topic on a project leads to the directory for it; Back returns here.
  $('.sites').addEventListener('click', (e) => {
    const b = e.target.closest('.tags button');
    if (!b) return;
    leave();
    tag = b.dataset.tag;
    query = input.value = '';
    filter();
    view(null);
    history.pushState(null, '', address());
    top();
    showTopic().focus({ preventScroll: true });
  });
  // On phones the topics are one row that scrolls sideways, or all of them on request.
  const moreTopics = $('.topics-more');
  function fitTopics() {
    const row = $('.topics');
    moreTopics.hidden = !row.classList.contains('all') && row.scrollWidth <= row.clientWidth;
  }
  moreTopics.addEventListener('click', () => {
    const all = $('.topics').classList.toggle('all');
    moreTopics.setAttribute('aria-expanded', String(all));
    if (!all) showTopic();
  });
  addEventListener('resize', fitTopics);
  function showTopic() {
    const chip = topics.find((b) => b.dataset.tag === tag);
    const row = chip.parentElement;
    row.scrollLeft = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2;
    return chip;
  }

  // Switching language keeps the filter and the project.
  for (const a of $$('.other-lang')) a.addEventListener('click', () => {
    a.search = location.search;
    a.hash = current ? current.id : '';
  });

  /* Readings published hourly in pulse.json. */
  const number = (n) => {
    if (n >= 1e8) return en ? `${(n / 1e9).toFixed(2)}B` : `${(n / 1e8).toFixed(1)} 億`;
    return n.toLocaleString('en-US');
  };
  const DAY = 864e5;
  function when(at, age) {
    const minutes = Math.max(1, Math.round(age / 6e4));
    if (minutes < 60) return en ? `read ${minutes} min ago` : `${minutes} 分鐘前讀取`;
    if (age < DAY) return en ? `read ${Math.round(minutes / 60)} h ago` : `${Math.round(minutes / 60)} 小時前讀取`;
    const [month, day] = new Date(at).toLocaleDateString('en-US', { month: en ? 'short' : 'numeric', day: 'numeric', timeZone: 'Asia/Taipei' }).split(/[ /]/);
    return en ? `last read ${month} ${day}` : `最後讀取：${month} 月 ${day} 日`;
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
      const age = Date.now() - new Date(item?.at);
      const ok = typeof item?.value === 'number' && !Number.isNaN(age);
      el.classList.remove('pending');
      el.classList.toggle('failed', !ok);
      $('b', el).textContent = ok ? number(item.value) : en ? 'Reading unavailable right now' : '目前無法取得讀數';
      if (!ok) continue;
      // Readings come hourly: the green dot is only for one that is on schedule.
      el.classList.toggle('fresh', !item.stale && age < 2 * 36e5);
      el.classList.toggle('stale', Boolean(item.stale) || age >= DAY);
      $('.when', el).textContent = when(item.at, age);
    }
  })();

  readURL();
  if (tag) showTopic();
  if (history.state?.y) top(history.state.y);
})();
