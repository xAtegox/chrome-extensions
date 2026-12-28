# Browser extensions

Five small, self-contained [Manifest V3](https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3)
extensions for Helium (or any Chromium browser). They were written for a
specific Linux desktop that uses **Noctalia** for theming and **pywal** for
wallpaper colours, but every one of them works without that setup — each
extension folder has its own README explaining what it does and exactly what
you need (if anything) to make it work on *your* machine.

## What you'll find here

| Folder | Extension | One-liner | Extra setup needed? |
| ------ | --------- | --------- | ------------------- |
| [`helium-adspeed/`](helium-adspeed/README.md) | **AdSpeed** | Runs video/audio ads past at high speed and muted, then restores your playback. | None — works standalone. |
| [`helium-darkreader/`](helium-darkreader/README.md) | **Dark** | Dark Reader-style dark mode whose light/dark switch is driven by Noctalia. | A small theme file (or turn the "follow Noctalia" option off). |
| [`helium-vim/`](helium-vim/README.md) | **Vim** | Vim-style keyboard scrolling: `j`/`k`, `h`/`l`, `d`/`u`, `gg`/`G`. | None core; only the popup colours read the theme file (optional). |
| [`helium-deny/`](helium-deny/README.md) | **Deny** | Blocks notification prompts and answers cookie/consent banners. | None core; only the popup colours read the theme file (optional). |
| [`helium-search/`](helium-search/README.md) | **Search** | A minimal keyboard-first new-tab page, plus a themed Google results page. | A palette file (pywal) and, optionally, a theme + banner file. |

Each extension also has its own `README.md` with its full settings reference —
open the folder and read it there.

## Installing any of them

All of these are **unpacked** extensions (they are not on the Web Store):

1. Open Helium (or Chromium) and go to `helium://extensions` / `chrome://extensions`.
2. Turn on **Developer mode** (top-right).
3. Click **Load unpacked** and pick the extension's folder — the folder that
   directly contains its `manifest.json` (e.g. this repo's
   `helium-vim/` folder).

Reload the extension from that page after you change its files.

> The install paths written in some of the individual READMEs say
> `…/dotfiles/browser/helium-…`. That is where the folders used to live; today
> they live in this `browser-extensions/` folder. The step is the same — point
> "Load unpacked" at whichever folder you actually cloned the extension into.

## The one thing they share: the theme file

Three of the five extensions can colour their popups (and, in Dark's case,
decide whether pages get darkened) from a small text file that the desktop
publishes. On the original setup the chain looks like this:

```
Noctalia hooks (theme_mode_changed / colors_changed / started)
      │
      └─ run  ~/.config/scripts/system/noctalia-browser-theme
                 │
                 └─ writes  ~/.local/state/noctalia/browser-theme.conf
                        │
                        └─ symlinked into each extension folder as  noctalia-theme.conf
                               │
                               └─ fetched by the extension over chrome-extension://…
```

The file is plain `key value` lines, e.g.:

```
mode               dark
background         #081410
foreground         #c1c4c3
surface_container  #192420
accent             #647970
```

If you do **not** run Noctalia, you do not need this file at all, except in one
place: **Dark** uses it to know whether the desktop is light or dark. There,
either drop in your own version of the file, or switch **Follow Noctalia** off
and it becomes an ordinary always-dark extension with no external file. The
per-extension READMEs spell out the details.

`helium-search` is the exception: instead of the Noctalia file it reads the
kitty bar theme (`~/.config/kitty/themes/bar.conf`) and pywal's generated
colours, because it needs actual palette colours, not just a mode. Its README
covers that.

## Credits / notes

- These are personal tools, tuned against real site markup (YouTube, Spotify,
  NOVA, the usual consent managers). Selectors and small details live near the
  top of each extension's source so they are easy to update.
- Nothing here phones home. Each extension is a plain folder you can read end
  to end; the only network access any of them makes is what a page already
  does.
