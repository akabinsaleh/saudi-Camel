/* =====================================================================
   Atelier — Web Design project
   Abdul Aziz & Rayan · Al-Yamama University · 2026

   Myjs.js — shared script for every page.
     • Hide-on-scroll-down behaviour for the floating nav (all pages)
     • Contact form handler (contact page only, if present)
     • Scroll-scrubbed video frame cache + paint loop (home page only,
       if the source video and display canvas are present)
   ===================================================================== */

const REDUCED   = matchMedia('(prefers-reduced-motion: reduce)').matches;
const IS_MOBILE = matchMedia('(max-width: 760px)').matches;

const headerEl = document.getElementById('header');

// ===================================================================
// 1. Header hide-on-scroll-down (runs on every page)
// ===================================================================

if (headerEl) {
  let lastY = 0;
  let pending = false;
  window.addEventListener('scroll', () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const d = y - lastY;
      if      (y < 60)  headerEl.classList.remove('is-hidden');
      else if (d >  4)  headerEl.classList.add('is-hidden');
      else if (d < -4)  headerEl.classList.remove('is-hidden');
      lastY = y;
      pending = false;
    });
  }, { passive: true });
}

// ===================================================================
// 2. Contact form handler (contact page only)
// ===================================================================

const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const sent = document.getElementById('contact-form__sent');
    if (sent) {
      sent.hidden = false;
      sent.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    contactForm.reset();
  });
}

// Custom <select> replacement (contact page)
document.querySelectorAll('[data-select]').forEach((root) => {
  const btn   = root.querySelector('.select__btn');
  const menu  = root.querySelector('.select__menu');
  const value = root.querySelector('.select__value');
  const input = root.querySelector('input[type="hidden"]');
  const opts  = Array.from(root.querySelectorAll('.select__opt'));
  let activeIdx = opts.findIndex((o) => o.classList.contains('is-selected'));
  if (activeIdx < 0) activeIdx = 0;

  function open() {
    menu.hidden = false;
    requestAnimationFrame(() => root.classList.add('is-open'));
    btn.setAttribute('aria-expanded', 'true');
    setActive(activeIdx);
  }
  function close() {
    root.classList.remove('is-open');
    btn.setAttribute('aria-expanded', 'false');
    setTimeout(() => { if (!root.classList.contains('is-open')) menu.hidden = true; }, 220);
  }
  function setActive(i) {
    activeIdx = (i + opts.length) % opts.length;
    opts.forEach((o, j) => o.classList.toggle('is-active', j === activeIdx));
    opts[activeIdx].scrollIntoView({ block: 'nearest' });
  }
  function pick(i) {
    opts.forEach((o, j) => {
      const sel = j === i;
      o.classList.toggle('is-selected', sel);
      o.setAttribute('aria-selected', sel ? 'true' : 'false');
    });
    value.textContent = opts[i].dataset.value;
    input.value = opts[i].dataset.value;
    close();
    btn.focus();
  }

  btn.addEventListener('click', () => {
    if (root.classList.contains('is-open')) close(); else open();
  });
  opts.forEach((opt, i) => {
    opt.addEventListener('mouseenter', () => setActive(i));
    opt.addEventListener('click', () => pick(i));
  });
  document.addEventListener('click', (e) => {
    if (!root.contains(e.target)) close();
  });
  root.addEventListener('keydown', (e) => {
    if (!root.classList.contains('is-open')) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault(); open();
      }
      return;
    }
    if      (e.key === 'Escape')    { e.preventDefault(); close(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive(activeIdx + 1); }
    else if (e.key === 'ArrowUp')   { e.preventDefault(); setActive(activeIdx - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(activeIdx); }
  });
});

// ===================================================================
// 3. HOME PAGE — scroll-scrubbed film
//
// Everything below only runs if the home page elements are present
// (the offscreen <video> + the display <canvas>).
// ===================================================================

const video    = document.getElementById('film-source');
const canvas   = document.getElementById('film');
const scroller = document.querySelector('.scroller');
const loader   = document.getElementById('loader');

