# D

一个只关于大写字母 **D** 的个人主页。

让一枚发光的 D 悬在暖色光晕与轨道之间，随指针倾斜、呼吸、回应点击。

- 主视觉：Bodoni Moda 900 的 D 字形轮廓 + 余烬色发光描边 + 暗核与内热 + 立体侧壁与流动扫光，外圈沿用原圆圈的暖橙光晕与溢光；字母带有缓慢的非对称姿态摇摆、呼吸与随指针倾斜的动态
- 零依赖、零构建：原生 HTML / CSS / JavaScript，矢量字形，字体与纹理本地加载
- 首屏资源约 109 KB（含字体与纹理），无外部请求
- 声音默认开启：不播放任何背景音，首次点击/轻触/按键即解锁音频，点击脉冲自带合成音效

部署地址：<https://d.mom/>（仓库根目录 `CNAME` 指向 `d.mom`）

---

## 交互

| 操作 | 反馈 |
| --- | --- |
| 移动鼠标 / 在触屏上拖动 | D 产生 3D 倾斜、浮沉与视差；字母随指针方向轻微侧倾，并按指针划动速度顺势摆动、斜切；立体侧壁与正面产生反向视差，暗核里的内热向指针漂移；光晕与溢光随之呼吸、偏移 |
| 点击 / 轻触任意位置 | 以点击点为中心扩散细线脉冲，发光 D 轻微回弹并伴随挤压拉伸的弹性形变，一道亮扫光掠过字面、内热瞬间膨胀、侧壁短暂加厚，光晕与溢光同步增强，粒子被推开，同时播放合成音效 |
| `Replay` 按钮 / `R` 键 | 重播开场动画：描边重新勾勒、轨道重新画出、卫星滑入、脉冲与界面再次出现 |
| 空格键 | 从画面中心发送一次脉冲并播放音效 |
| `Tab` | 聚焦跳转链接与重播按钮，`Enter` / 空格可激活 |

鼠标悬停按钮时光标环会放大；触屏设备不显示自定义光标。界面只保留左上角徽标与右下角 `Replay`，没有声音开关和提示文案。

## 开场动画

**首次加载（约 2 秒）**

1. **0.0 – 0.7s 起笔**：页面从暗场开始，背景极光先亮起；一条余烬光线沿 D 的轮廓开始勾勒，外圈椭圆轨道同时从一段弧线开始描出，光晕从 D 的中心向外绽开。
2. **0.7 – 1.7s 成型**：暖橙 / 香槟色渐变沿描边流动，立体侧壁、暗核与内热在描边合拢时依次淡入，D 从「发光线稿」变成完整、有厚度的发光字母；字母在起笔阶段略向左倾，轨道闭合，两颗卫星沿更快的开场速度滑入巡航位置。
3. **1.7 – 2.1s 点亮**：D 中心送出一圈细线脉冲，字母像被松开的钟摆一样带回弹地摆正，一道亮扫光掠过字面，光晕与溢光同步增强，随后 `Replay` 按钮与左上角徽标依次浮现，动画交由常态循环接管。

**持续循环**

- 发光 D 的余烬描边以 24 秒一圈缓慢流转，光晕呼吸，D 与光晕同步做小尺度缩放；
- 字母持续做非对称的慢速摇摆（约 ±3°）、轻微斜切与错相呼吸（横向与纵向缩放不同步），立体侧壁相对正面缓慢漂移，像一块悬在光里的薄板；
- 每 8.5 秒一道柔和的斜向扫光沿字面缓慢滑过，内热在暗核中随指针与时间轻微流动；
- 双星沿椭圆轨道绕行，前弧从字母前方穿过、后弧被字母遮挡；
- 背景极光缓慢旋转，环境尘埃漂浮，胶片颗粒逐帧跳动；
- 字母本体做极小幅度浮沉，避免静止时过于呆板。

**为什么之前像「没有开场」**

- 删除旧的大号铬面 D 时，原入场动画的主体（切片拼装、扫光、色散）一并被移除，只剩 `.ambient` 的整层透明度淡入与延迟出现的按钮，缺少可感知的起承转合；
- `boot()` 在启动前还会等待 `document.fonts.ready`（最长 520ms），进一步推迟了本就很弱的淡入。

