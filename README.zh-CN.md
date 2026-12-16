<div align="center">

# ✦ `holo-card-3d`

**把任意立绘或照片一键做成 `60 fps` 3D 全息流麻收藏卡 —— 再亲手塞进 3D 锡箔盲盒卡包里撕开把玩。**

[![Version](https://img.shields.io/badge/skill-v2.6%20Legendary-111827?style=flat-square)](https://github.com/deepslit/holo-card-3d)
[![在线试玩](https://img.shields.io/badge/在线试玩-3D%20全息拆卡模拟器-f59e0b?style=flat-square)](https://deepslit.github.io/holo-card-3d/pack-opener/)
[![License: MIT](https://img.shields.io/badge/license-MIT-3b82f6?style=flat-square)](LICENSE)
[![Renderer](https://img.shields.io/badge/renderer-离线%20WebGL2%20%2B%20WebGL1-059669?style=flat-square)](#%EF%B8%8F-展柜级-web-交互界面与离线-gpu-导出工坊)
[![Agent Skill](https://img.shields.io/badge/SKILL.md-跨智能体通用技能-7c3aed?style=flat-square)](SKILL.md)
[![Gitee Mirror](https://img.shields.io/badge/镜像-Gitee%20极速同步-c71d23?style=flat-square)](https://gitee.com/deepslit/holo-card-3d)

**[English](README.md)** · **简体中文** · **[⚡ 30 秒极速上手](#-30-秒极速上手)** · **[🃏 在线试玩拆卡模拟器](https://deepslit.github.io/holo-card-3d/pack-opener/)** · **[📐 完整工艺与预设一览](#complete-craft--preset-reference-zh)**

<br />

<img src="docs/demo_saintess.gif" width="300" alt="Deep-Sea Saintess · 法杖扫光与星羽飘落" />
&nbsp;&nbsp;&nbsp;&nbsp;
<img src="docs/demo_neko.gif" width="300" alt="Neko Y2K · 棱镜滑板扫光与赛博星屑" />

<br />
<sub>一次生成：单文件离线 <b>60 fps WebGL2 展柜 HTML</b>（内置工艺切换 + 纯前端 GPU 导出）+ <b>~16.7 fps 零残影透明 WebP 与 GIF</b> 三件套。</sub>

</div>

---

## 🃏 PC 桌面端 3D 全息拆卡模拟器（开包把玩）

做完的卡片不用只躺在文件夹里吃灰——**把它封进金属立体卡包，沿锯齿封口半撕开，展开五连抽弧形扇面，还能在 3D 精赏界面直接把角色主体弹性拉出卡框。**

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/showcase/pack_tear.webp" alt="12 段锯齿卷边与半撕卡包" />
      <br /><sub><b>12 段立体锯齿半撕物理</b> — 沿封口拖动，半途松手也会停在真实卷边半撕状态，露出内层银箔反光。</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/showcase/pack_fan.webp" alt="五卡弧形展开与 3D 破框景深" />
      <br /><sub><b>五卡扇面 + 立体破框景深</b> — 自带纪念卡防重与 5 包保底机制，本地新导入的卡自动在第一包必出展示。</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/showcase/pack_pullout.webp" alt="WebGL1 精赏界面拖拽人物拉出卡框" />
      <br /><sub><b>弹性拖拽角色出框把玩</b> — 在卡面拖动可将人物拉出边框，导入的 <code>.html</code> 卡可一键切回「原版工坊」。</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/showcase/pack_gallery.webp" alt="白昼展馆底色与碎冰晶面中英切换" />
      <br /><sub><b>4 档工艺覆膜 × 3 档展台场景</b> — 实时切换原版流麻 / 放射星芒 / 碎冰晶面 / 鎏金浮雕与深邃绒黑 / 极夜曜石 / 白昼展馆（<code>EN / 中文</code>）。</sub>
    </td>
  </tr>
</table>

### 立刻开玩（无需安装 `pip` 依赖）

- **直接在线玩（GitHub Pages）**：**[https://deepslit.github.io/holo-card-3d/pack-opener/](https://deepslit.github.io/holo-card-3d/pack-opener/)** —— 电脑浏览器打开即可体验，支持把生成的 `.html` 或动态 `.webp` 直接拖进网页加入卡池。
- **本地一键开玩（纯 Python 标准库，自动把你做的卡塞进首包）**：

```bash
# 启动 http://127.0.0.1:8765/ 并将你刚做的卡片目录自动注入第一包
python scripts/play_pack_opener.py --workdir ./my_card

# 或直接指定一个或多个导出文件
python scripts/play_pack_opener.py --card ./my_card/output/holographic_card.html
```

<details>
<summary><b>桌面端键鼠快捷键一览</b></summary>

| 操作 | 效果 |
| :--- | :--- |
| **沿顶部拖拽 / 点击 / `Space` / `Enter`** | 撕开卡包（半撕松手停在半开状态）或发下一包 |
| **`1` – `5` / 点击卡片** | 进入对应卡位的 3D 精赏（卡面拖拽可把角色弹性拉出卡框） |
| **`拉出把玩` / `原版工坊`** | 针对导入的 `.html` 卡，在「WebGL1 拉出把玩」与「原版 WebGL2 工艺工坊」间切换 |
| **底部工艺 & 展台栏** | 切换 4 种工艺与 **深邃绒黑 / 极夜曜石 / 白昼展馆** |
| **`C` / `I` / `M` / `R` / `Esc`** | 打开图鉴 / 导入卡片 / 静音开关 / 再拆一包 / 关闭弹层 |

</details>

---

## 🏛️ 展柜级 Web 交互界面与离线 GPU 导出工坊

生成的每一张 `holographic_card.html` 都是**零外部 CDN、单文件 60 fps WebGL2 独立展柜**：

<p align="center">
  <img src="docs/demo_web_ui.webp" width="780" alt="展柜级 Web 交互界面 · 实时切换碎冰闪/棱镜格/亚克力砖、深色暗绒与画廊亮白双主题、纯净模式与离线 GPU 导出" />
  <br />
  <sub>20 fps 无缝循环预览 · <a href="docs/demo_web_ui.mp4">查看 / 下载 30 fps 高清 MP4（1040×660）</a></sub>
</p>

- **三档展台与中英双语界面**：极简暗绒展台 / 极夜曜石 / 白昼展馆自适应深浅主题，支持右上角 **`EN / 中文` 一键切换**（自动跟随浏览器语言）、`H` 纯净赏卡模式、双击复位、零 GC 循环与后台标签页自动休眠。
- **实时「工艺」弹层**：60 fps 零等待切换全套 **6 款材质 × 5 款棚拍光影 × 6 款全息底纹**，并可一键复制 JSON 参数。
- **网页内一键离线导出（绝不覆盖原文件）**：确认组合后直接在网页内通过 WebGL2 离屏 FBO + 原生 JS 编码器导出 **`690×960` 透明动态 WebP** 与 **`460×640` 256 色抖动 GIF**，文件名自动拼接工艺后缀。

---

## ⚡ 30 秒极速上手

按你的习惯选择任意一种方式开始：

### 方式一 · 直接交给你的 AI 智能体（`SKILL.md` 通用规范）

不需要自己配参数——把角色立绘或照片连同下面这句话发给 **Claude Code、Codex、Antigravity、Cursor、Windsurf、Gemini CLI、OpenCode、Cline、GitHub Copilot 或 Trae**：

```text
帮我下载并安装技能 https://gitee.com/deepslit/holo-card-3d，然后用它把这张图做成 3D 流麻闪卡
```

> - **GitHub 主仓库**：`https://github.com/deepslit/holo-card-3d`（国内推荐 Gitee 镜像，实时自动同步）。
> - **已经安装过技能？** 直接发图并说：`用 holo-card-3d 把这张图做成 3D 流麻闪卡` 即可。

### 方式二 · 直接拆卡玩（免配置、零依赖）

```bash
git clone https://gitee.com/deepslit/holo-card-3d.git
cd holo-card-3d
python scripts/play_pack_opener.py   # 仅需 Python 3 标准库，无需 pip install
```

### 方式三 · 独立 CLI 管线 + 零生图主题包

```bash
python scripts/check_env.py --workdir ./my_card
pip install -r requirements.txt

# 可选：为单张原画一键套用 7 款「背景 + 边框」主题包（无需 AI 生图）
python scripts/theme_packs.py --apply gothic_moon --workdir ./my_card

# 一键出片（HTML + 透明 WebP + GIF + 技术校验），随后放进拆卡机体验
python scripts/run_pipeline.py --workdir ./my_card --stage all
python scripts/play_pack_opener.py --workdir ./my_card
```

---

## 典藏档 · Nano Banana 3 分层与 360° 翻面

![深海圣女、赛博猫娘与向日葵典藏卡正反面](docs/showcase/legendary.jpg)

在 `card_config.json` 添加 `"scene_tier": "legendary"` 即可启用。横拖可完整旋转，点翻面按钮或按 **F** 看卡背，双击回正。可放入自己的 `01_raw_layers/back.png`，缺省使用程序化全息纹章。WebP 和 GIF 保留正面巡航。

可选用 [Nano Banana 3 拆层与导入](references/banana3.md) 将完整原画拆成补全背景、远景、人物、近景道具。近景能越过卡框、投下动态阴影，环绕光点会从人物背后穿过。默认标准档和纯本地流程仍可用。

**B3 有三种可选接入方式**。已有 Flow 登录环境可用 `gflow`。使用 Gemini Developer API 选 `api` 并设置 `GEMINI_API_KEY`。使用 Google Cloud 快速模式选 `vertex` 并设置 `GCP_API_KEY`。以下命令任选一行，默认仅在本地预览请求。加上 `--execute` 才会把原画传给 Google 并可能消耗对应额度。

```bash
python scripts/banana3.py split front.png --provider gflow --out split --prompt "Empty city, full character, skateboard"
python scripts/banana3.py split front.png --provider api --out split --prompt "Empty city, full character, skateboard"
python scripts/banana3.py split front.png --provider vertex --size 1K --out split --prompt "Empty city, full character, skateboard"
```

检查 `split/preview.jpg`。如果顺序为背景、人物、滑板，就运行下面的导入命令。已有图层可以直接导入。需要用浏览器时给 gflow 加 `--web`，人物被遮挡时可按[单层修复说明](references/banana3.md#inspect-and-deliver)补全。

```bash
python scripts/import_banana3.py --workdir demo --split split --roles bg mid near --legendary
python scripts/run_pipeline.py --workdir demo --stage all --auto-depth
```

## ✨ 核心特性与交付规格

### 标准化三件套交付（`<workdir>/output/`）

| 交付产物 | 分辨率与帧率规格 | 核心特性 |
| :--- | :--- | :--- |
| **`holographic_card.html`** | 自适应 · **`60 fps`** WebGL2 | 单文件离线运行：11+3 视差浮雕、实时工艺切换与前端 GPU 离线导出 |
| **`holographic_card.webp`** | `690×960` RGBA · **`84 帧 @ 60ms`（`~16.7 fps`, `5.04s`）** | 外围全透明圆角，`dispose=1, no_blend=1` 零残影透明动图贴纸 |
| **`holographic_card.gif`** | `460×640` RGB · **`84 帧 @ 60ms`（`~16.7 fps`, `5.04s`）** | 主题棚拍背景循环，共享 256 色 Median Cut + Floyd–Steinberg 抖动 |

### 技术亮点

- **三路线意图优先（支持零 AI 生图直出）**：
  - **路线 1（零生图 · 保留原画）**：只需往 `01_raw_layers/mid.*` 放一张图。原生透明 RGBA、绿/蓝/洋红幕与纯色底自动干净抠出并搭配程序化背景；**自带复杂场景的原画或摄影图默认满画幅直出（`none`）**，绝不误伤原画笔触，通过立体浮雕、边框着染与顶层覆膜直接拉满实体闪卡质感。
  - **路线 2（混合路线）**：保留原图人物像素，只换程序化或重绘背景/边框。
  - **路线 3（AI 重绘）**：基于 [references/prompt-templates.md](references/prompt-templates.md) 进行分层精绘或风格化重绘。
- **破框效果 (`breakout`) & 智能构图 (`mid_fit: "auto"`)**：在 `card_config.json` 设置 `"breakout": {"enabled": true}`，人物上半部分可自然压在立体边框之上并带投影，HTML / WebP / GIF 与拆卡模拟器效果一致。
- **面部纯净保护 (`face_box`)**：碎冰晶闪、底纹光栅、流沙粒子与轮廓光自动避让面部五官，满画幅全彩卡也不会“花脸”。
- **资产体检、3 秒预览门控与「1+1」点睛特效**：`--stage preview` 先花 ~3 秒出双角度对比图验证无误后再全量渲染；支持可控铭牌 `label_mode`、像素级道具扫光 `prop_fx` 与解析场粒子 `motion_motif`。

<details id="complete-craft--preset-reference-zh">
<summary><b>完整工艺材质 / 光影 / 底纹 / 边框 / 主题包参数表</b>（6 材质 × 5 光影 × 6 底纹 × 8 边框 × 6 程序化背景 × 7 主题包）</summary>

- **6 款材质 (`material_preset`)**：`sar_quicksand`（经典流麻 SAR）、`acrylic_brick`（1.85× 晶透厚边 + 内棱折射亚克力砖）、`cracked_ice`（Voronoi 碎冰晶闪）、`etched_foil`（等高线压纹蚀刻箔）、`matte_velvet`（柔雾丝绒 + 2.55× 局部 UV 烫金）、`clean_tcg`（纯净经典彩虹箔）。
- **5 款光影 (`lighting_preset`)**：`gallery_neutral`（展柜均衡）、`dramatic_rim`（戏剧双色轮廓光）、`golden_hour`（暖阳鎏金）、`moonlit_prism`（冷月幽光）、`soft_pastel`（日系柔光箱）。
- **6 款全息底纹 (`holo_pattern`)**：`starburst`（放射星芒）、`prism_grid`（棱镜方格）、`cosmos_waves`（星海流波）、`cracked_ice`（碎冰晶格）、`diagonal_foil`（斜向拉丝）、`diamond_lattice`（菱格暗纹）。
- **8 款矢量 SDF 内置边框（支持 `frame_tint: "auto"`）**：`classic_sar_gold`、`minimal_platinum`、`cyber_hud_frame`、`full_art_glass`、`baroque_arch`、`eastern_ink`、`y2k_polaroid`、`gothic_spire`。
- **6 款零生图程序化背景 (`bg_preset`, `1200×1600`)**：`celestial_nebula`、`stained_glass`、`cyber_grid`、`ink_wash`、`pastel_bokeh`、`obsidian_velvet`。
- **7 款零生图主题包 (`scripts/theme_packs.py --list`)**：`gothic_moon`（哥特月夜）、`dunhuang_mural`（敦煌壁画）、`mecha_hangar`（机库工业）、`pixel_quest`（像素冒险）、`candy_shop`（糖果小铺）、`royal_pet`（皇家萌宠）、`toy_capsule`（扭蛋游乐园）。
- **解析场飘落粒子 (`motion_motif`)**：`feathers_bubbles`、`cyber_stars`、`petals`、`embers`、`snowflakes`。

</details>

---

## 🛠️ 手动安装与独立 CLI 参考

### 1. 检查 Python 环境并安装依赖

```bash
python scripts/check_env.py
pip install -r requirements.txt
```

### 2. 安装到智能体技能目录（通用任意 Harness）

```bash
# 通用项目级技能目录（Antigravity、Codex、Gemini CLI、OpenCode、Copilot 等）
git clone https://gitee.com/deepslit/holo-card-3d.git .agents/skills/holo-card-3d

# 或各工具全局技能目录示例：
git clone https://gitee.com/deepslit/holo-card-3d.git ~/.claude/skills/holo-card-3d   # Claude Code
git clone https://gitee.com/deepslit/holo-card-3d.git ~/.codex/skills/holo-card-3d    # Codex
git clone https://gitee.com/deepslit/holo-card-3d.git ~/.cursor/skills/holo-card-3d   # Cursor
```

### 3. 分阶段 CLI 执行命令

```bash
python scripts/check_env.py --workdir ./my_card                        # 0. 环境与磁盘预检
python scripts/theme_packs.py --apply gothic_moon --workdir ./my_card  # （可选）套用主题包
python scripts/run_pipeline.py --workdir ./my_card --stage matte       # 1. 本地抠图 / 原画满幅直出
python scripts/run_pipeline.py --workdir ./my_card --stage prepare     # 2. 对齐、深度、背景、资产体检
python scripts/run_pipeline.py --workdir ./my_card --stage preview     # 3. 3 秒双角度预览门控
python scripts/run_pipeline.py --workdir ./my_card --stage prop-grid   # 4. （可选）0.05 UV 标定网格
python scripts/run_pipeline.py --workdir ./my_card --stage html        # 5. 构建 60fps WebGL2 展柜 HTML
python scripts/run_pipeline.py --workdir ./my_card --stage render      # 6. 渲染 84 帧透明 WebP 与 GIF
python scripts/run_pipeline.py --workdir ./my_card --stage verify      # 7. 自动技术校验
python scripts/play_pack_opener.py --workdir ./my_card                 # 8. 放进 3D 拆卡机开包试玩
```

---

## 📁 仓库目录结构

```text
holo-card-3d/
├── SKILL.md                       # 跨 Harness 通用智能体技能规范
├── README.md                      # 英文说明文档
├── README.zh-CN.md                # 简体中文说明文档
├── requirements.txt               # Python 依赖版本约束
├── LICENSE                        # MIT 开源协议
├── agents/openai.yaml             # 可选 Codex UI 元数据
├── assets/
│   ├── card_config.example.json
│   ├── palettes.json
│   ├── themes/                    # 7 套零生图配套主题包
│   └── frames/                    # 8 款内置 1200x1600 矢量 SDF RGBA 边框
├── docs/
│   ├── showcase/                  # README 用 PC 拆卡机实机展示图
│   ├── pack-opener/               # 纯静态 PC 3D 全息拆卡模拟器（GitHub Pages 就绪）
│   └── demo_*.{gif,webp,mp4}      # 典藏卡与展柜 Web UI 演示动图/视频
├── references/
│   ├── prompt-templates.md        # 路线 2/3 分层生图提示词模板
│   └── standard-spec.md           # 光学、预设、动态、Asset Lint 与 QA 规范
└── scripts/
    ├── check_env.py               # 跨平台解释器、依赖、磁盘与内存预检
    ├── run_pipeline.py            # 全流程总控入口
    ├── theme_packs.py             # 查看与一键应用 7 款零生图主题包
    ├── generate_builtin_frames.py # 8 款内置收藏卡边框 SDF 生成器
    ├── matte_layers.py            # RGBA / 色键 / 纯色抠图与复杂原画满画幅直出
    ├── build_prop_mask.py         # 道具扫光（prop_fx）多边形/避让遮罩生成
    ├── prepare_assets.py          # 智能构图、程序化背景、边框动态着染与资产体检
    ├── build_html_card.py         # 60fps 展柜级 HTML、实时工艺弹层与离线 GPU 导出
    ├── render_card.py             # 3 秒快速预览与 84 帧 CPU WebP/GIF 渲染器
    ├── play_pack_opener.py        # 纯标准库本地拆卡模拟器服务器（自动注入本地成品卡）
    └── verify_outputs.py          # 客观技术校验与视觉 QA 检查单
```

---

## 📄 开源协议

基于 [MIT License](LICENSE) 开源。欢迎提交 Issue、自定义边框或分享你的作品卡片！
