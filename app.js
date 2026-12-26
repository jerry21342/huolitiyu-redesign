(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Particle energy network ---------- */
  const canvas = document.getElementById('energy-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let w, h, dpr, particles = [], rafId = null;
    const mouse = { x: -9999, y: -9999 };

    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.width = innerWidth * dpr;
      h = canvas.height = innerHeight * dpr;
      canvas.style.width = innerWidth + 'px';
      canvas.style.height = innerHeight + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(78, Math.round((innerWidth * innerHeight) / 22000));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * innerWidth,
        y: Math.random() * innerHeight,
        vx: (Math.random() - .5) * .35,
        vy: (Math.random() - .5) * .35,
        r: Math.random() * 1.6 + .6
      }));
    }

    function draw() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of particles) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > innerWidth) p.vx *= -1;
        if (p.y < 0 || p.y > innerHeight) p.vy *= -1;
        const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (dm < 150) { p.x += (p.x - mouse.x) / (dm + 1) * .28; p.y += (p.y - mouse.y) / (dm + 1) * .28; }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = dm < 150 ? 'rgba(200,16,46,.48)' : 'rgba(240,144,16,.38)';
        ctx.fill();
      }
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i], b = particles[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(240,144,16,${(1 - dist / 135) * .15})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      rafId = requestAnimationFrame(draw);
    }

    resize();
    addEventListener('resize', () => { resize(); if (reduced) draw(); }, { passive: true });
    addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
    if (!reduced) draw(); else draw(), cancelAnimationFrame(rafId);
  }

  /* ---------- Cursor glow ---------- */
  const glow = document.getElementById('cursor-glow');
  if (glow && !reduced && matchMedia('(pointer:fine)').matches) {
    addEventListener('mousemove', e => {
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
      glow.style.opacity = '1';
    }, { passive: true });
  }

  /* ---------- Header & nav ---------- */
  const header = document.getElementById('site-header');
  const navLinks = document.getElementById('nav-links');
  const toggle = document.getElementById('menu-toggle');
  const sections = [...document.querySelectorAll('main section[id]')].filter(s => s.id !== 'story');
  const anchors = [...document.querySelectorAll('.nav-links a')];

  function onScroll() {
    header.classList.toggle('scrolled', scrollY > 30);
    let current = 'top';
    for (const s of sections) if (scrollY + 140 >= s.offsetTop) current = s.id;
    anchors.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  toggle?.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  navLinks?.addEventListener('click', e => {
    if (e.target.tagName === 'A') { navLinks.classList.remove('open'); toggle?.setAttribute('aria-expanded', 'false'); }
  });

  /* ---------- Reveal & counters & process line ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('in'));
  } else {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      const num = entry.target.querySelector?.('.stat-num');
      if (num && !num.dataset.done) {
        num.dataset.done = '1';
        const target = +num.dataset.count, suffix = num.dataset.suffix || '';
        const t0 = performance.now(), dur = 1400;
        const tick = now => {
          const p = Math.min((now - t0) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3);
          num.textContent = Math.round(target * eased).toLocaleString('en-US') + suffix;
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }
      if (entry.target.classList.contains('process-line')) entry.target.classList.add('grow');
      io.unobserve(entry.target);
    });
  }, { threshold: .16 });
  revealEls.forEach(el => io.observe(el));
  setTimeout(() => {
    document.querySelectorAll('.reveal:not(.in)').forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight + 100) el.classList.add('in');
    });
  }, 500);
  }

  /* ---------- Service filters ---------- */
  const filterBar = document.getElementById('service-filters');
  const cards = [...document.querySelectorAll('.service-card')];
  filterBar?.addEventListener('click', e => {
    const btn = e.target.closest('.chip');
    if (!btn) return;
    filterBar.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    cards.forEach((c, i) => {
      const hide = f !== 'all' && c.dataset.cat !== f;
      c.classList.toggle('is-hidden', hide);
      if (!hide) { c.style.setProperty('--d', (i % 4) * .05 + 's'); c.classList.remove('in'); requestAnimationFrame(() => c.classList.add('in')); }
    });
  });

  /* ---------- Card spotlight ---------- */
  document.querySelectorAll('.service-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  });

  /* ---------- Lightbox: FLIP image zoom + full-screen video ---------- */
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbVideo = document.getElementById('lightbox-video');
  const lbCap = document.getElementById('lightbox-caption');
  let lbFrom = null;
  const closeLb = () => {
    if (!lb || lb.hidden) return;
    if (lbVideo) { lbVideo.pause(); }
    const finish = () => { lb.hidden = true; lbVideo && (lbVideo.hidden = true); lbImg && (lbImg.hidden = false); document.body.style.overflow = ''; };
    if (lbFrom && !reduced && lbImg.animate && !lbImg.hidden) {
      const a = lbImg.animate([{ transform: 'none' }, { transform: lbFrom }], {
        duration: 420, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards'
      });
      a.onfinish = finish;
      a.oncancel = finish;
    } else finish();
  };
  function openImageLightbox(src, alt, caption, fromRect) {
    if (!lb || !lbImg) return;
    lbImg.hidden = false;
    if (lbVideo) { lbVideo.pause(); lbVideo.hidden = true; }
    lbImg.src = src;
    lbImg.alt = alt || '';
    lbCap.textContent = caption || '';
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    const show = () => {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const t = lbImg.getBoundingClientRect();
        if (fromRect && t.width && t.height && !reduced) {
          lbFrom = `translate(${fromRect.left - t.left}px, ${fromRect.top - t.top}px) scale(${fromRect.width / t.width}, ${fromRect.height / t.height})`;
          lbImg.animate(
            [{ transform: lbFrom, opacity: .82 }, { transform: 'none', opacity: 1 }],
            { duration: 560, easing: 'cubic-bezier(.32,.72,0,1)' }
          );
        } else lbFrom = null;
      }));
    };
    lbImg.onload = show;
    if (lbImg.complete) show();
  }
  function openVideoLightbox(src, caption, start = 0) {
    if (!lb || !lbVideo) return;
    lbImg.hidden = true;
    lbFrom = null;
    lbVideo.hidden = false;
    lbVideo.src = src;
    lbVideo.muted = false;
    lbCap.textContent = caption + ' // HUOLI SPORTS · LIVE FOOTAGE';
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    lbVideo.currentTime = start;
    const p = lbVideo.play();
    if (p && p.catch) p.catch(() => { lbVideo.muted = true; lbVideo.play().catch(() => {}); });
  }

  /* scene cards: real video, viewport-controlled autoplay, click → fullscreen */
  const sceneVideos = [];
  document.querySelectorAll('.scene-card').forEach(card => {
    const vid = card.querySelector('video');
    if (vid) {
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      sceneVideos.push({ card, vid });
    }
    const open = () => {
      const v = card.dataset.video;
      if (v) {
        openVideoLightbox(v, card.dataset.scene || card.querySelector('h3')?.textContent || '现场实况', vid ? vid.currentTime : 0);
      } else {
        const r = card.getBoundingClientRect();
        openImageLightbox(card.dataset.img, card.dataset.scene, card.dataset.scene + ' // HUOLI SPORTS', r);
      }
    };
    card.addEventListener('click', open);
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  if ('IntersectionObserver' in window && !reduced) {
    const vio = new IntersectionObserver(entries => {
      entries.forEach(ent => {
        const pair = sceneVideos.find(p => p.card === ent.target);
        if (!pair) return;
        if (ent.isIntersecting) {
          const p = pair.vid.play();
          if (p && p.catch) p.catch(() => {});
          pair.card.classList.add('is-playing');
        } else {
          pair.vid.pause();
          pair.card.classList.remove('is-playing');
        }
      });
    }, { threshold: .25 });
    sceneVideos.forEach(p => vio.observe(p.card));
  }
  document.getElementById('lightbox-close')?.addEventListener('click', closeLb);
  lb?.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLb(); });

  /* ---------- Scroll-driven motion: progress, hero parallax, sticky story ---------- */
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const progressBar = document.getElementById('scroll-progress');
  const heroCopy = document.querySelector('.hero-copy');
  const heroVisual = document.querySelector('.hero-visual');
  const story = document.getElementById('story');
  const storyImgs = [...document.querySelectorAll('.story-img')];
  const storySlides = [...document.querySelectorAll('.story-slide')];
  const storyBar = document.getElementById('story-bar');
  const storyIndex = document.getElementById('story-index');

  let motionQueued = false;
  function updateScrollMotion() {
    motionQueued = false;
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    if (progressBar) progressBar.style.width = (scrollY / max * 100) + '%';
    if (heroCopy && heroVisual) {
      const p = clamp(scrollY / Math.max(1, innerHeight), 0, 1);
      heroCopy.style.setProperty('--cy', (-p * 56).toFixed(1) + 'px');
      heroCopy.style.setProperty('--co', (1 - p * .85).toFixed(3));
      heroVisual.style.setProperty('--hy', (p * 90).toFixed(1) + 'px');
      heroVisual.style.setProperty('--hs', (1 - p * .07).toFixed(3));
    }
    if (story && storyImgs.length) {
      const total = Math.max(1, story.offsetHeight - innerHeight);
      const p = clamp(-story.getBoundingClientRect().top / total, 0, 1);
      const seg = Math.min(p * 3, 2.45);
      if (storyBar) storyBar.style.width = (p * 100).toFixed(2) + '%';
      if (storyIndex) storyIndex.textContent = String(Math.min(3, Math.floor(seg) + 1)).padStart(2, '0');
      storyImgs.forEach((el, i) => {
        const d = seg - i;
        const w = clamp(1 - Math.abs(d), 0, 1);
        el.style.opacity = w.toFixed(3);
        el.style.transform = `scale(${(1.16 - clamp(d, 0, 1) * .08).toFixed(3)}) translate3d(${(-d * 3).toFixed(2)}%,0,0)`;
      });
      storySlides.forEach((el, i) => {
        const d = seg - i;
        let op = 0, y = 0, blur = 12;
        if (d > -1 && d < 0) { const t = d + 1; op = t; y = (1 - t) * 72; blur = (1 - t) * 12; }
        else if (d >= 0 && d <= 1) { const t = clamp((d - .55) / .45, 0, 1); op = 1 - t; y = -t * 56; blur = t * 10; }
        el.style.opacity = op.toFixed(3);
        el.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
        el.style.filter = blur > .2 ? `blur(${blur.toFixed(1)}px)` : 'none';
      });
    }
  }
  function requestScrollMotion() {
    if (!motionQueued) { motionQueued = true; requestAnimationFrame(updateScrollMotion); }
  }
  addEventListener('scroll', requestScrollMotion, { passive: true });
  addEventListener('resize', requestScrollMotion, { passive: true });
  updateScrollMotion();

  /* ---------- Magnetic buttons with specular highlight ---------- */
  if (!reduced && matchMedia('(pointer:fine)').matches) {
    document.querySelectorAll('.btn').forEach(btn => {
      btn.addEventListener('mousemove', e => {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty('--tx', (((e.clientX - r.left) / r.width - .5) * 10).toFixed(1) + 'px');
        btn.style.setProperty('--ty', (((e.clientY - r.top) / r.height - .5) * 6).toFixed(1) + 'px');
        btn.style.setProperty('--gx', (e.clientX - r.left).toFixed(0) + 'px');
        btn.style.setProperty('--gy', (e.clientY - r.top).toFixed(0) + 'px');
      }, { passive: true });
      btn.addEventListener('mouseleave', () => {
        btn.style.setProperty('--tx', '0px'); btn.style.setProperty('--ty', '0px');
      });
      btn.addEventListener('mousedown', () => btn.classList.add('pressing'));
      addEventListener('mouseup', () => btn.classList.remove('pressing'));
    });
  }

  /* ---------- Service cards → Energy Portal → Case Archive ---------- */
  const $ = id => document.getElementById(id);
  const setText = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  const EASE = 'cubic-bezier(.32,.72,0,1)';
  const CATEGORY_VIDEOS = [
    'assets/videos/team-games.mp4',
    'assets/videos/carnival.mp4',
    'assets/videos/dragon-boat.mp4',
    'assets/videos/kayak.mp4',
    'assets/videos/family-day.mp4',
    'assets/videos/treasure-hunt.mp4',
    'assets/videos/outdoor.mp4',
    'assets/videos/stadium.mp4'
  ];

  const archive = window.CASE_ARCHIVE || [];
  const gallery = document.getElementById('case-gallery');
  const portal = document.getElementById('portal');
  const portalImg = document.getElementById('portal-image');
  const portalFlash = document.getElementById('portal-flash');
  const portalRing = document.getElementById('portal-ring');
  const portalBloom = portal?.querySelector('.portal-bloom');
  const cgHero = gallery?.querySelector('.cg-hero');
  const cgBg = document.getElementById('cg-bg');
  const cgMainImg = document.getElementById('cg-main-img');
  const cgVideo = document.getElementById('cg-video');
  const cgStage = document.getElementById('cg-stage');
  const cgMediaToggle = document.getElementById('cg-media-toggle');
  const cgList = document.getElementById('cg-list');
  const cgGrid = document.getElementById('cg-grid');
  const cgViewer = document.getElementById('cg-viewer');
  const cgModeBtn = document.getElementById('cg-mode');
  const cgCaption = gallery?.querySelector('.cg-caption');
  const cgBrief = document.getElementById('cg-brief');
  const cgBriefToggle = document.getElementById('cg-brief-toggle');
  const cgBriefClose = document.getElementById('cg-brief-close');

  let activeCat = 0, activeCase = 0, gridMode = false, videoMode = false, originCard = null, transitioning = false;

  function setVideoMode(on) {
    videoMode = !!on;
    if (cgStage) cgStage.classList.toggle('video-mode', videoMode);
    if (cgMediaToggle) {
      const d = archive[activeCat];
      cgMediaToggle.textContent = videoMode ? '▣ 返回实景图' : `▶ ${d ? d.title : ''}实况`;
    }
    if (!cgVideo) return;
    if (videoMode) {
      const src = CATEGORY_VIDEOS[activeCat];
      if (cgVideo.dataset.src !== src) { cgVideo.src = src; cgVideo.dataset.src = src; }
      const p = cgVideo.play();
      if (p && p.catch) p.catch(() => { cgVideo.muted = true; cgVideo.play().catch(() => {}); });
    } else {
      cgVideo.pause();
    }
  }

  let lastDir = 1;
  function showCase(i, instant = false, dir = 1) {
    const d = archive[activeCat];
    if (!d || !d.items.length) return;
    const n = d.items.length;
    lastDir = dir || lastDir;
    activeCase = ((i % n) + n) % n;
    const item = d.items[activeCase];
    if (videoMode) setVideoMode(false);

    const apply = () => {
      cgMainImg.src = item.img;
      cgMainImg.alt = item.client;
      cgMainImg.classList.remove('swapping');
      if (cgBg) cgBg.style.backgroundImage = `url("${item.img}")`;
      if (!instant && !reduced && cgMainImg.animate) {
        cgMainImg.animate(
          [
            { opacity: .35, transform: `scale(1.09) translate3d(${(lastDir * 3).toFixed(1)}%,0,0)` },
            { opacity: 1, transform: 'scale(1.04) translate3d(0,0,0)' }
          ],
          { duration: 720, easing: EASE }
        );
      }
    };
    if (instant || reduced) apply();
    else {
      cgMainImg.classList.add('swapping');
      setTimeout(apply, 140);
    }

    setText('cg-case-tag', item.tag);
    setText('cg-case-title', item.client);
    setText('cg-case-desc', item.desc);
    if (cgCaption && !reduced) {
      cgCaption.animate(
        [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
        { duration: 460, easing: EASE }
      );
    }
    if ($('cg-stage-bar')) $('cg-stage-bar').style.width = ((activeCase + 1) / n * 100) + '%';
    cgList?.querySelectorAll('.cg-thumb').forEach((el, k) => {
      el.classList.toggle('active', k === activeCase);
      if (k === activeCase) el.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  function setMode(grid) {
    gridMode = grid;
    if (grid && videoMode) setVideoMode(false);
    if (cgViewer) cgViewer.hidden = grid;
    if (cgGrid) cgGrid.hidden = !grid;
    if (cgModeBtn) cgModeBtn.textContent = grid ? '▤ 沉浸浏览' : '▦ 网格总览';
  }

  function renderCategory(d) {
    setText('cg-code', d.code);
    setText('cg-name', d.title);
    setText('cg-en', d.en);
    setText('cg-kicker', 'CASE ARCHIVE / ' + d.code + ' · ' + d.tag);
    setText('cg-title', d.title);
    setText('cg-desc', d.desc);
    if ($('cg-points')) $('cg-points').innerHTML = d.points.map(p => `<li>${p}</li>`).join('');
    if ($('cg-count')) $('cg-count').innerHTML = `<b>${String(d.items.length).padStart(2, '0')}</b> 组实景案例`;
    if (cgBrief) {
      cgBrief.hidden = true;
      const o = d.official || {};
      setText('cg-brief-title', o.title || d.title);
      setText('cg-brief-origin', `官网服务项目 · ${d.code} / 深圳市活力体育发展有限公司`);
      setText('cg-brief-text', o.desc || d.desc);
      const bi = document.getElementById('cg-brief-img');
      if (bi) { bi.src = o.img || d.cover; bi.alt = (o.title || d.title) + '官方项目实景'; }
      const bm = document.getElementById('cg-brief-meta');
      if (bm) bm.innerHTML = (o.forms || []).map(f => `<span>${f}</span>`).join('');
    }
    if (cgBg) cgBg.style.backgroundImage = `url("${d.cover}")`;
    setVideoMode(false);

    if (cgList) {
      cgList.innerHTML = d.items.map((it, k) =>
        `<button type="button" class="cg-thumb" data-i="${k}" aria-label="查看案例 ${it.client}">` +
        `<img src="${it.img}" alt="" loading="lazy" /><span>${String(k + 1).padStart(2, '0')} · ${it.client}</span></button>`
      ).join('');
      cgList.querySelectorAll('.cg-thumb').forEach(btn => {
        btn.addEventListener('click', () => { setMode(false); showCase(+btn.dataset.i, false, +btn.dataset.i > activeCase ? 1 : -1); });
      });
    }
    if (cgGrid) {
      cgGrid.innerHTML = d.items.map((it, k) =>
        `<div class="cg-grid-item" data-i="${k}" style="--gd:${(k * .055).toFixed(2)}s" role="button" tabindex="0" aria-label="查看案例 ${it.client}">` +
        `<img src="${it.img}" alt="${it.client}" loading="lazy" />` +
        `<div class="cg-grid-cap"><span>${d.code} / ${String(k + 1).padStart(2, '0')} · ${it.tag}</span><h4>${it.client}</h4></div></div>`
      ).join('');
      cgGrid.querySelectorAll('.cg-grid-item').forEach(el => {
        const pick = () => { setMode(false); showCase(+el.dataset.i); };
        el.addEventListener('click', pick);
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
      });
    }
    setMode(false);
    showCase(0, true);
    if (cgHero && !reduced) {
      cgHero.classList.remove('play');
      void cgHero.offsetWidth;
      cgHero.classList.add('play');
    }
  }

  function cardBgUrl(card, fallback) {
    const bg = card?.querySelector('.card-bg')?.style.backgroundImage || '';
    const m = bg.match(/url\(["']?([^"')]+)["']?\)/);
    return m ? m[1] : fallback;
  }

  function clearPortal() {
    if (portal) { portal.getAnimations().forEach(a => a.cancel()); portal.style.opacity = ''; portal.classList.remove('active'); }
    portalImg?.getAnimations().forEach(a => a.cancel());
    document.body.classList.remove('portal-dim');
  }

  function portalFx(cx, cy, reverse = false) {
    if (!portal || reduced) return;
    portal.style.setProperty('--px', cx + 'px');
    portal.style.setProperty('--py', cy + 'px');
    portalBloom?.animate(
      [{ opacity: 0 }, { opacity: 1, offset: reverse ? .3 : .4 }, { opacity: 0 }],
      { duration: reverse ? 460 : 900, easing: 'ease-out' }
    );
    portalFlash?.animate(
      reverse
        ? [{ opacity: .7, transform: 'scale(9)' }, { opacity: 0, transform: 'scale(1)' }]
        : [{ opacity: 0, transform: 'scale(.2)' }, { opacity: 1, transform: 'scale(7)', offset: .22 }, { opacity: 0, transform: 'scale(26)' }],
      { duration: reverse ? 460 : 760, easing: 'cubic-bezier(.16,1,.3,1)' }
    );
    portalRing?.animate(
      reverse
        ? [{ opacity: .6, transform: 'scale(12)' }, { opacity: 0, transform: 'scale(.5)' }]
        : [{ opacity: .95, transform: 'scale(.4)' }, { opacity: .65, transform: 'scale(13)', offset: .5 }, { opacity: 0, transform: 'scale(28)' }],
      { duration: reverse ? 480 : 840, easing: 'cubic-bezier(.16,1,.3,1)' }
    );
  }

  function openArchive(card, idx, ev) {
    const d = archive[idx];
    if (!gallery || !portal || !d || transitioning) return;
    transitioning = true;
    activeCat = idx;
    originCard = card;
    const r = card.getBoundingClientRect();
    const cx = ev && ev.clientX ? ev.clientX : r.left + r.width / 2;
    const cy = ev && ev.clientY ? ev.clientY : r.top + r.height / 2;
    renderCategory(d);

    if (reduced) {
      gallery.hidden = false;
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => gallery.classList.add('open'));
      transitioning = false;
      return;
    }

    const sx = r.width / innerWidth, sy = r.height / innerHeight;
    portal.style.setProperty('--px', cx + 'px');
    portal.style.setProperty('--py', cy + 'px');
    portalImg.style.backgroundImage = `url("${cardBgUrl(card, d.cover)}")`;
    portal.classList.add('active');
    portalImg.animate(
      [
        { transform: `translate3d(${r.left}px,${r.top}px,0) scale(${sx},${sy})`, borderRadius: '18px', opacity: 1 },
        { transform: 'none', borderRadius: '0px', opacity: 1 }
      ],
      { duration: 660, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }
    );
    portalFx(cx, cy);

    setTimeout(() => {
      gallery.hidden = false;
      document.body.style.overflow = 'hidden';
      void gallery.offsetWidth;
      requestAnimationFrame(() => requestAnimationFrame(() => gallery.classList.add('open')));
    }, 280);
    setTimeout(() => {
      clearPortal();
      transitioning = false;
    }, 760);
  }

  function closeArchive() {
    if (!gallery || gallery.hidden || transitioning) return;
    transitioning = true;
    const d = archive[activeCat];
    const r = originCard?.getBoundingClientRect();
    if (cgBrief) cgBrief.hidden = true;
    setVideoMode(false);

    if (reduced || !r || r.bottom < 0 || r.top > innerHeight) {
      gallery.classList.remove('open');
      setTimeout(() => { gallery.hidden = true; document.body.style.overflow = ''; transitioning = false; }, 220);
      return;
    }

    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const sx = r.width / innerWidth, sy = r.height / innerHeight;
    gallery.classList.remove('open');
    portal.style.setProperty('--px', cx + 'px');
    portal.style.setProperty('--py', cy + 'px');
    portalImg.style.backgroundImage = `url("${(d.items[activeCase]?.img) || d.cover}")`;
    portal.classList.add('active');
    portalImg.animate(
      [
        { transform: 'none', borderRadius: '0px', opacity: .96 },
        { transform: `translate3d(${r.left}px,${r.top}px,0) scale(${sx},${sy})`, borderRadius: '18px', opacity: .25 }
      ],
      { duration: 460, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }
    );
    portalFx(cx, cy, true);

    setTimeout(() => {
      gallery.hidden = true;
      document.body.style.overflow = '';
      clearPortal();
      transitioning = false;
    }, 470);
  }

  document.querySelectorAll('.service-card').forEach((card, idx) => {
    const d = archive[idx];
    if (!d) return;
    const hint = document.createElement('span');
    hint.className = 'card-case-hint';
    hint.textContent = '点击查看案例档案 ↗';
    card.appendChild(hint);
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `查看${d.title}案例档案`);

    card.querySelector('.card-link')?.addEventListener('click', e => {
      e.stopPropagation();
      const sel = document.querySelector('#inquiry-form select[name="module"]');
      if (sel) sel.value = d.title;
    });
    card.addEventListener('click', e => {
      if (e.target.closest('.card-link')) return;
      openArchive(card, idx, e);
    });
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openArchive(card, idx); }
    });
  });

  document.getElementById('cg-close')?.addEventListener('click', closeArchive);
  cgBriefToggle?.addEventListener('click', e => {
    e.stopPropagation();
    if (!cgBrief) return;
    if (videoMode) setVideoMode(false);
    cgBrief.hidden = !cgBrief.hidden;
    if (!cgBrief.hidden) cgBrief.querySelector('.cg-brief-close')?.focus();
  });
  cgBriefClose?.addEventListener('click', e => { e.stopPropagation(); if (cgBrief) cgBrief.hidden = true; });
  cgBrief?.addEventListener('click', e => e.stopPropagation());
  cgModeBtn?.addEventListener('click', () => setMode(!gridMode));
  cgMediaToggle?.addEventListener('click', e => { e.stopPropagation(); setVideoMode(!videoMode); });
  document.getElementById('cg-prev')?.addEventListener('click', e => { e.stopPropagation(); showCase(activeCase - 1, false, -1); });
  document.getElementById('cg-next')?.addEventListener('click', e => { e.stopPropagation(); showCase(activeCase + 1, false, 1); });
  cgStage?.addEventListener('click', e => {
    if (videoMode || e.target.closest('.cg-nav') || e.target.closest('.cg-media-toggle')) return;
    const item = archive[activeCat]?.items[activeCase];
    if (!item || !lbImg || !lb) return;
    openImageLightbox(item.img, item.client, item.client + ' · ' + archive[activeCat].title + ' // HUOLI SPORTS', null);
  });
  document.getElementById('cg-cta')?.addEventListener('click', () => {
    const d = archive[activeCat];
    closeArchive();
    setTimeout(() => {
      const sel = document.querySelector('#inquiry-form select[name="module"]');
      if (sel && d) sel.value = d.title;
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }, 460);
  });
  addEventListener('keydown', e => {
    if (!gallery || gallery.hidden) return;
    if (e.key === 'Escape') {
      if (lb && !lb.hidden) return;
      if (cgBrief && !cgBrief.hidden) { e.preventDefault(); cgBrief.hidden = true; return; }
      e.preventDefault(); closeArchive();
    }
    else if (!gridMode && !videoMode && e.key === 'ArrowRight') { e.preventDefault(); showCase(activeCase + 1, false, 1); }
    else if (!gridMode && !videoMode && e.key === 'ArrowLeft') { e.preventDefault(); showCase(activeCase - 1, false, -1); }
  });

  /* ---------- Inquiry form ---------- */
  const form = document.getElementById('inquiry-form');
  const hint = document.getElementById('form-hint');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(form);
    const required = ['name', 'company', 'contact'];
    const missing = required.filter(k => !String(d.get(k) || '').trim());
    hint.className = 'form-hint';
    if (missing.length) {
      hint.textContent = '请填写：称呼、企业名称与联系方式。';
      hint.classList.add('error');
      form.elements[missing[0]].focus();
      return;
    }
    const lines = [
      '【活力体育活动方案咨询】',
      `称呼：${d.get('name')}`,
      `企业：${d.get('company')}`,
      `预计人数：${d.get('scale') || '未填写'}`,
      `意向项目：${d.get('module') || '未填写'}`,
      `联系方式：${d.get('contact')}`,
      `补充需求：${d.get('note') || '无'}`
    ];
    const url = 'mailto:sales@szhlyt.com?subject=' + encodeURIComponent('活力体育活动方案咨询 - ' + d.get('company')) + '&body=' + encodeURIComponent(lines.join('\n'));
    hint.textContent = '需求已整理，正在打开邮件客户端…';
    hint.classList.add('success');
    location.href = url;
  });
})();
