# Atelier — Project Documentation

A web design project for the **Web Design** course at
**Al-Yamama University**, by **Abdul Aziz** and **Rayan**.

---

## 1. Project Overview

A four-page website built around a single cinematic centerpiece: a
**scroll-scrubbed 4 K zoom-in film**. As the visitor scrolls on the
home page, the camera pushes in; as they scroll back, it pulls out.
Below the film, an editorial essay scrolls into view with a reference
image, an ordered list, an unordered list, and a comparison table.

Every page shares a slim floating navigation pill at the top (with
links to Home, About, Contact, and Products) and a clean site footer
listing the authors, the course, and the copyright.

The site is a **single static folder** — no frameworks, no build
step, no server-side code.

---

## 2. Required Files

The brief required exactly these files; the project ships them all:

| File           | Role                                                    |
|----------------|---------------------------------------------------------|
| `index.html`   | Home page (the cinematic scroll-scrubbed film + essay)  |
| `about.html`   | About page (the studio, the project, the makers)        |
| `contact.html` | Contact page (info block + a working contact form)      |
| `product.html` | Products page (a four-up grid of limited editions)      |
| `MyStyle.css`  | All styling for every page                              |
| `Myjs.js`      | Shared JavaScript across all pages                      |

Plus the project assets:

| File             | What it is                          |
|------------------|-------------------------------------|
| `video.mp4`      | The 4 K zoom-in film                |
| `product 1.png`  | Image for product 1 + essay figure  |
| `product 2.png`  | Image for product 2                 |
| `README.md`      | Short how-to-run guide              |
| `DOCS.md`        | This file                           |

---

## 3. Site Structure

Every page contains:

- **Header** — website title (`Atelier`) and a navigation toolbar
  with links to **Home**, **About**, **Contact**, **Products**.
  The header is a floating, frosted-glass pill that hides when the
  visitor scrolls down and returns when they scroll up.
- **Page content** — different on every page.
- **Footer** — three columns:
  *Students* (Abdul Aziz, Rayan), *Course* (Web Design),
  *Copyright* (`@Alyamamah University 2026`).

```
┌────────────────────────────────────────────┐
│   • Atelier  │  HOME  ABOUT  CONTACT  …    │  ← floating pill
└────────────────────────────────────────────┘

       (page content — different per page)

┌────────────────────────────────────────────┐
│ STUDENTS    │  COURSE      │  COPYRIGHT    │
│ Abdul Aziz  │  Web Design  │  @Alyamamah…  │  ← shared footer
│ Rayan       │              │               │
└────────────────────────────────────────────┘
```

---

## 4. Technology Stack

- **HTML5** — semantic structure, no templating engine.
- **CSS3** — modern features: `backdrop-filter`, CSS custom properties,
  `clamp()` for fluid typography, gradients, animations,
  `aspect-ratio`, CSS Grid.
- **Vanilla JavaScript (ES Modules)** — no React, no jQuery.
- **Canvas 2D API** — for painting cached video frames on the home page.
- **`requestVideoFrameCallback`** — modern API for capturing every
  frame of a video as it plays.
- **`createImageBitmap`** — converts each captured frame into a
  GPU-uploadable bitmap that paints in milliseconds.

The only network dependency is **Google Fonts** (Fraunces + Inter).

---

## 5. The Pages

### 5.1  Home (`index.html`)

- A loading screen while the film's frames are being decoded.
- The scroll-scrubbed 4 K hero film.
- An editorial essay below: image, ordered list, unordered list,
  comparison table.

### 5.2  About (`about.html`)

- A page hero with a large italic-accent headline.
- A prose section about the project.
- A two-up grid of **people** cards (one per author) with role and bio.
- A pull quote.

### 5.3  Contact (`contact.html`)

- A page hero introducing the form.
- A two-column layout: **info block** on the left (studio, email,
  hours, authors) and a **contact form** on the right with name,
  email, subject, and message fields.
- Submitting the form (without leaving the page) shows a "thank you"
  confirmation message.

### 5.4  Products (`product.html`)

- A page hero introducing the editions.
- A two-by-two grid of **product cards**, each with image, edition
  number, title, description, price, and an "Inquire" link to the
  contact page.

---

## 6. HTML — Shared Structure

Every page is built around the same scaffold:

```html
<body class="page page--home">

  <!-- Header : title + nav toolbar -->
  <header class="nav" id="header">
    <a class="nav__brand" href="./index.html">
      <span class="nav__dot"></span>
      <span class="nav__word">Atelier</span>
    </a>
    <nav class="nav__links">
      <a href="./index.html"   class="is-current">Home</a>
      <a href="./about.html">About</a>
      <a href="./contact.html">Contact</a>
      <a href="./product.html">Products</a>
    </nav>
  </header>

  <!-- Page content (different on every page) -->
  <main> ... </main>

  <!-- Footer : students, course, copyright -->
  <footer class="site-foot">
    <div class="site-foot__inner">
      <div class="site-foot__col">
        <p class="site-foot__label">Students</p>
        <p>Abdul Aziz</p>
        <p>Rayan</p>
      </div>
      <div class="site-foot__col">
        <p class="site-foot__label">Course</p>
        <p>Web Design</p>
      </div>
      <div class="site-foot__col">
        <p class="site-foot__label">Copyright</p>
        <p>@Alyamamah University 2026</p>
      </div>
    </div>
  </footer>

  <script type="module" src="./Myjs.js"></script>
</body>
```

