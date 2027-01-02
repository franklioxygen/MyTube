<p align="center">
<img width="160" height="160" alt="logo" src="frontend/public/favicon.png" />
</p>

<p align="center">
<sub>Icon change (December 2026): web app, home-screen app and browser extension · <a href="brand/README.md">Brand guidelines</a></sub>
<br />
<img width="48" height="48" align="middle" alt="old MyTube icon" src="https://github.com/user-attachments/assets/cf900a36-8ed0-41f0-97b1-d330977eaa15" />
&nbsp;&nbsp;→&nbsp;&nbsp;
<img width="48" height="48" align="middle" alt="new MyTube icon" src="frontend/public/favicon.png" />
</p>


# MyTube

Self-hosted downloader and player for YouTube, Bilibili, Twitch, MissAV, and [yt-dlp sites](https://github.com/yt-dlp/yt-dlp/blob/master/supportedsites.md). Features channel subscriptions, auto-downloads, local media storage, and private RSS feed links for external readers. Organize your library into collections with a sleek UI. Includes built-in Cloudflare Tunnel support for secure remote access without port forwarding. Docker-ready deployment.

🚀 100% Prompt-Engineered. 0 Lines of Manual Code.
Built using the [franklioxygen/agent-workflows](https://github.com/franklioxygen/agent-workflows) workflow.

[![GitHub License](https://img.shields.io/github/license/franklioxygen/mytube)](https://github.com/franklioxygen/mytube)
![Docker Pulls](https://img.shields.io/docker/pulls/franklioxygen/mytube)
[![Discord](https://img.shields.io/badge/Discord-Join_Us-7289DA?logo=discord&logoColor=white)](https://discord.gg/dXn4u9kQGN)
![GitHub Actions Workflow Status](https://img.shields.io/github/actions/workflow/status/franklioxygen/MyTube/master.yml)
![GHCR Image Workflow Status](https://img.shields.io/github/actions/workflow/status/franklioxygen/MyTube/ghcr.yml?label=GHCR%20Image)
[![Lighthouse Performance](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/franklioxygen/MyTube/gh-pages/badges/lighthouse-performance.json)](https://github.com/franklioxygen/MyTube/actions/workflows/lighthouse.yml)
[![Codacy Badge](https://app.codacy.com/project/badge/Grade/266f0b53788f463a97230cb0c9d1d890)](https://app.codacy.com/gh/franklioxygen/MyTube/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_grade)
[![Codacy Badge](https://app.codacy.com/project/badge/Coverage/266f0b53788f463a97230cb0c9d1d890)](https://app.codacy.com/gh/franklioxygen/MyTube/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_coverage)
[![GitHub Repo stars](https://img.shields.io/github/stars/franklioxygen/mytube)](https://github.com/franklioxygen/mytube)
[![GitHub Roast score badge](https://ghfind.com/api/badge/franklioxygen)](https://ghfind.com/u/franklioxygen?ref=badge)
[![Lines of Code](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/franklioxygen/MyTube/gh-pages/badges/lines-of-code.json)](https://github.com/franklioxygen/MyTube/actions/workflows/loc-badge.yml)

[中文](README-zh.md) | [Changelog](CHANGELOG.md)

## Demo



<p align="center">
 🌐 Try the live demo (read only): <a href="https://mytube-demo.vercel.app">https://mytube-demo.vercel.app</a>
 <br />
 <img width="512" height="320" alt="app-screenshot" src="documents/assets/demo-screenshot.jpg" />
</p>

## Features

<details>
<summary>Show all features</summary>

- **Video Downloading**: Download YouTube, Bilibili, Twitch, MissAV and other yt-dlp-supported videos with a simple URL input.
- **Parallel & Batch Downloads**: Queue many downloads, paste several URLs at once, and track their progress side by side.
- **Video Upload**: Upload local video files directly to your library with automatic thumbnail generation.
- **Subscriptions**: Follow YouTube, Bilibili and Twitch channels and playlists to download new videos automatically. Bilibili authors can be found and subscribed to from search.
- **D Mode (In-Car Playback)**: Uses Canvas and WebCodecs instead of a standard media element, enabling video playback on compatible in-car entertainment screens that otherwise block ordinary players while the vehicle is moving. Intended for passengers—always follow local laws, and never watch or operate the screen while driving.
- **Quality Selector**: Admins can make lower-quality MP4 copies of a video from the player's **Quality** menu for slow connections; viewers switch between them while watching. The original file is never changed.
- **SponsorBlock**: Skip sponsor reads, intros, like-and-subscribe reminders and other marked segments during playback, automatically or with a skip button. YouTube videos use SponsorBlock; Bilibili videos use a BilibiliSponsorBlock server you choose, such as one BiliFlashDrop lists. Turn it on under **Settings → Video Playback**.
- **Danmaku**: Show Bilibili danmaku (bullet comments) over the player, with display area, opacity, text size, speed and offset controls. Tracks are fetched after download or imported from a Bilibili XML file.
- **Subtitles**: Automatically download YouTube / Bilibili default language subtitles.
- **Live Audio Translation** (admin, optional): Translated speech and live subtitles for the playing video through Google Gemini Live Translation, set up under **Settings → Video Playback**. While it is on, the video's audio is streamed to Google's Gemini API; the API key stays on the server.
- **Keyboard Shortcuts**: YouTube-style player shortcuts — play/pause, seeking, volume, speed, captions, fullscreen, cinema mode, frame stepping, and Up Next navigation. See [Keyboard Shortcuts](documents/en/keyboard-shortcuts.md).
- **Tags & Collections**: Tag videos and add them to collections one at a time or in bulk. Tags reported by the video source are offered as suggestions, and tag aliases map them onto your own tags.
- **TMDB Metadata**: With a TMDB API key set in settings, scrape movie and TV metadata (title, description, poster, director, year, rating) for local files, matched from the filename and localized to your site language.
- **Media Integrity Check** (admin): Find library videos whose files are missing, truncated or unreadable under **Settings → Library & Storage**, and download them again from the report.
- **Cloud Storage Integration**: Automatically upload videos and thumbnails to cloud storage (OpenList/Alist) after download.
- **RSS Feeds**: Create private RSS links for external feed readers with per-link filters for channels, authors, tags, sources, recent videos, and item limits.
- **Multi-instance Library**: Connect several MyTube servers with access keys, then browse and play all of their videos from one. Configure it under **Settings → Integrations & Advanced**. See [Multi-instance Library](documents/en/multi-instance-library.md).
- **Login Protection & Visitor Access**: Password login, optional passkeys (WebAuthn) and an admin-only 3×3 Gesture Login, plus named read-only visitor accounts for safe sharing.
- **Internationalization**: Support for multiple languages including English, Chinese, Spanish, French, German, Japanese, Korean, Arabic, Portuguese, and Russian.
- **Cookie Management**: Support for uploading `cookies.txt` to enable downloading of age-restricted or premium content.
- **yt-dlp Configuration**: Customize global `yt-dlp` arguments, network proxy, and other advanced settings, and check or update the installed yt-dlp version under **Settings → Downloads & Files**.
- **Cloudflare Tunnel Integration**: Built-in Cloudflare Tunnel support to easily expose your local MyTube instance to the internet without port forwarding.
- **Task Hooks**: Execute custom shell scripts at various stages of a download task (start, success, fail, cancel) for integration and automation. See [Task Hooks Guide](documents/en/hooks-guide.md).
- **Telegram Bot**: Get notified when a download succeeds or fails, and optionally queue downloads by sending links to the bot.
- **Browser Extension**: A Chrome extension to download videos directly from your browser. Supports all yt-dlp supported sites.

</details>

## Browser Extension

For installation and usage instructions, please refer to [Browser Extension](documents/en/chrome-extension.md).

## Related Projects

Companion apps and tools for MyTube. Issues and progress across the repositories are tracked in the [MyTube Ecosystem](https://github.com/users/franklioxygen/projects/1) project.

### MikMok

[MikMok](https://github.com/franklioxygen/MikMok) is a short-form video web client for MyTube. It connects to MyTube through the API and offers a feed-style viewing experience tailored for short videos.

### iOS App

**MTB: Home Video Library** is the native iPhone and iPad app for MyTube. It signs in to your own MyTube server for browsing and playback on the go.

<a href="https://apps.apple.com/app/mtb-home-video-library/id6844858630"><img height="48" alt="Download on the App Store" src="documents/assets/app-store-badge-en-us.svg" /></a>

### Android Client

[mytube-android](https://github.com/franklioxygen/mytube-android) is a native Android client for MyTube. It connects to your MyTube server through the API for browsing and playback on mobile devices.

### MCP Server

[mytube-mcp](https://github.com/franklioxygen/mytube-mcp) is a Model Context Protocol (MCP) server for MyTube. It exposes your MyTube instance to AI assistants and agents through the API, so they can search, manage, and play your video library on your behalf.

## Directory Structure

For a detailed breakdown of the project structure, please refer to [Directory Structure](documents/en/directory-structure.md).

Media lives under `backend/uploads/` and app data under `backend/data/` by default. For the folder layout and how storage locations and filenames are decided — stable media identity, legacy vs. template naming, author-folder organization, collision-safe path allocation, and the no-overwrite publication model — please refer to [Media Storage & Filename Naming](documents/en/media-storage-and-naming.md).

## Getting Started

**Requirements:** Node.js **22.22+, 23.x, 24.x, 25.x, or 26.x** and npm v9+. The backend depends on `better-sqlite3`; unsupported Node versions fail during `npm install` (often with misleading `node-gyp` / Visual Studio errors on Windows). Docker images ship with Node 22.

For installation, environment variables, and database setup, please refer to [Getting Started](documents/en/getting-started.md).

## API Endpoints

For a list of available API endpoints, please refer to [API Endpoints](documents/en/api-endpoints.md).

## Technology Stack

- **Backend**: Node.js and TypeScript, Express 5, SQLite with Drizzle ORM (migrations run on startup), Vitest
- **Frontend**: React 19 and TypeScript, Vite, Material-UI, React Router 8, React Query with Axios

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for details on how to get started, our development workflow, and code quality guidelines.

## Deployment

For detailed Docker deployment instructions, including the official GitHub Container image (`ghcr.io/franklioxygen/mytube:latest`) and the single-container compose file (`stacks/docker-compose.single-container.yml`), please refer to [Docker Deployment Guide](documents/en/docker-guide.md).
For the `application` / `container` / `host` admin trust boundary, please refer to [Deployment Security Model](documents/en/deployment-security-model.md).

## Star History

<a href="https://www.star-history.com/?repos=franklioxygen%2FMyTube&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=franklioxygen/MyTube&type=date&theme=dark&legend=bottom-right&sealed_token=kHdrUgXQRTUsWrRPS_CU-LE2TewFIv7ZjKfQGG9Iw0sMaRaKsBXf1LUkdg4ZkJzGGGTIHuzZl36nLUnOnNgbhHfgUkQhV6s2FFNbu5r4XBXerJ3U19Wyw7Zf0oEAxmbu106p3KsnQoiwy_h-oI0fa6XutbMiL_Sadm14ECj7K1uL3WbY3davIlgGkF9H" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=franklioxygen/MyTube&type=date&legend=bottom-right&sealed_token=kHdrUgXQRTUsWrRPS_CU-LE2TewFIv7ZjKfQGG9Iw0sMaRaKsBXf1LUkdg4ZkJzGGGTIHuzZl36nLUnOnNgbhHfgUkQhV6s2FFNbu5r4XBXerJ3U19Wyw7Zf0oEAxmbu106p3KsnQoiwy_h-oI0fa6XutbMiL_Sadm14ECj7K1uL3WbY3davIlgGkF9H" />
   <img alt="Star History Chart" src="https://api.star-history.com/chart?repos=franklioxygen/MyTube&type=date&legend=bottom-right&sealed_token=kHdrUgXQRTUsWrRPS_CU-LE2TewFIv7ZjKfQGG9Iw0sMaRaKsBXf1LUkdg4ZkJzGGGTIHuzZl36nLUnOnNgbhHfgUkQhV6s2FFNbu5r4XBXerJ3U19Wyw7Zf0oEAxmbu106p3KsnQoiwy_h-oI0fa6XutbMiL_Sadm14ECj7K1uL3WbY3davIlgGkF9H" />
 </picture>
</a>

## Disclaimer

- Purpose and Restrictions This software (including code and documentation) is intended solely for personal learning, research, and technical exchange. It is strictly prohibited to use this software for any commercial purposes or for any illegal activities that violate local laws and regulations.

- Liability The developer is unaware of and has no control over how users utilize this software. Any legal liabilities, disputes, or damages arising from the illegal or improper use of this software (including but not limited to copyright infringement) shall be borne solely by the user. The developer assumes no direct, indirect, or joint liability.

- Modifications and Distribution This project is open-source. Any individual or organization modifying or forking this code must comply with the open-source license. Important: If a third party modifies the code to bypass or remove the original user authentication/security mechanisms and distributes such versions, the modifier/distributor bears full responsibility for any consequences. We strongly discourage bypassing or tampering with any security verification mechanisms.

- Non-Profit Statement This is a completely free open-source project. The developer does not accept donations and has never published any donation pages. The software itself allows no charges and offers no paid services. Please be vigilant and beware of any scams or misleading information claiming to collect fees on behalf of this project.

- Trademarks Apple and the Apple logo are trademarks of Apple Inc., registered in the U.S. and other countries. App Store is a service mark of Apple Inc., registered in the U.S. and other countries.

## License

MIT
