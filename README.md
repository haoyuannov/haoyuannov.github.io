# D

一个只关于大写字母 **D** 的个人主页。

让一枚手绘火焰气质的 D 悬在暖色光晕与轨道之间，随指针倾斜、呼吸、回应点击。

- 主视觉：原创 **Cinder D** —— 火舌形竖笔 + 新月形碗弧 + 左下收锋尾迹，字腔中悬着一枚内焰种子；铜金到赤橙的流动渐变、重叠折影与流动描边
- 零依赖、零构建：原生 HTML / CSS / JavaScript，矢量造型，字体与纹理本地加载
- 首屏资源约 115 KB（含字体与纹理），无外部请求
- 声音默认开启：不播放任何背景音，首次点击/轻触/按键即解锁音频，点击脉冲自带合成音效

部署地址：<https://d.mom/>（仓库根目录 `CNAME` 指向 `d.mom`）

---

## Cinder D 造型

不再使用任何字库字形。整个标记由三条手绘贝塞尔曲线构成：

- **火舌竖笔（stem）**：上端收成偏锋尖角、中段略向左弓、下端斜落成尖，像一簇被风压弯的火苗；右侧内缘微凹，让字腔更有呼吸感。
- **新月碗弧（bowl）**：起笔藏在竖笔之后，顶部薄、右下沉、底部厚，最后向左下甩出一笔细长尾锋，与竖笔底端交叉形成前后层次。
- **内焰种子（seed）**：悬在字腔中心的一枚小火焰，带高光与双层光晕，随指针在字腔内漂移、倾斜，点击时胀亮。

三层叠加后，竖笔的暗色投影在碗弧上切出一道折缝，像两片烧红的金属薄片错位叠放；整枚 D 既保留「竖笔 + 圆弧 + 字腔」的基本识别度，又打破了印刷体的对称与封闭感。

## 交互

| 操作 | 反馈 |
| --- | --- |
| 移动鼠标 / 在触屏上拖动 | 整体产生 3D 倾斜与浮沉；碗弧与竖笔朝相反方向轻微错位，形成前后层视差；内焰种子朝指针漂移并改变倾角；光晕、溢光与描边光随之偏移 |
| 点击 / 轻触任意位置 | 点击点扩散细线脉冲；D 轻微回弹，内焰膨胀，一道高光扫过金属表面，粒子被推开，同时播放合成音效 |
| 停留 | 每 9.5 秒一道缓慢的液体高光从左上扫到右下；余烬描边 24 秒一圈流转；内焰缓慢呼吸浮动 |
| `Replay` 按钮 / `R` 键 | 重播开场：重新勾勒两笔轮廓、填入液态金属、点亮内焰、送出脉冲并浮现界面 |
| 空格键 | 从画面中心发送一次脉冲并播放音效 |
| `Tab` | 聚焦跳转链接与重播按钮，`Enter` / 空格可激活 |

鼠标悬停按钮时光标环会放大；触屏设备不显示自定义光标。界面只保留左上角徽标（同一枚 Cinder D）与右下角 `Replay`。

## 开场动画

**首次加载（约 2 秒）**

1. **0.0 – 0.7s 起笔**：页面从暗场开始，背景极光先亮；余烬光线分别沿碗弧与竖笔的轮廓勾勒（碗弧先走、竖笔跟进），外圈椭圆轨道同时描出，光晕从中心绽开。
2. **0.7 – 1.7s 成型**：铜金渐变与暗部体积光逐层填入两笔轮廓，折缝阴影显现；碗弧右下厚、顶部薄的体积关系随之出现，轨道闭合，双星以更快的开场速度滑入巡航位置。
3. **1.7 – 2.1s 点亮**：两笔描边合拢，内焰种子从字腔中心「醒」过来并放大，D 中心送出一圈细线脉冲与一道扫光，随后 `Replay` 与左上角徽标依次浮现。

**持续循环**

- 余烬描边以 24 秒一圈流转，另一道宽高光每 9.5 秒扫过笔身；
- 内焰种子呼吸浮动，朝指针漂移并缓慢摆动；
- 双星沿椭圆轨道绕行，前弧从字母前方穿过、后弧被字母遮挡；
- 背景极光缓慢旋转，环境尘埃漂浮，胶片颗粒逐帧跳动。