The `.is-current` class on the active nav link puts a small amber
indicator next to the page name.

---

## 7. CSS — The interesting parts

### 7.1  Design tokens (CSS custom properties)

```css
:root {
  --bg:        #07080d;                      /* near-black background */
  --fg:        #f5f1e8;                      /* warm cream foreground */
  --fg-dim:    #b9b3a4;                      /* secondary text        */
  --fg-mute:   #6c6759;                      /* muted text            */
  --accent:    #ff8a4c;                      /* amber accent          */
  --serif:     'Fraunces', ui-serif, serif;
  --sans:      'Inter', system-ui, sans-serif;
  --ease-out:  cubic-bezier(0.2, 0.7, 0.2, 1);
}
```

A single source of truth for every colour and font in the site.

### 7.2  The floating navigation pill

```css
.nav {
  position: fixed;
  top: 18px;
  left: 50%;
  transform: translate3d(-50%, 0, 0);  /* horizontal centring         */
  height: 44px;
  border-radius: 999px;                /* full pill shape             */
  display: inline-flex;
  align-items: center;
  gap: 18px;
  transition:
    transform 0.55s var(--ease-out),
    opacity   0.4s  var(--ease-out);
}
.nav.is-hidden {
  transform: translate3d(-50%, -180%, 0);   /* slides up off-screen   */
  opacity: 0;
}

.nav__layer--blur {
  backdrop-filter: blur(20px) saturate(170%);
  background: rgba(7, 8, 13, 0.72);
}
```

`backdrop-filter` is what creates the frosted-glass effect by blurring
whatever is behind the pill. The dark backing keeps the text readable
against any background.

### 7.3  Site footer (3-column grid)

```css
.site-foot__inner {
  max-width: 1080px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 32px;
}
.site-foot__label {
  font-size: 10.5px;
  letter-spacing: 0.32em;
  text-transform: uppercase;
  color: var(--fg-mute);
}
@media (max-width: 600px) {
  .site-foot__inner { grid-template-columns: 1fr; }
}
```

Three equal columns on desktop, stacked on mobile.

### 7.4  Home page essay — typography

```css
.essay__title {
  font-family: var(--serif);
  font-weight: 300;
  font-size: clamp(2.6rem, 7vw, 5.4rem);   /* fluid type             */
  letter-spacing: -0.03em;
  text-wrap: balance;                      /* even line breaks       */
}

/* Custom 01/02/03 numerals on the ordered list */
.essay__list--ordered { list-style: none; counter-reset: idx; }
.essay__list--ordered li::before {
  content: counter(idx, decimal-leading-zero);
  color: var(--accent);
}
```

`clamp()` makes the headline shrink and grow with the viewport. CSS
counters draw the `01 / 02 / 03` markers in amber instead of using
the browser's default list bullets.

---

## 8. JavaScript — How the scroll animation works

### 8.1  Step one — capture every video frame at boot

When the page loads, the source video plays once invisibly. As each
frame is rendered, it's captured to an `ImageBitmap` and stored.

```js
const video  = document.getElementById('film-source');
const frames = [];

async function captureAllFrames() {
  const cap   = document.createElement('canvas');
  const capCtx = cap.getContext('2d');
  cap.width  = 2560;            // ≈ 1440p cache resolution
  cap.height = 1440;

  return new Promise((resolve) => {
    let lastT = -Infinity;

    // Fires once per painted video frame, with the frame's media time
    const handle = (now, metadata) => {
      const t = metadata.mediaTime;
      if (t > lastT) {
        capCtx.drawImage(video, 0, 0, cap.width, cap.height);
        createImageBitmap(cap).then((bm) => frames.push({ t, bitmap: bm }));
        lastT = t;
      }
      if (t < video.duration - 0.05) {
        video.requestVideoFrameCallback(handle);
      } else {
        video.pause();
        frames.sort((a, b) => a.t - b.t);
        resolve();
      }
    };

    video.muted = true;
    video.play();
    video.requestVideoFrameCallback(handle);
  });
}
```

`requestVideoFrameCallback` is the key — a modern browser API that
fires for **every painted frame** of a video, with that frame's exact
media time. We use it to grab a perfect snapshot of each frame.

### 8.2  Step two — convert scroll position to a target time

