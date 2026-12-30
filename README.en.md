[Español](README.md) | **English**

<p align="center">
  <img src="assets/banner-light.svg" alt="Nook — an ultralight set of tweaks for your browser" width="100%">
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-2.8.0-10b981" alt="version 2.8.0">
  <img src="https://img.shields.io/badge/Manifest-V3-4285F4?logo=googlechrome&logoColor=white" alt="Manifest V3">
  <img src="https://img.shields.io/badge/license-AGPL--3.0-blue" alt="AGPL-3.0 license">
  <img src="https://img.shields.io/badge/telemetry-0-brightgreen" alt="telemetry 0">
</p>

<p align="center">
  <b>Three editions. Free. Zero noise.</b><br>
  <sub>
    <a href="#what-it-is">What it is</a> ·
    <a href="#installation">Installation</a> ·
    <a href="#tweaks">Tweaks</a> ·
    <a href="#privacy">Privacy</a> ·
    <a href="#limitations">Limitations</a>
  </sub>
</p>

<p align="center">
  <b>↓ Download:</b>
  <a href="https://github.com/allanlabscode-source/nook/releases/download/lite-2.8.0/nook-lite-v2.8.0.zip"><b>Lite</b></a> ·
  <a href="https://github.com/allanlabscode-source/nook/releases/download/pro-2.8.0/nook-pro-v2.8.0.zip"><b>Pro</b></a> ·
  <a href="https://github.com/allanlabscode-source/nook/releases/download/developer-2.8.0/nook-developer-v2.8.0.zip"><b>Developer</b></a>
  <br><sub>Not sure which one? Start with Lite. The panel opens in Spanish: switch it to English in <b>Personalizar</b> (Customize).</sub>
</p>