现在开场动画直接使用真实主视觉（发光 D、轨道、光晕）完成「描边 → 填充 → 脉冲 → 界面」的点亮过程；`boot()` 不再等待字体，模块就绪即开始播放，界面字体在约 2 秒后的揭示阶段早已加载完成。

**无障碍与降级**

- 遵循 `prefers-reduced-motion`：跳过描边入场与所有循环动画，直接呈现完整构图，仍保留点击脉冲的轻微反馈；
- 禁用 JavaScript 时：通过 HTML 与 CSS 直接展示完整的静态画面与角落界面；
- 页面具备语义化标题、隐藏的操作说明、跳转链接与可见的键盘焦点环；
- 所有图形元素对读屏器隐藏，核心信息由 `<h1>` 与交互按钮的 `aria-*` 属性承担。

## 文件结构

```text
.
├── index.html                # 语义结构、唯一的 D 字形、余烬渐变与光晕层
├── styles.css                # 设计变量、层次、开场关键帧、响应式与减弱动效规则
├── main.js                   # 指针弹簧、渐变流转、粒子、合成音效、开场编排
├── assets/
│   ├── favicon.svg           # 站点图标（单个发光 D）
│   ├── apple-touch-icon.png  # iOS 主屏幕图标
│   ├── og.jpg                # 社交分享预览图（1200 × 630）
│   ├── grain.png             # 胶片颗粒纹理
│   └── fonts/
│       └── JetBrainsMono-Variable.woff2
└── README.md
```

### 实现要点

