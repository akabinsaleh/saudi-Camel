# Camel — Web Design Project

A class project for **CIS 201** at **Al-Yamama University**, taught by
**Mrs Sara Sabag**.

**Authors**

- Abdulaziz Alsaleh
- Rayan Alshawar

---

## Pages

| File           | Page          | What it shows                                       |
|----------------|---------------|-----------------------------------------------------|
| `index.html`   | Home          | The cinematic, scroll-scrubbed 4K film + essay      |
| `about.html`   | About         | The studio, the project, the makers                 |
| `contact.html` | Contact       | Studio info + a working contact form                |
| `product.html` | Products      | A small grid of limited editions                    |

Every page shares the same floating navigation header (Home / About /
Contact / Products) and the same site footer (Students, Course,
Copyright).

## Required files

| File           | Role                                              |
|----------------|---------------------------------------------------|
| `index.html`   | Home page                                         |
| `about.html`   | About page                                        |
| `contact.html` | Contact page                                      |
| `product.html` | Products page                                     |
| `MyStyle.css`  | All styling for every page                        |
| `Myjs.js`      | Shared JavaScript (header, contact form, film)    |

## How to run

It's a single static folder — no build step. Just need a local server
(browsers refuse to load a video texture from `file://`).

```powershell
cd "c:\Users\zzazi\OneDrive\Desktop\projects\3d 2"
npx serve .
```

Then open the URL it prints (usually `http://localhost:3000`).

If you don't have Node.js, any of these also work:

```powershell
# Python 3
python -m http.server 3000

# PHP
php -S localhost:3000
```

## How the home page works

The home page's hero is a **scroll-scrubbed 4K video**. The video does
not play on its own — its current time is driven by your scroll
position. To make this fast, the page pre-decodes every frame of the
source video into GPU bitmaps once at boot, then on every scroll just
paints the nearest cached bitmap onto a fullscreen canvas. There's
no video seek and no decode during scrolling.

When you stop scrolling close to the start or end of the zoom, the
page glides smoothly the rest of the way (auto-snap) so you always
land on a clean opening or closing frame.

Below the zoom, an editorial essay scrolls into view with a reference
image, an ordered list, an unordered list, and a comparison table.

---

A project for **CIS 201** · **Al-Yamama University** ·
Mrs Sara Sabag · Abdulaziz Alsaleh & Rayan Alshawar · MMXXVI.