> [!WARNING]
> **Developer: back up your notes before going back to 2.4.1.** Since 2.6.0 they are stored in a different place (the panel's `localStorage`) and 2.4.1 does not show them. Before switching, use **Notas → Descargar notas (.txt)** (Notes → Download notes). If you replace the files in the same folder, they reappear when you return to 2.6.0 or later; if you remove the extension, they are deleted. The .txt is for reading or copying: Nook does not import it.

<br>

## What it is

Nook is not a suite or a giant blocker. It is a **set of small tweaks**, each doing one thing, packed into a single extension so background processes don't pile up.

| | <img src="tools/lite-icons/icon.svg" width="36" alt=""><br>**Nook Lite** | <img src="tools/pro-icons/icon.svg" width="36" alt=""><br>**Nook Pro** | <img src="extension/icons/128.png" width="36" alt=""><br>**Nook Developer** |
|---|:-:|:-:|:-:|
| Ads · Cookies · Notifications · Links | ✓ | ✓ | ✓ |
| Pause on a site | ✓ | ✓ | ✓ |
| Panel in Spanish or English | ✓ | ✓ | ✓ |
| YouTube · Twitch · Search | | ✓ | ✓ |
| Floating · Motion · Video | | ✓ | ✓ |
| Profiles · Notes · Calculator · Tables to CSV · Eyedropper | | | ✓ |
| Autoplay · Counter · Ads per site · Panel appearance | | | ✓ |
| **Download 2.8.0** | [Lite](https://github.com/allanlabscode-source/nook/releases/download/lite-2.8.0/nook-lite-v2.8.0.zip) | [Pro](https://github.com/allanlabscode-source/nook/releases/download/pro-2.8.0/nook-pro-v2.8.0.zip) | [Developer](https://github.com/allanlabscode-source/nook/releases/download/developer-2.8.0/nook-developer-v2.8.0.zip) |

All three are free and open source. Install only one: each edition includes everything in the previous one.

- **Ultralight.** No libraries and no compile step. The browser itself applies the block list.
- **Local.** No servers, no accounts, no telemetry. What happens in your browser stays there.
- **Modular.** Each tweak has its own switch, and you can pause all of Nook on a specific site.

**How much it weighs** (1 KB = 1,024 bytes)

| | Lite | Pro | Developer |
|---|:-:|:-:|:-:|
| JavaScript code, uncompressed | 20 KB | 29 KB | 70 KB |
| Full `.zip` download | 75 KB | 79 KB | 121 KB |

The `.zip` weighs more than the code because it includes the block list (about 41 KB compressed), the license and the icons. That list is not code: the browser reads it.

<br>

## Installation

Nook is installed as an unpacked extension: it is not in any store.

**Chrome · Edge · Brave · Opera · Vivaldi**

1. Download **one** edition from the [table above](#what-it-is) and unzip it somewhere permanent.
2. Open `chrome://extensions` (in Edge, `edge://extensions`).
3. Turn on **Developer mode**, at the top right.
4. Click **Load unpacked** and choose the unzipped folder, the one that contains `manifest.json`.
5. Pin the icon from the extensions menu 🧩.

> [!IMPORTANT]
> The browser reads the extension from that folder. If you move or delete it, Nook stops working.

**Updating**

Download the new version of your edition, replace the folder and click Nook's reload button ↻ in `chrome://extensions`. Don't remove the extension to update: your settings and notes would be deleted.

<br>

## Tweaks

| | Tweak | What it does | Default |
|:-:|---|---|:-:|
| <img src="assets/tweaks/adblock.svg" width="22" alt=""> | **Anuncios** (Ads) | Blocks 5,398 ad and tracking domains at the network level, with exceptions to avoid breaking sites, and collapses the gaps they leave on the page. | `ON` |
| <img src="assets/tweaks/cookies.svg" width="22" alt=""> | **Cookies** | Hides consent banners and their dark overlays, and gives you scrolling back. | `ON` |
| <img src="assets/tweaks/notif.svg" width="22" alt=""> | **Notificaciones** (Notifications) | Silences the "allow notifications?" prompt. Sites you already allowed keep working. | `ON` |
| <img src="assets/tweaks/cleanurls.svg" width="22" alt=""> | **Enlaces** (Links) | Strips `utm_*`, `fbclid`, `gclid` and the like from the URLs you copy, and the most common ones also when you open a link. | `ON` |
| <img src="assets/tweaks/ytclean.svg" width="22" alt=""> | **YouTube** | Removes Shorts, end screens, automatic mixes, ambient mode and buttons nobody uses. | `ON` |
| <img src="assets/tweaks/twclean.svg" width="22" alt=""> | **Twitch** | Removes sub and Drops banners, Prime Loot, overlays on the video and promotional carousels. | `ON` |
| <img src="assets/tweaks/search.svg" width="22" alt=""> | **Búsqueda** (Search) | Hides sponsored results on Google and Bing. | `ON` |
| <img src="assets/tweaks/floating.svg" width="22" alt=""> | **Flotantes** (Floating) | Hides support chat bubbles and the "Sign in with Google" prompt. | `OFF` |
| <img src="assets/tweaks/motion.svg" width="22" alt=""> | **Movimiento** (Motion) | Page animations jump to the end. | `OFF` |
| <img src="assets/tweaks/videocontrol.svg" width="22" alt=""> | **Video** | Speed and Picture-in-Picture from the keyboard on any `<video>`. | `OFF` |

<details>
<summary><b>Video tweak shortcuts</b></summary>
<br>

| Shortcut | Action |
|---|---|
| <kbd>Alt</kbd> + <kbd>1</kbd> | Speed 1× |
| <kbd>Alt</kbd> + <kbd>2</kbd> | Speed 1.25× |
| <kbd>Alt</kbd> + <kbd>3</kbd> | Speed 1.5× |
| <kbd>Alt</kbd> + <kbd>4</kbd> | Speed 2× |
| <kbd>Alt</kbd> + <kbd>P</kbd> | Picture-in-Picture (enter / exit) |

It acts on the video that is playing or, if none is, on the largest one. It does not trigger while you type in a text field.
</details>

<br>

## Developer only

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/developer-dark.png">
    <img src="assets/developer-light.png" alt="Nook Developer: tweaks, notes, calculator and appearance" width="100%">
  </picture>
</p>

| Feature | What it does |
|---|---|
| **Perfiles** (Profiles) | Save a combination of tweaks under a name and switch to it with one click. |
| **Notas** (Notes) | Write while you browse. Each note remembers its page. "Abrir notas al lado" (Open notes alongside) keeps them pinned next to the site. |
| **Calculadora** (Calculator) | With keyboard or buttons, desk-calculator percentages (`100.000 + 19%` = 119.000) and the last 10 operations. It uses a decimal comma and a thousands point. |
| **Tablas a CSV** (Tables to CSV) | Downloads the tables on the page, including those in iframes, ready for Excel. |
| **Cuentagotas** (Eyedropper) | Copies the color of any point on the page and keeps the last 8. |
| **Autoplay** | Videos and audio don't start until you interact. YouTube, Twitch and video calls are excluded. |
| **Contador** (Counter) | Shows on the icon how many requests were blocked on the page. |
| **Permitir anuncios** (Allow ads) on a site | Turns off only ad blocking there. The other tweaks stay on. |
| **Apariencia** (Appearance) | Any color, a background image or GIF with adjustable position, zoom and visibility, high contrast, three switch shapes and four panel sizes: 0.75×, 1×, 1.25× and 1.5×. |

<br>

## The panel

<table>
  <tr>
    <td width="250">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="assets/popup-dark.png">
        <img src="assets/popup-light.png" alt="Nook panel with one switch per tweak" width="250">
      </picture>
    </td>
    <td>
      One click on the icon opens a list of switches. Nothing else.<br><br>
      No onboarding. Developer adds four tabs: Perfiles (Profiles), Notas (Notes), Calculadora (Calculator) and Útiles (Tools). The panel follows your system's light or dark theme, and changes apply instantly in open tabs.<br><br>
      Hover over a tweak to see exactly what it does.<br><br>
      Too many options? <b>Personalizar</b> (Customize; in Developer, the settings icon at the top right) removes what you don't use from the panel, without turning it off. You also choose the language there: Spanish or English.<br><br>
      Does a site look wrong? <b>Pausar aquí</b> (Pause here) turns Nook off only there, network blocking included.
    </td>
  </tr>
</table>

<br>

## Privacy

Nook asks only for what it uses:

| Permission | What for |
|---|---|
| `storage` | Saving your settings and paused sites in your browser. In Developer, also profiles and colors. |
| `declarativeNetRequest` | Blocking ad domains and cleaning URLs with rules evaluated by the browser itself. Nook never sees your requests. |
| `scripting` | Developer only: reading tables and opening the eyedropper, when you ask for it. |
| `sidePanel` | Developer only: notes next to the site. |
| Site access | Applying the tweaks inside pages and knowing which site to pause. YouTube and Twitch get their script only on their own domains. |

It does not ask for `tabs`, `history`, `cookies` or `webRequest`. There is not a single outgoing network request in the code.

Full details in the [privacy policy](PRIVACIDAD.md) and the [legal notice](AVISO-LEGAL.md) (both in Spanish).

<br>

## How it is built

```
extension/
├── manifest.json        Manifest V3
├── background.js        turns the network rules on/off
├── defaults.js          default values and per-site network rules
├── rules.json           blocking: 5,398 domains + 249 exceptions (generated by tools/build-rules.py)
├── rules-urls.json      tracking parameters removed while browsing
├── content/
│   ├── _toggle.js       shared helpers: settings, per-site pause and CSS injection
│   ├── cosmetic.js      ┐
│   ├── cookies.js       │ CSS-only tweaks: one line each
│   ├── youtube.js       │
│   ├── twitch.js        │
│   ├── search.js        │
│   ├── floating.js      │
│   ├── motion.js        ┘
│   ├── cleanurls.js     cleanup on copy; runs in the page
│   ├── videocontrol.js  video shortcuts
│   ├── page-ctrl.js     bridge between the settings and the page
│   ├── autoplay*.js     (Developer) stops automatic playback
│   └── notif.js         runs in the page and silences requestPermission
├── popup/               panel; calc.js, dev.js, notes.* and theme.js belong to Developer
└── icons/               16 · 48 · 128 px (Lite and Pro ones are in tools/)
```

Most tweaks are **pure CSS**: the cost on a page is inserting (or not) one stylesheet. Only Links, Video, Autoplay and Notifications run logic, and just enough of it.

`python3 tools/build.py` generates the zips for the three editions. `extension/` is Developer; Pro and Lite are trimmed down from it.

`node --test` loads each edition in Chromium and checks the essentials (requires Playwright). GitHub runs it on every change. YouTube, Twitch and Google are tested with replicas, not with the real sites.

<br>

## Limitations

What Nook doesn't do, and why:

- **It does not replace uBlock.** It is a lightweight blocker with a curated list. For exhaustive blocking in Chrome, use uBlock Origin Lite and turn off the Ads tweak; the other tweaks coexist without trouble. Pausing a site in Nook does not pause uBlock.
- **Twitch pre-roll ads are not blocked.** They arrive inside the video stream, out of reach of CSS.
- **YouTube and Twitch change their HTML often.** A selector may stop working until the next version.
- **Cookies hides, it does not reject.** The banner disappears, but the site does not receive a formal "rejection".
- **Notifications prevents allowing new sites.** To allow one, turn the tweak off for a moment or use the site's settings.
- **A "Share" button that copies text along with the link is not cleaned.** Only if it copies the link alone.
- **When you copy text with links, they are only cleaned if some address with tracking is visible.** A link hidden behind a word is copied as is.
- **"Copy link address" is not cleaned.** That menu belongs to the browser; the link is cleaned when you open it.
- **Video does not reach players inside iframes from another domain.**
- **Ads inside YouTube videos are not blocked.** They change often and demand constant maintenance.
- **It does not suspend tabs.** Chrome's Memory Saver is there for that, in `chrome://settings/performance`.
- **Autoplay lets through whatever starts right after a click.** For a few seconds the browser can't tell whether that click asked for the video.
- **Tables to CSV only reads what is loaded.** If the table has several pages, each one has to be downloaded.
- Requires Chrome or Edge 111+ (116+ for Developer). Firefox is not supported for now.

<br>

## Credits

Nook is a project by Allan, developed with the assistance of artificial intelligence.
The code was not written entirely by me: I directed the process and Claude
(Anthropic) took part as a contributor.

The Developer icon illustration was created with Claude Design under my direction.

© 2026 Allan. Code under the AGPLv3 license.

<br>

## License

Nook is free software: you can download and use it at no cost. The code is published under the [GNU Affero General Public License v3.0](LICENSE).

The block list derives from [EasyList and EasyPrivacy](https://easylist.to/), by The EasyList authors, used under GPLv3. The domain selection relies on [Peter Lowe](https://pgl.yoyo.org/adservers/)'s list.

<br>

<p align="center">
  <img src="tools/lite-icons/icon.svg" width="28" alt="Nook Lite">&nbsp;
  <img src="tools/pro-icons/icon.svg" width="28" alt="Nook Pro">&nbsp;
  <img src="extension/icons/128.png" width="28" alt="Nook Developer"><br>
  <sub>Made to weigh little. <a href="CHANGELOG.md">Version history</a> (in Spanish) · © 2026 Allan</sub>
</p>
