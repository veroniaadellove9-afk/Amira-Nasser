/* =====================================================================
   Amira Nasser — Portfolio
   Modules: nav · reveal · parallax · gallery (+lightbox) · projects · guide
   No dependencies.
   ===================================================================== */
(() => {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = window.matchMedia('(min-width: 901px)');

  /* ---------------------------------------------------------------
     NAV — mobile menu
  ---------------------------------------------------------------- */
  const nav = $('#nav');
  const toggle = $('.nav__toggle', nav);
  const setMenu = (open) => {
    nav.classList.toggle('nav--open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('nav--open')));
  $$('.nav__links a', nav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

  const setActiveLink = (key) => {
    $$('.nav__links a', nav).forEach((a) => {
      if (a.dataset.link === key) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  };

  /* ---------------------------------------------------------------
     REVEAL on scroll
  ---------------------------------------------------------------- */
  const revealEls = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }

  /* ---------------------------------------------------------------
     PARALLAX — subtle, desktop only, uses the `translate` property
     so it never fights the CSS float / spin animations.
  ---------------------------------------------------------------- */
  const parallaxEls = $$('[data-speed]');
  let pxTicking = false;
  const parallax = () => {
    pxTicking = false;
    if (!desktop.matches || reduceMotion.matches) {
      parallaxEls.forEach((el) => { el.style.translate = ''; });
      return;
    }
    const vh = window.innerHeight;
    parallaxEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const off = (r.top + r.height / 2 - vh / 2) * parseFloat(el.dataset.speed);
      el.style.translate = `0 ${off.toFixed(1)}px`;
    });
  };
  const requestParallax = () => { if (!pxTicking) { pxTicking = true; requestAnimationFrame(parallax); } };
  window.addEventListener('scroll', requestParallax, { passive: true });
  window.addEventListener('resize', requestParallax);
  requestParallax();

  /* ---------------------------------------------------------------
     LOVLY LEAF GALLERY — tabs, range cards, lightbox
  ---------------------------------------------------------------- */
  const GAL = window.LOVLY_GALLERY || {};
  const order = ['shampoo', 'oils', 'rosewater', 'mockups'].filter((k) => GAL[k]);
  const countLabel = { shampoo: '4 variants', oils: '8 oils', rosewater: '7 variants', mockups: 'Accessories & gel' };
  const tabsEl = $('#tabs');
  const shotsEl = $('#shots');
  const countEl = $('#tabCount');
  let currentTab = 'all';

  const itemsFor = (id) => (id === 'all' ? order.flatMap((k) => GAL[k].items) : GAL[id].items);

  const shotHTML = (it, i) => `
    <figure class="shot" style="animation-delay:${Math.min(i, 8) * 0.05}s">
      <button type="button" class="zoomable" data-i="${i}" data-zoom="${esc(it.src)}" data-w="${it.w}" data-title="${esc(it.title)}" data-note="${esc(it.note)}" aria-label="Enlarge: ${esc(it.title)}">
        <img src="${esc(it.src)}" width="${it.w}" height="${it.h}" loading="lazy" decoding="async" alt="${esc(it.title)} — ${esc(it.note)}">
      </button>
      <figcaption><b>${esc(it.title)}</b><span>${esc(it.note)}</span></figcaption>
    </figure>`;

  // Two balanced columns: each image goes to whichever column is currently shorter
  // (uses the images' own proportions), so mixed-height boards never leave big gaps.
  const twoCols = window.matchMedia('(min-width: 641px)');
  const renderTab = (id) => {
    currentTab = id;
    const items = itemsFor(id);
    const blurb = id === 'all'
      ? 'Every supplied visual, in order — shampoo, hair oils, rose water and product mockups.'
      : GAL[id].blurb;
    const cols = twoCols.matches ? [[], []] : [[]];
    const heights = cols.map(() => 0);
    items.forEach((it, i) => {
      let c = 0;
      if (cols.length > 1 && heights[1] < heights[0]) c = 1;
      cols[c].push(shotHTML(it, i));
      heights[c] += it.h / it.w + 0.16;
    });
    shotsEl.innerHTML = `<p class="shots-blurb">${esc(blurb)}</p><div class="shots__cols">` +
      cols.map((c) => `<div class="shots__col">${c.join('')}</div>`).join('') + '</div>';
    countEl.textContent = `${items.length} visuals`;
    $$('.tab', tabsEl).forEach((t) => {
      const on = t.dataset.tab === id;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    shotsEl.setAttribute('aria-labelledby', `tab-${id}`);
  };
  twoCols.addEventListener('change', () => { if (tabsEl && shotsEl && order.length) renderTab(currentTab); });

  if (tabsEl && shotsEl && order.length) {
    const defs = [{ id: 'all', label: 'All visuals' }, ...order.map((k) => ({ id: k, label: GAL[k].short }))];
    tabsEl.innerHTML = defs.map((d) =>
      `<button type="button" class="tab" role="tab" id="tab-${d.id}" data-tab="${d.id}" aria-controls="shots" aria-selected="false">${esc(d.label)}</button>`).join('');
    tabsEl.addEventListener('click', (e) => {
      const t = e.target.closest('.tab'); if (t) renderTab(t.dataset.tab);
    });
    tabsEl.addEventListener('keydown', (e) => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
      const tabs = $$('.tab', tabsEl);
      let i = tabs.findIndex((t) => t.dataset.tab === currentTab);
      if (e.key === 'ArrowRight') i = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft') i = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') i = 0;
      if (e.key === 'End') i = tabs.length - 1;
      e.preventDefault();
      renderTab(tabs[i].dataset.tab);
      tabs[i].focus();
    });
    renderTab('shampoo');

    // Product range cards -> open the matching tab
    const cards = $('#rangeCards');
    if (cards) {
      cards.innerHTML = order.map((k) => {
        const it = GAL[k].items[0];
        return `<li class="reveal"><button type="button" class="range-card" data-tab="${k}">
          <img src="${esc(it.src)}" width="${it.w}" height="${it.h}" loading="lazy" decoding="async" alt="${esc(GAL[k].label)} collection overview">
          <span>${esc(GAL[k].label)}<small>${esc(countLabel[k] || '')}</small></span></button></li>`;
      }).join('');
      $$('.reveal', cards).forEach((el, i) => { el.style.setProperty('--d', `${i * 0.06}s`); if (window.IntersectionObserver) { const o = new IntersectionObserver(([en]) => { if (en.isIntersecting) { el.classList.add('in'); o.disconnect(); } }, { threshold: .1 }); o.observe(el); } else el.classList.add('in'); });
      cards.addEventListener('click', (e) => {
        const b = e.target.closest('.range-card'); if (!b) return;
        renderTab(b.dataset.tab);
        $('#packaging').scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
      });
    }
  }


  /* ---- Extra case studies (data.js -> window.CASE_STUDIES): tabbed galleries ---- */
  const CS = window.CASE_STUDIES || {};
  const csRenders = [];
  $$('[data-case]').forEach((sec) => {
    const data = CS[sec.dataset.case]; if (!data) return;
    const keys = Object.keys(data.groups);
    const tabs = $('.tabs', sec), shots = $('.shots', sec), count = $('.tabs__count', sec);
    const itemsOf = (id) => (id === 'all' ? keys.flatMap((k) => data.groups[k].items) : data.groups[id].items);
    let cur = 'all';
    const render = (id) => {
      cur = id;
      const items = itemsOf(id);
      const blurb = id === 'all' ? 'Every visual from this project, in order.' : data.groups[id].blurb;
      const cols = twoCols.matches ? [[], []] : [[]];
      const hs = cols.map(() => 0);
      items.forEach((it, i) => {
        let c = 0; if (cols.length > 1 && hs[1] < hs[0]) c = 1;
        cols[c].push(shotHTML(it, i)); hs[c] += it.h / it.w + 0.16;
      });
      shots.innerHTML = `<p class="shots-blurb">${esc(blurb)}</p><div class="shots__cols">` +
        cols.map((c) => `<div class="shots__col">${c.join('')}</div>`).join('') + '</div>';
      count.textContent = `${items.length} visuals`;
      $$('.tab', tabs).forEach((t) => { const on = t.dataset.tab === id; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      shots.setAttribute('aria-labelledby', `tab-${sec.dataset.case}-${id}`);
    };
    const defs = [{ id: 'all', label: 'All visuals' }, ...keys.map((k) => ({ id: k, label: data.groups[k].label }))];
    tabs.innerHTML = defs.map((d) => `<button type="button" class="tab" role="tab" id="tab-${sec.dataset.case}-${d.id}" data-tab="${d.id}" aria-selected="false">${esc(d.label)}</button>`).join('');
    tabs.addEventListener('click', (e) => { const t = e.target.closest('.tab'); if (t) render(t.dataset.tab); });
    tabs.addEventListener('keydown', (e) => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(e.key)) return;
      const all = $$('.tab', tabs); let i = all.findIndex((t) => t.dataset.tab === cur);
      if (e.key === 'ArrowRight') i = (i + 1) % all.length;
      if (e.key === 'ArrowLeft') i = (i - 1 + all.length) % all.length;
      if (e.key === 'Home') i = 0;
      if (e.key === 'End') i = all.length - 1;
      e.preventDefault(); render(all[i].dataset.tab); all[i].focus();
    });
    csRenders.push(() => render(cur));
    render('all');
  });
  twoCols.addEventListener('change', () => csRenders.forEach((f) => f()));

  /* ---- Lightbox ---- */
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCaption');
  let lbList = [], lbIndex = 0, lbOpener = null;

  const lbShow = (i) => {
    lbIndex = (i + lbList.length) % lbList.length;
    const b = lbList[lbIndex];
    const w = parseInt(b.dataset.w, 10) || 1000;
    const width = Math.min(window.innerWidth - 48, w * 2);
    lbImg.src = b.dataset.zoom;
    lbImg.style.width = width + 'px';
    lbImg.alt = `${b.dataset.title} — ${b.dataset.note || ''}`;
    lbCap.textContent = b.dataset.title + (lbList.length > 1 ? `  (${lbIndex + 1} / ${lbList.length})` : '');
    $('.lightbox__stage', lb).scrollTop = 0;
    $('#lbPrev').hidden = $('#lbNext').hidden = lbList.length < 2;
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.zoomable'); if (!b || !lb) return;
    lbOpener = b;
    const grp = b.closest('.shots');
    lbList = grp ? $$('.zoomable', grp).sort((x, y) => x.dataset.i - y.dataset.i) : [b];
    lbShow(lbList.indexOf(b));
    if (!lb.open) lb.showModal();
  });
  if (lb) {
    $('#lbClose').addEventListener('click', () => lb.close());
    $('#lbPrev').addEventListener('click', () => lbShow(lbIndex - 1));
    $('#lbNext').addEventListener('click', () => lbShow(lbIndex + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
    lb.addEventListener('close', () => { if (lbOpener) lbOpener.focus({ preventScroll: true }); });
    lb.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' && lbList.length > 1) lbShow(lbIndex + 1);
      if (e.key === 'ArrowLeft' && lbList.length > 1) lbShow(lbIndex - 1);
    });
  }

  /* ---------------------------------------------------------------
     MORE PROJECTS — rendered from data (LOVLY Leaf first, then
     anything pushed onto window.EXTRA_PROJECTS)
  ---------------------------------------------------------------- */
  const moreGrid = $('#moreGrid');
  if (moreGrid) {
    const list = Array.isArray(window.EXTRA_PROJECTS) ? window.EXTRA_PROJECTS : [];
    moreGrid.hidden = list.length === 0;
    moreGrid.innerHTML = list.map((p, i) => {
      const ext = /^https?:/i.test(p.href || '');
      return `<a class="pcard reveal" style="--d:${i * 0.06}s" href="${esc(p.href || '#')}"${ext ? ' target="_blank" rel="noopener noreferrer"' : ''}>
        <img src="${esc(p.cover)}" width="${p.width || 1400}" height="${p.height || 1000}" loading="lazy" decoding="async" alt="${esc(p.coverAlt || p.title)}">
        <span class="pcard__body"><span><h3>${esc(p.title)}</h3><p>${esc(p.category || '')}</p></span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg></span></a>`;
    }).join('');
    $('#moreLayout').classList.add('is-many');
    if (window.IntersectionObserver) {
      const o = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); o.unobserve(en.target); } }), { threshold: .1 });
      $$('.reveal', moreGrid).forEach((el) => o.observe(el));
    } else $$('.reveal', moreGrid).forEach((el) => el.classList.add('in'));
  }

  /* ---------------------------------------------------------------
     PROJECT INDEX — category filters + click-to-open case studies
     (data: window.PROJECT_INDEX in js/data.js)
  ---------------------------------------------------------------- */
  const projGrid = $('#projGrid');
  if (projGrid) {
    const projects = Array.isArray(window.PROJECT_INDEX) ? window.PROJECT_INDEX : [];
    const cats = [...new Set(projects.flatMap((p) => p.categories))];
    const filters = $('#projFilters'), countEl = $('#projCount');
    const smooth = () => (reduceMotion.matches ? 'auto' : 'smooth');

    // one row per project: [clickable header] + [its case study directly underneath]
    projGrid.innerHTML = projects.map((p, i) => `
      <div class="prow" data-row="${esc(p.id)}" data-cats="${esc(p.categories.join('|'))}" data-section data-nav="projects" data-guide="peek"
           data-pose="tablet" data-msg="Tap a project to open it!">
        <button type="button" class="prow__head" aria-expanded="false" aria-controls="${esc(p.id)}">
          <img src="${esc(p.cover)}" width="${p.width}" height="${p.height}" loading="lazy" decoding="async" alt="${esc(p.coverAlt)}">
          <span class="prow__shade" aria-hidden="true"></span>
          <span class="prow__main">
            <span class="prow__n">Project ${String(i + 1).padStart(2, '0')} &middot; ${esc(p.sector)}</span>
            <h3>${esc(p.title)}</h3>
            <ul class="prow__tags" role="list">${p.categories.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
          </span>
          <span class="prow__cta"><span class="prow__ctaText" data-open-text="Close project" data-closed-text="View case study"></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span>
        </button>
      </div>`).join('');
    // slot each case study under its header
    $$('[data-project]').forEach((s) => { const row = $(`.prow[data-row="${s.id}"]`, projGrid); if (row) row.appendChild(s); });
    const rows = $$('.prow', projGrid);
    $$('.prow__ctaText', projGrid).forEach((t) => { t.textContent = t.dataset.closedText; });

    filters.innerHTML = ['All', ...cats].map((c) => {
      const n = c === 'All' ? projects.length : projects.filter((p) => p.categories.includes(c)).length;
      return `<button type="button" class="chip" data-cat="${esc(c)}" aria-pressed="${c === 'All'}">${esc(c)}<small>${n}</small></button>`;
    }).join('');
    const applyFilter = (cat) => {
      let shown = 0;
      rows.forEach((r) => { const on = cat === 'All' || r.dataset.cats.split('|').includes(cat); r.hidden = !on; if (on) shown++; });
      $$('.chip', filters).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === cat)));
      countEl.textContent = `${shown} ${shown === 1 ? 'project' : 'projects'}` + (cat === 'All' ? '' : ` · ${cat}`);
    };
    filters.addEventListener('click', (e) => { const b = e.target.closest('.chip'); if (b) applyFilter(b.dataset.cat); });
    applyFilter('All');

    const setOpen = (row, open) => {
      const cs = $('[data-project]', row), head = $('.prow__head', row); if (!cs) return;
      cs.hidden = !open; head.setAttribute('aria-expanded', String(open));
      const t = $('.prow__ctaText', head); if (t) t.textContent = open ? t.dataset.openText : t.dataset.closedText;
      if (open) $$('.reveal', cs).forEach((el) => el.classList.add('in'));
    };
    const rowOf = (id) => rows.find((r) => r.dataset.row === id);
    const toHead = (row) => requestAnimationFrame(() => row.scrollIntoView({ behavior: smooth(), block: 'start' }));

    projGrid.addEventListener('click', (e) => {
      const head = e.target.closest('.prow__head'); if (!head) return;
      const row = head.closest('.prow'), open = head.getAttribute('aria-expanded') !== 'true';
      setOpen(row, open);
      if (open) history.replaceState(null, '', '#' + row.dataset.row);
    });

    // "Close project" at the top and bottom of every case study
    const closeBtn = '<button type="button" class="cs-back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 15l-6-6-6 6"/></svg>Close project</button>';
    $$('[data-project]').forEach((s) => {
      s.insertAdjacentHTML('afterbegin', `<div class="cs-bar"><div class="wrap">${closeBtn}</div></div>`);
      const out = $('.lv-outro', s); if (out) out.insertAdjacentHTML('beforeend', closeBtn);
    });
    document.addEventListener('click', (e) => {
      const cb = e.target.closest('.cs-back');
      if (cb) { const row = cb.closest('.prow'); setOpen(row, false); toHead(row); return; }
      const a = e.target.closest('a[href^="#"]'); if (!a) return;
      const row = rowOf(a.getAttribute('href').slice(1));
      if (row) { e.preventDefault(); setOpen(row, true); toHead(row); history.replaceState(null, '', '#' + row.dataset.row); }
    });
    const fromHash = () => { const row = rowOf(location.hash.slice(1)); if (row) { setOpen(row, true); toHead(row); } };
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }

  /* ---------------------------------------------------------------
     AVATAR GUIDE
     - one fixed character, four poses (crossfaded, never altered)
     - docks beside content on desktop, peeks from the edge on mobile
     - section changes -> pose + speech bubble
     - hover / focus / tap on [data-avatar] links -> reaction
  ---------------------------------------------------------------- */
  const guide = $('#guide');
  const avatar = $('#guideAvatar');
  const bubble = $('#guideBubble');
  const closeBtn = $('#guideClose');
  const showBtn = $('#guideShow');
  const poseImgs = $$('img[data-pose]', guide);
  const sections = $$('[data-section]');

  const REACT = {
    behance:  { pose: 'tablet',   msg: 'Want to see more of my creative work? Find it here!' },
    linkedin: { pose: 'laptop',   msg: "Let's connect and exchange ideas on LinkedIn!" },
    contact:  { pose: 'swatches', msg: "Got a project in mind? Let's make it happen!" }
  };

  let active = null, override = null, cur = null;
  let running = false, settleUntil = 0, hideTimer = 0, sayTimer = 0, touchTimer = 0;
  let pose = '', side = 'right', hidden = false;

  try { hidden = sessionStorage.getItem('guideHidden') === '1'; } catch (_) { /* storage unavailable */ }
  const applyHidden = () => {
    guide.classList.toggle('is-hidden', hidden);
    showBtn.hidden = !hidden;
  };
  applyHidden();

  const setPose = (name) => {
    if (name === pose) return;
    pose = name;
    poseImgs.forEach((im) => im.classList.toggle('on', im.dataset.pose === name));
    if (!reduceMotion.matches) {
      avatar.classList.remove('hop'); void avatar.offsetWidth; avatar.classList.add('hop');
    }
  };

  const setSide = (s) => {
    if (s === side) return;
    side = s;
    bubble.classList.toggle('b-right', s === 'right');
    bubble.classList.toggle('b-left', s === 'left');
  };

  const say = (msg, sticky = false) => {
    clearTimeout(hideTimer);
    bubble.textContent = msg;
    bubble.classList.add('on');
    if (!sticky) hideTimer = setTimeout(() => bubble.classList.remove('on'), desktop.matches ? 6000 : 4500);
  };
  const hideBubble = (delay = 0) => { clearTimeout(hideTimer); hideTimer = setTimeout(() => bubble.classList.remove('on'), delay); };

  const findActive = () => {
    const line = window.innerHeight * 0.45;
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) return s;
    }
    return active || sections[0];
  };

  const target = (sec) => {
    const vw = window.innerWidth, vh = window.innerHeight, g = guide.offsetWidth;
    if (!desktop.matches) return { x: vw - g * 0.8 - 4, y: vh - g * 0.92 };           // peek from the corner
    if (sec && sec.dataset.guide === 'peek') return { x: vw - g * 0.6, y: vh - g + 6 }; // gallery: stay out of the way
    const dock = sec && $('.dock', sec);
    if (dock) {
      const r = dock.getBoundingClientRect();
      if (r.bottom > g + 170 && r.bottom < vh + g * 0.5) {
        return {
          x: clamp(r.left + r.width / 2 - g / 2, 8, vw - g - 8),
          y: Math.max(170, Math.min(r.bottom - g, vh - g - 8))
        };
      }
    }
    return { x: vw - g - 18, y: vh - g - 12 };
  };

  const onSection = (sec) => {
    setActiveLink(sec.dataset.nav);
    if (override) return;
    setPose(sec.dataset.pose);
    clearTimeout(sayTimer);
    sayTimer = setTimeout(() => { if (!override && active === sec) say(sec.dataset.msg); }, 380);
  };

  const tick = () => {
    running = false;
    if (hidden || !sections.length) return;
    const sec = findActive();
    if (sec !== active) { active = sec; settleUntil = performance.now() + 1600; onSection(sec); }

    const t = target(active);
    if (!cur) cur = { x: t.x, y: t.y + 80 };
    const k = reduceMotion.matches ? 1 : 0.15;
    cur.x += (t.x - cur.x) * k;
    cur.y += (t.y - cur.y) * k;
    guide.style.transform = `translate3d(${cur.x.toFixed(1)}px,${cur.y.toFixed(1)}px,0)`;
    setSide(cur.x + guide.offsetWidth / 2 < window.innerWidth / 2 ? 'right' : 'left');

    if (Math.abs(t.x - cur.x) > 0.4 || Math.abs(t.y - cur.y) > 0.4 || performance.now() < settleUntil) schedule();
  };
  const schedule = () => { if (!running) { running = true; requestAnimationFrame(tick); } };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);

  /* reactions */
  const react = (key) => {
    const r = REACT[key]; if (!r) return;
    override = r;
    clearTimeout(sayTimer);
    setPose(r.pose);
    say(r.msg, true);
  };
  const unreact = () => {
    if (!override) return;
    override = null;
    if (active) setPose(active.dataset.pose);
    hideBubble(1400);
  };

  $$('[data-avatar]').forEach((el) => {
    const key = el.dataset.avatar;
    el.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') { react(key); clearTimeout(touchTimer); touchTimer = setTimeout(unreact, 4000); }
      else react(key);
    });
    el.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') unreact(); });
    el.addEventListener('focus', () => react(key));
    el.addEventListener('blur', unreact);
  });

  /* tapping the avatar repeats the current tip */
  avatar.addEventListener('click', () => {
    if (override) return;
    if (active) say(active.dataset.msg);
    if (!reduceMotion.matches) { avatar.classList.remove('hop'); void avatar.offsetWidth; avatar.classList.add('hop'); }
  });

  closeBtn.addEventListener('click', () => {
    hidden = true; try { sessionStorage.setItem('guideHidden', '1'); } catch (_) {}
    applyHidden(); showBtn.focus();
  });
  showBtn.addEventListener('click', () => {
    hidden = false; try { sessionStorage.removeItem('guideHidden'); } catch (_) {}
    applyHidden(); cur = null; active = null; pose = ''; schedule(); avatar.focus();
  });

  // first appearance: a beat after load so the entrance is noticed
  window.addEventListener('load', () => setTimeout(schedule, 500));
  if (document.readyState === 'complete') setTimeout(schedule, 500);
})();
