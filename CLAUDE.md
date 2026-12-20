# Ziye Zhao — Portfolio

关卡与系统设计师个人作品集。内容重心是**设计意图和系统思维**，不是视觉炫技。

## 技术栈

React 18 · Vite 5 · react-router-dom 7 · framer-motion 13 → Vercel

```bash
npm run dev      # localhost:5173
npm run build    # → dist/
npm run preview  # 本地预览生产构建
```

路由在 `src/App.jsx`。项目内容的唯一数据源是 `src/data/projects.js` —— 加项目、改文案都在那里，不要把内容硬编码进组件。

## 设计方向（不要偏离）

电影感暗黑氛围，Kojima 式。核心是**克制**：大量留白、细线分隔、信息缓慢显露、等宽字体做技术标注。

不要：企业模板感、圆角卡片堆叠、亮色背景、渐变按钮、emoji 当图标（用 SVG）。
不要：横向滚动叙事 —— 移动端体验和无障碍成本都太高。

## 文案

朴素、具体、带数值，读起来像一个做事的策划写的（Jason 2026-12 的要求，以 Sakura 和 Rewind 的正文为样板）。

- 不写修辞标语和比喻（旧的 "A vow rendered as mechanics"、"Failure is the curriculum"、"The shape of attention" 都删了）。标题和 tagline 直接说是什么、有多少："A 3×3 rune grid, six spells and a four-phase boss."
- 数字只用有出处的（页面正文、简历、游戏源码），不要为了"具体"编数字；拿不准就不写数字。
- tagline 不再加引号。
- 署名和 credits 的措辞是 Jason 定的，不在这条规则的改写范围内。

## 颜色

只用 `src/styles/global.css` 里的 CSS 变量，**禁止在组件里硬编码 hex**。

| 用途 | 变量 | 值 |
|---|---|---|
| 背景 | `--void` | `#08080a` |
| 卡片/浮层 | `--night` `--shadow` `--char` | |
| 边框/分隔线 | `--ash` `--mist` | |
| 次要文字 | `--bone` | `#8a8a92` |
| 正文 | `--pale` | `#c8c8cc` |
| 强调文字 | `--light` | `#e8e8ea` |
| 主强调色 | `--ember` | `#c9893f` |
| 强调高亮 | `--ember-bright` | `#e6a55a` |
| 冷色副强调 | `--signal` | `#4a7a9e` |
| RV 元素色（只给图表和圆点） | `--fire` `--water` `--wood` | 5.82 / 6.79 / 6.91:1 |

### 对比度红线

