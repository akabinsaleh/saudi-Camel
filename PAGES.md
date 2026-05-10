# Camel — The Pages, in HTML, CSS, and JavaScript

A page-by-page walkthrough of the **Camel** website.
Class project · CIS 201 · Mrs Sara Sabag · Al-Yamama University · 2026.
By **Abdulaziz Alsaleh** and **Rayan Alshawar**.

---

## Table of contents

1. [Overview](#1-overview)
2. [What every page shares](#2-what-every-page-shares)
3. [`index.html` — Home](#3-indexhtml--home)
4. [`about.html` — About](#4-abouthtml--about)
5. [`contact.html` — Contact](#5-contacthtml--contact)
6. [`product.html` — Products](#6-producthtml--products)
7. [`MyStyle.css` — the stylesheet](#7-mystylecss--the-stylesheet)
8. [`Myjs.js` — the script](#8-myjsjs--the-script)

---

## 1. Overview

The site is **four HTML pages**, **one CSS file**, and **one JavaScript file**:

| File           | Role                                              |
|----------------|---------------------------------------------------|
| `index.html`   | Home — scroll-scrubbed 4 K film + essay           |
| `about.html`   | About — the project, the makers, an honest credits block |
| `contact.html` | Contact — info + a working form with a custom dropdown |
| `product.html` | Products — two limited editions                   |
| `MyStyle.css`  | All styling for every page                        |
| `Myjs.js`      | Shared JS: header, contact form, custom dropdown, film loop |

Every page starts from the same skeleton, pulls in the same fonts, the same
stylesheet, and the same script. The script uses **DOM detection** so each
page only runs the parts it needs — there is no page-specific JS file.

---

## 2. What every page shares

### 2.1. The HTML skeleton

Every `.html` file uses the same shape:

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <meta name="theme-color" content="#07080d" />
  <title>Camel — Page Name</title>

  <!-- Google Fonts: Fraunces (serif headlines) + Inter (sans body) -->
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:..." rel="stylesheet" />

  <link rel="stylesheet" href="./MyStyle.css" />
</head>
<body class="page page--home">

  <!-- header -->
  <!-- main content -->
  <!-- footer -->

  <script type="module" src="./Myjs.js"></script>
</body>
</html>
```

Two important details:

- The `<body>` carries a class like `page--home`, `page--about`, etc. This
  lets the CSS apply page-specific rules without touching the markup.
- The script is loaded with `type="module"` so it loads in *strict mode*,
  doesn't pollute the global scope, and runs **after** the DOM is parsed.
  No `defer` needed.

### 2.2. The header — same on every page

```html
<header class="nav" id="header">
  <div class="nav__layer nav__layer--blur"  aria-hidden="true"></div>
  <div class="nav__layer nav__layer--sheen" aria-hidden="true"></div>

  <a class="nav__brand" href="./index.html" aria-label="Camel — home">
    <span class="nav__dot"></span>
    <span class="nav__word">Camel</span>
  </a>

  <nav class="nav__links" aria-label="Primary">
    <a href="./index.html"   class="is-current">Home</a>
    <a href="./about.html">About</a>
    <a href="./contact.html">Contact</a>
    <a href="./product.html">Products</a>
  </nav>
</header>
```

What it gives every page:

- A **floating glass pill** at the top of the screen.
- The brand on the left (a small amber dot + the word *Camel*).
- The four-link toolbar on the right (Home / About / Contact / Products).
- A dot under the link for the page you're on (added with `class="is-current"`).
- The ability to **hide on scroll-down** and re-appear on scroll-up
  (driven by JS, see §8.1).

### 2.3. The footer — same on every page

```html
<footer class="site-foot">
  <div class="site-foot__inner">
    <div class="site-foot__col">
      <p class="site-foot__label">Students</p>
      <p>Abdulaziz Alsaleh</p>
      <p>Rayan Alshawar</p>
    </div>
    <div class="site-foot__col">
      <p class="site-foot__label">Course</p>
      <p>CIS 201</p>
      <p>Mrs Sara Sabag</p>
    </div>
    <div class="site-foot__col">
      <p class="site-foot__label">Copyright</p>
      <p>@Alyamamah University 2026</p>
    </div>
  </div>
</footer>
```

A three-column grid: the two students, the course + instructor, the
copyright line. Required by the class brief.

### 2.4. Design tokens (CSS variables)

Every page uses the same palette and typography, defined once at the top of
`MyStyle.css` as CSS custom properties:

```css
:root {
  --bg:       #07080d;            /* near-black */
  --bg-soft:  #0c1018;
  --fg:       #f5f1e8;            /* off-white */
  --fg-dim:   #b9b3a4;            /* secondary */
  --fg-mute:  #6c6759;            /* eyebrow / labels */
  --line:     rgba(245, 241, 232, 0.08);
  --accent:   #ff8a4c;            /* warm amber */
  --serif:    'Fraunces', serif;  /* headlines */
  --sans:     'Inter', sans-serif; /* body */
  --ease-out: cubic-bezier(0.2, 0.7, 0.2, 1);
}
```

Change one variable, every page updates. That is the whole point.

---

## 3. `index.html` — Home

The most ambitious page. It has three things stacked on top of each other:

1. A **preloader** (covers the screen until the film is decoded).
2. A **scroll-scrubbed 4 K video** (drawn onto a fullscreen `<canvas>`).
3. An **editorial essay** about the camel (image, ordered list, unordered
   list, comparison table).

### 3.1. HTML — what's in the page

```html
<body class="page page--home">

  <!-- preloader -->
  <div id="loader" class="loader" aria-hidden="true">
    <div class="loader__inner">
      <p class="loader__eyebrow">A web design project</p>
      <h1 class="loader__name">Al-Yamama <em>University</em></h1>
      <span class="loader__rule"></span>
      <p class="loader__authors">Abdulaziz Alsaleh <em>&</em> Rayan Alshawar</p>
      <div class="loader__bar"><span></span></div>
      <p class="loader__hint">Loading the film</p>
    </div>
  </div>

  <!-- header (shared) -->
  <header class="nav" id="header"> ... </header>

  <!-- offscreen source video (the JS reads frames from this) -->
  <video id="film-source" src="./video.mp4" muted playsinline preload="auto"
         aria-hidden="true"></video>

  <!-- the canvas the JS paints onto -->
  <canvas id="film" class="film" aria-hidden="true"></canvas>

  <!-- a tall empty <main> just to give the page scroll-length -->
  <main id="top" class="scroller"></main>

  <!-- the editorial essay, below the film -->
  <article class="essay" id="essay">
    <div class="essay__inner">
      <p class="essay__eyebrow">Field Notes · No. 01</p>
      <h2 class="essay__title">On the Camel</h2>
      <p class="essay__lead">A creature engineered by sandstorms — ...</p>

      <figure class="essay__figure">
        <img src="./product%201.png" alt="Studio reference of the subject" />
        <figcaption>Reference plate · Camel · 2026.</figcaption>
      </figure>

      <h3 class="essay__h3">Three species, three fates</h3>
      <ol class="essay__list essay__list--ordered"> ... </ol>

      <h3 class="essay__h3">What the desert built into them</h3>
      <ul class="essay__list essay__list--bulleted"> ... </ul>

      <h3 class="essay__h3">By the numbers</h3>
      <table class="essay__table"> ... </table>
    </div>
  </article>

  <!-- footer (shared) -->
  <footer class="site-foot"> ... </footer>

  <script type="module" src="./Myjs.js"></script>
</body>
```

The essay block contains the three things the class brief asks for: an
**ordered list**, an **unordered list**, and a **table**.

### 3.2. CSS — what's styling the page

From `MyStyle.css`, the parts that touch this page:

- `.loader`, `.loader__inner`, `.loader__bar` — the boot-up overlay. Fades
  out (`is-gone` class) once the film is ready.
- `.film` — the canvas. `position: fixed; inset: 0; width: 100vw; height: 100vh;`
  so the video fills the screen as you scroll.
- `.scroller` — a tall empty block. Its `height` is set in JS based on
  video duration, which is what gives the page its scroll length.
- `.essay`, `.essay__title`, `.essay__list`, `.essay__table`, etc. — all
  the editorial typography below the film. Uses `Fraunces` italic for
  the title and section heads, `Inter` for the body, and a custom
  CSS counter on the ordered list to draw the `01 / 02 / 03` numerals
  in the accent color.

### 3.3. JavaScript — what runs

Three things from `Myjs.js`:

1. **Header hide-on-scroll** (runs on every page, see §8.1).
2. **Frame cache + scroll-scrub paint loop** (only runs because
   `#film-source`, `#film`, and `.scroller` exist). See §8.3.
3. **Direction-aware auto-snap** that glides the page to the start or end
   of the film if you stop scrolling near either edge.

---

## 4. `about.html` — About

A clean reading page. No animation, no canvas — just text, structure, and
honesty.

### 4.1. HTML — what's in the page

```html
<body class="page page--about">

  <!-- header (shared) -->

  <main class="page-main">

    <section class="page-hero">
      <p class="page-hero__eyebrow">About this project</p>
      <h1 class="page-hero__title">A <em>school project</em> about the camel.</h1>
      <p class="page-hero__lead">
        Camel is a class project for Al-Yamama University, made for
        Mrs Sara Sabag in CIS 201. ...
      </p>
    </section>

    <section class="page-section">
      <div class="prose">

        <h2>What we did</h2>
        <p> ... </p>

        <h2>What's on the site</h2>
        <ul class="prose__list">
          <li>A home page with the scroll-driven film and a short essay.</li>
          <li>An about page (this one) explaining the project.</li>
          <li>A contact page with a working form.</li>
          <li>A products page with two simple items.</li>
          <li>A floating navigation bar that hides on scroll-down.</li>
          <li>A shared footer with our names, the course, and copyright.</li>
        </ul>

        <h2>How this was made</h2>
        <p>Most of this site was built with the help of AI. Here's the breakdown.</p>

        <div class="credits">
          <div class="credits__row">
            <p class="credits__pct">90%</p>
            <div class="credits__body">
              <p class="credits__label">Made with AI</p>
              <ul class="credits__list">
                <li>Google Gemini</li>
                <li>Gemini 3.1 Pro Preview · high</li>
                <li>Claude Opus 4.7</li>
                <li>Claude Sonnet 4.6 Thinking · medium</li>
                <li>GPT-5.5 Thinking · high</li>
                <li>GPT-5.4 Thinking · high</li>
                <li>NanoBanana Pro</li>
                <li>NanoBanana 2</li>
                <li>ChatGPT Image 1.5</li>
                <li>AntiGravity</li>
                <li>Perplexity</li>
              </ul>
            </div>
          </div>
          <div class="credits__row">
            <p class="credits__pct">10%</p>
            <div class="credits__body">
              <p class="credits__label">Made by me</p>
              <ul class="credits__list">
                <li><strong>5%</strong> — from things I learned in class.</li>
                <li><strong>5%</strong> — from things I learned outside class.</li>
              </ul>
            </div>
          </div>
        </div>

        <h2>Who did what</h2>
        <p>
          Together, me and Rayan did the basics — the ideas and structure
          of each page, the ordered list, the unordered list, the tables —
          all the things Mrs Sara Sabag taught us in class. The 3D scroll-
          driven film, the CSS, and the JavaScript were done by Abdulaziz.
        </p>
        <div class="people">
          <article class="person">
            <p class="person__name">Abdulaziz Alsaleh</p>
            <p class="person__role">Student · CIS 201</p>
            <p class="person__bio">
              Built the 3D scroll-driven film, the CSS styling, and the
              JavaScript. Also worked on the page structure and writing
              alongside Rayan.
            </p>
          </article>
          <article class="person">
            <p class="person__name">Rayan Alshawar</p>
            <p class="person__role">Student · CIS 201</p>
            <p class="person__bio">
              Worked with Abdulaziz on the page ideas and the basics —
              the ordered lists, unordered lists, and tables we learned
              in class.
            </p>
          </article>
        </div>
      </div>
    </section>
  </main>

  <!-- footer (shared) -->
</body>
```

### 4.2. CSS — what's styling the page

From `MyStyle.css`:

- `.page-hero`, `.page-hero__eyebrow`, `.page-hero__title`, `.page-hero__lead`
  — the same hero pattern reused on contact + product.
- `.prose` block — generic prose container with `.prose h2` italic-serif
  section heads, `.prose p` long-form body text, `.prose__list` bullet
  list with an amber dot before each item.
- `.credits` block — a two-row layout. Big italic `90%` / `10%` numbers
  on the left (using `Fraunces`), the AI-tool list on the right rendered
  as **chips** (rounded pills with subtle borders).
- `.people` grid — two `.person` cards side by side, collapses to one
  column under 600 px.

### 4.3. JavaScript — what runs

Just one thing from `Myjs.js`: the **header hide-on-scroll** behavior.
The video block, the contact-form block, and the dropdown block all
short-circuit because none of those elements exist on this page.

---

## 5. `contact.html` — Contact

Two columns: contact info on the left, a working form on the right. The
form includes a **custom-built dropdown** because the native `<select>`
popup looks out of place on a dark site.

### 5.1. HTML — what's in the page

```html
<body class="page page--contact">

  <!-- header (shared) -->

  <main class="page-main">

    <section class="page-hero">
      <p class="page-hero__eyebrow">Get in touch</p>
      <h1 class="page-hero__title">Say <em>hello</em>.</h1>
      <p class="page-hero__lead">Questions about the project, ...</p>
    </section>

    <section class="page-section page-section--split">

      <!-- left column: studio info -->
      <div class="contact-info">
        <div class="contact-block">
          <p class="contact-label">University</p>
          <p>Al-Yamama University</p>
          <p>Riyadh, Saudi Arabia</p>
        </div>
        <div class="contact-block">
          <p class="contact-label">Course</p>
          <p>CIS 201</p>
          <p>Mrs Sara Sabag</p>
        </div>
        <div class="contact-block">
          <p class="contact-label">Email</p>
          <p><a href="mailto:hello@camel.project">hello@camel.project</a></p>
        </div>
        <div class="contact-block">
          <p class="contact-label">Authors</p>
          <p>Abdulaziz Alsaleh</p>
          <p>Rayan Alshawar</p>
        </div>
      </div>

      <!-- right column: the form -->
      <form class="contact-form" id="contact-form" novalidate>
        <p class="contact-form__title">Send a message</p>

        <label class="field">
          <span class="field__label">Name</span>
          <input type="text" name="name" required autocomplete="name" />
        </label>

        <label class="field">
          <span class="field__label">Email</span>
          <input type="email" name="email" required autocomplete="email" />
        </label>

        <!-- custom dropdown (no native <select>!) -->
        <div class="field">
          <span class="field__label" id="subject-label">Subject</span>
          <div class="select" data-select>
            <button type="button" class="select__btn"
                    aria-haspopup="listbox" aria-expanded="false"
                    aria-labelledby="subject-label select-value">
              <span class="select__value" id="select-value">Project enquiry</span>
              <svg class="select__chev" viewBox="0 0 12 8">
                <path d="M1 1.5L6 6.5L11 1.5" ... />
              </svg>
            </button>
            <ul class="select__menu" role="listbox" tabindex="-1" hidden>
              <li class="select__opt is-selected" role="option"
                  aria-selected="true"  data-value="Project enquiry">Project enquiry</li>
              <li class="select__opt" role="option"
                  aria-selected="false" data-value="Collaboration">Collaboration</li>
              <li class="select__opt" role="option"
                  aria-selected="false" data-value="Press">Press</li>
              <li class="select__opt" role="option"
                  aria-selected="false" data-value="Other">Other</li>
            </ul>
            <input type="hidden" name="subject" value="Project enquiry" />
          </div>
        </div>

        <label class="field">
          <span class="field__label">Message</span>
          <textarea name="message" rows="5" required></textarea>
        </label>

        <button type="submit" class="btn">
          <span>Send message</span>
          <svg viewBox="0 0 24 24"> ... arrow ... </svg>
        </button>

        <p class="contact-form__sent" id="contact-form__sent" hidden>
          Thank you — your message has been recorded.
        </p>
      </form>
    </section>
  </main>

  <!-- footer (shared) -->
</body>
```

### 5.2. CSS — what's styling the page

From `MyStyle.css`:

- `.page-section--split` — a CSS Grid with two columns (info + form),
  collapses to one column on narrow screens.
- `.contact-info`, `.contact-block`, `.contact-label` — the labelled
  pieces in the left column.
- `.contact-form`, `.field`, `.field__label`, `.field input`, `.field textarea`
  — the form inputs. Dark backgrounds, subtle border, accent border on
  focus.
- `.select`, `.select__btn`, `.select__menu`, `.select__opt`,
  `.select__chev` — the **custom dropdown**. The closed button matches
  the other inputs; the opened menu uses `backdrop-filter` to feel like
  the floating header. The chevron rotates 180° when open, and the
  selected option gets a small amber dot after its label (the same dot
  used to mark the current page in the nav).
- `.btn` — the dark-on-light "Send message" button at the bottom.

### 5.3. JavaScript — what runs

Three things from `Myjs.js`:

1. **Header hide-on-scroll** (every page).
2. **Form submit handler** — runs because `#contact-form` exists. On
   submit, it prevents the default page reload, reveals the
   `#contact-form__sent` message, scrolls it into view, and calls
   `form.reset()`.
3. **Custom dropdown controller** — runs for every `[data-select]` on
   the page. Handles open/close, hover-highlighting, click-to-select,
   close-on-outside-click, and the keyboard shortcuts (Enter/Space to
   open, ↑/↓ to move, Esc to close, Enter on a focused option to pick).
   The chosen value is written into the hidden `<input name="subject">`
   so the form still submits with the right value.

---

## 6. `product.html` — Products

A simple grid of two limited editions.

### 6.1. HTML — what's in the page

```html
<body class="page page--product">

  <!-- header (shared) -->

  <main class="page-main">

    <section class="page-hero">
      <p class="page-hero__eyebrow">Editions</p>
      <h1 class="page-hero__title">Two <em>simple</em> pieces.</h1>
      <p class="page-hero__lead">
        A print and a journal — both made in small, numbered runs ...
      </p>
    </section>

    <section class="page-section">
      <div class="products">

        <article class="product">
          <div class="product__image">
            <img src="./product%201.png" alt="The Dromedary, Plate I" />
          </div>
          <p class="product__edition">Edition · No. 01</p>
          <h2 class="product__title">The Dromedary, Plate I</h2>
          <p class="product__desc">
            Archival giclée print, 50 × 70 cm. Numbered run of 24, signed.
          </p>
          <div class="product__row">
            <span class="product__price">SAR 480</span>
            <a class="btn btn--ghost" href="./contact.html">Inquire</a>
          </div>
        </article>

        <article class="product">
          <div class="product__image">
            <img src="./product%202.png" alt="Field Notes Journal" />
          </div>
          <p class="product__edition">Edition · No. 02</p>
          <h2 class="product__title">Field Notes Journal</h2>
          <p class="product__desc">
            Linen-bound, 192 pages, mould-made paper. ...
          </p>
          <div class="product__row">
            <span class="product__price">SAR 220</span>
            <a class="btn btn--ghost" href="./contact.html">Inquire</a>
          </div>
        </article>

      </div>
    </section>
  </main>

  <!-- footer (shared) -->
</body>
```

The "Inquire" button on each card links to `contact.html` — there is no
shopping cart; the project is editorial, not transactional.

### 6.2. CSS — what's styling the page

From `MyStyle.css`:

- `.products` — a two-column grid; one column under 700 px.
- `.product` — the card. Subtle border, rounded corners, generous padding.
- `.product__image` — fixed-aspect image frame (CSS `aspect-ratio`).
- `.product__edition` — small uppercase "Edition · No. 01" eyebrow.
- `.product__title` — italic-serif title using `Fraunces`.
- `.product__price` + `.btn--ghost` — bottom row, price on the left,
  outlined "Inquire" button on the right.

### 6.3. JavaScript — what runs

Only the **header hide-on-scroll** behavior. Everything else short-circuits.

---

## 7. `MyStyle.css` — the stylesheet

One file, organized into numbered sections so it's easy to find anything.
The file uses comment banners like `=== 1. SITE NAVIGATION ===` between
each block.

| Section | What it styles                                       |
|---------|------------------------------------------------------|
| 0       | Tokens, reset, body, links, selection                |
| 1       | The floating glass-pill `.nav` (every page)          |
| 2       | The `.site-foot` footer (every page)                 |
| 3       | Home: `.film` canvas, `.scroller`, the essay block   |
| 4       | The `.loader` preloader and its fade-out             |
| 5       | Page template: `.page-main`, `.page-hero`, `.page-section` |
| 6       | The `.prose` reading block (about page)              |
| 7       | About page: `.credits`, `.people`, `.person` cards   |
| 8       | Contact: `.contact-info`, `.contact-form`, `.field`, `.select` (custom dropdown), `.btn` |
| 9       | Products: `.products` grid, `.product` card          |
| 10      | `prefers-reduced-motion` overrides                   |

The whole thing is built on the design tokens at the top — change
`--accent` from amber to anything else and every accent on the site
follows.

---

## 8. `Myjs.js` — the script

One file. Three independent blocks. Each block guards itself with a DOM
check, so it only runs when its target elements exist.

```js
const headerEl     = document.getElementById('header');
const contactForm  = document.getElementById('contact-form');
const video        = document.getElementById('film-source');
const canvas       = document.getElementById('film');
const scroller     = document.querySelector('.scroller');
```

### 8.1. Header hide-on-scroll (every page)

```js
if (headerEl) {
  let lastY = 0, pending = false;
  window.addEventListener('scroll', () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      const d = y - lastY;
      if      (y < 60)  headerEl.classList.remove('is-hidden');
      else if (d >  4)  headerEl.classList.add('is-hidden');   // scrolling down
      else if (d < -4)  headerEl.classList.remove('is-hidden'); // scrolling up
      lastY = y;
      pending = false;
    });
  }, { passive: true });
}
```

The `requestAnimationFrame` flag means the handler runs at most once per
frame, no matter how many `scroll` events fire — that's what keeps it
buttery-smooth. The `is-hidden` class slides the pill upward via a CSS
transform.

### 8.2. Contact form + custom dropdown (contact page)

```js
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();                          // no page reload
    document.getElementById('contact-form__sent').hidden = false;
    contactForm.reset();
  });
}

document.querySelectorAll('[data-select]').forEach((root) => {
  // open/close, ↑/↓ keyboard nav, click-outside-to-close,
  // and write the chosen value into the hidden <input>
  // so the form still submits the right thing.
});
```

The dropdown was added because the native `<select>` popup is white-on-blue
on Chrome and breaks the dark theme. The custom one is keyboard- and
screen-reader-friendly via the proper ARIA roles (`listbox`, `option`,
`aria-selected`, `aria-expanded`).

### 8.3. The scroll-scrubbed film (home page)

This is the heart of the home page. The naive approach — set
`video.currentTime = …` on every scroll — is laggy on long videos
because each seek is a partial decode. So the page does something
different:

```js
if (video && canvas && scroller) {

  // 1. Pre-decode every frame of the video into GPU-uploadable bitmaps,
  //    once at boot.
  await captureAllFrames();   // uses requestVideoFrameCallback +
                              // createImageBitmap to cache each frame

  // 2. Translate scroll position into a target time.
  const PX_PER_SECOND = 600;
  function readScroll() {
    const max = scroller.offsetHeight - window.innerHeight;
    const p   = window.scrollY / max;
    target = p * video.duration;
  }
  window.addEventListener('scroll', readScroll, { passive: true });

  // 3. On every animation frame, paint the cached frame whose timestamp
  //    is closest to the current target time.
  function tick() {
    drawAt(target);
    requestAnimationFrame(tick);
  }
}
```

Three reasons that's fast:

- **No decode during scroll.** All decoding happens once during the
  preloader. After that, scrolling only triggers `ctx.drawImage(bitmap)`
  — which is a few milliseconds of work.
- **`createImageBitmap`** uploads each frame into a GPU-backed bitmap, so
  the painted draw is essentially a GPU blit.
- **Canvas with `desynchronized: true`** lets the canvas paint without
  syncing to the rest of the page's compositing pipeline — lower latency
  between the scroll wheel turning and the new frame appearing.

There's also a small **direction-aware auto-snap**: if the user stops
scrolling within 30% of either edge of the film, the page glides them the
rest of the way (with a cubic ease-out) so they always land on a clean
opening or closing frame.

### 8.4. Why one JS file works for four pages

Every block is wrapped in `if (someElement)`. On `about.html` there's no
`#contact-form`, no `#film-source`, no `[data-select]` — so only the
header logic runs. On `contact.html` the form + dropdown code runs in
addition to the header. On `index.html` the video pipeline runs in
addition to the header. Same script, different behavior, by way of which
elements happen to be in the DOM.

That's the *whole* trick. No router, no framework, no build step.

---

## 9. How to run it

```powershell
cd "c:\Users\zzazi\OneDrive\Desktop\projects\3d 2"
npx serve .
```

Open the URL it prints (usually `http://localhost:3000`). Opening
`index.html` directly via `file://` will not work — browsers refuse to
load a video texture without an HTTP origin.

If you don't have Node, any of these also work:

```powershell
python -m http.server 3000   # Python 3
php -S localhost:3000         # PHP
```

---

A class project for **CIS 201** · **Al-Yamama University** ·
**Mrs Sara Sabag** · *Abdulaziz Alsaleh* & *Rayan Alshawar* · MMXXVI.
