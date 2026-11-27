/* Creative Hacks — website interactions */
(() => {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- sticky nav + mobile menu ---------- */
  const nav = document.getElementById('nav');
  const toggle = nav.querySelector('.nav__toggle');
  const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 30);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const setMenu = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    toggle.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
  };
  toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
  nav.querySelectorAll('.nav__links a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); } });
  document.addEventListener('click', (e) => { if (nav.classList.contains('is-open') && !nav.contains(e.target)) setMenu(false); });

  /* ---------- reveal on scroll ---------- */
  const revealTargets = document.querySelectorAll('[data-reveal], [data-steps]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    revealTargets.forEach((el) => io.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('in'));
  }

  /* ---------- hero video: sound toggle, pause when off-screen ---------- */
  const video = document.querySelector('.phone video');
  const soundBtn = document.querySelector('.phone__sound');
  if (video && soundBtn) {
    const label = soundBtn.querySelector('span');
    const glyph = soundBtn.querySelector('use');
    if (reduceMotion) { video.removeAttribute('autoplay'); video.pause(); }
    soundBtn.addEventListener('click', () => {
      const turnOn = video.muted;
      video.muted = !turnOn;
      if (turnOn) { video.currentTime = 0; video.play().catch(() => {}); }
      soundBtn.setAttribute('aria-pressed', String(turnOn));
      glyph.setAttribute('href', turnOn ? '#i-sound' : '#i-mute');
      label.textContent = turnOn ? 'Sound on' : 'Tap for sound';
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) { if (!reduceMotion || !video.muted) video.play().catch(() => {}); }
        else video.pause();
      }, { threshold: 0.25 }).observe(video);
    }
  }

  /* ---------- growth funnel animation ---------- */
  const canvas = document.getElementById('funnel');
  if (canvas) initFunnel(canvas);

  function mulberry32(seed) {
    return () => {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function initFunnel(cv) {
    const ctx = cv.getContext('2d');
    const rand = mulberry32(11);
    const PERIOD = 3.4, FALL = 1.8, TO_BADGE = 0.4;
    const parts = Array.from({ length: 74 }, () => {
      const q = rand();
      return { u: rand() * 2 - 1, ts: rand() * PERIOD, lv: q < 0.5 ? 0 : q < 0.8 ? 1 : 2, sz: 2.4 + rand() * 2.4, ph: rand() * 6.28 };
    });
    let W = 0, H = 0, running = false, raf = 0;

    const tiers = () => {
      const top = H * 0.03, th = H * 0.19, gap = H * 0.025, full = W * 0.96;
      return [
        { y: top, h: th, a: full, b: full * 0.83, label: 'AWARENESS', g: ['#73ABFF', '#4A86F2'], tc: '#FFFFFF' },
        { y: top + th + gap, h: th, a: full * 0.81, b: full * 0.64, label: 'CONSIDERATION', g: ['#3F7AF0', '#2A60DC'], tc: '#FFFFFF' },
        { y: top + 2 * (th + gap), h: th, a: full * 0.62, b: full * 0.45, label: 'CONVERSION', g: ['#FFFFFF', '#E2EDFF'], tc: '#0E2A6B' },
      ];
    };
    const halfWidth = (T, y) => {
      for (let i = 0; i < T.length; i++) {
        const t = T[i];
        if (y < t.y) return (i ? T[i - 1].b : t.a) / 2;
        if (y <= t.y + t.h) return (t.a + (t.b - t.a) * (y - t.y) / t.h) / 2;
      }
      return T[T.length - 1].b / 2;
    };

    function resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const box = cv.getBoundingClientRect();
      W = box.width; H = box.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw(performance.now() / 1000);
    }

    function draw(time) {
      if (!W || !H) return;
      ctx.clearRect(0, 0, W, H);
      const T = tiers(), cx = W / 2;
      const Y0 = T[0].y - H * 0.01, Y1 = T[2].y + T[2].h, bx = cx, by = H * 0.83;

      // tiers
      for (const t of T) {
        const g = ctx.createLinearGradient(0, t.y, 0, t.y + t.h);
        g.addColorStop(0, t.g[0]); g.addColorStop(1, t.g[1]);
        ctx.save();
        ctx.fillStyle = g; ctx.strokeStyle = g; ctx.lineJoin = 'round'; ctx.lineWidth = 16;
        ctx.shadowColor = 'rgba(0,10,60,.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
        ctx.beginPath();
        ctx.moveTo(cx - t.a / 2 + 8, t.y + 8); ctx.lineTo(cx + t.a / 2 - 8, t.y + 8);
        ctx.lineTo(cx + t.b / 2 - 8, t.y + t.h - 8); ctx.lineTo(cx - t.b / 2 + 8, t.y + t.h - 8);
        ctx.closePath(); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.stroke();
        ctx.restore();
      }

      // audience dots: most drop out at each stage, the rest become customers
      let pulse = 0;
      for (const p of parts) {
        const lt = (((time - p.ts) % PERIOD) + PERIOD) % PERIOD;
        const k = lt / FALL;
        const yEnd = p.lv === 0 ? T[0].y + T[0].h : p.lv === 1 ? T[1].y + T[1].h : Y1 + 1;
        let y = Y0 + (Y1 - Y0) * Math.min(k, 1);
        let x = cx + p.u * halfWidth(T, y) * 0.8 + Math.sin(lt * 5 + p.ph) * 3;
        let a = Math.min(1, lt * 6);
        let col = y > T[2].y && y <= Y1 ? '#3169D7' : '#FFFFFF';
        if (p.lv < 2 && y > yEnd) {
          const over = (y - yEnd) / (H * 0.05);
          if (over >= 1) continue;
          a *= 1 - over; x += Math.sign(p.u || 1) * over * W * 0.06; col = '#9DB8EC';
        } else if (k >= 1) {
          const m = (lt - FALL) / TO_BADGE;
          if (m >= 1) {
            const d = lt - FALL - TO_BADGE;
            if (d < 0.6) pulse = Math.max(pulse, Math.exp(-d * 8));
            continue;
          }
          const e = m * m * m, xe = cx + p.u * halfWidth(T, Y1) * 0.8;
          x = xe + (bx - xe) * e; y = Y1 + (by - Y1) * e; col = '#FFFFFF';
        }
        ctx.save();
        ctx.globalAlpha = a; ctx.fillStyle = col;
        if (col === '#FFFFFF') { ctx.shadowColor = 'rgba(140,210,255,.9)'; ctx.shadowBlur = 8; }
        ctx.beginPath(); ctx.arc(x, y, p.sz, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // stage labels
      const fs = Math.max(12, Math.min(26, W * 0.05));
      ctx.font = `700 ${fs}px Poppins, "Segoe UI", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (const t of T) { ctx.fillStyle = t.tc; ctx.fillText(t.label, cx, t.y + t.h / 2); }

      // customer badge
      const r = W * 0.085 * (1 + 0.08 * pulse);
      const glow = ctx.createRadialGradient(bx, by, 0, bx, by, r * 3);
      glow.addColorStop(0, `rgba(143,211,255,${0.35 + 0.25 * pulse})`); glow.addColorStop(1, 'rgba(143,211,255,0)');
      ctx.fillStyle = glow; ctx.fillRect(bx - r * 3, by - r * 3, r * 6, r * 6);
      ctx.save(); ctx.fillStyle = '#FFFFFF'; ctx.shadowColor = 'rgba(0,10,60,.4)'; ctx.shadowBlur = 20;
      ctx.beginPath(); ctx.arc(bx, by, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      drawPeople(bx, by + r * 0.06, r * 0.62);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 ${fs * 0.95}px Poppins, "Segoe UI", sans-serif`;
      ctx.fillText('MORE CUSTOMERS', bx, by + r + fs * 1.3);
    }

    function drawPeople(x, y, s) {
      ctx.save(); ctx.translate(x, y); ctx.scale(s / 12, s / 12); ctx.translate(-12, -12);
      ctx.strokeStyle = '#3169D7'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      const circ = (cx, cy, rr) => { ctx.beginPath(); ctx.arc(cx, cy, rr, 0, Math.PI * 2); ctx.stroke(); };
      circ(12, 8, 3.2); circ(5, 10, 2.1); circ(19, 10, 2.1);
      ctx.beginPath(); ctx.arc(12, 19.5, 5.7, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.arc(5.2, 18.6, 3.7, Math.PI * 1.02, Math.PI * 1.62); ctx.stroke();
      ctx.beginPath(); ctx.arc(18.8, 18.6, 3.7, Math.PI * 1.38, Math.PI * 1.98); ctx.stroke();
      ctx.restore();
    }

    const loop = (now) => { draw(now / 1000); if (running) raf = requestAnimationFrame(loop); };
    const start = () => { if (!running && !reduceMotion) { running = true; raf = requestAnimationFrame(loop); } };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(cv); else window.addEventListener('resize', resize);
    resize();
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop()), { threshold: 0.05 }).observe(cv);
    } else start();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => draw(performance.now() / 1000));
  }

  /* ---------- footer year ---------- */
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
