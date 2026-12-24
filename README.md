# ryanwoyshner.github.io

Ryan Woyshner's portfolio, "Ryan OS": a desktop where every project is an app window.
Live at https://ryanwoyshner.github.io. The 2018 site stays up at /ryrulz (its own repo).

Plain HTML, CSS and JavaScript. No framework, no build step, no analytics or trackers.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The page: about window, Writing, Where it started (2018), Contact |
| `data/projects.json` | The project list. **The weekly update rewrites this file and `data/writing.json`, nothing else** |
| `data/media.json` | How each project looks: icon, color, window type, screenshots, order. Hand-edited |
| `data/writing.json` | The Writing list (published X Articles), newest first. The weekly update adds new ones |
| `assets/shots/` | Screenshots used by `media.json` |
| `assets/site.css` | Styles |
| `assets/site.js` | Builds the desktop windows, dock and project windows; sends the contact form |
| `assets/fonts/` | Figtree and JetBrains Mono, self-hosted (SIL Open Font License) |
| `assets/og.png` | Link-preview image for X, LinkedIn and texts (1200×630) |
| `8-bit-rosary/` | Help and privacy pages for the 8-Bit Rosary app. App Store Connect links here, so don't rename or move it |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are, without running Jekyll |

## Project data (`data/projects.json`)

Public projects from the Command Center's Projects tab:

```json
[{ "name": "Try It: Baby Food Tracker", "status": "Building", "blurb": "…", "link": "https://…", "updated": "2026-12-04" }]
```

- Only rows with **Public?** checked, using the Project name and Public blurb.
- `status`: `Building` (Now), `Running` (Autopilot), `Up next` (Next), `Shipped` (Done). Parked rows aren't shown.
- `link` is optional: an `https://` address or `#contact`.
- `updated` is `YYYY-MM-DD`. The newest date shows in the menu bar.
- Never put anything from the Next action, Owner, Money potential or Notes columns here.

## Writing (`data/writing.json`)

```json
[{ "title": "I Built an AI Memecoin Trading Desk. Here's What the Data Showed", "url": "https://x.com/RyanWoyshner/status/…", "kind": "X Article", "date": "2026-12-04" }]
```

Only published long-form X Articles, with their real x.com link. If the file fails to load, the page keeps the list written in `index.html`.

## Looks (`data/media.json`)

Keyed by the exact project name. Each entry can set:

- `window`: `phone` (up to 3 screenshots), `browser` (one screenshot), `terminal` (the blurb as a README) or `note` (big icon)
- `images`: screenshot paths under `assets/shots/`. With none, the window shows the app's icon on its color, never a fake screenshot
- `logo` (an image used as the icon, for projects that have one), `icon`, `color`, `short` (dock label), `slug` (the `#p-…` link), `order`, `desk` (1–3: shown on the desktop), `wide`

A new project that isn't in `media.json` still shows up, as a note window with a letter icon, at the end.

## Contact form

The Mail window sends through [Web3Forms](https://web3forms.com) to Ryan's email. The access key is at the top of
`assets/site.js`; it's designed to be public. Spam protection: Web3Forms' hidden `botcheck` field.

## Preview locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000 (opening `index.html` straight from disk won't load the data files).
