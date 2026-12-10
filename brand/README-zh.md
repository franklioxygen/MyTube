# MyTube 品牌标志

[English](README.md)

![MyTube 标志](preview/hero.svg)

**一枚播放键，一笔绕成无限。**

左边是实心的播放三角形。一根粗细不变的线条从它的尖端出发，穿过中心绕出右边的环，在右上方停住。两半合成一个无限符号。

这个目录存放标志、字标、各种图标，以及绘制它们的脚本。MyTube 用到的所有图标，从浏览器标签页图标到 iOS App 图标，都从这里导出。

## 理念

- **播放。** 实心三角形指向右，一眼就是视频。它是标志里唯一的实心形状。
- **无限。** 两个相对的环合成 ∞：存下来的视频一直都在，可以一直看下去。
- **一根管。** 右边的环是一根粗细不变、两端圆头的线，一笔画完，本身就是一根「tube」。

## 构成

![标志的构成](preview/construction.svg)

灰色是完成后的标志。青色线条是它的骨架：三角形的轮廓，以及环的中心线，从起笔（a）到收笔（b）。

- **两条直线。** 三角形的上边穿过交叉点，延伸成环的下边；环的收笔落在三角形下边的延长线上。图中的虚线画出了这两条线。
- **高 140，线宽 22。** 环足够粗，缩小后不会比实心的三角形弱太多。
- **环比三角形圆。** 三角形圆角 16，环圆角 22。圆角越大，形状离外框越远，所以环放宽了 8%，上下边界仍与三角形齐平。
- **开口是线宽的 1.4 倍。** 收笔的圆头停在交叉点上方，不碰到任何一笔。
- **在容器里略向右。** 实心的一半更重。放进方形或圆形容器时，标志向右移自身宽度的 3.5%，垂直方向按外框居中。

这些数值就是 [`source/build.py`](source/build.py) 开头的常量。

## 标志

![标志的五种配色](preview/marks.svg)

标志用单色，或者双色：播放键一种颜色，线条另一种。从左到右：用于浅色背景的墨色、青色和双色，用于深色背景的薄荷色和白色。

## 标志组合

![浅色和深色背景上的横排与竖排组合](preview/lockups.svg)

字标 MYTUBE 用同一种圆头线条手绘，不依赖任何字体。

## 图标

![App 图标：默认、深色、着色](preview/app-icons.svg)

App 图标有三种外观，图中依次是默认、深色和着色。默认是青绿渐变底上的白色线条和薄荷色三角形；深色换成近黑色底上的薄荷色线条和白色三角形；着色是黑底灰度图，由 iOS 叠加颜色。

Web 端和浏览器扩展只使用默认外观。

![从 120 到 16 像素的图标](preview/sizes.svg)

小尺寸不是简单缩小：

- 网页图标（`favicon.svg` 以及 48、128 像素的 PNG）使用加粗的画法：标志在底板里更大，线条更粗。
- 32 和 16 像素的图标按像素网格绘制，边缘落在整像素上。
- 16 像素放不下开口，所以环是合上的。

## 色彩

![色板](preview/colours.svg)

| 名称 | 色值 | 用途 |
| --- | --- | --- |
| 墨 | `#0B1F1E` | 浅色背景上的标志与字标 |
| 青 | `#0F766E` | 品牌主色，也是 Web 端的主色 |
| 薄荷 | `#2DD4BF` | 深色背景上的标志 |
| 纸 | `#F6F8F7` | 浅色底 |
| 图标底色 | `#15968A → #0B524C` | App 图标与网页图标的背景渐变 |
| 图标薄荷 | `#7FF3E1` | 默认图标上的播放三角形 |

## 使用规则

- 四周留白至少为线宽的两倍，即标志高度的 2/7。
- 不带底板的标志最小宽度 24 像素，横排组合最小宽度 120 像素。更小的地方用网页图标。
- 放进方形或圆形容器时，标志向右移自身宽度的 3.5%。`app-icon`、`badge`、`favicon` 系列文件和 `png/mark-*-1024.png` 已经这样处理。
- 浅色背景用墨色或青色，深色背景用白色或薄荷色。
- 渐变只用于图标底色和着色外观。
- 不要拉伸或旋转标志，不要加描边或阴影。
- 不要把开口补上，不要把播放键改成空心。16 像素图标是唯一的例外。
- 不要把标志放进红色圆角矩形里。

## 文件