if (video && canvas && scroller) {

  // Always start at the top on a fresh load — the browser otherwise
  // restores the previous scroll position before the scroller has its
  // height, which makes the first few scrolls feel "stuck".
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });

  // Frame cache resolution (1440p on desktop, 720p on mobile).
  const MAX_DIM      = IS_MOBILE ? 720 : 2560;
  const CAPTURE_RATE = IS_MOBILE ? 2.0 : 2.0;

  video.pause();

  // ---- Display canvas -----------------------------------------------

  let lastCanvasW = 0;
  let lastCanvasH = 0;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, IS_MOBILE ? 1.25 : 1.5);
    const w   = Math.floor(window.innerWidth  * dpr);
    const h   = Math.floor(window.innerHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
    }
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
  }
  resizeCanvas();

  // ---- Frame cache --------------------------------------------------

  const frames    = [];
  const capCanvas = document.createElement('canvas');
  const capCtx    = capCanvas.getContext('2d', { alpha: false });

  async function captureAllFrames(onProgress) {
    await new Promise((resolve) => {
      if (video.readyState >= 1 && video.videoWidth) resolve();
      else video.addEventListener('loadedmetadata', resolve, { once: true });
    });

    const scale = Math.min(1, MAX_DIM / Math.max(video.videoWidth, video.videoHeight));
    capCanvas.width  = Math.max(1, Math.round(video.videoWidth  * scale));
    capCanvas.height = Math.max(1, Math.round(video.videoHeight * scale));

    return new Promise(async (resolve) => {
      let lastT = -Infinity;
      const pending = [];
      let finished = false;

      const finalize = () => {
        if (finished) return;
        finished = true;
        try { video.pause(); } catch (_) {}
        const watchdog = new Promise((res) => setTimeout(res, 4000));
        Promise.race([Promise.all(pending), watchdog]).then(() => {
          frames.sort((a, b) => a.t - b.t);
          resolve();
        });
      };

      const handle = (now, metadata) => {
        const t = metadata.mediaTime;
        if (t > lastT + 0.001) {
          capCtx.drawImage(video, 0, 0, capCanvas.width, capCanvas.height);
          pending.push(
            createImageBitmap(capCanvas)
              .then((bm) => frames.push({ t, bitmap: bm }))
              .catch(() => {})
          );
          lastT = t;
        }
        if (onProgress) onProgress(Math.min(1, t / Math.max(video.duration, 0.001)));

        if (t < video.duration - 0.05) {
          video.requestVideoFrameCallback(handle);
        } else {
          finalize();
        }
      };

      video.addEventListener('ended', finalize, { once: true });
      video.muted        = true;
      video.playbackRate = CAPTURE_RATE;
      try { video.currentTime = 0; } catch (_) {}
      try { await video.play(); } catch (_) {}

      if ('requestVideoFrameCallback' in HTMLVideoElement.prototype) {
        video.requestVideoFrameCallback(handle);
      } else {
        const id = setInterval(() => {
          const t = video.currentTime;
          if (t > lastT + 0.001) {
            capCtx.drawImage(video, 0, 0, capCanvas.width, capCanvas.height);
            pending.push(
              createImageBitmap(capCanvas)
                .then((bm) => frames.push({ t, bitmap: bm }))
                .catch(() => {})
            );
            lastT = t;
            if (onProgress) onProgress(Math.min(1, t / Math.max(video.duration, 0.001)));
          }
          if (video.ended || t >= video.duration - 0.05) {
            clearInterval(id);
            finalize();
          }
        }, 1000 / 30);
      }
    });
  }

  // ---- Drawing — pick nearest cached frame, cover-fit ---------------

  let drawnT = -1;

  function drawAt(t) {
    if (!frames.length) return;
    let lo = 0, hi = frames.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (frames[mid].t < t) lo = mid + 1;
      else                    hi = mid;
    }
    const after  = frames[lo];
    const before = frames[Math.max(0, lo - 1)];
    const f = Math.abs(t - before.t) < Math.abs(t - after.t) ? before : after;

    if (f.t === drawnT && canvas.width === lastCanvasW && canvas.height === lastCanvasH) return;
    drawnT = f.t;
    lastCanvasW = canvas.width;
    lastCanvasH = canvas.height;

    const cw = canvas.width, ch = canvas.height;
    const fw = f.bitmap.width, fh = f.bitmap.height;
    const cAspect = cw / ch, fAspect = fw / fh;
    let dw, dh, dx, dy;
    if (cAspect > fAspect) {
      dw = cw;  dh = cw / fAspect;
      dx = 0;   dy = (ch - dh) / 2;
    } else {
      dh = ch;  dw = ch * fAspect;
      dx = (cw - dw) / 2; dy = 0;
    }
    ctx.drawImage(f.bitmap, dx, dy, dw, dh);
  }

  // ---- Scroll → time -----------------------------------------------

  const PX_PER_SECOND = 600;

  function applyScrollerHeight() {
    if (!isFinite(video.duration) || video.duration <= 0) return;
    scroller.style.height =
      Math.round(video.duration * PX_PER_SECOND + window.innerHeight) + 'px';
  }
  video.addEventListener('loadedmetadata', applyScrollerHeight, { once: true });
  window.addEventListener('resize', () => {
    resizeCanvas();
    applyScrollerHeight();
    drawnT = -1;
  });

  let target = 0;
  function getScrubMax() {
    return Math.max(0, scroller.offsetHeight - window.innerHeight);
  }
  function readScroll() {
    if (!isFinite(video.duration)) return;
    const max = getScrubMax();
    const p   = max > 0 ? Math.max(0, Math.min(1, window.scrollY / max)) : 0;
    target = p * video.duration;
  }
  window.addEventListener('scroll', readScroll, { passive: true });

  // ---- Direction-aware edge auto-snap ------------------------------

  let snapLastY = 0;
  let snapDir   = 0;
  let snapTimer = null;
  let snapping  = false;

  window.addEventListener('scroll', () => {
    if (snapping) return;
    const y = window.scrollY;
    if      (y > snapLastY + 1) snapDir =  1;
    else if (y < snapLastY - 1) snapDir = -1;
    snapLastY = y;
    if (snapTimer) clearTimeout(snapTimer);
    snapTimer = setTimeout(maybeSnap, 220);
  }, { passive: true });

  function maybeSnap() {
    const scrubMax = getScrubMax();
    if (scrubMax <= 0) return;
    const y = window.scrollY;
    if (y > scrubMax + 8) return;          // user is in the essay below
    const p = y / scrubMax;
    let goal = -1;
    if (snapDir > 0 && p > 0.70) goal = scrubMax;
    if (snapDir < 0 && p < 0.30) goal = 0;
    if (goal < 0) return;
    if (Math.abs(y - goal) < 4) return;
    snapping = true;
    glideTo(goal, 550).then(() => { snapping = false; });
  }

  function glideTo(targetY, ms) {
    return new Promise((resolve) => {
      const startY = window.scrollY;
      const dist   = targetY - startY;
      const t0     = performance.now();
      function step() {
        const t = Math.min(1, (performance.now() - t0) / ms);
        const eased = 1 - Math.pow(1 - t, 3);
        window.scrollTo(0, startY + dist * eased);
        if (t < 1) requestAnimationFrame(step);
        else       resolve();
      }
      requestAnimationFrame(step);
    });
  }

  // ---- Render tick — paint the frame for the current scroll target -

  function tick() {
    drawAt(target);
    requestAnimationFrame(tick);
  }

  // ---- Boot orchestration ------------------------------------------

  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();

  const videoCanPlay = new Promise((resolve) => {
    if (video.readyState >= 3) resolve();
    else {
      video.addEventListener('loadeddata', resolve, { once: true });
      video.addEventListener('canplay',    resolve, { once: true });
    }
  });

  (async function boot() {
    const bar = loader ? loader.querySelector('.loader__bar span') : null;
    if (bar) {
      bar.style.transition = 'transform 0.25s linear';
      bar.style.transform  = 'scaleX(0.20)';
    }

    await Promise.all([videoCanPlay, fontsReady]);

    applyScrollerHeight();
    await captureAllFrames((p) => {
      if (bar) bar.style.transform = `scaleX(${0.20 + p * 0.75})`;
    });

    if (bar) bar.style.transform = 'scaleX(1)';
    try { video.playbackRate = 1; video.currentTime = 0; } catch (_) {}

    // Snap to the top one more time in case the user touched the wheel
    // during loading, then sync target to the actual scroll position
    // before the first paint — so scroll #1 already moves the canvas.
    window.scrollTo(0, 0);
    readScroll();
    drawnT = -1;
    drawAt(target);

    requestAnimationFrame(tick);
    if (loader) setTimeout(() => loader.classList.add('is-gone'), 280);
  })();
}
