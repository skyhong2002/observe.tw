(() => {
  const english = document.documentElement.lang === 'en';
  const t = (zh, en) => english ? en : zh;
  if (typeof HTMLDialogElement === 'undefined' || !HTMLDialogElement.prototype.showModal) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const loaded = new WeakMap();

  function prepare(img) {
    if (!loaded.has(img)) {
      const ready = (async () => {
        img.loading = 'eager';
        if (img.dataset.src) {
          img.src = img.dataset.src;
          delete img.dataset.src;
        } else if (img.complete && !img.naturalWidth) {
          img.src = img.getAttribute('src');
        }
        await img.decode();
      })();
      loaded.set(img, ready);
      // Browsers may evict a decoded bitmap after the slide is hidden.
      ready.then(() => loaded.delete(img), () => loaded.delete(img));
    }
    return loaded.get(img);
  }

  const preload = (gallery) => gallery.querySelectorAll('.gallery-slide').forEach((img) => {
    prepare(img).catch(() => {});
  });
  const nearby = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      preload(entry.target);
      nearby.unobserve(entry.target);
    }
  }, { rootMargin: '800px 0px' }) : null;

  function swipe(area, move) {
    let start;
    let swipedAt = -Infinity;
    area.addEventListener('touchstart', (e) => {
      swipedAt = -Infinity;
      start = e.touches.length === 1 ? e.touches[0] : null;
    }, { passive: true });
    area.addEventListener('touchcancel', () => { start = null; }, { passive: true });
    area.addEventListener('touchend', (e) => {
      if (!start || e.touches.length) return;
      const dx = e.changedTouches[0].clientX - start.clientX;
      const dy = e.changedTouches[0].clientY - start.clientY;
      start = null;
      if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
      swipedAt = e.timeStamp;
      move(dx < 0 ? 1 : -1);
    }, { passive: true });
    area.addEventListener('click', (e) => {
      if (e.timeStamp - swipedAt < 500 && e.detail) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
      swipedAt = -Infinity;
    }, true);
  }

  const dialog = document.createElement('dialog');
  dialog.className = 'gallery-viewer';
  dialog.setAttribute('aria-labelledby', 'viewer-title');
  dialog.setAttribute('aria-describedby', 'viewer-label');
  dialog.innerHTML = `
    <div class="viewer-head">
      <div>
        <h2 id="viewer-title"></h2>
        <div id="viewer-label"></div>
      </div>
      <button type="button" class="viewer-zoom"></button>
      <button type="button" class="viewer-close" autofocus aria-label="${t('關閉', 'Close')}">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M6 18L18 6"/></svg>
      </button>
    </div>
    <div class="viewer-scroll" role="region" aria-labelledby="viewer-label" tabindex="0"></div>
    <div class="viewer-foot">
      <span class="shot-caption"></span>
      <span class="gallery-status" role="status" aria-atomic="true"></span>
      <div class="viewer-actions">
        <button type="button" class="viewer-prev" aria-label="${t('上一張截圖', 'Previous screenshot')}">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>
        </button>
        <span class="viewer-count"></span>
        <button type="button" class="viewer-next" aria-label="${t('下一張截圖', 'Next screenshot')}">
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>
        </button>
        <a target="_blank" rel="noopener"></a>
      </div>
    </div>`;
  document.body.append(dialog);
  const viewport = dialog.querySelector('.viewer-scroll');
  const zoom = dialog.querySelector('.viewer-zoom');
  const viewerCaption = dialog.querySelector('.shot-caption');
  const viewerStatus = dialog.querySelector('.gallery-status');
  let active;

  new ResizeObserver(() => {
    // At natural size, "Enlarge" and "Fit image" would be identical.
    zoom.hidden = viewport.clientWidth >= 1600 && viewport.clientHeight >= 1000;
  }).observe(viewport);

  // An upright phone shows part of the image: start at the part the page showed.
  function startImage(img) {
    const at = (name) => (viewport.clientWidth < viewport.clientHeight ? parseFloat(getComputedStyle(img).getPropertyValue(name)) || 0 : 0);
    viewport.scrollTo(viewport.scrollWidth * at('--phone-x') / 1600, viewport.scrollHeight * at('--phone-y') / 1000);
  }

  // Dragging pans when the image is wider than the screen, else it changes slide.
  const pans = () => viewport.scrollWidth > viewport.clientWidth + 1;

  function setZoom(enlarged) {
    // Keep whatever is in the middle of the screen in the middle.
    const x = (viewport.scrollLeft + viewport.clientWidth / 2) / viewport.scrollWidth;
    const y = (viewport.scrollTop + viewport.clientHeight / 2) / viewport.scrollHeight;
    viewport.classList.toggle('enlarged', enlarged);
    zoom.textContent = enlarged ? t('縮小', 'Zoom out') : t('放大', 'Enlarge');
    viewport.classList.toggle('pans', pans());
    viewport.scrollTo(viewport.scrollWidth * x - viewport.clientWidth / 2,
      viewport.scrollHeight * y - viewport.clientHeight / 2);
  }

  zoom.addEventListener('click', () => setZoom(!viewport.classList.contains('enlarged')));
  dialog.querySelector('.viewer-close').addEventListener('click', () => dialog.close());
  dialog.querySelector('.viewer-prev').addEventListener('click', () => active.move(-1));
  dialog.querySelector('.viewer-next').addEventListener('click', () => active.move(1));
  dialog.addEventListener('keydown', (e) => {
    // Give the focused scroll area native keyboard panning at full size.
    if (e.target === viewport && pans()) return;
    active.navigate(e);
  });
  swipe(viewport, (step) => {
    if (!pans()) active.move(step);
  });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target === viewport) dialog.close();
  });
  // The open viewer is its own step in the history: Back closes only the viewer,
  // Forward opens it again, and closing it by hand takes the same step back.
  const openers = {};
  let refocus;
  function followHistory() {
    const id = history.state?.viewer;
    // Firefox drops the focus when it goes back.
    refocus?.focus({ preventScroll: true });
    refocus = null;
    if (id && !dialog.open) openers[id]?.(false);
    else if (!id && dialog.open) dialog.close();
  }
  addEventListener('popstate', followHistory);
  dialog.addEventListener('close', () => {
    const opener = active.restore();
    active = null;
    document.documentElement.classList.remove('gallery-open');
    if (!history.state?.viewer) return;
    refocus = opener;
    history.back();
  });

  function announce(status, message, error = false) {
    status.classList.toggle('error', error);
    status.textContent = message;
  }

  document.querySelectorAll('.gallery').forEach((gallery) => {
    const stage = gallery.querySelector('.gallery-stage');
    const frame = gallery.querySelector('.gallery-frame');
    const images = gallery.querySelector('.gallery-images');
    const slides = [...images.querySelectorAll('img')];
    const buttons = [...gallery.querySelectorAll('[data-slide]')];
    const hint = stage.querySelector('.shot-hint');
    const caption = gallery.querySelector('.shot-caption');
    const status = gallery.querySelector('.gallery-status');
    const name = gallery.dataset.name;
    let current = 0;
    let requested = 0;
    let request = 0;
    let finishTransition;

    function updateViewer() {
      dialog.querySelector('#viewer-label').textContent = buttons[current].textContent;
      viewerCaption.hidden = !caption;
      viewerCaption.textContent = caption?.textContent ?? '';
      dialog.querySelector('.viewer-count').textContent = `${current + 1} / ${slides.length}`;
      const link = dialog.querySelector('a');
      link.href = stage.href;
      link.textContent = `${stage.href.startsWith('https://github.com/') ? t('在 GitHub 查看', 'View on GitHub') : t('開啟這一頁', 'Open this page')} ↗`;
      startImage(slides[current]);
    }

    function describe() {
      const failed = slides[current].complete && !slides[current].naturalWidth;
      hint.textContent = failed ? t('重新載入', 'Retry') : t('放大查看', 'View larger');
      if (failed) stage.removeAttribute('aria-haspopup');
      else stage.setAttribute('aria-haspopup', 'dialog');
      stage.setAttribute('aria-label', `${hint.textContent} · ${name} · ${buttons[current].textContent}`);
      frame.classList.toggle('unavailable', failed);
      frame.querySelector('.gallery-error').hidden = !failed;
      hint.hidden = failed;
      if (caption) {
        caption.hidden = failed;
        if (failed) stage.removeAttribute('aria-describedby');
        else stage.setAttribute('aria-describedby', caption.id);
      }
      if (failed) {
        announce(status, t('無法載入截圖', 'Screenshot unavailable'));
      }
    }

    async function show(index) {
      requested = (index + slides.length) % slides.length;
      const target = requested;
      const ticket = ++request;
      images.setAttribute('aria-busy', 'true');
      try {
        await prepare(slides[target]);
      } catch {
        if (ticket !== request) return;
        requested = current;
        images.removeAttribute('aria-busy');
        const message = t('截圖暫時無法載入，請再試一次。', 'Screenshot unavailable. Please try again.');
        announce(status, message, !frame.classList.contains('unavailable'));
        if (active === viewer) announce(viewerStatus, message, true);
        return;
      }
      if (ticket !== request) return;
      finishTransition?.();
      const previous = slides[current];
      const next = slides[target];
      next.hidden = false;
      if (target !== current && previous.naturalWidth && !reducedMotion.matches && next.animate) {
        // Keep the old bitmap underneath until the new image is opaque.
        previous.inert = true;
        next.style.zIndex = '1';
        const animation = next.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' });
        const cleanup = () => {
          previous.hidden = true;
          previous.inert = false;
          next.style.zIndex = '';
          animation.cancel();
          finishTransition = null;
        };
        finishTransition = cleanup;
        animation.finished.then(cleanup, () => {});
      } else if (target !== current) {
        previous.hidden = true;
      }
      current = target;
      images.removeAttribute('aria-busy');
      stage.href = next.dataset.url;
      if (next.hasAttribute('data-caption')) caption.textContent = next.dataset.caption;
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)));
      describe();
      const label = buttons[current].textContent;
      const message = t(`第 ${current + 1} 張，共 ${slides.length} 張：${label}`,
        `Screenshot ${current + 1} of ${slides.length}: ${label}`);
      announce(status, message);
      if (active === viewer) {
        updateViewer();
        announce(viewerStatus, message);
      }
    }

    function move(step) { show(requested + step); }
    function navigate(e) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const index = { ArrowLeft: requested - 1, ArrowRight: requested + 1, Home: 0, End: slides.length - 1 }[e.key];
      if (index === undefined) return;
      e.preventDefault();
      show(index);
      if (e.target.matches('[data-slide]')) buttons[requested].focus({ preventScroll: true });
    }

    const viewer = {
      move, navigate,
      restore() {
        // Discard a pending navigation if the viewer closed before it decoded.
        ++request;
        requested = current;
        images.removeAttribute('aria-busy');
        frame.prepend(images);
        // After going back, another project is showing.
        const opener = stage.getClientRects().length ? stage : document.querySelector('.site.open h2');
        opener?.focus({ preventScroll: true });
        return opener;
      }
    };
    stage.addEventListener('click', (e) => {
      if (e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      open(true);
    });
    async function open(record) {
      if (active) return;
      if (frame.classList.contains('unavailable')) return show(current);
      if (!slides[current].naturalWidth) {
        const ticket = request;
        try { await prepare(slides[current]); } catch { return; }
        if (ticket !== request || active || !stage.getClientRects().length) return;
        if (!record && !history.state?.viewer) return; // went back while it loaded
      }
      // Move the decoded stack, leaving its 16:10 frame in the page for stable layout.
      active = viewer;
      viewport.append(images);
      dialog.querySelector('#viewer-title').textContent = name;
      announce(viewerStatus, '');
      updateViewer();
      document.documentElement.classList.add('gallery-open');
      dialog.showModal();
      setZoom(false);
      startImage(slides[current]);
      if (record) {
        const { viewer: _, ...state } = { ...history.state, y: scrollY };
        history.replaceState(state, '');
        history.pushState({ ...state, viewer: gallery.closest('.site').id }, '');
      }
    }
    openers[gallery.closest('.site').id] = open;

    slides[0].addEventListener('error', describe);
    slides[0].addEventListener('load', describe);
    describe();
    buttons.forEach((button, i) => button.addEventListener('click', () => show(i)));
    gallery.addEventListener('keydown', navigate);
    swipe(stage, move);
    gallery.querySelector('.gallery-controls').hidden = false;
    if (nearby) nearby.observe(gallery);
    else preload(gallery);
  });
  followHistory();
})();
