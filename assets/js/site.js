/* ==========================================================================
   Batal — site.js
   Cena "Do totem à sua mesa", entrada da página, revelações, cardápio,
   galeria, horário ao vivo, navegação e gaveta.
   ========================================================================== */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const RM = window.matchMedia('(prefers-reduced-motion: reduce)');
  const FINE = window.matchMedia('(hover: hover) and (pointer: fine)');
  const G = window.gsap;
  const ST = window.ScrollTrigger;
  const reduced = () => RM.matches;

  /* ---------- Mola (stiffness 260, damping 18, massa 1) ---------- */
  const SPRING_T = 0.9;
  const spring = (() => {
    const k = 260, c = 18, m = 1, w0 = Math.sqrt(k / m), z = c / (2 * Math.sqrt(k * m)), wd = w0 * Math.sqrt(1 - z * z);
    return (p) => {
      if (p >= 1) return 1;
      const t = p * SPRING_T;
      return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + (z * w0 / wd) * Math.sin(wd * t));
    };
  })();

  /* ---------- WhatsApp com mensagem dizendo de onde veio ---------- */
  const WA = '5519992379599';
  const WA_MSG = 'Olá! Vim pelo site do Batal e queria fazer um pedido.';
  const waHref = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg || WA_MSG)}`;
  $$('[data-wa]').forEach((a) => { a.href = waHref(a.dataset.wa); });

  /* ---------- Ano ---------- */
  $$('[data-year]').forEach((el) => { el.textContent = String(new Date().getFullYear()); });

  /* ---------- Horário ao vivo (America/Sao_Paulo) ---------- */
  const SCHEDULE = { 1: [[660, 840], [1020, 1260]], 2: [[660, 840], [1020, 1260]], 3: [[660, 840], [1020, 1260]], 4: [[660, 840], [1020, 1260]], 5: [[660, 840], [1020, 1260]], 6: [[660, 840], [1020, 1260]], 0: [] };
  const DAYS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const hh = (min) => { const h = Math.floor(min / 60), m = min % 60; return m ? `${h}h${String(m).padStart(2, '0')}` : `${h}h`; };
  function spNow() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t).value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    return { day, min: Number(get('hour')) * 60 + Number(get('minute')) };
  }
  function openStatus() {
    const { day, min } = spNow();
    const today = SCHEDULE[day];
    for (const [a, b] of today) if (min >= a && min < b) return { open: true, text: `Aberto agora · fecha às ${hh(b)}`, day };
    const next = today.find(([a]) => min < a);
    if (next) return { open: false, text: `Fechado agora · abre hoje às ${hh(next[0])}`, day };
    for (let i = 1; i <= 7; i++) {
      const d = (day + i) % 7;
      if (SCHEDULE[d].length) return { open: false, text: `Fechado agora · abre ${i === 1 ? 'amanhã' : DAYS[d]} às ${hh(SCHEDULE[d][0][0])}`, day };
    }
    return { open: false, text: 'Fechado agora', day };
  }
  function paintStatus() {
    const s = openStatus();
    $$('[data-open-status]').forEach((el) => {
      el.textContent = s.text;
      el.classList.toggle('is-open-now', s.open);
      el.classList.toggle('is-closed-now', !s.open);
    });
    $$('[data-hours-row]').forEach((tr) => {
      const days = tr.dataset.hoursRow === '0' ? [0] : [1, 2, 3, 4, 5, 6];
      tr.classList.toggle('is-today', days.includes(s.day));
    });
  }
  paintStatus();
  setInterval(paintStatus, 30000);

  /* ---------- Cabeçalho ---------- */
  const header = $('[data-header]');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* indicador do item ativo, deslizando com mola */
  const navLinks = $$('[data-nav-link]');
  const ind = $('[data-nav-ind]');
  let activeLink = null;
  function placeInd() {
    if (!ind) return;
    if (!activeLink || getComputedStyle(activeLink).display === 'none') { ind.style.opacity = '0'; return; }
    const x = activeLink.offsetLeft + 12, w = Math.max(activeLink.offsetWidth - 24, 10);
    ind.style.transform = `translateX(${x}px) scaleX(${w / 100})`;
    ind.style.opacity = '1';
  }
  const sections = navLinks.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const vis = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => vis.set(e.target.id, e.isIntersecting));
      const current = sections.find((s) => vis.get(s.id));
      activeLink = current ? navLinks.find((a) => a.getAttribute('href') === `#${current.id}`) : null;
      navLinks.forEach((a) => a.classList.toggle('is-active', a === activeLink));
      navLinks.forEach((a) => (a === activeLink ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current')));
      placeInd();
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach((s) => io.observe(s));
  }
  window.addEventListener('resize', placeInd);

  /* ---------- Gaveta (celular) ---------- */
  const drawer = $('[data-drawer]');
  const openBtn = $('[data-drawer-open]');
  let lastFocus = null;
  function openDrawer() {
    lastFocus = document.activeElement;
    drawer.hidden = false;
    openBtn.setAttribute('aria-expanded', 'true');
    requestAnimationFrame(() => requestAnimationFrame(() => drawer.classList.add('is-open')));
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('.drawer-list a', drawer).focus(), 60);
  }
  function closeDrawer(restore = true) {
    drawer.classList.remove('is-open');
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    setTimeout(() => { drawer.hidden = true; }, reduced() ? 0 : 420);
    if (restore && lastFocus) lastFocus.focus();
  }
  openBtn.addEventListener('click', openDrawer);
  $$('[data-drawer-close]', drawer).forEach((b) => b.addEventListener('click', () => closeDrawer()));
  $$('[data-drawer-link]', drawer).forEach((a) => a.addEventListener('click', () => closeDrawer(false)));
  drawer.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); closeDrawer(); }
    if (e.key === 'Tab') {
      const f = $$('a, button', drawer).filter((el) => el.offsetParent !== null);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- WhatsApp flutuante: aparece depois do herói ---------- */
  const waFloat = $('[data-wa-float]');
  const hero = $('#inicio');
  if (waFloat && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => waFloat.classList.toggle('is-visible', !e.isIntersecting), { rootMargin: '0px 0px -30% 0px' }).observe(hero);
  }

  /* ---------- Vídeos que tocam só quando visíveis ---------- */
  $$('[data-autoplay-inview]').forEach((v) => {
    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
    }, { threshold: 0.35 }).observe(v);
  });


  /* ---------- Vídeo de fundo do herói ---------- */
  const heroVid = $('[data-hero-video]');
  const heroControl = $('[data-hero-video-control]');
  if (heroVid && heroControl) {
    heroVid.muted = true;

    const syncControl = () => {
      heroControl.textContent = heroVid.paused ? 'Reproduzir v?deo' : 'Pausar v?deo';
    };
    const playHero = () => heroVid.play().then(syncControl, syncControl);
    const syncMotion = () => {
      if (reduced()) heroVid.pause();
      else playHero();
    };

    heroVid.addEventListener('playing', syncControl);
    heroVid.addEventListener('pause', syncControl);
    heroControl.addEventListener('click', () => {
      if (heroVid.paused) {
        if (heroVid.error) heroVid.load();
        playHero();
      } else {
        heroVid.pause();
      }
    });

    heroControl.hidden = false;
    syncControl();
    syncMotion();
    if (RM.addEventListener) RM.addEventListener('change', syncMotion);
  }

  /* ---------- Cardápio: pílulas que filtram ---------- */
  const pills = $$('[data-filter]');
  const dishes = $$('[data-dishes] .dish');
  let filtering = false;
  function selectFilter(pill, focus) {
    if (filtering || pill.getAttribute('aria-selected') === 'true') return;
    const key = pill.dataset.filter;
    pills.forEach((p) => { const on = p === pill; p.setAttribute('aria-selected', String(on)); p.tabIndex = on ? 0 : -1; });
    if (focus) pill.focus();
    const out = dishes.filter((d) => !d.hidden);
    const inn = dishes.filter((d) => d.dataset.origin.split(" ").includes(key));
    if (!G) { out.forEach((d) => { d.hidden = true; }); inn.forEach((d) => { d.hidden = false; }); return; }
    filtering = true;
    G.to(out, {
      opacity: 0, y: 12, duration: reduced() ? 0.12 : 0.2, ease: 'power2.in', stagger: 0.02,
      onComplete() {
        out.forEach((d) => { d.hidden = true; G.set(d, { clearProps: 'opacity,transform' }); });
        inn.forEach((d) => { d.hidden = false; });
        G.fromTo(inn, { opacity: 0, y: reduced() ? 10 : 28 }, {
          opacity: 1, y: 0, duration: reduced() ? 0.4 : SPRING_T, ease: reduced() ? 'power4.out' : spring,
          stagger: reduced() ? 0.03 : 0.06, clearProps: 'transform',
          onComplete() { filtering = false; if (ST) ST.refresh(); }
        });
      }
    });
  }
  pills.forEach((p, i) => {
    p.tabIndex = p.getAttribute('aria-selected') === 'true' ? 0 : -1;
    p.addEventListener('click', () => selectFilter(p, false));
    p.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      selectFilter(pills[(i + d + pills.length) % pills.length], true);
    });
  });

  /* ---------- Galeria em tela cheia (gesto + teclado) ---------- */
  const lb = $('[data-lightbox]');
  const lbImg = $('[data-lb-img]');
  const lbCount = $('[data-lb-count]');
  const lbCap = $('[data-lb-cap]');
  const shots = $$('[data-lb]').map((b) => { const im = $('img', b); return { src: im.getAttribute('src'), alt: im.alt, btn: b }; });
  let lbIndex = 0, lbOpener = null;
  function showShot(i, dir) {
    lbIndex = (i + shots.length) % shots.length;
    const s = shots[lbIndex];
    lbImg.src = s.src; lbImg.alt = s.alt; lbCap.textContent = s.alt;
    lbCount.textContent = `${lbIndex + 1} / ${shots.length}`;
    if (G) G.fromTo(lbImg, { opacity: 0, x: dir * (reduced() ? 0 : 48), scale: dir ? 1 : 0.96 }, { opacity: 1, x: 0, scale: 1, duration: reduced() ? 0.3 : SPRING_T, ease: reduced() ? 'power2.out' : spring });
  }
  if (lb && shots.length && typeof lb.showModal === 'function') {
    shots.forEach((s, i) => s.btn.addEventListener('click', () => { lbOpener = s.btn; lb.showModal(); showShot(i, 0); }));
    $('[data-lb-close]').addEventListener('click', () => lb.close());
    $('[data-lb-prev]').addEventListener('click', () => showShot(lbIndex - 1, -1));
    $('[data-lb-next]').addEventListener('click', () => showShot(lbIndex + 1, 1));
    lb.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); showShot(lbIndex + 1, 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); showShot(lbIndex - 1, -1); }
    });
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.matches('[data-lb-stage]')) lb.close(); });
    lb.addEventListener('close', () => { if (lbOpener) lbOpener.focus(); });
    let sx = null, sy = null;
    const stage = $('[data-lb-stage]');
    stage.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
    stage.addEventListener('pointerup', (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) showShot(lbIndex + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
      sx = sy = null;
    });
  }

  /* ======================================================================
     MONTE O SEU — escolhe o prato e o recheio; muda a informação na tela
     (demonstração: sem preços, conforme o cardápio oficial)
     ====================================================================== */
  const monte = $('[data-monte]');
  const ALL = ['frango', 'kafta', 'pernil', 'falafel', 'carne'];
  const MD = {
    esfiha: { name: 'Esfiha', origin: 'Líbano', t1: 'Aberta,', t2: 'do forno.', lead: 'Massa caseira de receita libanesa, aberta e assada na hora.', fills: ['carne', 'frango', 'pernil'], def: 'carne', base: 'Massa da casa, receita libanesa, aberta.', prep: 'Assada no forno, na hora.', serve: 'Por unidade. Também em combos para dividir.', img: { carne: 'cut-esfiha-carne', frango: 'cut-esfiha-frango', pernil: 'cut-esfiha-pernil' } },
    lanche: { name: 'Lanche', origin: 'Estados Unidos · Líbano', t1: 'Na chapa,', t2: 'do seu jeito.', lead: 'No pão de hambúrguer ou no pão libanês da casa.', fills: ALL, def: 'pernil', base: 'Alface, tomate, cebola roxa, picles artesanal e molho especial.', prep: 'Na chapa, montado na hora.', serve: '1 pessoa. Também em combo com fritas e bebida.', img: 'cut-lanche' },
    beirute: { name: 'Beirute', origin: 'Líbano', t1: 'Crocante,', t2: 'derretendo.', lead: 'Pão libanês feito à mão, recheado e assado no forno.', fills: ALL, def: 'kafta', base: 'Queijo, tomate e especiarias no pão libanês.', prep: 'Assado no forno.', serve: '1 pessoa com fome, ou 2 com apetite moderado.', img: 'cut-beirute' },
    shawarma: { name: 'Shawarma', origin: 'Líbano', t1: 'Enrolado', t2: 'na hora.', lead: 'Pão árabe, mix de saladas e molho de zaatar. Tudo preparado à mão.', fills: ALL, def: 'kafta', base: 'Pão árabe, mix de saladas, tomate e molho de zaatar.', prep: 'Enrolado na mão, na hora.', serve: '1 pessoa.', img: 'cut-shawarma' },
  };
  const MF = {
    frango: { label: 'Frango', of: { esfiha: 'de Frango BBQ', lanche: 'de Frango Desfiado', def: 'de Frango' }, d: { def: 'Frango desfiado com especiarias.', esfiha: 'Frango com molho barbecue pepper, levemente picante.', lanche: 'Frango desfiado com molho barbecue pepper.' } },
    kafta: { label: 'Kafta', of: { def: 'de Kafta' }, d: { def: 'Kafta bovina temperada com especiarias, feita na casa.', lanche: 'Burguer de kafta libanesa de 150g, feito na casa.' } },
    pernil: { label: 'Pernil', of: { esfiha: 'de Pernil BBQ', shawarma: 'de Pernil BBQ', beirute: 'de Pernil BBQ', def: 'de Pernil' }, d: { def: 'Pernil defumado com molho barbecue pepper.', esfiha: 'Pernil com o molho barbecue pepper da casa.', lanche: 'Pernil com molho americano, feito na chapa.' } },
    falafel: { label: 'Falafel', veg: true, of: { def: 'de Falafel' }, d: { def: 'Falafel de grão de bico e especiarias árabes.', lanche: 'Burguer de falafel de grão de bico, 150g.' } },
    carne: { label: 'Carne fatiada', short: { esfiha: 'Carne' }, of: { esfiha: 'de Carne', lanche: 'de Bife em Tiras', def: 'de Carne Fatiada' }, d: { def: 'Carne bovina fatiada artesanal.', esfiha: 'Carne bovina de primeira, sem encher de cebola para fazer volume.', lanche: 'Bife em tiras, feito no fogo.' } },
  };
  const ORDER = ['esfiha', 'lanche', 'beirute', 'shawarma'];
  const pick = (o, k) => o[k] || o.def;
  const mName = (d, f) => `${MD[d].name} ${pick(MF[f].of, d)}`;
  const mImg = (d, f) => `assets/img/${typeof MD[d].img === 'string' ? MD[d].img : MD[d].img[f]}.webp`;

  if (monte) {
    const dishBtns = $$('[data-mdish]', monte);
    const fillBtns = $$('[data-mfill]', monte);
    const prod = $('[data-m-prod]', monte);
    const tilt = $('[data-m-tilt]', monte);
    const img = $('[data-m-img]', monte);
    const kicker = $('[data-m-kicker]', monte);
    const t1 = $('[data-m-t1]', monte), t2 = $('[data-m-t2]', monte);
    const lead = $('[data-m-lead]', monte);
    const fillName = $('[data-m-fill]', monte);
    const facts = $$('[data-m-fact]', monte);
    const carneLbl = $('[data-m-carne]', monte);
    const wa = $('[data-m-wa]', monte), cta = $('[data-m-cta]', monte);
    const next = $('[data-m-next]', monte), nextImg = $('[data-m-next-img]', monte), nextName = $('[data-m-next-name]', monte);
    const live = $('[data-m-live]', monte);
    let st = { dish: 'shawarma', fill: 'kafta' };
    let busy = null;
    const rmm = () => reduced();
    const SPR = () => (rmm() ? { duration: 0.4, ease: 'power4.out' } : { duration: SPRING_T, ease: spring });

    // pré-carrega os recortes
    ORDER.forEach((d) => { const o = MD[d].img; (typeof o === 'string' ? [o] : Object.values(o)).forEach((n) => { const i = new Image(); i.src = `assets/img/${n}.webp`; }); });

    /* troca de texto pela máscara: o antigo sobe e sai, o novo sobe por baixo */
    function maskSwap(el, text, delay = 0) {
      if (el.textContent === text) return;
      if (!G) { el.textContent = text; return; }
      G.timeline({ delay })
        .to(el, { yPercent: -110, duration: rmm() ? 0.18 : 0.26, ease: 'power2.in' })
        .add(() => { el.textContent = text; })
        .fromTo(el, { yPercent: 110 }, { yPercent: 0, duration: rmm() ? 0.35 : 0.6, ease: 'power4.out' });
    }
    function fadeSwap(el, html, delay = 0) {
      if (el.innerHTML === html) return;
      if (!G) { el.innerHTML = html; return; }
      G.timeline({ delay })
        .to(el, { opacity: 0, y: -8, duration: 0.18, ease: 'power2.in' })
        .add(() => { el.innerHTML = html; })
        .fromTo(el, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: rmm() ? 0.3 : 0.55, ease: 'power3.out' });
    }
    function paintText(animate) {
      const d = MD[st.dish], f = MF[st.fill], name = mName(st.dish, st.fill);
      const vals = {
        fill: pick(f.d, st.dish) + (f.veg ? ' <span class="veg">Vegetariano.</span>' : ''),
        base: d.base, prep: d.prep, serve: d.serve,
      };
      const label = (f.short && f.short[st.dish]) || f.label;
      if (animate) {
        maskSwap(fillName, label);
        facts.forEach((el, i) => fadeSwap(el, vals[el.dataset.mFact], 0.05 + i * 0.06));
      } else {
        fillName.textContent = label;
        facts.forEach((el) => { el.innerHTML = vals[el.dataset.mFact]; });
      }
      cta.textContent = `Pedir ${name}`;
      wa.href = waHref(`Olá! Vim pelo site do Batal e queria pedir: ${name}.`);
      live.textContent = `${name}. ${vals.fill.replace(/<[^>]+>/g, '')} ${d.prep}`;
    }
    function paintFills() {
      const ok = MD[st.dish].fills;
      fillBtns.forEach((b) => {
        const can = ok.includes(b.dataset.mfill);
        b.disabled = !can;
        b.title = can ? '' : `${MD[st.dish].name} não tem esse recheio no cardápio`;
        b.setAttribute('aria-checked', String(b.dataset.mfill === st.fill));
        b.tabIndex = b.dataset.mfill === st.fill ? 0 : -1;
      });
      carneLbl.textContent = st.dish === 'esfiha' ? 'Carne' : 'Carne fatiada';
    }
    function paintNext() {
      const n = ORDER[(ORDER.indexOf(st.dish) + 1) % ORDER.length];
      nextName.textContent = MD[n].name;
      nextImg.src = mImg(n, MD[n].def);
      next.setAttribute('aria-label', `Próximo prato: ${MD[n].name}`);
    }

    /* prato: sai para um lado, o novo entra do outro com mola */
    function setDish(d, dir = 1) {
      if (d === st.dish && !busy) return;
      const prev = st.dish; st.dish = d;
      if (!MD[d].fills.includes(st.fill)) st.fill = MD[d].def;
      dishBtns.forEach((b) => { const on = b.dataset.mdish === d; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
      paintFills(); paintNext();
      const D = MD[d];
      if (!G) { img.src = mImg(d, st.fill); kicker.textContent = `${D.origin} · ${D.name}`; t1.textContent = D.t1; t2.textContent = D.t2; lead.textContent = D.lead; paintText(false); return; }
      if (busy) busy.kill();
      const out = rmm() ? 0 : 160 * dir;
      busy = G.timeline();
      busy.to(prod, { x: -out, rotation: rmm() ? 0 : -22 * dir, opacity: 0, scale: 0.86, duration: rmm() ? 0.2 : 0.38, ease: 'power2.in' })
        .add(() => { img.src = mImg(d, st.fill); })
        .fromTo(prod, { x: out, rotation: rmm() ? 0 : 26 * dir, opacity: 0, scale: 0.9 }, { x: 0, rotation: 0, opacity: 1, scale: 1, ...SPR() });
      maskSwap(t1, D.t1); maskSwap(t2, D.t2, 0.06);
      fadeSwap(kicker, `${D.origin} · ${D.name}`);
      fadeSwap(lead, D.lead, 0.08);
      paintText(true);
      if (prev !== d && ST) ST.refresh();
    }
    /* recheio: o prato dá um giro curto e as informações trocam em sequência */
    function setFill(f) {
      if (f === st.fill) return;
      st.fill = f; paintFills();
      const newSrc = mImg(st.dish, f);
      if (G) {
        const swap = !img.src.endsWith(newSrc);
        G.timeline()
          .to(prod, { rotation: rmm() ? 0 : 10, scale: 0.94, duration: 0.16, ease: 'power2.out', onComplete: () => { if (swap) img.src = newSrc; } })
          .to(prod, { rotation: 0, scale: 1, ...SPR() });
      } else img.src = newSrc;
      paintText(true);
    }

    dishBtns.forEach((b, i) => {
      b.addEventListener('click', () => setDish(b.dataset.mdish, ORDER.indexOf(b.dataset.mdish) >= ORDER.indexOf(st.dish) ? 1 : -1));
      b.addEventListener('keydown', (e) => {
        const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!k) return;
        e.preventDefault(); const t = dishBtns[(i + k + dishBtns.length) % dishBtns.length]; t.focus(); setDish(t.dataset.mdish, k);
      });
    });
    fillBtns.forEach((b) => {
      b.addEventListener('click', () => { if (!b.disabled) setFill(b.dataset.mfill); });
      b.addEventListener('keydown', (e) => {
        const k = ['ArrowRight', 'ArrowDown'].includes(e.key) ? 1 : ['ArrowLeft', 'ArrowUp'].includes(e.key) ? -1 : 0; if (!k) return;
        e.preventDefault();
        const ok = fillBtns.filter((x) => !x.disabled); const i = ok.indexOf(b);
        const t = ok[(i + k + ok.length) % ok.length]; t.focus(); setFill(t.dataset.mfill);
      });
    });
    next.addEventListener('click', () => setDish(ORDER[(ORDER.indexOf(st.dish) + 1) % ORDER.length], 1));

    // gesto: arrastar o prato para os lados troca de prato
    let sx = null, sy = null;
    const stageEl = $('.monte-stage', monte);
    stageEl.style.touchAction = 'pan-y';
    stageEl.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; });
    stageEl.addEventListener('pointerup', (e) => {
      if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = sy = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
        const i = ORDER.indexOf(st.dish) + (dx < 0 ? 1 : -1);
        setDish(ORDER[(i + ORDER.length) % ORDER.length], dx < 0 ? 1 : -1);
      }
    });

    // tilt 3D leve seguindo o mouse (desktop, sem movimento reduzido)
    if (G && FINE.matches && !rmm()) {
      G.set(tilt, { transformPerspective: 900 });
      const rx = G.quickTo(tilt, 'rotationX', { duration: 0.7, ease: 'power3.out' });
      const ry = G.quickTo(tilt, 'rotationY', { duration: 0.7, ease: 'power3.out' });
      monte.addEventListener('pointermove', (e) => {
        const r = stageEl.getBoundingClientRect();
        ry(Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / r.width)) * 12);
        rx(-Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / r.height)) * 9);
      });
      monte.addEventListener('pointerleave', () => { rx(0); ry(0); });
    }

    // estado inicial
    paintFills(); paintNext(); paintText(false);
    monte.enter = () => {
      if (!G) return;
      G.fromTo(prod, { y: -60, scale: 0.8, rotation: -18, opacity: 0 }, { y: 0, scale: 1, rotation: 0, opacity: 1, ...SPR(), delay: 0.15 });
    };
    if (G) G.set(prod, { opacity: 0 });
  }

  /* ======================================================================
     ENTRADA + ROLAGEM (GSAP)
     ====================================================================== */
  if (!G) {
    root.classList.add('ready');
    return;
  }
  if (ST) G.registerPlugin(ST);

  const rm = reduced();
  const enterEase = rm ? 'power2.out' : 'power4.out';

  // estados iniciais (antes de liberar o CSS)
  G.set(header, { yPercent: -100 });
  G.set('[data-intro-media]', { opacity: 0, scale: rm ? 1 : 1.06 });
  G.set('[data-m-in]', { opacity: 0, y: rm ? 12 : 32 });
  G.set('[data-intro-line]', { yPercent: 110 });
  G.set('[data-intro]', { opacity: 0, y: rm ? 10 : 24 });
  G.set('[data-mask] .line-in', { yPercent: 110 });
  G.set('[data-reveal]', { opacity: 0, y: rm ? 12 : 32 });
  root.classList.add('ready');

  // entrada: cabeçalho → cena (mola) → títulos pela máscara → resto em sequência (≤ 1.5s)
  const intro = G.timeline({ defaults: { ease: enterEase } });
  intro.to(header, { yPercent: 0, duration: rm ? 0.35 : 0.6 })
    .to('[data-intro-media]', { opacity: 1, scale: 1, duration: rm ? 0.5 : 1.4, ease: 'power3.out' }, 0)
    .to('[data-intro-line]', { yPercent: 0, duration: rm ? 0.45 : 0.8, stagger: 0.08 }, rm ? 0.1 : 0.25)
    .to('[data-intro]', { opacity: 1, y: 0, duration: rm ? 0.4 : 0.7, stagger: 0.06 }, rm ? 0.15 : 0.4);


  if (!ST) { G.set('[data-reveal], [data-mask] .line-in, [data-m-in], [data-m-prod]', { opacity: 1, y: 0, yPercent: 0 }); return; }

  // monte o seu: a tela entra e o prato cai com mola
  const mSec = document.querySelector('[data-monte]');
  if (mSec) {
    ST.create({
      trigger: mSec, start: 'top 70%', once: true,
      onEnter: () => {
        G.to('[data-m-in]', { opacity: 1, y: 0, duration: rm ? 0.45 : 0.8, ease: enterEase, stagger: rm ? 0.04 : 0.08 });
        if (mSec.enter) mSec.enter();
      },
    });
  }
  // blocos sobem com fade ao entrar (uma vez)
  ST.batch('[data-reveal]', {
    start: 'top 88%', once: true,
    onEnter: (els) => G.to(els, { opacity: 1, y: 0, duration: rm ? 0.45 : 0.8, ease: enterEase, stagger: rm ? 0.04 : 0.07, overwrite: true }),
  });
  // títulos de seção pela máscara
  $$('[data-mask]').forEach((h) => {
    G.to($$('.line-in', h), {
      yPercent: 0, duration: rm ? 0.45 : 0.85, ease: enterEase, stagger: 0.09,
      scrollTrigger: { trigger: h, start: 'top 88%', once: true },
    });
  });
  // contagem
  $$('[data-count]').forEach((el) => {
    const to = Number(el.dataset.count);
    const o = { v: 0 };
    el.textContent = '0';
    G.to(o, {
      v: to, duration: rm ? 0.6 : 1.4, ease: 'power3.out',
      onUpdate: () => { el.textContent = String(Math.round(o.v)); },
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });
  // parallax leve (desligado com movimento reduzido)
  if (!rm) {
    $$('[data-parallax]').forEach((el) => {
      const amt = Number(el.dataset.parallax) || 6;
      G.fromTo(el, { yPercent: -amt / 2 }, { yPercent: amt / 2, ease: 'none', scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  }
  window.addEventListener('load', () => ST.refresh());
})();