所有 SVG 都是填充路径，没有描边和变换，在 Figma、Illustrator、Xcode 和印刷流程里打开都是同一个样子。

| 文件 | 内容 |
| --- | --- |
| `svg/mark-{ink,teal,mint,white}.svg` | 标志本体，四周留少量边距 |
| `svg/mark-two-tone.svg` | 青色播放键，墨色线条 |
| `svg/logo-horizontal-*.svg`、`svg/logo-stacked-*.svg` | 标志加字标 |
| `svg/wordmark-*.svg` | 单独的字标 |
| `png/app-icon-1024.png`、`-dark-`、`-tinted-` | iOS App 图标的默认、深色、着色外观（RGB，无透明通道） |
| `svg/app-icon-foreground.svg` | 透明 1024 像素画布上的标志，给分层图标工具用 |
| `svg/android-adaptive-foreground.svg` | 同上，缩进 Android 自适应图标 66/108 的安全圆内 |
| `svg/badge.svg`、`png/badge-1024.png` | 自带圆角的图标，用在平台不会自动裁切的地方 |
| `svg/favicon.svg`、`png/favicon.ico`、`png/favicon-{16,32,48,128}.png` | 网页图标 |
| `png/icon-{192,512}.png` | Web 应用图标，`purpose: any`，自带圆角 |
| `png/icon-maskable-{192,512}.png` | Web 应用图标，`purpose: maskable`，满版 |
| `png/apple-touch-icon.png` | 把网页添加到 iOS 主屏幕时使用的图标 |
| `png/extension-128.png` | Chrome 应用商店图标：128 像素画布内 96 像素的图形 |
| `png/mark-{ink,white}-1024.png`、`png/mark-white-512.png` | 透明方形画布上的标志 |
| `preview/*.svg` | 本页用到的图片 |

## 文件用在哪里

各个应用保留这些文件的副本，副本与套件里的文件逐字节相同。

| 套件文件 | 副本 |
| --- | --- |
| `png/favicon.ico` | `frontend/public/favicon.ico` |
| `svg/favicon.svg` | `frontend/public/favicon.svg`（也是页头与登录页的标志） |
| `png/favicon-{16,32,48}.png` | `frontend/public/favicon-{16,32,48}.png` 和 `chrome-extension/icons/icon{16,32,48}.png` |
| `png/icon-512.png` | `frontend/public/favicon.png` |
| `png/icon-192.png` | `frontend/public/icon-192.png` |
| `png/icon-maskable-{192,512}.png` | `frontend/public/icon-maskable-{192,512}.png` |
| `png/apple-touch-icon.png` | `frontend/public/apple-touch-icon.png` |
| `png/extension-128.png` | `chrome-extension/icons/icon128.png` |
| `png/mark-white-512.png` | `chrome-extension/icons/mytube-logo.png`（弹窗和设置页的头部） |
| `png/app-icon-1024.png`、`-dark-`、`-tinted-` | iOS App 的图标集，在它自己的工程里 |

修改图形之后：

1. 重新生成套件，并把上表中的文件复制到对应位置。
2. 在 `chrome-extension` 目录运行 `npm run package`，重新打包扩展。

管理员可以在 设置 → 界面与显示 → 应用图标 里替换自己服务器上 Web 端的图标，不需要重新构建：见 [Docker 部署指南](../documents/zh/docker-guide.md#自定义应用图标)里的「自定义应用图标」。

## 旧版图标

`legacy/mytube-classic-512.png` 是 MyTube 换用这个标志之前的小电视图标。它不属于这套品牌素材：所有应用都不再带它，`build.py` 也不生成它。留着它是给喜欢旧图标的人在自己的服务器上用，在 设置 → 界面与显示 → 应用图标 里上传即可。它就是旧的 `favicon.svg` 加上不透明的白色正方形背景，这样 iOS 不会把四角填成黑色。

## 重新生成

所有文件都由 `source/build.py` 根据开头的常量绘制。需要 Python 3 和 Pillow，以及 Google Chrome 或 Chromium（脚本用无头模式把 SVG 转成 PNG）。如果脚本找不到浏览器，把 `CHROME` 设为浏览器的可执行文件路径。

```bash
python3 brand/source/build.py
```

```bash
python3 brand/source/preview.py
```

SVG 文件在任何机器上生成的结果都相同。PNG 文件在不同版本的浏览器下可能相差几个字节，所以只在图形确实改动时才提交。