- **全站只有一个字母 D**：主视觉只由 `.orb` 内的 `.orb__glyph` 渲染，`<path id="dPath" pathLength="1">` 在原地定义一次，复用于暗核、内热、余烬描边、高光、立体侧壁，并作为 `#sigilClip` 裁剪扫光；`pathLength="1"` 让描边可以用 `stroke-dashoffset: 1 → 0` 精确地一笔画出。
- **D 的层次与姿态**：正面（暗核 / 内热 / 描边 / 高光 / 扫光）之上是 `#sigilDepth` 立体侧壁（8 层微量偏移的 `#dPath`，共用暖铜渐变 `#sigilExtrude`，静止时在右下露出窄边）；`updateMotion()` 直接驱动整套姿态：双正弦叠加的慢摆、随指针的侧倾与随划动速度的弹簧倾斜、错相呼吸缩放、`introExtra` 触发的带回弹落定，以及侧壁相对正面的反相视差；内热 `#sigilHeat` 的 `cx/cy/r` 随指针与脉冲变化，点击时 `playSigilSheen()` 用 WAAPI 触发起 `.sigil-sheen-burst` 扫光。全部为 transform 与属性更新，不新增渲染循环，`prefers-reduced-motion` 下归零为静态姿态。
- **开场状态机**：`playIntro()` 先加上 `.is-intro` 并重置轨道角度，下一拍加 `.is-ambient` 触发 CSS 关键帧（`sigilDraw`、`sigilFill`、`orbitDraw`、`haloIgnite`），约 1.9 秒后 `lockIn()` 加 `.is-live` 并送出一次脉冲。所有入场规则都限定在 `.js.is-intro` 下，结束态与常态循环互不干扰；重播只需移除 `.is-ambient` / `.is-live` 再重新走一遍。
- **原圆圈槽位与光晕原样保留**：`.orb` 与 `.bloom` 的位置（`55.48% / 50%`）、尺寸（27.6% / 34%）与指针位移变量未改动；`.orb__halo` 的光晕颜色、强度、14px 模糊、透明度与呼吸动画，以及 `.bloom` 的 12px 模糊与溢光均沿用原值。
- **声音默认开启且空闲静音**：`PulseAudio` 在页面加载时不创建任何音频节点；首次 `pointerdown` / `keydown` 调用 `unlock()` 创建并恢复 `AudioContext`，同一手势里的第一次脉冲就能发声。`build()` 只有主音量与压缩器，没有任何常驻振荡器或噪声床。
- **界面只保留必要信息**：左上角徽标、右下角重播。没有声音开关、没有提示文案、没有导航。
- **移动端**：竖屏下 `.stage` 按 `90vw / 66vh` 收缩，发光 D 始终位于原圆圈槽位；横屏矮视口自动缩小轨道并收紧上下边距；底部与顶部留出 `env(safe-area-inset-*)` 安全区。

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
| 发光 D 位置与大小 | `.orb` 的 `left` / `top` / `width`（原圆圈槽位 `55.48% / 50%`，宽 `27.6%`）；`.bloom` 与 `.orb` 共用同一槽位变量 `--orb-x` / `--orb-y` / `--orb-s` |
| 发光 D 配色 | `index.html` 中 `#sigilEmber` 余烬渐变（`stroke-width="42"` 的描边）、`#sigilCore` 暗核与 `#sigilHeat` 内热；高光层为 `#fff3dc` 细描边 |
| 外圈光晕与溢光 | `.orb__halo`（`inset: -58%`、`blur(14px)`、径向暖橙渐变）与 `.bloom`（`width: 34%`、`blur(12px)`、`--bloom` 透明度） |
| 余烬流转速度 | `main.js` 的 `updateMotion()` 中 `(t * 15) % 360`（15°/s，24 秒一圈） |
| D 的姿态与动效强度 | `main.js` 的 `updateMotion()`「Living posture」段：`sway`（慢摆幅度与频率）、`springLean` / `sideLean`（指针倾斜）、`breath`（错相呼吸）、`settle`（落定回弹）、`depthX/depthY`（侧壁视差） |
| 立体侧壁 | `index.html` 的 `#sigilDepth`（8 层 `<use>` 偏移，静止偏移 `32 24` 与 `main.js` 中的基准值对应）与 `#sigilExtrude` 渐变；`styles.css` 中 `.sigil-depth` 的入场淡入 |
| 字面扫光 | `styles.css` 的 `.sigil-sheen` 与 `@keyframes sigilSweep`（8.5 秒周期、延迟 3.4 秒、峰值透明度 0.62）；`#sigilSheenBurst` 为点击爆发的 WAAPI 扫光（`main.js` 的 `playSigilSheen()`），`#sigilSheenGrad` / `#sigilSheenBurstGrad` 控制颜色 |
| 开场节奏 | `main.js` 的 `playIntro()`：`enterDelay`（开始描边）、`revealDelay`（脉冲与界面浮现）以及 `updateMotion()` 中未锁定时的 `0.95` 轨道角速度 |
| 开场描边 / 填充时长 | `styles.css` 的 `.js.is-intro.is-ambient` 规则：`sigilDraw`（1.35s / 1.45s）、`sigilFill`（延迟 0.72s / 0.82s）、`orbitDraw`（1.7s / 1.75s）、`haloIgnite`（1.5s） |
| 指针手感 | `main.js` 的 `stiffness` / `damping`（倾斜弹簧）以及 `range`（发光 D 位移幅度） |
| 更换字母 | 替换 `.orb__glyph` 内 `#dPath` 的路径并调整 `viewBox`（当前 `0 0 1550 1500`）；各层 `<use>` 与裁剪会自动跟随，图标需同步替换 |
| 交互音效 | `main.js` 的 `PulseAudio`：`unlock()` 在首次手势创建上下文，`chime()` 为五声音阶和声，`pulse()` 为次低频重音 |

## 性能

- 首屏约 109 KB：`index.html` 约 14 KB、`styles.css` 约 20 KB、`main.js` 约 27 KB、字体 31 KB、纹理 15 KB、图标 2 KB，外加分享图（仅社交抓取时使用）。
- 开场动画全部由一次性的 CSS 关键帧与两个定时器完成，不增加 `requestAnimationFrame` 负担；结束后不保留任何额外的常驻动画。
- 无第三方脚本、无远程字体、无框架运行时。
- 尘埃画布按视口面积自适应粒子数量（22–58 个），设备像素比封顶 2×。
- 音频按需合成：空闲时音频图里没有任何持续振荡器或噪声音源，每次点击的脉冲音结束后即回到完全静音。
- 标签页不可见时暂停全部动画；支持 `prefers-reduced-motion`。

## 部署

仓库本身就是 GitHub Pages 站点（自定义域名 `d.mom`）：推送到 `main` 分支根目录即可，无需 Actions 或构建产物。

```bash
git add .
git commit -m "feat: redesign opening ignition animation, drop sound toggle and hint, sound on by default"
git push origin main
```

如果 Pages 尚未启用，在仓库 **Settings → Pages** 中选择 **Deploy from a branch → main / (root)** 保存即可。
