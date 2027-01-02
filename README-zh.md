<p align="center">
<img width="160" height="160" alt="logo" src="frontend/public/favicon.png" />
</p>

<p align="center">
<sub>图标更换（2026 年 12 月）：网页端、主屏幕应用和浏览器扩展 · <a href="brand/README-zh.md">品牌规范</a></sub>
<br />
<img width="48" height="48" align="middle" alt="旧版 MyTube 图标" src="https://github.com/user-attachments/assets/cf900a36-8ed0-41f0-97b1-d330977eaa15" />
&nbsp;&nbsp;→&nbsp;&nbsp;
<img width="48" height="48" align="middle" alt="新版 MyTube 图标" src="frontend/public/favicon.png" />
</p>


# MyTube

支持 YouTube、Bilibili、Twitch、MissAV 及 [yt-dlp 站点](https://github.com/yt-dlp/yt-dlp/blob/master/supportedsites.md) 的自托管视频下载器与播放器。具备频道订阅、自动下载、本地化存储以及面向外部阅读器的私密 RSS 订阅链接。UI 设计精美，支持收藏集分类管理。内置 Cloudflare Tunnel 支持，无需端口映射即可实现安全远程访问。支持 Docker 一键部署。

🚀 100% 提示工程构建，零人工介入代码。
基于 [franklioxygen/agent-workflows](https://github.com/franklioxygen/agent-workflows) 工作流构建。

[![GitHub License](https://img.shields.io/github/license/franklioxygen/mytube)](https://github.com/franklioxygen/mytube)
![Docker Pulls](https://img.shields.io/docker/pulls/franklioxygen/mytube)
[![Discord](https://img.shields.io/badge/Discord-Join_Us-7289DA?logo=discord&logoColor=white)](https://discord.gg/dXn4u9kQGN)
![GitHub Actions Workflow Status](https://img.shields.io/github/actions/workflow/status/franklioxygen/MyTube/master.yml)
![GHCR 镜像工作流状态](https://img.shields.io/github/actions/workflow/status/franklioxygen/MyTube/ghcr.yml?label=GHCR%20Image)
[![Lighthouse 性能](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/franklioxygen/MyTube/gh-pages/badges/lighthouse-performance.json)](https://github.com/franklioxygen/MyTube/actions/workflows/lighthouse.yml)
[![Codacy Badge](https://app.codacy.com/project/badge/Grade/266f0b53788f463a97230cb0c9d1d890)](https://app.codacy.com/gh/franklioxygen/MyTube/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_grade)
[![Codacy Badge](https://app.codacy.com/project/badge/Coverage/266f0b53788f463a97230cb0c9d1d890)](https://app.codacy.com/gh/franklioxygen/MyTube/dashboard?utm_source=gh&utm_medium=referral&utm_content=&utm_campaign=Badge_coverage)
[![GitHub Repo stars](https://img.shields.io/github/stars/franklioxygen/mytube)](https://github.com/franklioxygen/mytube)
[![GitHub Roast score badge](https://ghfind.com/api/badge/franklioxygen)](https://ghfind.com/u/franklioxygen?ref=badge)
[![代码行数](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/franklioxygen/MyTube/gh-pages/badges/lines-of-code.json)](https://github.com/franklioxygen/MyTube/actions/workflows/loc-badge.yml)

[English](README.md) | [更新日志](CHANGELOG.md)

## 在线演示

<p align="center">
 🌐 访问在线演示(只读): <a href="https://mytube-demo.vercel.app">https://mytube-demo.vercel.app</a>
 <br />
 <img width="512" height="320" alt="app-screenshot" src="documents/assets/demo-screenshot.jpg" />
</p>


## 功能特点

<details>
<summary>展开全部功能</summary>

- **视频下载**：通过简单的 URL 输入下载 YouTube、Bilibili、Twitch、MissAV 以及其他 yt-dlp 支持的视频。
- **并行与批量下载**：多个下载任务排队并行，可一次粘贴多个链接，并同时查看各任务进度。
- **视频上传**：直接上传本地视频文件到您的库，并自动生成缩略图。
- **订阅功能**：订阅 YouTube、Bilibili 和 Twitch 的频道与播放列表，新视频发布后自动下载。也可以在搜索中查找 Bilibili 作者并直接订阅。
- **D Mode（车载播放）**：使用 Canvas 和 WebCodecs 代替标准媒体元素，让视频可在车辆行驶时仍会屏蔽普通播放器的兼容车载娱乐屏幕上播放。此功能仅供乘客使用；驾驶员请遵守当地法规，切勿在驾驶时观看或操作屏幕。
- **清晰度切换**：管理员可在播放器的 **清晰度** 菜单中为视频生成较低清晰度的 MP4 副本，方便网络较慢时观看；观看时可随时切换。原文件不会被修改。
- **SponsorBlock**：播放时跳过赞助广告、片头、点赞订阅提醒等已标记片段，可自动跳过或显示跳过按钮。YouTube 视频使用 SponsorBlock；Bilibili 视频使用你填写的 BilibiliSponsorBlock 服务器（例如 BiliFlashDrop 列出的节点）。在 **设置 → 视频播放** 中开启。
- **弹幕**：在播放器上显示 Bilibili 弹幕，可调整显示区域、不透明度、字号、速度和时间偏移。弹幕可在下载后自动获取，也可导入 Bilibili XML 文件。
- **字幕**：自动下载 YouTube / Bilibili 默认语言字幕。
- **实时音频翻译**（管理员，可选）：通过 Google Gemini 实时翻译为正在播放的视频提供翻译语音和实时字幕，在 **设置 → 视频播放** 中配置。启用期间，视频音频会被传输到 Google Gemini API；API 密钥只保存在服务器端。
- **键盘快捷键**：与 YouTube 一致的播放器快捷键——播放/暂停、跳转、音量、倍速、字幕、全屏、影院模式、逐帧以及接下来播放的切换。详见 [键盘快捷键](documents/zh/keyboard-shortcuts.md)。
- **标签与合集**：可逐个或批量为视频添加标签、加入合集。视频来源提供的标签会作为建议显示，并可通过标签别名映射到您自己的标签。
- **TMDB 元数据**：在设置中配置 TMDB API 密钥后，可根据文件名为本地视频抓取电影和电视剧元数据（标题、描述、封面、导演、年份、评分），并按站点语言获取本地化内容。
- **媒体完整性检查**（管理员）：在 **设置 → 媒体库与存储** 中找出文件缺失、被截断或无法读取的视频，并可从报告中重新下载。
- **云存储集成**：下载后自动将视频和缩略图上传到云存储（OpenList/Alist）。
- **RSS 订阅**：为外部 RSS 阅读器创建私密订阅链接，并可按频道、作者、标签、来源、最近时间范围和条目上限分别配置过滤条件。
- **多实例媒体库**：用访问密钥把几台 MyTube 服务器连起来，在其中一台上浏览和播放所有服务器的视频。在 **设置 → 集成与高级** 中配置。详见 [多实例媒体库](documents/zh/multi-instance-library.md)。
- **登录保护与访客访问**：支持密码登录、可选通行密钥 (WebAuthn) 和仅管理员可用的 3×3 手势登录，并可创建具名只读访客账户，方便安全分享。
- **国际化**：支持多种语言，包括英语、中文、西班牙语、法语、德语、日语、韩语、阿拉伯语、葡萄牙语和俄语。
- **Cookie 管理**：支持上传 `cookies.txt` 以启用年龄限制或会员内容的下载。
- **yt-dlp 配置**：自定义全局 `yt-dlp` 参数、网络代理及其他高级设置，并可在 **设置 → 下载与文件** 中查看或更新已安装的 yt-dlp 版本。
- **Cloudflare Tunnel 集成**：内置 Cloudflare Tunnel 支持，无需端口转发即可轻松将本地 MyTube 实例暴露到互联网。
- **任务钩子**：在下载任务的各个阶段（开始、成功、失败、取消）执行自定义 Shell 脚本，以实现集成和自动化。详见 [任务钩子指南](documents/zh/hooks-guide.md)。
- **Telegram 机器人**：下载任务成功或失败时接收通知，也可以把链接发给机器人来添加下载任务。
- **浏览器扩展**：提供 Chrome 扩展，支持直接从浏览器下载视频。支持所有 yt-dlp 支持的站点。

</details>

## 浏览器扩展

有关安装和使用说明，请参阅 [浏览器扩展](documents/zh/chrome-extension.md)。

## 相关项目

MyTube 的配套应用和工具。各仓库的 issue 与进度统一在 [MyTube Ecosystem](https://github.com/users/franklioxygen/projects/1) 项目中跟踪。

### MikMok

[MikMok](https://github.com/franklioxygen/MikMok) 是 MyTube 的短视频 Web 客户端，可通过 API 连接 MyTube，提供更适合短视频浏览的流式观看体验。

### iOS 应用

**MTB: Home Video Library** 是 MyTube 的原生 iPhone 和 iPad 应用，登录您自己的 MyTube 服务器后，即可随时随地浏览和播放视频。

<a href="https://apps.apple.com/app/mtb-home-video-library/id6844858630"><img height="48" alt="在 App Store 下载" src="documents/assets/app-store-badge-zh-cn.svg" /></a>

### Android 客户端

[mytube-android](https://github.com/franklioxygen/mytube-android) 是 MyTube 的原生 Android 客户端，通过 API 连接到您的 MyTube 服务器，可在移动设备上浏览和播放视频。

### MCP 服务器

[mytube-mcp](https://github.com/franklioxygen/mytube-mcp) 是 MyTube 的 Model Context Protocol (MCP) 服务器，通过 API 将您的 MyTube 实例暴露给 AI 助手和智能体，使其能够代您搜索、管理和播放您的视频库。

## 目录结构

有关项目结构的详细说明，请参阅 [目录结构](documents/zh/directory-structure.md)。

默认情况下，媒体文件位于 `backend/uploads/`，应用数据位于 `backend/data/`。有关目录布局以及存储位置与文件名如何决定——稳定媒体身份、legacy 与模板命名、作者文件夹组织、防碰撞的路径分配，以及不覆盖的发布模型——请参阅 [媒体存储与文件命名](documents/zh/media-storage-and-naming.md)。

## 开始使用

**环境要求：** Node.js **22.22+、23.x、24.x、25.x 或 26.x**，以及 npm v9+。后端依赖 `better-sqlite3`；不受支持的 Node 版本会在 `npm install` 时失败（在 Windows 上可能显示误导性的 `node-gyp` / Visual Studio 错误）。Docker 镜像内置 Node 22。

有关安装、环境变量和数据库设置，请参阅 [开始使用](documents/zh/getting-started.md)。

## API 端点

有关可用 API 端点的列表，请参阅 [API 端点](documents/zh/api-endpoints.md)。

## 技术栈

- **后端**：Node.js 与 TypeScript、Express 5、SQLite 与 Drizzle ORM（启动时自动迁移）、Vitest
- **前端**：React 19 与 TypeScript、Vite、Material-UI、React Router 8、React Query 与 Axios

## 贡献

我们欢迎贡献！请参阅 [CONTRIBUTING.md](CONTRIBUTING.md) 了解如何开始、我们的开发工作流程以及代码质量指南。

## 部署

有关 Docker 部署的详细说明（包括 GitHub 官方容器镜像 `ghcr.io/franklioxygen/mytube:latest` 与单容器 `stacks/docker-compose.single-container.yml`），请参阅 [Docker 部署指南](documents/zh/docker-guide.md).
有关 `application` / `container` / `host` 三档管理员信任边界，请参阅 [部署安全模型](documents/zh/deployment-security-model.md)。

## 星标历史

<a href="https://www.star-history.com/?repos=franklioxygen%2FMyTube&type=date&legend=bottom-right">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=franklioxygen/MyTube&type=date&theme=dark&legend=bottom-right&sealed_token=kHdrUgXQRTUsWrRPS_CU-LE2TewFIv7ZjKfQGG9Iw0sMaRaKsBXf1LUkdg4ZkJzGGGTIHuzZl36nLUnOnNgbhHfgUkQhV6s2FFNbu5r4XBXerJ3U19Wyw7Zf0oEAxmbu106p3KsnQoiwy_h-oI0fa6XutbMiL_Sadm14ECj7K1uL3WbY3davIlgGkF9H" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=franklioxygen/MyTube&type=date&legend=bottom-right&sealed_token=kHdrUgXQRTUsWrRPS_CU-LE2TewFIv7ZjKfQGG9Iw0sMaRaKsBXf1LUkdg4ZkJzGGGTIHuzZl36nLUnOnNgbhHfgUkQhV6s2FFNbu5r4XBXerJ3U19Wyw7Zf0oEAxmbu106p3KsnQoiwy_h-oI0fa6XutbMiL_Sadm14ECj7K1uL3WbY3davIlgGkF9H" />
   <img alt="Star History Chart" src="https://api.star-history.com/chart?repos=franklioxygen/MyTube&type=date&legend=bottom-right&sealed_token=kHdrUgXQRTUsWrRPS_CU-LE2TewFIv7ZjKfQGG9Iw0sMaRaKsBXf1LUkdg4ZkJzGGGTIHuzZl36nLUnOnNgbhHfgUkQhV6s2FFNbu5r4XBXerJ3U19Wyw7Zf0oEAxmbu106p3KsnQoiwy_h-oI0fa6XutbMiL_Sadm14ECj7K1uL3WbY3davIlgGkF9H" />
 </picture>
</a>

## 免责声明

- 使用目的与限制 本软件（及相关代码、文档）仅供个人学习、研究及技术交流使用。严禁将本软件用于任何形式的商业用途，或利用本软件进行违反国家法律法规的犯罪活动。

- 责任界定 开发者对用户使用本软件的具体行为概不知情，亦无法控制。因用户非法或不当使用本软件（包括但不限于侵犯第三方版权、下载违规内容等）而产生的任何法律责任、纠纷或损失，均由用户自行承担，开发者不承担任何直接、间接或连带责任。

- 二次开发与分发 本项目代码开源，任何个人或组织基于本项目代码进行修改、二次开发时，应遵守开源协议。 特别声明： 若第三方人为修改代码以规避、去除本软件原有的用户认证机制/安全限制，并进行公开分发或传播，由此引发的一切责任事件及法律后果，需由该代码修改发布者承担全部责任。我们强烈不建议用户规避或篡改任何安全验证机制。

- 非盈利声明 本项目为完全免费的开源项目。开发者从未在任何平台发布捐赠信息，本软件本身不收取任何费用，亦不提供任何形式的付费增值服务。任何声称代表本项目收取费用、销售软件或寻求捐赠的信息均为虚假信息，请用户仔细甄别，谨防上当受骗。

- 商标声明 Apple 和 Apple 标志是 Apple Inc. 在美国及其他国家和地区注册的商标。App Store 是 Apple Inc. 在美国及其他国家和地区注册的服务商标。

## 许可证

MIT