```js
let target = 0;

window.addEventListener('scroll', () => {
  const max = scroller.offsetHeight - window.innerHeight;
  const p   = window.scrollY / max;       // 0 .. 1 progress
  target    = p * video.duration;         // seconds into the video
}, { passive: true });
```

When the user scrolls, this updates `target`. No seeking, no decoding —
just a number.

### 8.3  Step three — paint the nearest cached frame, every animation frame

```js
function drawAt(t) {
  // binary search — find the cached frame closest to time t
  let lo = 0, hi = frames.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (frames[mid].t < t) lo = mid + 1;
    else                    hi = mid;
  }
  const frame = frames[lo];
  ctx.drawImage(frame.bitmap, dx, dy, dw, dh);   // cover-fit paint
}

function tick() {
  drawAt(target);                 // paint the right frame
  requestAnimationFrame(tick);    // again on the next frame
}
```

`drawImage` of a cached `ImageBitmap` is GPU-accelerated — it takes
about 4 ms regardless of the frame's resolution.

### 8.4  Why pre-caching beats playing the video directly

| Approach                          | Per-scroll cost  | Smoothness    |
|-----------------------------------|------------------|---------------|
| `video.currentTime = newTime`     | 100 – 800 ms     | choppy        |
| Cached `ImageBitmap` + `drawImage`| ~4 ms            | locked 60 fps |

Setting `video.currentTime` makes the browser **seek to a keyframe**
in the MP4 and decode forward — that takes hundreds of milliseconds
on a 4 K source. Pre-caching pays the decode cost **once at boot**,
then every scroll afterwards is just a fast bitmap paint.

### 8.5  Auto-snap (the polish)

```js
window.addEventListener('scroll', () => {
  // ... track direction ...
  clearTimeout(snapTimer);
  snapTimer = setTimeout(maybeSnap, 220);   // 220 ms after user stops
});

function maybeSnap() {
  const max = scroller.offsetHeight - window.innerHeight;
  const p   = window.scrollY / max;
  let goal = -1;
  if (snapDir > 0 && p > 0.70) goal = max;     // near the end going forward
  if (snapDir < 0 && p < 0.30) goal = 0;       // near the start going back
  if (goal < 0) return;

  // glide smoothly to goal with an ease-out cubic curve
  // (animated using requestAnimationFrame)
}
```

When the user stops scrolling near an edge, this glides smoothly the
rest of the way using an ease-out cubic curve — so they always land
on a clean opening or closing frame.

### 8.6  Hide-on-scroll-down for the navigation pill

```js
let lastY = 0;
window.addEventListener('scroll', () => {
  const y = window.scrollY;
  const d = y - lastY;
  if      (y < 60)  header.classList.remove('is-hidden');   // at top
  else if (d >  4)  header.classList.add('is-hidden');      // scrolling down
  else if (d < -4)  header.classList.remove('is-hidden');   // scrolling up
  lastY = y;
});
```

A four-pixel deadzone keeps the pill from flickering on tiny scroll
movements.

### 8.7  Multi-page architecture (a single shared `Myjs.js`)

The same `Myjs.js` is loaded on every page. It checks the DOM for the
elements it needs and only runs the relevant code:

```js
const headerEl    = document.getElementById('header');         // every page
const contactForm = document.getElementById('contact-form');   // contact only
const video       = document.getElementById('film-source');    // home only
const canvas      = document.getElementById('film');           // home only

if (headerEl)    { /* header hide-on-scroll */ }
if (contactForm) { /* form submission handler */ }
if (video && canvas) {
  /* the entire scroll-scrubbed film system */
}
```

That keeps the project to a **single JavaScript file** as required by
the brief, while still cleanly separating concerns per page.

---

## 9. Performance Numbers (home page)

Measured on a typical desktop browser:

| Metric                            | Value         |
|-----------------------------------|---------------|
| Time to first frame (boot)        | ~3 – 5 s      |
| Scroll input → on-screen frame    | ~16 – 30 ms   |
| Paint cost per scrolled frame     | ~4 ms         |
| Frame cache memory footprint      | ~2 GB         |
| Source video resolution           | 3840 × 2124   |
| Cached frame resolution           | 2560 × ~1393  |
| Total cached frames               | ~150          |

---

## 10. Accessibility & Browser Support

- Semantic HTML elements throughout (`<header>`, `<main>`, `<article>`,
  `<figure>`, `<figcaption>`, `<footer>`, `<table>`, `<form>`, `<label>`).
- `aria-label` on the nav, `aria-hidden` on purely decorative
  elements.
- Form fields have proper `<label>`s, `required`, and
  `autocomplete` attributes.
- `prefers-reduced-motion` is respected — the pill fades instead of
  sliding, and animated dots are disabled.
- Tested on the latest Chrome, Edge, and Safari.

---

## 11. Credits

A project for **Web Design** ·
**Al-Yamama University** ·
**Abdul Aziz & Rayan** ·
MMXXVI.
