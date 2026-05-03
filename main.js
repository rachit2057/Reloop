/* ─────────────────────────────────────────────
   ReLoop — interactions.js
   All micro-interactions, animations, and
   UI logic for the ReLoop landing page.
───────────────────────────────────────────── */

(function () {
  'use strict';

  /* ─────────────────────────────────────────
     1. CUSTOM CURSOR
  ───────────────────────────────────────── */
  function initCursor() {
    const dot  = document.createElement('div');
    const ring = document.createElement('div');
    dot.className  = 'cursor-dot';
    ring.className = 'cursor-ring';
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    let mouseX = -100, mouseY = -100;
    let ringX  = -100, ringY  = -100;
    let raf;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = mouseX + 'px';
      dot.style.top  = mouseY + 'px';
    });

    function animateRing() {
      ringX += (mouseX - ringX) * 0.14;
      ringY += (mouseY - ringY) * 0.14;
      ring.style.left = ringX + 'px';
      ring.style.top  = ringY + 'px';
      raf = requestAnimationFrame(animateRing);
    }
    animateRing();

    /* hover state on interactive elements */
    const hoverTargets = 'a, button, [data-tip], .atab, .logo-txt, .ncard, .dcard, .sbox, .fcol a';
    document.addEventListener('mouseover', (e) => {
      if (e.target.closest(hoverTargets)) {
        dot.classList.add('hovered');
        ring.classList.add('hovered');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target.closest(hoverTargets)) {
        dot.classList.remove('hovered');
        ring.classList.remove('hovered');
      }
    });

    document.addEventListener('mousedown', () => {
      dot.classList.add('clicking');
      ring.classList.add('clicking');
    });
    document.addEventListener('mouseup', () => {
      dot.classList.remove('clicking');
      ring.classList.remove('clicking');
    });

    /* hide cursor when leaving window */
    document.addEventListener('mouseleave', () => {
      dot.style.opacity  = '0';
      ring.style.opacity = '0';
    });
    document.addEventListener('mouseenter', () => {
      dot.style.opacity  = '1';
      ring.style.opacity = '1';
    });
  }

  /* ─────────────────────────────────────────
     2. NAV SCROLL BEHAVIOUR
  ───────────────────────────────────────── */
  function initNav() {
    const nav = document.querySelector('nav');
    if (!nav) return;

    // FIX 4: Removed unused `lastY` variable — was assigned but never read
    window.addEventListener('scroll', () => {
      nav.classList.toggle('scrolled', window.scrollY > 12);
    }, { passive: true });
  }

  /* ─────────────────────────────────────────
     3. HERO ENTRANCE ANIMATION
  ───────────────────────────────────────── */
  function initHero() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    /* Trigger entrance on next frame so transitions run */
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        hero.classList.add('loaded');
      });
    });

    /* Subtle parallax on orbs */
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      const orbTop = hero.querySelector('.h-orb-top');
      const orbL   = hero.querySelector('.h-orb-l');
      const orbR   = hero.querySelector('.h-orb-r');
      if (orbTop) orbTop.style.transform = `translateX(-50%) translateY(${y * 0.15}px)`;
      if (orbL)   orbL.style.transform   = `translateY(${y * 0.1}px)`;
      if (orbR)   orbR.style.transform   = `translateY(${y * 0.08}px)`;
    }, { passive: true });
  }

  /* ─────────────────────────────────────────
     4. SCROLL-REVEAL
  ───────────────────────────────────────── */
  function initScrollReveal() {
    /* Mark elements that should be revealed */
    const selectors = [
      '.feat-card',
      '.sbox',
      '.dcard',
      '.ncard',
      '.action-panel',
      '.cta-card',
      '.logos',
      '.deploy-title',
      '.news-title',
      '.action-title',
      '.sec-lbl',
      '.sec-title',
    ];

    selectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((el, i) => {
        el.classList.add('reveal');
        /* stagger siblings */
        const siblings = el.parentElement ? [...el.parentElement.children] : [];
        const idx = siblings.indexOf(el);
        if (idx > 0) el.classList.add(`reveal-delay-${Math.min(idx, 4)}`);
      });
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
  }

  /* ─────────────────────────────────────────
     5. ANIMATED STAT COUNTERS
  ───────────────────────────────────────── */
  function animateCounter(el, raw) {
    /* Parse: "2.4M", "86K", "₹4.2Cr", "200+" */
    const prefix  = raw.match(/^[₹]/)        ? raw.match(/^[₹]/)[0]        : '';
    const suffix  = raw.match(/[KMCr+]+$/)   ? raw.match(/[KMCr+]+$/)[0]   : '';
    const numStr  = raw.replace(prefix, '').replace(suffix, '');
    const target  = parseFloat(numStr);

    if (isNaN(target)) return;

    const duration = 1400;
    const start    = performance.now();
    el.classList.add('counting');

    function step(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      /* easeOutExpo */
      const ease     = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current  = target * ease;
      const display  = Number.isInteger(target) ? Math.round(current) : current.toFixed(1);
      el.textContent = prefix + display + suffix;

      if (progress < 1) requestAnimationFrame(step);
      else {
        el.textContent = raw; /* restore exact original */
        el.classList.remove('counting');
      }
    }
    requestAnimationFrame(step);
  }

  function initStatCounters() {
    const stats = document.querySelectorAll('.stat-n');
    if (!stats.length) return;

    const originals = [...stats].map((el) => el.textContent.trim());

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el  = entry.target;
            const idx = [...stats].indexOf(el);
            setTimeout(() => animateCounter(el, originals[idx]), idx * 120);
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.5 }
    );

    stats.forEach((el) => observer.observe(el));
  }

  /* ─────────────────────────────────────────
     6. ACTION TABS
  ───────────────────────────────────────── */
  function initTabs() {
    const tabs  = document.querySelectorAll('.atab');
    const panel = document.querySelector('.action-panel');
    if (!tabs.length || !panel) return;

    /* Wrap panel content so we can fade it */
    const innerContent = panel.innerHTML;
    panel.innerHTML = `<div class="tab-panel-content">${innerContent}</div>`;
    panel.querySelector('.tab-panel-content').classList.add('visible');

    // FIX 2: All five tab keys now match the HTML tab labels exactly (case-sensitive)
    // Previously 'Rewards wallet', 'Impact tracker', 'Corporate portal' were missing,
    // causing those tabs to render a blank panel on click.
    const tabContents = {
      'Drop-off finder': {
        title: 'Experience ReLoop',
        blobs: [
          { color: 'blob1a', label: 'Home Pickup',     btn: 'Start a pickup',   id: 'blob1a', gradFrom: '#cc88cc', gradMid: '#8866bb', gradTo: '#5544aa' },
          { color: 'blob2a', label: 'Drop-off Points', btn: 'Find drop-off',    id: 'blob2a', gradFrom: '#f5a855', gradMid: '#e07830', gradTo: '#c05820' },
          { color: 'blob3a', label: 'Rewards Wallet',  btn: 'View rewards',     id: 'blob3a', gradFrom: '#a8d87a', gradMid: '#72b84a', gradTo: '#4a8830' },
        ]
      },
      'Pickup booking': {
        title: 'Book a Pickup',
        blobs: [
          { id: 'pbA', label: 'Choose date',    btn: 'Pick a slot',      gradFrom: '#88ccee', gradMid: '#4488cc', gradTo: '#2255aa' },
          { id: 'pbB', label: 'Add devices',    btn: 'List items',       gradFrom: '#ee8888', gradMid: '#cc5555', gradTo: '#aa3333' },
          { id: 'pbC', label: 'Confirm pickup', btn: 'Schedule now',     gradFrom: '#88eecc', gradMid: '#44ccaa', gradTo: '#228877' },
        ]
      },
      'Rewards wallet': {
        title: 'Your Rewards',
        blobs: [
          { id: 'rwA', label: 'Check balance',  btn: 'View points',      gradFrom: '#f5cc55', gradMid: '#e0aa30', gradTo: '#c08810' },
          { id: 'rwB', label: 'Redeem UPI',     btn: 'Redeem cash',      gradFrom: '#cc88ee', gradMid: '#aa55cc', gradTo: '#8833aa' },
          { id: 'rwC', label: 'Gift vouchers',  btn: 'Browse vouchers',  gradFrom: '#88ccaa', gradMid: '#55aa77', gradTo: '#338855' },
        ]
      },
      'Impact tracker': {
        title: 'Your Environmental Impact',
        blobs: [
          { id: 'itA', label: 'CO₂ offset',        btn: 'See stats',        gradFrom: '#aaddaa', gradMid: '#66aa66', gradTo: '#338833' },
          { id: 'itB', label: 'Materials saved',    btn: 'View breakdown',   gradFrom: '#aaccee', gradMid: '#6699cc', gradTo: '#3366aa' },
          { id: 'itC', label: 'Landfill diverted',  btn: 'Full dashboard',   gradFrom: '#ccaadd', gradMid: '#aa77cc', gradTo: '#885599' },
        ]
      },
      'Corporate portal': {
        title: 'Corporate Portal',
        blobs: [
          { id: 'cpA', label: 'Bulk orders',    btn: 'Request quote',    gradFrom: '#ddccaa', gradMid: '#ccaa77', gradTo: '#aa8844' },
          { id: 'cpB', label: 'CSR reports',    btn: 'Download report',  gradFrom: '#aabbcc', gradMid: '#778899', gradTo: '#445566' },
          { id: 'cpC', label: 'Team accounts',  btn: 'Manage team',      gradFrom: '#ccbbaa', gradMid: '#aa9977', gradTo: '#887755' },
        ]
      },
    };

    function buildBlobSVG(blob, index) {
      const uid = blob.id + '_' + index;
      return `
        <svg width="180" height="180" viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute;">
          <defs>
            <radialGradient id="${uid}" cx="40%" cy="35%" r="75%">
              <stop offset="0%"   stop-color="${blob.gradFrom}"/>
              <stop offset="55%"  stop-color="${blob.gradMid}"/>
              <stop offset="100%" stop-color="${blob.gradTo}"/>
            </radialGradient>
          </defs>
          <path d="M90 12 C106 10 122 18 132 30 C142 42 146 58 144 72 C142 86 136 100 126 112 C116 124 102 134 90 136 C78 138 64 132 54 122 C44 112 38 98 36 84 C34 70 36 56 44 44 C52 32 62 20 74 14 C80 12 85 12 90 12Z" fill="url(#${uid})"/>
          <path d="M90 12 C100 6 114 10 124 20 C134 30 140 44 140 58 C140 72 136 86 128 98 C120 110 108 122 96 128 C84 134 70 132 58 124 C46 116 38 102 36 88 C34 74 38 60 46 48 C54 36 66 24 78 16 C83 13 87 12 90 12Z" fill="url(#${uid})" opacity="0.35"/>
        </svg>
      `;
    }

    function buildPanelHTML(data) {
      const blobsHTML = data.blobs.map((blob, i) => `
        <div class="blob-card">
          <div class="blob-wrap">
            ${buildBlobSVG(blob, i)}
            <button class="blob-btn">${blob.btn}</button>
          </div>
          <div class="blob-label">${blob.label}</div>
        </div>
      `).join('');

      return `
        <div class="panel-header">
          <span class="panel-title">${data.title}</span>
          <span class="live-badge"><span class="live-dot"></span>LIVE</span>
        </div>
        <div class="blob-row">${blobsHTML}</div>
      `;
    }

    function switchTab(tab) {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');

      const content = panel.querySelector('.tab-panel-content');
      if (!content) return;

      /* fade out */
      content.classList.remove('visible');

      setTimeout(() => {
        const key  = tab.textContent.trim();
        const data = tabContents[key];
        if (data) content.innerHTML = buildPanelHTML(data);
        /* fade in */
        requestAnimationFrame(() => {
          requestAnimationFrame(() => content.classList.add('visible'));
        });
      }, 220);
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => switchTab(tab));
    });
  }

  /* ─────────────────────────────────────────
     7. RIPPLE ON BUTTONS
  ───────────────────────────────────────── */
  function initRipple() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      if (getComputedStyle(btn).position === 'static') {
        btn.style.position = 'relative';
      }
      btn.style.overflow = 'hidden';

      const rect   = btn.getBoundingClientRect();
      const size   = Math.max(rect.width, rect.height) * 2;
      const x      = e.clientX - rect.left - size / 2;
      const y      = e.clientY - rect.top  - size / 2;

      const ripple = document.createElement('span');
      ripple.className = 'ripple';
      ripple.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px;`;
      btn.appendChild(ripple);

      ripple.addEventListener('animationend', () => ripple.remove());
    });
  }

  /* ─────────────────────────────────────────
     8. LOGO ROW MARQUEE ON HOVER
  ───────────────────────────────────────── */
  function initLogoMarquee() {
    const row = document.querySelector('.logos-row');
    if (!row) return;

    /* On mobile / when wrapping, skip */
    if (row.scrollWidth <= row.clientWidth) return;
  }

  /* ─────────────────────────────────────────
     9. HERO BUTTON HOVER TEXT SWAP
  ───────────────────────────────────────── */
  function initHeroButtons() {
    const schedulBtn = document.querySelector('.hero-btns .btn-dk');
    if (!schedulBtn) return;
    /* keep original text, swap on hover */
    const orig = schedulBtn.textContent;
    schedulBtn.addEventListener('mouseenter', () => {
      schedulBtn.textContent = 'Pick a time →';
    });
    schedulBtn.addEventListener('mouseleave', () => {
      schedulBtn.textContent = orig;
    });
  }

  /* ─────────────────────────────────────────
     10. SMOOTH ANCHOR SCROLL (nav links)
  ───────────────────────────────────────── */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', (e) => {
        const target = document.querySelector(a.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  /* ─────────────────────────────────────────
     11. STEP BOXES — active highlight
         as you scroll past each
  ───────────────────────────────────────── */
  function initStepHighlight() {
    const boxes = document.querySelectorAll('.sbox');
    if (!boxes.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.background = '#faf9fe';
            setTimeout(() => {
              entry.target.style.background = '';
            }, 600);
          }
        });
      },
      { threshold: 0.7 }
    );
    boxes.forEach((b) => observer.observe(b));
  }

  /* ─────────────────────────────────────────
     12. FOOTER LINK HOVER INDICATOR
  ───────────────────────────────────────── */
  function initFooterLinks() {
    document.querySelectorAll('.fcol a').forEach((a) => {
      a.setAttribute('data-tip', '→');
    });
  }

  /* ─────────────────────────────────────────
     13. DCARD ICON TILT ON MOUSE MOVE
  ───────────────────────────────────────── */
  function initCardTilt() {
    document.querySelectorAll('.dcard, .ncard').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect   = card.getBoundingClientRect();
        const cx     = rect.left + rect.width  / 2;
        const cy     = rect.top  + rect.height / 2;
        const dx     = (e.clientX - cx) / (rect.width  / 2);
        const dy     = (e.clientY - cy) / (rect.height / 2);
        const maxRot = 3;
        card.style.transform = `translateY(-4px) rotateX(${-dy * maxRot}deg) rotateY(${dx * maxRot}deg)`;
        card.style.transition = 'transform 0.1s linear, box-shadow 0.35s, border-color 0.35s';
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform  = '';
        card.style.transition = '';
      });
    });
  }

  /* ─────────────────────────────────────────
     14. CTA CARD — mouse parallax glow
  ───────────────────────────────────────── */
  function initCtaParallax() {
    const card = document.querySelector('.cta-card');
    if (!card) return;

    card.addEventListener('mousemove', (e) => {
      const rect  = card.getBoundingClientRect();
      const x     = ((e.clientX - rect.left) / rect.width  - 0.5) * 2;
      const y     = ((e.clientY - rect.top)  / rect.height - 0.5) * 2;

      const orb = card.querySelector('.cta-orb-t');
      if (orb) {
        orb.style.transform = `translateX(calc(-50% + ${x * 24}px)) translateY(${y * 12}px)`;
        orb.style.opacity   = '1.6';
      }
    });
    card.addEventListener('mouseleave', () => {
      const orb = card.querySelector('.cta-orb-t');
      if (orb) {
        orb.style.transform = '';
        orb.style.opacity   = '';
      }
    });
  }

  /* ─────────────────────────────────────────
     15. FEAT CARD ILLUSTRATION DRIFT
  ───────────────────────────────────────── */
  function initFeatIllus() {
    const illus = document.querySelector('.feat-illus');
    if (!illus) return;

    illus.addEventListener('mousemove', (e) => {
      const rect = illus.getBoundingClientRect();
      const x    = ((e.clientX - rect.left) / rect.width  - 0.5) * 2;
      const y    = ((e.clientY - rect.top)  / rect.height - 0.5) * 2;
      const svg  = illus.querySelector('svg');
      if (svg) {
        svg.style.transform  = `translate(${x * 8}px, ${y * 6}px) scale(1.02)`;
        svg.style.transition = 'transform 0.1s linear';
      }
    });
    illus.addEventListener('mouseleave', () => {
      const svg = illus.querySelector('svg');
      if (svg) {
        svg.style.transform  = '';
        svg.style.transition = 'transform 0.6s cubic-bezier(0.22,1,0.36,1)';
      }
    });
  }

  /* ─────────────────────────────────────────
     16. BLOB SCALE RING PULSE on hover
  ───────────────────────────────────────── */
  function initBlobPulse() {
    document.addEventListener('mouseover', (e) => {
      const wrap = e.target.closest('.blob-wrap');
      if (!wrap) return;
      wrap.querySelectorAll('path').forEach((p, i) => {
        p.style.transition = `opacity 0.4s ${i * 0.05}s`;
      });
    });
  }

  /* ─────────────────────────────────────────
     INIT ALL
  ───────────────────────────────────────── */
  function init() {
    /* Custom cursor — skip on touch devices */
    if (window.matchMedia('(pointer: fine)').matches) {
      initCursor();
    }

    initNav();
    initHero();
    initScrollReveal();
    initStatCounters();
    initTabs();
    initRipple();
    initLogoMarquee();
    initHeroButtons();
    initSmoothScroll();
    initStepHighlight();
    // FIX 3: initFooterLinks was defined but never called — footer arrow tooltips now work
    initFooterLinks();
    initCardTilt();
    initCtaParallax();
    initFeatIllus();
    initBlobPulse();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