- **`--mist` (#4a4a55) 对底色只有 2.29:1 —— 禁止用作文字色。** 只能做边框、分隔线、滚动条。
- 次要文字一律用 `--bone`（5.84:1，过 AA）。
- `--signal` 只有 4.35:1，仅限大字号或 UI 描边，不要用于小字正文。
- 新增任何颜色前先验算对比度：正文 ≥ 4.5:1，大字/UI 组件 ≥ 3:1。

## 字体

- 展示标题 `--font-display` → Cormorant Garamond
- 正文 `--font-body` → Inter Tight
- 技术标注/eyebrow `--font-mono` → JetBrains Mono

**数字一律用等高数字（lining figures）**：Cormorant Garamond 默认是旧式数字，3、4、5、7、9 会比字母下沉一截（"3×3"、"2026" 很不协调，Jason 指出过）。`global.css` 的 `body` 设了 `font-variant-numeric: lining-nums`，表单控件 `inherit`。不要在任何地方改回 `oldstyle-nums`；需要等宽数字时写 `tabular-nums lining-nums`，不要只写 `tabular-nums`（会覆盖掉 lining）。

三者已在 `index.html` 预连接并引入。**不要再加新字体** —— 每多一个都是一次阻塞渲染的网络请求。

唯一的例外是首页的名字：`--font-name` → Instrument Serif（Jason 要求换的）。它用 `&text=ZiyeZhao` 做了子集化，只有两个约 4KB 的文件，**只能用于首页的 "Ziye Zhao"**。如果首页的名字文字改了，`index.html` 那条链接里的 `text=` 也要跟着改，否则缺的字母会回退到 Cormorant。

## 动效

- hover / 状态反馈：150–300ms
- 滚动渐入：≤ 600ms（`.reveal` + IntersectionObserver，见各页面组件）
- **`prefers-reduced-motion: reduce` 只去掉位移，不去掉淡入**：global.css 底部的 block 让 `.reveal` 和首页入场只做透明度渐变（不上移 20–30px），抖动类动画关掉；胶片颗粒和暗角照常显示（静态纹理，不是动画）。**不要再把所有 transition / animation 压成 0** —— Jason 的 Windows 关了动画效果，压成 0 后整个网站看起来像一帧一帧跳出来的。新增带位移的动画时，在那个 block 里给它去掉位移。
- 自定义十字光标 `AxisCursor.jsx` 有三重降级：非精确指针、iframe 悬停、键盘导航时自动让位。改它的时候别破坏这三条。
  `prefers-reduced-motion` **不**关闭准星（它跟随用户的手 1:1 移动，不算动画），只把淡入淡出设为 0。
- 首页太阳系是 `src/components/hero/orrery.js`（纯 canvas 2D，`Hero.jsx` 只负责挂载）。动画以「60fps 帧」为单位、按 `dt` 推进 —— 新增任何运动量都要乘 `dt`，否则在高刷屏（Jason 的显示器是 319Hz）上会快好几倍。
  - 风格是**古典天文版画**：细线轨道、点刻（stipple）行星、规则放射线的太阳、弧线小行星带。行星的等宽标注**默认不显示**，鼠标悬停到行星上才淡入（Jason 要求的，不要改回常驻）。参考：Trouvelot 1881 天文版画、Eleanor Lutz《Atlas of Space》。
  - Jason 否掉过两样，不要加回来：**形状会变化的日冕**（看起来像一块被拉伸的不规则平面；太阳的光芒要保持规则的圆形）和**最外圈的罗马数字历法环**。不要改回发光渐变的写实行星。
  - **行星必须看得出自转**：每颗是固定在球面上的一组点，绕倾斜的自转轴转动（金星逆向），并画出穿过两极的轴线。表面纹理在 `SURFACE` 里按行星定义（木星条带 + 大红斑、地球陆地、火星极冠…），噪声复用 `planet/lib/noise.js`。
  - 颜色全部从 CSS 变量读取（琥珀 + 骨白双色，冷色只给地球），不要在里面写 hex。
  - `prefers-reduced-motion` **不**让太阳系静止：公转、尘埃、流星照常播放（Jason 自己的 Windows 关了动画效果，静止版被他当成了 bug）。只有入场「画出来」的动画和鼠标视差遵守这个设置。
  - Hero 滚出屏幕后停止渲染；canvas 按 DPR（上限 2）绘制，细线才清晰。
  - **行星之间不能重叠**：轨道间距是按行星大小算过的（椭圆最扁处相邻轨道的屏幕间距只有实际间距的 46%；土星环宽 2.2 倍半径，木星的轴线也要避开它），行星大小随布局缩放。改任何 `orbit` / `size` 之后都要重新验证所有相邻行星对齐时不重叠。
  - 彩蛋要保留：双击太阳（耀斑 + 加速 + 几秒后飞过一艘船）、双击行星（涟漪 + 推开尘埃）、流星。

## 图片

- 一律 WebP + `<picture>` JPEG 兜底，用 `src/components/ResponsiveImage.jsx` 组件，不要直接写裸 `<img>`。
- 必须传 `width` / `height`（原始像素尺寸）—— 浏览器靠它预留空间，防 CLS。
- 首屏之外一律 `loading="lazy"`（组件默认行为，above-the-fold 才传 `eager`）。
- **单张 WebP 不超过 500KB。** UE5 截图从 PNG 转 WebP 通常能压到 1/40，不要直接扔原始 PNG 进 `public/`。

## 视频

- 自托管在 `public/videos/`，用 `src/components/VideoPlayer.jsx`（原生 `<video>`，`preload="metadata"`），不再用 YouTube / Vimeo 嵌入 —— Vimeo 在 localhost 下报过 Player error，且第三方 iframe 没法精确跳转。
- 编码：H.264 MP4 + AAC，`-movflags +faststart`（否则要下完才能播 / 跳转），需要点击跳转的视频加 `-g 60`（2 秒一个关键帧）。
- **单个视频不超过 50MB**（GitHub 超 50MB 警告、超 100MB 拒收）。1080p 用 `-crf 23~24 -preset slow` 通常够。
- 每个视频配一张 `-poster.webp` 封面（从视频里截帧），路径和尺寸写在 `projects.js`。

## 项目 01：Runic Vanguard（`/work/runic-vanguard`）

- 页面上所有数值（9 个法术的路径 / 消耗 / 效果、伤害公式、敌人血量和防御、波次编辑器的初始数据、Boss 调参和攻击表、两个录像）都在 `src/data/runicVanguard.js`，组件只负责画。数值来自游戏 Blueprint（Jason 的 rv-numbers 文档，2026-12），**不要自己改或编数**。
- 图号：01 法术网格（01a 网格实机片段）→ 02 Boss → 03 Numbers and balance（`RVNumbers.jsx`：03a 元素循环、03b 伤害计算器、03c Boss 调参）→ 04 巡逻 AI → 05 波次生成（`WaveDesigner.jsx` 在这一节里）。
- 法术识别：先精确匹配；不行就去掉「笔画经过的中间格」（6 → 0 会经过 3）再匹配；Judgement 接受任意走满 9 格的路径。
- 波次编辑器的数据结构和刷怪器的 Details 面板一致（波次 → 条目：敌人 / 数量 / 属性 → Delay；不模拟巡逻，所以没有 PatrolTag 一栏，Jason 要求删掉的），但**界面用网站自己的风格**，不要做成 UE 面板的样子（Jason 否掉过）。可以加减波次和条目，只有一个房间，不要 Room A–E 预设。统计数字用 Inter Tight 等高数字，不用 Cormorant（它的数字是旧式数字，和界面不协调）。初始数据 = 页面上那张 Details 面板截图。刷怪点是触发框里随机选的，不是事先配好的。
- `gridClip.enabled` 为 false 时不渲染网格片段。片段在 `public/runic-vanguard/video/grid-cast.mp4`：Jason 2026-12-20 的第二段录屏里时缓（Time，1 → 4 → 7）那一段（源 12.0–18.3 s，不用治疗那段），裁掉 Windows 任务栏和窗口标题栏（`crop=2404:1352:27:36`），6.3 秒，1080p30、CRF 26、无音轨、`-g 60`；poster 是 1 → 4 → 7 连满的那一帧。
- 网页网格演示有符文计数（`runeCharges` = 10）：画对一个法术减 1，画错不扣（录屏里如此），到 0 网格关闭，可以 Refill。
- Fig. 05b 的 Details 面板截图是 `public/wave-spawner-details-489/978.webp` + `-489.jpg`（原图 978×824），桌面端按 1× 原尺寸 489px 显示（`wave__half--data` 那一栏有最小宽度），1200px 以下和右边的 runtime 截图上下堆叠。

## 项目 02：Sakura（`/work/sakura`）

- 主图仍是 `public/sakura-poster-*`（Jason 要求保留，新的 Showcase.png 没用）。状态机图（Fig. 01 / 01a）由 `PetalStateMachine.jsx` 画。
- 之后的 "Behaviors, one at a time." 一节在 `projects.js` 的 `chaptersAfter`（`figStart: 2`，接着状态机图往下编号），复用章节组件。
- 素材在 `public/sakura/`：`video/<名字>.mp4` + `<名字>-poster.jpg`（poster 是对应的截图，不是视频首帧）。全景截图和主图重复，Jason 要求不放。
- 视频编码：1080p、去音轨、`+faststart`；landing / boat-push 用 CRF 27，vortex / gust 花瓣太密，CRF 27 仍有 15MB 以上，改用 CRF 30（左上角参数面板的数字仍然清晰）。页面上放的是带参数面板的版本。

## 项目 03：USim + 网页星球编辑器（`src/components/planet/`）

第三个项目是 Jason 的 UE5 游戏 USim（源码在 `F:Planet`），页面 `/work/usim`。旧链接 `/work/planet-generator` 通过 `projects.js` 的 `aliases` 自动跳转。页面是长篇案例：预告片 + 按预告片四幕（A Star Is Born / Life Finds Its Way / Civilizations Rise / Into the Stars）组织的章节，网页星球编辑器嵌在第一幕里（图号自动编）。

- **素材**：原始文件在 `F:\Planet\Captures\`（只读，不要改动）。网页版在 `public/usim/`：`video/<名字>.mp4` + `<名字>-poster.jpg`，`img/<名字>-1920.webp`、`-960.webp`、`-960.jpg`（兜底）。素材必须提交进仓库，Vercel 从 GitHub 部署。
- **编码**：H.264 1080p 30fps、`+faststart`、去音轨；短片段 CRF 27（超过 6MB 改 28）；预告片两遍编码约 12MB、保留背景音乐 AAC 128k、`-g 60` 便于拖动。poster 用 JPG（Jason 指定的，和上面视频规范里的 webp 不同）；淡入开头的片段 poster 取 1.0s，避免黑帧。
- **章节数据**全在 `projects.js` 的 `chapters`（`usimClip` / `usimStill` 生成路径），`ProjectChapters.jsx` 只负责排版，不要把文案写进组件。
- **循环片段 `LoopClip.jsx`**：不写 `autoplay` 属性，滚到视口里才播放、滚出去暂停；离视口约 800px 时 preload 才从 none 变成 metadata（否则打开页面就下载 11MB）。每个片段有暂停按钮（WCAG 2.2.2）。`prefers-reduced-motion` 不停止片段，理由同首页太阳系：Jason 自己的电脑开着这个设置。
- **署名（Jason 已确认的措辞，改动前先问他）**：Role 是 "Designer & Director"；My Role 段落和 credits 写明设计和方向由他决定，C++ / Blueprint / 材质、Blender 模型、音效和音乐是和 Claude 一起做的。不要写成代码和模型都是他一个人做的，也不要给网页星球编辑器单列 credit（他要求去掉的）。

- **一切以游戏源码为准，不要自己发明**：
  - 5 种星球（Terran / Gas Giant / Desert / Ice / Lava），每种的滑条名称、范围、默认值、显示倍率和提示文字，照搬 `F:PlanetSourcePlanetPlanetHud.cpp` 的 `PlanetKinds()` → `params.js`。
  - 地形和配色逐行移植自 `F:PlanetContentPlanetMaterialsM_Planet*.uasset` 里 Custom 节点的 HLSL（uasset 里是明文，用脚本按字符串提取）→ `lib/surface.glsl.js`。
  - 大气、云的颜色来自 `PlanetLife.cpp`；星环移植 M_Rings，极光移植 M_Aurora，卫星移植 M_Moon（8 种样式）。
- **噪声是游戏的 `PL`（pcg3d 哈希）**：`lib/noise.js` 和 `lib/noise.glsl.js` 逐位一致。方向先用 `toUE()` 转成游戏的 Z 轴朝上再取样。同一个 seed 和游戏里是同一颗星球（UE 是左手坐标系，所以是镜像）。
- **和游戏一样全在 GPU 上**：顶点着色器按 `surfaceOffset()` 位移（游戏的 WPO）；片元着色器逐像素重算高度和颜色，法线用 `cross(dFdx(P), dFdy(P))`（游戏的 ddx/ddy）。改滑条只改 uniform，没有任何重建。不要退回 CPU 位移或顶点色，那样放大会糊。
- 有意偏离游戏的两处，原因是本场景用跟随相机的光、不做 tone mapping：水和冰的粗糙度下限 0.55（否则星球中心有一个固定高光点）；熔岩自发光 ×0.25（否则爆白）。都写在 `scene/Planet.jsx` 顶部。
- 没移植：模拟运行时才有的叠加纹理（Scar / Terra / Life）、游戏颜色着色器里自己乘了 0 的沙暴、熔岩的喷发和流星（Niagara 特效）。
- **CPU 版只给 OBJ 导出用**：`lib/terrain.js`，在 Worker 里按 128 段构建，约 14MB。**改 `surface.glsl.js` 的公式必须同步改 `terrain.js`。** 表面颜色常量只有一份（`palette.js` 的 `SURFACE`），两边共用，验证方法：类地星球导出的 OBJ 应正好有 19 种颜色。气态巨行星不能导出（游戏里它也没有固体表面）。
- 没有昼夜面：强环境光 + 跟随相机、往左上偏约 30° 的头灯（`scene/Sky.jsx`），Canvas 用 `flat`，游戏里的线性颜色原样显示。不要加太阳光。
- 帧率封顶约 60–72fps（`Ticker`）：整个地形每个像素都要算一遍，没必要在 319Hz 屏幕上跑满。手机 DPR 封顶 1.5。

- **`@react-three/fiber` 必须停在 v8、`drei` 停在 v9** —— fiber v9 要求 React 19。three 锁在 0.172（drei 9 发布时对应的版本）。
- three 只在懒加载 chunk 里：`ProjectFeature` 只能静态引入 `PlanetGeneratorSection.jsx`（不含 three），不要直接 import `PlanetGenerator.jsx`。
- `.reveal` 必须放在 Section 里（同步渲染部分），放进懒加载组件里 ProjectDetail 的 IntersectionObserver 看不到，会一直透明。
- 3D 场景里的颜色集中在 `palette.js`（场景数据，不是 UI 色）；面板 UI 仍然只用 CSS 变量。
- 所有运动乘 `useFrame` 的 `dt`；`Motion` 开关在 `prefers-reduced-motion` 下默认关闭。
- three 自带的 OBJExporter 不给 Mesh 写顶点色，所以 `lib/exportPlanet.js` 是手写的 OBJ writer。

## 项目 04：Rewind（`/work/rewind`）

时间倒流法术 VFX，UE 工程在 `F:\Magic`（只读）。素材原件在桌面 `rewind-assets\`。

- **素材**：`public/rewind/img/<名字>-1920.webp` / `-960.webp` / `-960.jpg`；`public/rewind/video/showcase.mp4`（FX Scene.mp4 去掉片头标题卡和片尾字幕，2.9s → 77.0s，1080p CRF 23、`-g 60`、保留音频）+ `showcase-poster.webp`；`crack-params.mp4` 是 Jason 提供的原文件，直接用。
- 页面完全由 `projects.js` 的 `chapters` 驱动，复用 USim 的章节组件。为它加的通用能力：
  - `trailerLabel` 改主视频下的说明（默认 "Trailer"）。
  - 单个 clip / still 可以写 `fig: '03a'` 作为子图，不占编号。
  - `{ type: 'code', summary, code }`：默认折叠的源码块（`<details>`）。
  - `creditNote`：一句话的 Credits；没有 `systems` 时不渲染 Systems 区块。
- 页面上的 HLSL 和 `F:\Magic\Content\Material\M_GroundCrack.uasset` 的 Custom 节点逐字一致（已脚本比对），不要手动改格式。
- **署名（Jason 指定的原话，2026-12 第二轮改过）**：Code written with Claude (Anthropic) under my direction. Concept, design, art direction and the final piece are by Ziye Zhao.
- 其他来源列在 `credits`：Freesound 音效（CC0）、Claude 生成的 BGM / 音效（用 GeneralUser GS SoundFont 采样）、Claude 程序化生成的贴图、Fab 的三个动画包。Vefects 的 Zap VFX 地面贴图已被 Jason 换掉，不要列。

## 全站结构（2026-12 第一轮修改，按 Jason 的 site-fixes 文档）

- 网站上的名字一律是 **Ziye Zhao**（不再出现 "Jason Zhao"），导航左上角标记是 "ZZ"。每个路由用 `useDocumentTitle.js` 设 `<title>`：首页 `Ziye Zhao — Systems & Technical Designer`，项目页 `<项目> — Ziye Zhao`，About `About — Ziye Zhao`。
- 简历有两份：`public/Ziye-Zhao-Resume.pdf`（下载用）和站内页面 `/resume`（`ResumePage.jsx`，内容在 `src/data/resume.js`）。**PDF 更新时 `resume.js` 要跟着逐字改。** 导航、首页的 Resume 都指向 `/resume`，页面上有 Download PDF；About 的 Contact 两个都给。
- 首页的 Email 按钮是复制邮箱到剪贴板（显示 Copied 2 秒），不是 mailto —— 很多人只用网页邮箱，mailto 点了没反应。
- **首页只有第一屏**：名字 + 两行介绍 + 三个链接（View work / Resume / Email），太阳系在右侧当背景，桌面端不能滚动、不显示页脚。项目网格在第二轮删掉了（Jason 要求），不要加回来。
- **全站不用 `§` 编号**（第二轮删掉了，编号前后不一致）。Work 页列表的 01–04 保留。项目页顶部没有分隔线；About 页直接从名字开始，没有页面大标题。
- **favicon / 分享预览**：`public/favicon.svg` + `favicon-32.png`（导航里的琥珀色三角）。`index.html` 里的 Open Graph / Twitter 标签是全站统一的（SPA 没有预渲染），图片 `public/og-image.jpg` 是首页 hero 的 1200×630 截图（隐藏了导航和按钮）。域名 `jasonz.vercel.app` 写死在 og:url / og:image 里，换域名要一起改；首页名字或太阳系大改时重截这张图。
- **项目页**顺序：标题 → `ProjectInfo.jsx` 信息框（`info: { fields, listLabel, list }`）→ 主视频 → 主图（poster）→ logline → 其余正文。主图放在主视频下面，是为了让 1440×900 下主视频顶边在第一屏里（第二轮 Jason 的要求，改顶部间距前先量一下）。Sakura 没有 trailer，它的主视频是状态机图，主图和 logline 跟在状态机图后面。Runic Vanguard 的竖版海报设了 `posterOnPage: false`，只出现在卡片上。旧的 Year / Engine / Role 信息条已经删除，`year` 只给 Work 卡片用。
- **About**：只有一个介绍块（旧的 Statement / Philosophy 组件已删除），内容是介绍、Education、Publication、Contact、Skills、Languages。

## 无障碍

- 焦点样式在 global.css 的 `:focus-visible`，用琥珀色描边。不要 `outline: none`。
- 跳转链接 `.skip-link` 是第一个 tab 停靠点，指向 `<main id="main">`。
- 所有 `<img>` 必须有描述性 `alt`，写清楚图里在展示什么系统 —— 这也是给招聘方看的信息。

## 已知问题 / TODO

- **film grain 噪点层是当前最大的性能瓶颈（已实测定位，暂时保留不动）。**
  `global.css` 里 `body::before` 是 `position: fixed` 全屏 + `mix-blend-mode: overlay`。
  混合模式强制浏览器每帧拿整页当背景重新合成。首页滚动实测（DPR 2）：

  | 状态 | 中位帧 | p95 | 掉帧率 |
  |---|---|---|---|
  | 现状 | 21.8ms (~46fps) | 41.5ms | 7% |
  | 关掉 `body::before` | 16.7ms (60fps) | 19.5ms | 1% |

  贵的是 `mix-blend-mode`，不是噪声纹理 —— 换成预渲染 PNG 平铺但保留 overlay，
  实测毫无改善（22.0ms）；去掉混合模式才回到 16.7ms。
  注意：在近黑背景上 overlay 几乎把颗粒抵消了，视觉收益极低。
  改这里之前先和 Jason 确认，这是他的视觉签名。

- `body { overflow-x: hidden }` 是在盖住某处横向溢出，根因还没定位。
- **SPA 没有预渲染** —— 抓取器只能拿到 `index.html` 的 meta 标签，正文抓不到。Google 索引和社交平台分享卡片都受影响。待办：给 Vite 加预渲染插件，注意 `AxisCursor` 等依赖 `window` 的组件需要保护判断。
- `public/` 里的原始 PNG（`patrol-ai-debug.png`、`wave-spawner-runtime.png`）已被 WebP 取代，不再被代码引用，可以删除以缩小仓库体积。