**无障碍与降级**

- 遵循 `prefers-reduced-motion`：跳过描边入场、扫光与所有循环动画，直接呈现完整构图，仍保留点击脉冲的轻微反馈；
- 禁用 JavaScript 时：通过 HTML 与 CSS 直接展示完整的静态画面与角落界面；
- 页面具备语义化标题、隐藏的操作说明、跳转链接与可见的键盘焦点环；
- 所有图形元素对读屏器隐藏，核心信息由 `<h1>` 与交互按钮的 `aria-*` 属性承担。

## 文件结构

```text
.
├── index.html                # 语义结构、Cinder D 的三条路径、渐变与内焰
├── styles.css                # 设计变量、层次、开场关键帧、扫光与减弱动效规则
├── main.js                   # 指针弹簧、内焰跟随、分层视差、粒子、合成音效、开场编排
├── assets/
│   ├── favicon.svg           # 站点图标（Cinder D）
│   ├── apple-touch-icon.png  # iOS 主屏幕图标
│   ├── og.jpg                # 社交分享预览图（1200 × 630）
│   ├── grain.png             # 胶片颗粒纹理
│   └── fonts/
│       └── JetBrainsMono-Variable.woff2
└── README.md
```

### 实现要点

- **三条路径，五种材质层**：`#sigilBowlShape` 与 `#sigilStemShape` 是两笔主轮廓，`#sigilSeedShape` 是内焰；`<use>` 复用轮廓叠加底色渐变（`#sigilBowlFill` / `#sigilStemFill`）、体积暗部（`#sigilShade`）、流动余烬描边（`#sigilEmber`）与奶油高光（`#sigilRimLight`）。`pathLength="1"` 让开场描边可用 `stroke-dashoffset: 1 → 0` 逐笔画出。
- **层叠与折缝**：竖笔组先画一层偏移的深色投影（`.sigil-fold`），再覆盖竖笔本体；因为碗弧先绘制，这层投影只在两笔交叠处露出，形成金属片错位的折缝。
- **扫光与内焰**：`.sigil-sheen` 在 `<clipPath id="sigilClip">` 内按 9.5 秒周期扫过两道轮廓；点击时 `playSigilSheen()` 用 Web Animations 追加一道更亮的 `#sigilSheenBurst`。内焰由 `updateMotion()` 写入 `translate / rotate / scale`：指针驱动磁吸位移，开场锁定后从 0 放大「醒来」，脉冲时额外胀大 30%。
- **开场状态机**：`playIntro()` 加 `.is-intro` 并重置轨道角度，下一拍加 `.is-ambient` 触发 CSS 关键帧（`sigilDraw`、`sigilFill`、`orbitDraw`、`haloIgnite`），约 1.9 秒后 `lockIn()` 加 `.is-live` 并送出一次脉冲。所有入场规则限定在 `.js.is-intro` 下，结束态与常态循环互不干扰；重播只需移除 `.is-ambient` / `.is-live` 再重新走一遍。
- **原圆圈槽位与光晕原样保留**：`.orb` 与 `.bloom` 的位置（`55.48% / 50%`）、尺寸（27.6% / 34%）与指针位移变量未改动；`.orb__halo` 与 `.bloom` 的颜色、模糊与透明度保持原值。
- **声音默认开启且空闲静音**：`PulseAudio` 在页面加载时不创建任何音频节点；首次 `pointerdown` / `touchend` / `click` / `keydown` 调用 `unlock()` 创建并恢复 `AudioContext`，同一手势里的第一次脉冲就能发声。`build()` 只有主音量与压缩器。
- **移动端**：竖屏下 `.stage` 按 `90vw / 66vh` 收缩，Cinder D 始终位于原槽位；横屏矮视口自动缩小轨道并收紧上下边距；底部与顶部留出 `env(safe-area-inset-*)` 安全区。

## 本地运行

站点没有构建步骤，任意静态服务器即可：

```bash
python -m http.server 4173
# 打开 http://localhost:4173
```

