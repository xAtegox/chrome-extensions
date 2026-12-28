# Search

A minimal, keyboard-first search page that replaces the browser's **new tab**,
plus a small content script that themes your **Google search results** to match
it.

- New tab is a single input: type and press Enter. `!bang` prefixes route the
  query to another engine (`!ddg`, `!yt`, `!gh`, `!w`, …; the badge in the
  field shows which one is active).
- A live clock, and a banner logo rasterised from an XPM file onto a canvas.
- Colours come from your palette, so the page re-themes live as the palette or
  light/dark mode changes — no reload.
- On `www.google.com` the results page is recoloured with the same palette, and
  Google is asked for more results per page.

It was written for a desktop using **pywal** (wallpaper colours) and
**Noctalia** (light/dark theme), but it falls back gracefully and can be pointed
at whatever files you have.

## Install

1. Open Helium (or Chromium) and go to `helium://extensions` /
   `chrome://extensions`.
2. Enable **Developer mode** (top-right).
3. Click **Load unpacked** and select this folder (the one with `manifest.json`).

The new-tab page appears the next time you open a tab. The Google theming only
applies to `https://www.google.com/*` (that host is listed in the manifest's
`host_permissions`); other engines are untouched.

## Using it

| Input | Goes to |
| ----- | ------- |
| `hello` | Google (the default engine) |
| `!ddg hello` | DuckDuckGo |
| `!yt lofi` | YouTube |
| `!gh rust` | GitHub |
| `!w helium` | Wikipedia |
| `!a pacman` | Arch Wiki |
| `!so segfault` | Stack Overflow |
| `!r linux` | Reddit |
| `!npm express` | npm |

`Escape` clears the field. The engines and their bangs are a plain list at the
top of `script.js` — add, remove or reorder them freely:

```js
const ENGINES = {
  g:   { name: "google",      url: "https://www.google.com/search?q=" },
  ddg: { name: "duckduckgo",  url: "https://duckduckgo.com/?q=" },
  …
};

const DEFAULT_ENGINE = ENGINES.g;   // what a plain query uses
```

## Making it work on your setup

The page is driven by three files, all of which are **symlinks on the original
setup**. You can replace any of them with a real file, point the symlink at
something else, or delete it — see the notes for each.

| File in this folder | Points at (original setup) | Required? |
| ------------------- | -------------------------- | --------- |
| `wal-colors.css` | `~/.cache/wal/colors.css` (pywal) | Yes for full colour; there are fallbacks |
| `noctalia-theme.conf` | `~/.config/kitty/themes/bar.conf` (kitty bar theme) | No |
| `banner.xpm` | `~/.cache/wal/banner.xpm` (a pywal-recoloured banner) | No |

### `wal-colors.css` — the palette (most important)

`index.html` links it directly, and `theme.js` re-fetches it every few seconds
so the page hot-swaps when pywal rewrites it. It just needs to define the usual
pywal variables:

```css
:root {
  --background: #0d0b0c;
  --foreground: #d8d8d8;
  --color0:  #1a1a1a;
  --color4:  #9d482b;
  --color6:  #ba9462;
  /* …color0…color15 */
}
```

- **With pywal:** keep the symlink to `~/.cache/wal/colors.css`; it updates on
  every `wal` run.
- **Without pywal:** replace the symlink with your own `wal-colors.css`, or
  delete it. `style.css` has sensible fallbacks (`#0d0b0c` / `#d8d8d8` and a
  few accent tones), so the page still renders — just without your palette.

### `noctalia-theme.conf` — the current light/dark mode

pywal only ever writes one background/foreground pair (whatever mode `wal` last
ran in), so on its own the page can't follow a light desktop. `theme.js` reads
this file to overlay the current mode's surface and accent:

```
background      #081410
foreground      #c1c4c3
url_color       #647970      # optional - used as the accent
```

- **With Noctalia:** the file is the kitty bar theme
  (`~/.config/kitty/themes/bar.conf`), regenerated on every palette and
  mode change.
- **Without it:** delete the symlink. `theme.js` then uses pywal alone, and
  `style.css` falls back to the browser/OS `prefers-color-scheme` for
  light mode.

### `banner.xpm` — the logo

`logo.js` fetches this file and rasterises it onto a canvas. It must be a
plain-text [XPM](https://en.wikipedia.org/wiki/XPM_(image_format)) file
(the original is a Doom/Emacs dashboard banner). If the file is missing the
logo area simply stays empty — nothing else breaks.

## Files

| File | Purpose |
| ---- | ------- |
| `manifest.json` | MV3 manifest: new-tab override, a Google content script, `host_permissions` for `www.google.com` |
| `index.html` | The new-tab page |
| `focus.js` | Re-enters the page as a normal navigation so it can focus its own field (Chromium pins focus to the omnibox on new-tab pages) |
| `script.js` | Engines/bangs, form handling, clock, palette subscribe, focus handling |
| `theme.js` | Fetches `wal-colors.css` + `noctalia-theme.conf`, merges them, publishes the result |
| `logo.js` | Fetches `banner.xpm`, parses XPM, draws it to a canvas |
| `google.js` | Google results-page tweaks (30 results/page, layout hooks) |
| `style.css` / `google.css` | Styling for the new tab and for Google results |
| `wal-colors.css` | Symlink → pywal palette |
| `noctalia-theme.conf` | Symlink → kitty bar theme |
| `banner.xpm` | Symlink → XPM banner |
| `icons/` | Toolbar/store icons (16/48/128) |

## Limitations

- The Google theming and the `?num=30` tweak are tied to Google's current
  markup; Google changes it often, so those parts may need updating over time
  (the hooks live in `google.js`).
- Cross-origin stylesheets are not read; only the palette files above are.
- The new-tab override only applies inside this browser — another browser or a
  different new-tab extension will win if it overrides first.
