/* 活力体育 · 关于我们互动模块（公司信息 / 初心 / 发展历程 / 企业文化）
   文字资料来自活力体育官网「关于我们」与「服务项目」页面 */
(() => {
  const O = 'assets/official/';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 互动时间轴数据 ---------- */
  const MILESTONES = [
    {
      year: '2005', title: '活力体育成立',
      img: O + 'b779d31522fd4f3e9cad0c1f74becab8.jpg',
      list: [
        '万科集团、交通银行、平安集团等企业成为首批客户',
        '陆地活力趣运动、水上嘉年华首次推出',
        '单场活动规模首次突破一千人次'
      ]
    },
    {
      year: '2007', title: '步入正轨 · 探索创新模式',
      img: O + '56372d5de7184292a097d865be176a14.jpg',
      list: [
        '核心人才引进，资源进一步优化配备',
        '器材研发部门正式成立，自主创新项目提速发展',
        '在行业内率先对活动形式、活动规则制定规范化标准'
      ]
    },
    {
      year: '2009', title: '快速发展 · 走向全国',
      img: O + 'd5fd4495a0b345c6993efb86220a4469.jpg',
      list: [
        '开发智勇大闯关，逐年增设企业年会、主题嘉年华、家庭同乐日及传统赛事',
        '首次执行省外企业活力趣运动，次年两天完成 7 场跨地区活动',
        '首次服务沃尔玛（总部）与华为集团，华为累计 30 多场、超 10 万人次',
        '首次完成单场活动突破五千人次'
      ]
    },
    {
      year: '2014', title: '十年磨剑 · 厚积薄发',
      img: O + '734bfa09f46e4d45bdac1e10cb2cff9e.png',
      list: [
        '上海分公司成立，随后陆续在广州、珠海、江苏、浙江、广西、湖南、北京设立分部',
        '南北贯通、辐射全国，活动参加人次累计超千万',
        '形成以八大创意精品服务为核心的业务矩阵'
      ]
    },
    {
      year: '2018', title: '迈出国际第一步',
      img: O + '43d31a95d7864bc2b1ebf13691c402ca.png',
      list: [
        '中俄友谊兴凯湖国际马拉松开跑，与当地政府达成共识，已连续举办三届国际赛事',
        '活力创新小组成立，研发器材与创新活动模式得以系统化发展'
      ]
    },
    {
      year: 'FUTURE', title: '活力体育 + AI',
      img: O + '7573bbfaca42463aa51270994d71d943.jpg',
      list: [
        '以创意先行，更多地融入 AI 元素，以有效执行力强势推进',
        '为您的企业注入更多的欢笑与感动',
        '有活力，让世界变成我们的舞台'
      ]
    }
  ];

  /* ---------- 企业文化互动数据 ---------- */
  const CULTURE = [
    { kicker: '// MISSION · 企业使命', label: '企业使命', en: 'MISSION', quote: '释放活力，增强凝聚力。', sub: '让每一次相聚都成为团队成长的能量' },
    { kicker: '// VISION · 企业愿景', label: '企业愿景', en: 'VISION', quote: '成为大型户外团队主题活动引领者。', sub: '二十余年深耕，持续定义行业标准' },
    { kicker: '// SLOGAN · 企业口号', label: '企业口号', en: 'SLOGAN', quote: '有活力，更有凝聚力。', sub: '有活力，让世界变成我们的舞台' },
    { kicker: '// PHILOSOPHY · 服务理念', label: '服务理念', en: 'PHILOSOPHY', quote: '超出客户预期值。', sub: '从需求洞察到落地执行，每个细节都力求更好' },
    { kicker: '// VALUES · 核心价值观', label: '核心价值观', en: 'VALUES', quote: '诚信、正直、创新、共赢、拥抱变化。', sub: '以诚信立业，以创意驱动每一次突破' },
    { kicker: '// SIGNATURE · 服务特色', label: '服务特色', en: 'SIGNATURE', quote: '趣味体育 + 客户文化。', sub: '把企业精神融入每一次全员参与的活动' }
  ];

  /* ---------- 01 时间轴 ---------- */
  const tabs = document.getElementById('about-tl-tabs');
  const panel = document.getElementById('about-tl-panel');
  const tlImg = document.getElementById('about-tl-img');
  const tlYear = document.getElementById('about-tl-year');
  const tlTitle = document.getElementById('about-tl-title');
  const tlList = document.getElementById('about-tl-list');
  const tlBar = document.getElementById('about-tl-bar');
  let tlIndex = -1, tlTimer = null, tlTouched = false;

  MILESTONES.forEach(m => { const pre = new Image(); pre.src = m.img; });

  function setMilestone(i, animate = true) {
    if (!tabs || !panel) return;
    const idx = ((i % MILESTONES.length) + MILESTONES.length) % MILESTONES.length;
    tlIndex = idx;
    const d = MILESTONES[idx];

    tabs.querySelectorAll('.about-tl-tab').forEach((btn, k) => {
      btn.classList.toggle('active', k === idx);
      btn.setAttribute('aria-selected', String(k === idx));
    });
    if (tlBar) tlBar.style.width = ((idx + 1) / MILESTONES.length * 100) + '%';

    const apply = () => {
      if (tlImg) { tlImg.src = d.img; tlImg.alt = d.year + ' · ' + d.title; }
      if (tlYear) tlYear.textContent = d.year;
      if (tlTitle) tlTitle.textContent = d.title;
      if (tlList) tlList.innerHTML = d.list.map(t => `<li>${t}</li>`).join('');
    };

    if (animate && !reduced && panel.animate) {
      panel.animate(
        [{ opacity: .25, transform: 'translate3d(0,14px,0)' }, { opacity: 1, transform: 'none' }],
        { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' }
      );
      if (tlImg) tlImg.animate([{ opacity: .35, transform: 'scale(1.07)' }, { opacity: 1, transform: 'none' }],
        { duration: 640, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
    apply();
  }

  if (tabs) {
    tabs.innerHTML = MILESTONES.map((m, i) =>
      `<button type="button" class="about-tl-tab" role="tab" aria-selected="false" data-i="${i}">` +
      `<span class="about-tl-dot"></span><b>${m.year}</b><em>${m.title.split(' · ')[0]}</em></button>`
    ).join('');
    tabs.querySelectorAll('.about-tl-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        tlTouched = true;
        clearInterval(tlTimer);
        setMilestone(+btn.dataset.i);
      });
      btn.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          tlTouched = true;
          clearInterval(tlTimer);
          const next = tlIndex + (e.key === 'ArrowRight' ? 1 : -1);
          setMilestone(next);
          tabs.querySelectorAll('.about-tl-tab')[((next % MILESTONES.length) + MILESTONES.length) % MILESTONES.length]?.focus();
        }
      });
    });
  }
  setMilestone(0, false);

  // 进入视口后自动演进一轮，用户一旦交互即停止
  const tlSection = document.getElementById('about-timeline');
  if (tlSection && !reduced && 'IntersectionObserver' in window) {
    const autoIO = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting || tlTouched) return;
        obs.disconnect();
        tlTimer = setInterval(() => {
          if (tlTouched || tlIndex >= MILESTONES.length - 1) { clearInterval(tlTimer); return; }
          setMilestone(tlIndex + 1);
        }, 2400);
      });
    }, { threshold: .35 });
    autoIO.observe(tlSection);
  }

  /* ---------- 02 企业文化卡 ---------- */
  const cGrid = document.getElementById('about-culture-grid');
  const cKicker = document.getElementById('about-culture-kicker');
  const cQuote = document.getElementById('about-culture-quote');
  const cSub = document.getElementById('about-culture-sub');
  let cultureIndex = 0;

  function setCulture(i, animate = true) {
    cultureIndex = i;
    const d = CULTURE[i];
    cGrid?.querySelectorAll('.about-culture-card').forEach((el, k) => {
      el.classList.toggle('active', k === i);
      el.setAttribute('aria-pressed', String(k === i));
    });
    if (animate && cQuote && !reduced && cQuote.animate) {
      cQuote.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
        { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
    if (cKicker) cKicker.textContent = d.kicker;
    if (cQuote) cQuote.textContent = d.quote;
    if (cSub) cSub.textContent = d.sub;
  }

  if (cGrid) {
    cGrid.innerHTML = CULTURE.map((c, i) =>
      `<button type="button" class="about-culture-card${i === 0 ? ' active' : ''}" data-i="${i}" aria-pressed="${i === 0}">` +
      `<span class="culture-top"><em>${c.en}</em><i>↗</i></span>` +
      `<b>${c.label}</b><span class="culture-line"></span>` +
      `<span class="culture-preview">${c.quote}</span></button>`
    ).join('');

    cGrid.querySelectorAll('.about-culture-card').forEach(card => {
      const pick = () => setCulture(+card.dataset.i);
      card.addEventListener('click', pick);
      card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } });
      if (!reduced) {
        card.addEventListener('mousemove', e => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
          card.style.setProperty('--rx', ((.5 - py) * 9).toFixed(2) + 'deg');
          card.style.setProperty('--ry', ((px - .5) * 9).toFixed(2) + 'deg');
          card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
          card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        });
        card.addEventListener('mouseleave', () => {
          card.style.setProperty('--rx', '0deg');
          card.style.setProperty('--ry', '0deg');
        });
      }
    });
  }
  setCulture(0, false);

  /* ---------- 03 视觉微视差 + 一键复制 ---------- */
  const visual = document.getElementById('about-visual');
  if (visual && !reduced) {
    visual.addEventListener('mousemove', e => {
      const r = visual.getBoundingClientRect();
      const dx = ((e.clientX - r.left) / r.width - .5) * 16;
      const dy = ((e.clientY - r.top) / r.height - .5) * 16;
      visual.style.setProperty('--vx', dx.toFixed(1) + 'px');
      visual.style.setProperty('--vy', dy.toFixed(1) + 'px');
    });
    visual.addEventListener('mouseleave', () => {
      visual.style.setProperty('--vx', '0px');
      visual.style.setProperty('--vy', '0px');
    });
  }

  document.querySelectorAll('.about-copy-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy || '';
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
        else {
          const ta = document.createElement('textarea');
          ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
        }
        const em = btn.querySelector('em');
        if (em) { em.textContent = '已复制 ✓'; setTimeout(() => { em.textContent = '复制'; }, 1600); }
      } catch (_) { /* 浏览器阻止剪贴板时静默 */ }
    });
  });
})();