也可以直接双击 `index.html` 查看静态降级效果；交互需要 ES Module，请通过本地服务器访问。

## 调整指南

| 想改什么 | 在哪里改 |
| --- | --- |
| 背景、文字、强调色、缓动曲线 | `styles.css` 顶部 `:root` 变量（`--bg`、`--ink`、`--ember`、`--ease-expo` 等） |
| D 的位置与大小 | `.orb` 的 `left` / `top` / `width`（槽位 `55.48% / 50%`，宽 `27.6%`）；`.bloom` 与 `.orb` 共用 `--orb-x` / `--orb-y` / `--orb-s`；字形 `viewBox` 为 `70 38 920 920` |
| D 的轮廓造型 | `index.html` 的 `#sigilBowlShape`（碗弧）、`#sigilStemShape`（竖笔）、`#sigilSeedShape`（内焰）；改完轮廓后同步更新 `<clipPath id="sigilClip">` 中的两份路径 |
| D 的配色与材质 | `#sigilBowlFill`、`#sigilStemFill`、`#sigilShade`（暗部体积）、`#sigilEmber`（流转描边）、`#sigilRimLight`（细高光）、`#sigilSeedFill`（内焰） |
| 外圈光晕与溢光 | `.orb__halo`（`inset: -58%`、`blur(14px)`、径向暖橙渐变）与 `.bloom`（`width: 34%`、`blur(12px)`、`--bloom` 透明度） |
| 扫光节奏 | `styles.css` 的 `.sigil-sheen` / `@keyframes sigilSweep`（9.5s，延迟 3.2s）；脉冲扫光在 `main.js` 的 `playSigilSheen()` |
| 内焰磁吸与层间视差 | `main.js` 的 `updateMotion()`：`seedX` / `seedY`（44 / 54 单位磁吸范围）、`seedRot`、`seedScale`、`bowlDX` / `stemDX`（7 / -6 单位视差） |
| 余烬流转速度 | `main.js` 的 `updateMotion()` 中 `(t * 15) % 360`（15°/s，24 秒一圈） |
| 开场节奏 | `main.js` 的 `playIntro()`：`enterDelay` / `revealDelay` 与未锁定时的 `0.95` 轨道角速度；每笔描边与填充的延迟由 `index.html` 中的 `--draw-delay` / `--fill-delay` 控制 |
| 指针手感 | `main.js` 的 `stiffness` / `damping`（倾斜弹簧）以及 `range`（D 位移幅度） |
| 交互音效 | `main.js` 的 `PulseAudio`：`unlock()` 在首次手势创建上下文，`chime()` 为五声音阶和声，`pulse()` 为次低频重音 |

## 性能

- 首屏约 115 KB：`index.html` 约 18 KB、`styles.css` 约 20 KB、`main.js` 约 27 KB、字体 31 KB、纹理 15 KB、图标 3 KB，外加分享图（仅社交抓取时使用）。
- Cinder D 仍是纯矢量：11 个 `<use>` 复用三条路径，没有位图、没有 SVG 滤镜，仅用 CSS `drop-shadow` 与渐变；空闲时 rAF 采样稳定在显示刷新率。
- 开场动画全部由一次性 CSS 关键帧与两个定时器完成；持续动效只有渐变属性、种子 `transform` 与一条裁剪矩形扫光。
- 无第三方脚本、无远程字体、无框架运行时。
- 尘埃画布按视口面积自适应粒子数量（22–58 个），设备像素比封顶 2×。
- 音频按需合成：空闲时音频图里没有任何持续振荡器或噪声音源，每次点击的脉冲音结束后即回到完全静音。
- 标签页不可见时暂停全部动画；支持 `prefers-reduced-motion`。

## 部署

仓库本身就是 GitHub Pages 站点（自定义域名 `d.mom`）：推送到 `main` 分支根目录即可，无需 Actions 或构建产物。

```bash
git add .
git commit -m "feat: redesign central D as a hand-drawn Cinder D with living seed"
git push origin main
```

如果 Pages 尚未启用，在仓库 **Settings → Pages** 中选择 **Deploy from a branch → main / (root)** 保存即可。
