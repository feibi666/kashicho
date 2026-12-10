# 肥嘟嘟音乐（kashicho）交接文档

> **新对话开场白**（复制这一句即可）：
> `读 G:\WorkBuddy work\2026-11-26-19-46-28\kashicho\HANDOVER.md，继续维护 kashicho`
>
> 最后更新：2026-12-10 23:05 · 对应提交 `340a2ed` · 线上 `SHELL v38` / `DICT v4` / Worker `?v=13`
>
> ⚠️ **proto 领先 index 一个提交**：`f0639e7`（关态虚线改 SVG dasharray）只在 `proto.html` 上，线上 proto 已是新版，
> `index.html` 还是 v38 的 `border-style:dashed`（真机上会连成实线）。发版时按 §6.1 同步并 bump 到 v39。
>
> 🎨 **界面美化：A + B + C + D 全做完，在副本 `proto-ui.html` 里**（`5cdc08e` → `e609eae` → `340a2ed`）。`proto.html` / `index.html` / `sw.js` 一个字没动。
> 线上 `https://feibi666.github.io/kashicho/proto-ui.html`（加 `?demo` 免音频看排版），跟 `proto.html` 来回切着比。
> A = 歌词主次（当前句 21px/500，邻句 `scale(.88)` 视觉仍是原尺寸 18.5px/400、**满墨色不转灰不加粗** — 学歌要预习下一句）；
> B = 歌单行（44px 封面 / 首字占位块、6% 墨色按下、内缩短线分隔）；C = 按钮三档 26/34/38 + 按下 `scale(.96)` + 填充式徽章；
> D = 菜单与抽屉改半透明毛玻璃 + 12/20px 圆角。详见 §5.23 与 §14 末节。
>
> ✅ **启动提速**（`d6d6c3d` + `bfaf8c5`）：从主屏打开时先闪几秒 App 图标的问题修掉了。真因不是启动页本身，而是 `sw.js`
> 导航走「网络优先 + `cache:'reload'`」，每次启动都重下 174KB HTML。改成缓存优先 + 后台 `no-cache` 校验后，
> 线上实测 TTFB 3–8ms、`DOMContentLoaded` 13–17ms。`bfaf8c5` 补掉一个连带漏洞：`proto.html` 会把原型页写进正式版缓存。详见 §5.14。
>
> ✅ **改名 + 换图标已上线**（`8afa84c`）：`歌詞帳` → **肥嘟嘟日语歌**，图标换成手绘猪 DJ（1254 WebP → PNG 512/192/180）。
> 标识符（库名、`BAK_APP`、缓存前缀、`start_url`）都没动，老数据和老备份照常可用。详见 §5.13。
>
> ✅ v17–v22 那一批 proto 改动（居中跟随、屏幕常亮、只标汉字、释义点线、字典形释义、吸收闸门）
> 已于 `edd08a0` 全部同步进 `index.html`。但**当时上线后真机全都没生效**，真因是 SW 缓存策略（§5.8），
> `45bc83e` 已修（`SHELL v24`）。

---

## 0. 三十秒上手

| 项 | 值 |
|---|---|
| 线上地址 | `https://feibi666.github.io/kashicho/`（手机主屏图标点开即是） |
| 原型地址 | 同上换 `proto.html`，加 `?demo` 可无音频看排版 |
| 美化副本 | 同上换 **`proto-ui.html`**（界面改版实验，定稿才并回 proto），`?demo` 同样可用 |
| 仓库 | `https://github.com/feibi666/kashicho`（public，Pages 免费版必须公开） |
| 本地目录 | `G:\WorkBuddy work\2026-11-26-19-46-28\kashicho\` |
| 当前 HEAD | `340a2ed`（`proto-ui.html`：A 歌词主次（邻句原样）+ B 歌单行 + C 按钮徽章 + D 浮层）。**proto 领先 index 一个提交**：线上 proto 是新版（`f0639e7`），`index.html` 还是 v38 原生 dashed（真机会连成实线），发版时要同步并 bump `SHELL v39` |
| 改完发版 | 升 `SHELL` → 语法自检 → push（挂 Clash）→ 等 1 分钟 → 抓线上核对 |

用户是唯一的真实用户，真机是安卓 Chrome。**助手改不了的部分**：文件夹授权、锁屏表现、后台保活，这些只能用户自己测。

---

## 1. 这是什么

手机上学日语歌用的注音歌词本 + 本地播放器。授权手机上的音乐文件夹 → 播歌同时给歌词汉字标假名 → 点句子看中文 → 单句循环慢速跟唱。音频和标注全部留在本机，不上传。

### 已定的产品约束（用户明确要求，别擅自改）

- **不出现罗马音**，**只给汉字标假名，假名原样不标**（用户 2026-11-28 明确要求）：
  `咲く` → `咲[さ]く`、`立ち尽くす` → `立[た]ち尽[つ]くす`、`売り場` → `売[う]り場[ば]`。
  连着的一串汉字整体标（`大人`→`大人[おとな]`、`日本語`→`日本語[にほんご]`）。
  读音对不齐时退回整词标一个 ruby，宁可粗也不标错
- **释义按整词算**（用户 2026-11-28 强调）：`立ち尽くす` 是一个整体，释义范围必须包住
  整个词（含假名），不能只框汉字。范围用棕色点线下划线标出，释义小字贴在该范围正下方居中。
  `.hg` 是那个范围容器，别把它的边界缩到汉字上
- **释义挂「字典形」，不挂原文**（用户 2026-11-28 定）：`立ち尽くし/立ち尽くした/立ち尽くして`
  全部指回 `立ち尽くす`，标一次全歌生效。渲染时把活用尾巴（助动词、て/で）并进同一个 `.hg`，
  让「立ち尽くした」整块带下划线而不是被切成两截。这是用户明确要的行为，别改回按 surface 存
- **释义默认只标本歌**（用户 2026-11-30 定）：不勾「适用全部歌曲」，释义只写进这首歌的记录，换首歌看不到；
  勾了才升到全局表（所有歌 + 以后新加的歌都认）。注音和释义的默认作用域**相反**，别想当然改成一致
- 必须用 **Chrome / Edge 安卓 132+**（`showDirectoryPicker` 需要；VIA 等 WebView 壳不支持 PWA、不支持后台播放）
- 点句子展开单句译文；「译」是一键全展开，位置在工具行**最左**（用户要求排在「音」左边）
- 播放位置只在「杀进程重开」时续接；点歌单、点列表、恢复上次那首**一律从头播**
- 播放模式四档：顺序 → 列表循环 → 单曲循环 → 随机（洗牌，不是每次 random）
- 切歌不弹歌词面板，直接播
- **不做跨设备同步**（用户 2026-11-27 明确取消，包括「JSON 按文件名对齐」那套方案一并作废）。替代品是本机的备份/恢复
- 当前句默认自动居中；手指一滑停止跟随，右下角浮出「回到当前句」
- **歌名栏 = `歌名–歌手（出处）`**（用户 2026-12-02 定）：出处填作品名（动画/影视/游戏），**没有就不显示括号**；
  整栏可在播放页手动改（点标题 → 三个输入框），改完歌单、播放列表、锁屏一起变。
  出处**纯手动**，不自动查；**歌单里不显示出处**（横向空间不够），只在播放页标题、播放列表副行和锁屏 album 里出现

---

## 2. 文件清单

| 文件 | 作用 | 能改吗 |
|---|---|---|
| `index.html` | 全部逻辑，约 3030 行（CSS + HTML + 内联脚本约 2600 行），无框架无构建 | **主要改这个** |
| `proto.html` | 开发副本，比正式版多一条环境自检条 | 改这个做实验 |
| `proto-ui.html` | **界面美化专用副本**（从 proto 复制，2026-12-10 起）：改版式只动它，`proto.html` 保持不动。现已落 A（歌词主次）+ B（歌单行）+ C（按钮徽章）+ D（浮层），见 §5.23 / §14 末节 | 定稿后把 diff 合并回 proto |
| `dict-worker.js` | Web Worker：预取词典 + 构建分词器 | 可改，改完要 bump `?v=` |
| `kuromoji.js` | 分词引擎（307KB，kuromoji 0.1.2 browserify 产物） | **别改** |
| `dict/*.dat.gz` | IPADIC 词典，12 个分片共 17MB | 别动 |
| `sw.js` | Service Worker：离线缓存 + 词典快源代理 | 要改时必须升版本号 |
| `manifest.json` / `icon-192/512.png` | PWA 安装配置 | 可改 |
| `README.md` | 仓库门面（用户视角的功能介绍） | 可改 |
| `.nojekyll` | 跳过 Jekyll | 不用管 |

---

## 3. 功能与代码入口对照

用户说的「按钮」和代码里的东西对不上时查这张表。

| 用户看到的 | 元素 / 入口 | 代码里 |
|---|---|---|
| 选择音乐文件夹 | `#pickDir` | `pickDir()`，走 `showDirectoryPicker`；不支持则置灰 + 亮出「临时选几首歌」 |
| 点行首三角 = 从这句播 | `.lrow .tri` | `seekToLine(i)` |
| 点句子 = 展开译文 | `.lrow` | `toggleLine()` |
| **双击句子** = 查词面板 | `.lrow` dblclick | `openWords(i)` → `setWsMode('copy'/'read'/'gloss'/'seg')` |
| **断句**（词面板最左 tab） | `#wsTabs button[data-t=seg]` | `renderWsSeg()` / `segToggle(p)`，存 `rec.seg`（§5.11） |
| **封面** | `#pCover`（控制行 42px） | `openCover()`；`#cvPick` 相册选图、`#cvInput`+`#cvGo` 贴链接、`#cvDrop` 清掉（§5.12） |
| 译 | `#btnTr` | 全展开开关，持久化到 `allTr` |
| 音 | `#btnDic` | 批量读音表（一行一条 `宇宙 そら`）→ `applyDict()` |
| 词 | `#btnLyric` | 贴歌词 / 重贴 |
| 轴 | `#btnNet` | 贴网易云链接或 ID → `applyNet()` |
| 1× | `#btnRate` | 1× ⇄ 0.75×，`au.playbackRate` |
| 单句 | `#btnLoop` | `loopCheck()`，用 `timeupdate` 兜住后台 |
| 调轴 | `#btnTiming` | `setShift(true)` → `#shiftPanel`，四个档位 ±0.05/±0.1 秒，存 `rec.shift`（§5.15） |
| 循环 ▾ | `#btnMode` | `setMode()`：顺序/列表/单曲/随机 |
| 备份 / 恢复 | `#btnExport` / `#btnImport` | `buildBackup()` / `applyImport()` |
| 进度条右侧 `n/N` | `#qBtn` | 队列抽屉 `#qSheet` |
| 回到当前句 | `#fab` | `centerCur()`，`follow` 标志 |
| 锁屏 / 通知栏 | — | `msBind()` / `msSetMetadata()` / `msSetPos()` / `msSetState()` |
| 已学会 | `.song .badge.lr` / `.pside .lrn` | `toggleLearned()`，存 `learned`；列表点徽章不打开歌（`stopPropagation`）。播放页徽章**常驻**：未标记 `学习中`（灰）、标记后 `✓ 已学会`（绿），位于控制行右端、时长上方 |
| 累计收听时长 | `.song .ar .ms` / `.qrow .qa .ms` / `#pStat` | `statTick()` 加、`flushStats()` 落盘；只统计时长，不记次数。歌单、播放列表抽屉、播放页三处都显示。文案 `总7s`（不足 1 分钟带秒）/ `总12m` / `总3h12m` |
| 改歌名 / 歌手 / 出处 | `#pTitle`（播放页标题，点它） | `openName()` → `saveName()`，存 `meta`；`nameLine()` 拼标题、`nameSub()` 拼副行。改完 `paintName()` 一次刷标题 + 歌单 + 播放列表 + 锁屏。**播放列表改走右下角 `n/N`**，标题栏腾给改名 |

---

## 4. 数据结构（IndexedDB，库名 `kashicho`）

| 键 | 结构 | 说明 |
|---|---|---|
| `dir` | `FileSystemDirectoryHandle` | 音乐文件夹句柄。**不能序列化、不能导出**，权限也不跨会话，每次重开要点一次「允许」 |
| `last` | `{ name }` | 上次播的那首 |
| `mode` | `string` | 播放模式 |
| `allTr` | `boolean` | 全部译文是否展开 |
| `gloss` | `{ 字典形: 释义 }` | 生词释义的**全局层**：所有歌（含以后新加的歌）都认。key 是 `basic_form`（立ち尽くす），不是原文（立ち尽くし） |
| `learned` | `{ 歌名: 时间戳 }` | 「已学会」标记。一条汇总记录，不按歌各开一条 |
| `stats` | `{ 歌名: 累计秒数 }` | 累计收听时长。同上，一条汇总，10 秒落一次盘 |
| `meta` | `{ 歌名: { t, a, f } }` | 手改的 歌名 / 歌手 / 出处（JS 里变量叫 `NAMES`，**别叫 `META`**，那个名字被歌词元信息正则占了）。有这条就完全按它显示，空字段就是空 |
| `lyr:<歌名>` | 见下 | 每首歌一份歌词记录 |
| `cover:<歌名>` | `{ b: Blob, me?: 1 }` 或 `{ u: '图片URL', me?: 1 }` | 封面。`b` 是一张图（相册选的图裁成 512 JPEG / 从音频里抠的 ncm·mp3 APIC·flac PICTURE·m4a covr），`u` 是贴链接换来的网易云图片地址；`me:1` = 用户自己选的。**进备份**（打包时压到 512 转 dataURL）。读取顺序见 §5.12 |
| `pos:<歌名>` | `number` | 播放秒数，< 3 秒视为没有 |
| `read_legacy` | `{ 词形: 假名 }` | 旧版全局读音，**已作废**，只留档 |

`lyr:<歌名>` 的结构：

```js
{
  raw:     '原始粘贴文本',
  entries: [{ t, jp, zh }],   // 时间轴 + 日文 + 中文
  hasTs:   true,              // 带不带时间轴
  manual:  { 行号: 秒 },       // 旧版逐句打点，只读兼容（已无编辑入口），优先于 entries.t
  shift:   -0.1,              // 整首时间轴平移（秒），最后统一加到每一句上（§5.15）
  dict:    '自定义读音表原文',
  read:    { 词形: 假名 },     // 本歌人工读音，优先级最高
  gloss:   { 字典形: 释义 },   // 本歌释义（默认只标本歌，勾了才进全局层）
  seg:     { 行号: [词串…] },  // 人工断句，见 §5.11。校验不过就整条作废；同句（同显示串）共享一份
  net:     '网易云原始 lrc',
  netTl:   [译文行],           // 数组，重贴歌词时靠它重补
  autoT:   [自动对轴结果]
}
```

**读音优先级**：`rec.read`（人工，按歌）> 歌词自带 `宇宙(そら)` > `dict` 逐句表 > 分词器 / 词典。

**释义优先级**：`rec.gloss`（本歌）> `gloss`（全局）> 早期按 surface 存的旧条目。
`glossOf()` 只做查询，写的时候看 `#glAll` 勾没勾：不勾写 `rec.gloss`，勾了写全局表并**撤掉本歌的旧覆盖**
（否则本歌还显示旧值，看着像没生效）。卡片上 `#glScope` 会标「本歌 / 全部」，删完还留着时靠它解释原因。

> ⚠️ 注音按歌存、不按词形全局存，是因为多音词在不同歌里读音不同（`咲く` 有的唱 さく、有的唱 えむ）。
> 释义反过来：默认存本歌（用户 2026-11-30 定的，要的是「这首里这么写」），勾选后可升到一条管全部的全局表。
> 重贴歌词 / 重取时间轴都会重建 `cur.rec`，**必须把 `prev.gloss` 一起带上**，否则本歌释义会被清空。

---

## 5. ⚠️ 硬性技术约束（改了就会坏）

### 5.1 词典路径只能是相对路径 `./dict/`

`kuromoji.js:8197` 用 `path.join(dic_path, filename)` 拼地址，浏览器里的 `path-compat` 会**把双斜杠压成单斜杠**：

```
https://fastly.jsdelivr.net/gh/...  →  https:/fastly.jsdelivr.net/gh/...
```

浏览器随即把 `https:/...` 当相对路径拼到站点域名后面 → 12 个分片全 404 → 构建永远不返回，表现为「无声无息卡死」。

**结论：dicPath 永远传 `./dict/`，绝对 URL 由 Service Worker 在这一层代理出去。**

### 5.2 快源由 SW 代理，页面里不许出现 jsdelivr 地址

`sw.js` 的 `DICT_CDN` 是唯一出现 jsdelivr 的地方。它拦截同源 `./dict/*.dat.gz`：查 `kashicho-dict-v4` 缓存 → 未命中取 jsdelivr（实测 3.9 MB/s）→ 失败退回站点自带同源副本（40 KB/s，慢但一定在）。`cache.put` 必须 `await`，否则预取完立刻构建会重复下 17MB。

### 5.3 词典构建必须在 Worker 里

17MB 在主线程构建会阻塞十几秒，浏览器弹「此页面没有响应」。主线程保留 75 秒看门狗兜底：超时就终止 Worker、改主线程构建（会卡，但保证出结果）。

### 5.4 所有静态资源 URL 必须带版本参数

SW 是**缓存优先**。`new Worker('./dict-worker.js?v=13')` 不带参数的话，改了 Worker 代码浏览器永远返回旧文件，且**毫无报错**——表现为「Worker 什么都不做」。**每次改 Worker 必须把数字加一。**

### 5.5 `sw.js` 的两个版本号

```js
const SHELL = 'kashicho-shell-v16';   // 改 index.html / sw.js / 任何 shell 资源时升
const DICT  = 'kashicho-dict-v4';     // 只在要强制重下词典时升（升了会重下 17MB）
```

不升 `SHELL`，手机上看到的永远是旧页面。SW 对**所有同源 GET** 缓存优先，`proto.html` 也在内。

### 5.6 ruby 的 `rt` 里放不下两行

想在词上方同时显示「释义 + 假名」时，`<rt>` 里塞 `<br>` 或给子元素 `display:block` **都无效**——rt 内容被强制排成一行，实测变「风かぜ」并排。只能：

- 上方假名 → 原生 `<ruby><rt>`
- 下方释义 → 外层 `<span class="hg" data-g="…">` + `::before` 绝对定位（`top:calc(100% + .16em)`）

伪元素不进选区，正好不会被复制带进剪贴板。代价是绝对定位不占流，含释义的行必须手动加 `line-height`（现用 2.62），否则盖住下一行。

另外 `<rt>` 是正文兄弟节点，会进剪贴板 → 必须 `user-select:none;pointer-events:none`。

### 5.6.1 包着 ruby 的 `.hg` 不能上 `border-bottom`

给 `.hg` 直接写 `border-bottom` 画范围线（v19 的做法）在真机上会出两条线：`.hg` 是 inline，里面是 `ruby`，inline 盒被拆成多个行框片段，**每个片段各画一条 border**，其中一条正好压在下方释义字上。v19 的 1px 半透明虚线还叠加了「太淡看不见」的问题，用户反馈「下划线没实现」。

现做法：`::after` 绝对定位单独画一条 + `bottom:-.12em`（v20）：

```css
.line .hg::after{content:"";position:absolute;left:-.04em;right:-.04em;bottom:-.12em;
  border-bottom:2px dotted rgba(158,72,30,.92);pointer-events:none}
.line .hg::before{top:calc(100% + .3em)}   /* 释义再让开，别和线挤在一起 */
```

线条可见度按**手机 1 倍像素密度**验收，不能只看 2 倍缩放的无头截图——1px 半透明在 2 倍图里「勉强有」，到手机上就是没有。

### 5.6.2 释义为什么挂在「字典形」上，而不是歌词原文

用户报「立ち尽くした被拆成立ち尽くし和た，不符合语法」。**分词并没有错**：kuromoji（IPADIC）按语法把过去助动词「た」切成独立词元，本来就是这样。错的是我们拿 `surface_form` 当释义 key——于是每个活用形都成了一个互不认识的"新词"。

kuromoji 其实给了答案，只是 worker 早期把它过滤掉了：

```
立ち尽くし   pos=動詞/自立  conj=五段・サ行/連用形  basic=立ち尽くす  read=タチツクシ
た          pos=助動詞     conj=特殊・タ/基本形      basic=た
```

所以现在的规则：

1. `dict-worker.js` 回传 `basic_form`、`conjugated_form`
2. `GLOSS` 的 key 用 `basic_form`；`glossOf()` 里保留 `GLOSS[surface]` 回退，兼容早期按原文存的数据
3. `annotatePlain()` 命中释义后，用 `isTail()` 把紧跟的尾巴并进同一个 `.hg`：**助动词 + 接续助词（て/で/ながら/たら/ても/ば）**，最多并 2 个。
   **前提是这个词本身处于活用形**，即 `surface_form !== basic_form`；同形（已是完整词）一律不并
4. 读音拼接后交给 `rubyHtml`，`立ち尽くし(タチツクシ) + た(タ)` → `立[た]ち尽[つ]くした`

**尾巴白名单是刻意的保守选择**（用户拍板）：
- 格助词（を/が/に/へ/と）**不吃**，否则「君の」会被并成一块
- 非自立动词（いる/しまう/おく）**不吃**，「見上げている」只框到「見上げて」——`〜ている` 是语法（进行体），属于另一层，不该塞进词义

**必须先用「是不是活用形」当闸门**（`c35cd33` 的 v21 漏了这道判断，v22 补上）：
只按 `isTail` 吞助動詞，「ぴったり」(副詞，基本形就是自己) 后面的「だ」会被吞，
把「ぴったりだね」划成 `【ぴったりだ】ね` —— 但「だね」是谓语+终助词，不属词义。
现在的判据：`const inflected = tk.surface_form !== lemmaOf(tk)`，同形就完全不吃。
落地效果：`【ぴったり】だね`、`【静か】ですね`、`【綺麗】だった`、`【好き】だって` 都对；
`【立ち尽くした】`、`【要らない】`、`【見上げて】いる` 照旧。

⚠️ 别想用「手动合并卡片」来治这类问题：分词器切得没错（`ぴったり`/`だ`/`ね` 三个词元都正确），
错在渲染层吞多了。手动合并是「扩」的能力，治不了「缩」，还会退回每个活用形手标一次。

查词卡片上，原文和字典形不同形时补一行灰色小字 `＝立ち尽くす`（`.wchip .wl`），否则用户会以为标错了词。

⚠️ `mergeTokens` 的例外表（`DICT`）救不了这事：它要求连续 token 拼起来**完全等于**表里的词，歌里写「立ち尽くした」，拼不出「立ち尽くす」，永远不命中。

### 5.7 歌词容器的平滑滚动只在 JS 里自己插值，不用 CSS、也不用原生 smooth

`.lyrics` **不能**加 CSS `scroll-behavior:smooth`。加了以后连 `scrollTop = 0` 都变成动画，切歌回顶会触发一连串 scroll 事件，把「程序滚动」和「用户滑动」搅在一起（详见 §7 第一条）。

也不要再回到 `scrollTo({behavior:'smooth'})`——时长和缓动都归浏览器定，切下一句只挪一行时被压成很短的一段，iOS 上还是主线程逐帧插值，观感就是「跳着走」。现在由 `startCenterAnim()` / `animStep()` 用 rAF 逐帧写 `scrollTop`，细节见 §5.15。

### 5.8 MediaSession 的 `playbackState` 只有三态，`none` 是「销毁」

`'none'` 的含义是**「这一页现在没有媒体」**，Chrome 收到就立刻撤卡。切歌时写 `'none'` 会导致每换一首卡片消失一次（ncm 还要先解密几秒，空窗更久）。表示「有媒体但没在走」要用 `'paused'`。

### 5.9 正式版改完「怎么都不生效」，而原型页一直正常（`45bc83e` 修的）

**现象**：`index.html` 同步上线后，用户从主屏图标打开，所有改动全都没实现，把窗口整个划掉重开七八次也没用；同时 `proto.html` 每次改都能立刻看到。

**真因是两层缓存叠加，缺一不可**：

1. **旧 SW 的 fetch 对自身资源是「缓存优先，命中即返回」**——网络上的新 HTML 只会被写进缓存，当次不返回。
2. **`./` 和 `./index.html` 都在 `ASSETS` 里被 precache**，于是正式版 HTML 被死死锁在缓存里；而 `proto.html` **不在 `ASSETS`**，缓存必然不命中 → 走网络 → 永远最新。这正好解释了「原型全生效、正式版全不生效」这个极具误导性的现象。
3. 想解套就得 bump `SHELL` 换缓存名，可 **`sw.js` 自己也受 GitHub Pages 的 `Cache-Control: max-age=600` 约束**（实测 `/`、`/index.html`、`/sw.js`、`/manifest.json` 全是 `max-age=600`）。注册时没传 `updateViaCache`，默认 `'imports'` 表示主脚本仍走 HTTP 缓存 → 改完 sw.js 最多要等 10 分钟浏览器才发现有新版本。用户反复重开窗口**不会**绕过这个 HTTP 缓存。
4. 更隐蔽：`install` 里的 `c.addAll(ASSETS)` 同样走普通 fetch，会再次命中 HTTP 缓存 → 新 SW 装进缓存的**可能还是旧 HTML**，形成自我延续。

**现在的做法**（注意：导航是**缓存优先**，这一条 2026-12-05 又改过一次，原因见 §5.14）：

```js
// sw.js：导航先给缓存，后台用 no-cache 回源校验
const isHtml = req.mode === 'navigate' || url.pathname.endsWith('/') || /\.html$/.test(url.pathname);
if(isHtml){
  const net = fetch(req.url, { cache: 'no-cache' });   // 后台跑，不挡首帧
  e.waitUntil(net);
  e.respondWith((await caches.match(req, { ignoreSearch: true })) || net);
}
// sw.js：precache 逐个 cache:'reload'，单条失败不影响其它（addAll 是全军覆没）
// index.html / proto.html：注册时 updateViaCache:'none' + 主动 reg.update()
```

**别再改回「网络优先 + `cache:'reload'`」**——那样每次启动都要把 174KB 的 HTML 重新下一遍，正是 §5.14 那个「打开先闪几秒图标」的病根。缓存优先之所以不会重新掉进本节这个坑，是因为回源用的是 `no-cache`（会去问服务器，只是有 ETag 时只回 304），而不是默认策略（会被 600s HTTP 缓存挡住）。

静态资源（`kuromoji.js`、图标）**保持缓存优先**，别跟着改——体积大、几乎不变，改了就白费流量。词典代理逻辑不动。

**配套的自救入口**：`./?flush` 会注销 SW、清空所有 Cache Storage、回首页。只动 `caches`，
**不碰 IndexedDB**（歌词记录、释义标注都在 IDB，不会丢；代价是 17MB 词典重下）。

**排查口诀**：以后遇到「改了没生效」，先分清是哪种缓存——
- 打开 `?任意参数` 能生效 → 是 **SW/HTTP 缓存**锁住了，不是代码错
- 带参数也不生效 → 才是代码问题

---

### 5.10 歌词行高必须写 px，字号才能自由调

`.line .jp` 早先写的是无单位 `line-height:2.05`——字号一改，行距跟着放大，整页看着就「变松」。
用户 2026-11-30 要求「字号大一点、行距不变」，所以行高写成固定值：

| 选择器 | 值 | 说明 |
|---|---|---|
| `.line .jp` | `font-size:18.5px; line-height:34.9px` | 原 17px × 2.05 = 34.85px |
| `.line.hasgl .jp` | `line-height:46px` | 上方要放 ruby、下方要放释义，原 17×2.62 = 44.54px，字号大了补 1.5px |
| `body.nogloss .line.hasgl .jp` | `line-height:34.9px` | 关掉释义后回到正文行高，两处必须同步 |

以后调字号只改 `font-size`，行高按同样的比例重算，**别退回无单位值**。
注音 `rt` 是 `.52em`、释义 `::before` 是 `.46em`，都相对 `.jp`，改一处三样一起变大。

---

### 5.11 「断句」是分词的唯一真相源

IPADIC 对歌词里的副词串、口语法切得很碎（`いつまでも` → `いつ/まで/も`），kuromoji 又只返回一条最优路径，拿不到替代切法。而切错就选不到那个词、选不到就给它标不了音 —— 死循环。所以「怎么切」这一层必须能人工接管。

**存法**：`rec.seg[行号] = ['いつまでも','証','を','しないで','くれ']`（存词串，不存偏移量）。
能自校验：拼回去必须等于这句的**显示串**（`dispOf()`，即去掉 `宇宙(そら)` 的括号），对不上就整条作废、回退自动切。重贴歌词、改错字之后都不会画出错位的东西。

**读它的四处**（新增渲染别再各写一套）：

| 用途 | 入口 |
|---|---|
| 歌词行渲染 | `annotate(text, idx)` → `renderSegLine()` |
| 查词面板 | `wordsOf(text, idx)` |
| 注音 | `readOf(s)` / `atomReadMap()` / `infoOfSeg()` |
| 释义范围 `.hg` | `renderSegLine()` 里 `glossOf({surface_form, basic_form})` |

**规则**：

- 没手改过的行走老路径（`annotatePlain` + 吸收尾巴），**一行都不变**
- 手改过的行严格按词表渲染，**不吸收活用尾巴**。想把「立ち尽くした」整块带下划线，就在断句里把它合成一个词
- `宇宙(そら)` 整块是原子，内部不给切点（`atomsOf()` 其余逐字）
- 空白不单独成词（`目を　こすり` 的空格并进前一个词，否则面板上是两刀夹一个空白）
- 一个词条的字典形：只切出一个词元就沿用它的 `basic_form`（`立ち尽くし`→`立ち尽くす`，释义照旧挂原形）；自己拼出来的（`いつまでも`）以它本身为键

**同句联动（副歌重复）**：副歌通常一字不差地重复好几遍，而 `rec.seg` 是按行号存的，只改第一遍等于每一遍都要手改。所以**断句的身份是「这句文字」，不是行号**：

- `sameLinesOf(jp, idx)` 按 `dispOf()` 比较，找出这首歌里所有一字不差的同句（空行不参与）
- `segToggle()` 把词表写给**每一处**同句并逐行重画；`#segAuto` 也把每一处都删掉（只删当前行的话，兄弟行还在喂这份词表，看起来像没还原）
- `segOverride()` 读的时候兜底：自己那行没存，就借同句的证据 —— 老记录只写过其中一行也能直接认，不需要迁移
- `renderWsSeg()` 的状态行会显示「同句共 N 处，一起改」，不然用户会以为只改了眼前这一行

**面板竞态必须挡**：`#wsWords` 的内容都是异步算的（要等分词器），切 tab 太快时旧的渲染会后到、把新内容盖掉（表现：点了「断句」显示的是查词）。`wsGen` 在 `renderWsWords` / `renderWsSeg` 开头自增，`await` 之后比对，晚到的直接 return。以后加任何往 `#wsWords` 写内容的渲染都要照这个写。

---

### 5.12 封面：三条来源 + 一个必须记住的读取顺序

底部控制行那颗 42px 封面和面板里的 300px 大图是同一张图（`paintCover()` 顺带刷大图）。

**来源优先级（`loadCover()`）**：

1. 库里 `cover:<歌名>` 的 `b`（相册选的图 / 从文件抠出来存下的）
2. 库里 `cover:<歌名>` 的 `u`（贴网易云链接换来的图片地址）
3. ncm 解密时切出来的 `ncmCover`
4. 现从音频文件里抠（`coverFromFile()`：mp3 只读 10 字节拿标签长度再精确切，不整首读进内存）

⚠️ **顺序不能换**：第 3 步以前排在读库之前，等于每次打开 ncm 都把用户换过的封面写回成文件自带的，用户会觉得「换了又变回去」。以后再加来源，一律排在「读库」之后。

**相册选图（`coverFromImage()`）**：`createImageBitmap`（带 `imageOrientation:'from-image'`，手机照片的 EXIF 方向要认；不支持就退回 `<img>`）→ 居中裁正方形（人像图不会切掉半边脸）→ 512×512 JPEG q0.86 → `DB.set('cover:<名>', { b, me:1 })`。512 的理由：最大用处只有 42px 和 300px 两处，原图 3–5MB 白占配额；裁完一般 40–90KB。选完不关面板，靠大图就地确认。

**`me: 1` = 用户自己选的**。相册选的和贴链接换的都带这个标记；从音频文件里抠出来的不带。它只影响备份打包（见下）。

**清掉封面**：删的只是库里那张，**文件自带的封面重开这首歌会再读一次**（这是有意的：删掉之后回到「原封面」，不是变成永久空白）。面板不关，状态行会说明这一点。

**备份带封面**（`buildBackup()` / `doImport()`，包格式 `ver: 2`）：

- 包里的 `covers` 是 `{ 歌名: {b:'data:image/jpeg;base64,…'} | {u:'图片地址'} }` —— JSON 装不下 Blob，所以走 dataURL
- **打包时 blob 一律先压到 512**（`me` 的跳过，本来就是 512）。理由是实测：一张 1600×1200 的封面原图 2081573 字节，压完 4731 字节、base64 6331 字符；不压的话几十首就能把备份撑到几十 MB
- 压完仍 >700KB 的直接不带（`continue`），宁可少一张也别让包打不开
- 导入跟着歌词走：只有**这条歌词真的写进去了**才恢复它的封面，「跳过同名」不会动本机已有的封面
- 恢复时写 `{ b, me:1 }`，下次导出原样带走，不会反复重编码
- 老备份（`ver:1`，没有 `covers` 字段）照常导入

**还没做**：锁屏/通知栏的 `artwork` 仍写死 `icon-512.png`（`msArtwork()`），自定义封面不会出现在锁屏上。原因是 MediaSession 的 artwork 要一个浏览器能 fetch 的地址，`blob:` 在部分安卓 ROM 上不可靠，改 `data:` 又有把媒体卡片搞成空白的风险，得真机试过才敢换。

---

### 5.13 应用名与图标（肥嘟嘟音乐 / `SHELL v32`、`v36`）

**显示名改了，标识符一个都不能改。** 改名前叫「歌詞帳」，后来叫「肥嘟嘟日语歌」，现在叫 **肥嘟嘟音乐**（v36，主屏只给 5 个字的位置，6 个字被截成「肥嘟嘟日…」）。改名只动这些：

| 要改 | 位置 |
|---|---|
| `name` / `short_name` | `manifest.json`（两个都写全名；**别超过 5 个汉字**，安卓主屏按字数截断，6 个字就会露省略号） |
| 文档标题 | `index.html` `<title>`、`proto.html` `<title>… · 原型>` |
| 页头 | `#list h1`（副标题 `假名注音 · 逐句译文` 保留） |
| 备份不匹配提示 | `'不是…的备份文件'` |
| 锁屏兜底字段 | `MediaSession` 的 `title`/`artist`/`album` 缺省值 |
| `apple-mobile-web-app-title` | 新增的 meta，不加的话 iOS 加主屏会用整页标题 |

**绝对不能跟着改**：IndexedDB 库名 `kashicho`、`BAK_APP='kashicho'`、SW 缓存前缀 `kashicho-shell-` / `kashicho-dict-`、导出文件名前缀、`manifest` 的 `start_url` / `scope` / `id`。前四个决定老数据和老备份还能不能用；最后三个决定 Chrome 认不认这是同一个应用（改了会在主屏多出一个图标，旧数据留在旧图标下）。

**图标**：源图 1254×1254 无损 WebP，用 Pillow（`Image.LANCZOS`）转 PNG，出 `icon-512.png`（389KB）/ `icon-192.png`（70KB）/ `icon-180.png`（63KB，给 `apple-touch-icon`）。

- **不发 WebP**：iOS 的 `apple-touch-icon` 只认 PNG，桌面快捷方式那条链路对 WebP 也不一致。manifest 里写成 `type: image/webp` 在安卓能用，但三个客户端里有两个不行，不值。
- **同一张 512 兼作 `maskable`**：图是满幅的（四角就是画面本身），安卓的圆形/方圆遮罩裁掉的只是星空背景。改成上一版那种「圆角画在图里、角上是纯黑」的图，被遮罩后会露出四个黑角，**必须先把角补齐再出 maskable**。
- 512 有 390KB，因为进了 `ASSETS` 被 precache，只下一次。想瘦身可以转 256 色，但渐变会出色带，现在这个体积可以接受。

**页头窄屏**：名字 6 个字，390px 下「标题＋副标题」单行放得下（实测 235px，不压按钮）；360px 及以下会折成两行、把页头抬高一截，所以加了 `@media (max-width:379px){#list h1 span{display:none}}`，窄屏只留标题。

**真机预期**：已安装的 PWA 换图标，安卓启动器缓存很顽固，常见表现是图标还是旧的、标题已经新了。真要换通常得「长按图标 → 卸载 → 重新安装」。这属于客户端行为，代码侧只能保证线上文件是新的。

---

### 5.14 从主屏打开时「先闪几秒 App 图标」（`d6d6c3d` 修的）

**现象**：用户 2026-12-05 反馈「每次打开应用会显示几秒 APP 图标，不要这个功能」。

**这层画面不是我们画的**。安卓打开一个已安装的 PWA，浏览器会先盖一张系统启动页：`background_color` 打底 + manifest 里那颗图标居中，**直到页面画出第一帧**才撤掉。代码里没有任何 splash 元素（`#mask` 是转圈 + 文字，不是图标）。所以「几秒」= 首帧来得晚，宿主的锅在加载路径。

**真因**：`sw.js` 的导航是「网络优先 + `cache:'reload'`」（§5.9 当时为了解掉「改了不生效」特意这么写的）。等于**每次启动**都把 174KB 的 HTML 从 GitHub Pages 重新下一遍，绕开 HTTP 缓存。实测这一步：本机直连 TTFB 600–1000ms，换成手机 + 国内线路就是几秒，启动页就一直僵在那儿。

**改法**：导航改成缓存优先 + 后台校验。

| 项 | 值 |
|---|---|
| 首帧（线上实测） | `transferSize=0`、TTFB **3–8ms**、`DOMContentLoaded` **13–17ms** |
| 改前（同机同网） | TTFB 99–230ms、`DOMContentLoaded` 999–1549ms、整次导航 1.0–1.6s |
| 后台校验的请求 | `cache:'no-cache'`（**不是** 默认策略，也不是 `reload`） |

三个不能踩的点：

1. **必须用 `no-cache`**。默认策略会吃到 GitHub Pages 的 `max-age=600`，退回 §5.9 那个「改完不生效」的老坑；`reload` 又是每次整包重下。`no-cache` 会去问服务器，内容没变只回 304。
2. **`'./'` 和 `'./index.html'` 两个键都要写**。precache 两个都有，`match()` 先命中的那个如果不更新，就永远返回旧内容。
3. **`put` 要 await 在 fetch 链里**。只 `waitUntil` 那个 fetch，SW 可能在被写完之前被回收，缓存永远停在旧版。
4. **只让「应用本体」走这条分支**（`bfaf8c5`，`SHELL v34`）。`proto.html` 也在 scope 里、也是 `.html` 导航，如果跟着走缓存优先，它会把**原型页内容**写进 `'./index.html'` 和 `'./'`，之后从主屏打开看到的就是带自检条的原型页。现在用 `self.registration.scope` 算出 `scopePath`，只认 `scopePath` / 去掉尾斜杠的 `scopeBase` / `scopePath + 'index.html'`，其余 `.html` 一律 `fetch(..., {cache:'no-cache'})` 回源且**不写缓存**——顺带保住「改完 proto 立刻能看到」。

**代价（已知并接受）**：没有 bump `SHELL` 就改 HTML 时，新内容**下一次启动**才生效（第一次先给旧缓存）。正常发版都 bump 了 `SHELL`，安装阶段就 precache 了新 HTML，所以用户不会真的落后一版。

**别指望彻底去掉那张启动页**：manifest 没有关闭它的开关，`standalone` / `minimal-ui` / `fullscreen` 都会有。唯一的办法是把 `display` 改成 `browser`——图标点开就变成带地址栏的普通标签页，得不偿失。首帧做到几十毫秒，它就是一眨眼。

---

### 5.15 切下一句时的居中滚动：改成 rAF 自绘（2026-12-05）

**现象**：用户反馈「当前歌词切换下一句时，感觉帧数有点低」，要求「最高 90 帧，可自适应当前屏幕最高帧数」；随后补充「手机是自动分辨率，不知道运行时是多少帧，上限就设成 120 吧」。

**为什么原来会掉帧**：用的是 `box.scrollTo({top, behavior:'smooth'})`。

1. 时长和缓动都归浏览器定，改不了。切下一句只挪一行（64px），Chrome 会把这个动画压得很短，看着像「一下跳过去」；iOS 上还是主线程逐帧插值，更容易抖。
2. 同一个 rAF 循环里每帧还在写 `#pTime` 的 `textContent`——时间一秒才变一次，却每帧重写一遍，每写一次就是一次布局失效，跟滚动抢同一帧。

**现在的做法**（`startCenterAnim()` / `animStep()`）：

```js
const MAX_FPS = 120, FRAME_GAP = 1000 / MAX_FPS;
// 时长按距离定：min(520, 180 + dist*0.5)  —— 一行 64px≈212ms，封顶 520ms
// 缓动：1-(1-p)^3（ease-out cubic），起手快、收尾稳
box.scrollTop = animFrom + (animTo - animFrom) * e;   // 每帧直接写，不走 scrollTo
```

- **帧率跟着屏幕走**：rAF 天然同步刷新率，60Hz 屏一帧不丢跑满 60，90Hz 跑满 90，120Hz 跑满 120。不用写 UA 判断。
- **120 上限**：`animNext` 用**累加**节拍（`animNext = max(now, animNext + FRAME_GAP)`），不是「距上一帧不足一个间隔就丢」——后者在刷新率是上限整数倍的屏上会正好掉成一半。累加才凑得出平均 120。位置按真实时间算，丢帧不会拖慢动画。
- **丢帧容差是半帧**（`< -FRAME_GAP * 0.5`）。这条是给「屏幕正好等于上限」用的：120Hz 屏上帧间隔和预算几乎相等，几毫秒抖动若判成「超了」，就会白丢一帧、多出一次 16ms 停顿，比不设上限还难看。容差半帧后 120Hz 一帧不丢，144/165 才稳定丢帧、平均落到 120 上下。
- **`#pTime` 加字符串缓存**：只有真的变了才写 `textContent`。

**三个必须记住的坑**：

1. **`scrollend` 会在每次写 `scrollTop` 之后都触发一次**（不是只在整个动画结束时）。它一调 `endProgScroll()` 就把 `progScrolling` 清了，下一帧那条 scroll 事件就没人挡，被当成用户滑动 → `follow=false`，表现为「切两句之后歌词就不回正了」。所以 `endProgScroll()` 开头有 `if(animId) return;`。
2. **最后一帧的 scroll 事件比标志位清得晚**。收尾不能当场解锁，要再等一帧：`requestAnimationFrame(() => { endProgScroll(); checkFab(); })`。
3. **手指一碰就要交出控制权**（`handOffScroll()`，绑 `touchstart/wheel/mousedown`）。等动画跑完再判的话，手指往下拖、视口还在往回拽。但它**只停动画、不立刻清 `progScrolling`**，留 90ms 让最后一帧的 scroll 事件落地，否则点一下（不滑动）也会把跟随关掉。

**性能顺带修的**：动画期间 scroll 事件直接 `return`（`if(animId || progScrolling) return;`），不再每帧调 `checkFab()` 去量 `getBoundingClientRect()`；`#back` 里先 `stopCenterAnim()` 再切页。

**怎么验**：无头 Edge + CDP 起 `proto.html?demo&noengine`，铺 60 行，改 `curIdx` 触发居中，在 rAF 里采样 `#lyrics.scrollTop`，看三件事——位置是否逐帧递增（步长 4px 左右、不是 2 段跳）、`centerOffset` 是否 ≈0、`follow` 是否还是 `true`。

---

### 5.16 时间轴校准：逐句「打点」换成整首平移（2026-12-05）

**用户要求**：「不要单句歌词打点功能了，换成整首歌词时间轴调整，4 个调整项：-0.05S、-0.1S、+0.05S、+0.1S」。

**为什么换**：逐句打点要一句一句跟着点，手速必然慢半拍（旧代码还得靠 `TAP_LAG = 0.18` 补）；而实际偏差往往**整首一致**——片头多几秒静音、换了一个剪辑版本、歌词和音频不是同一张专辑。整体挪一下就够，没必要逐句校准。

**现在的做法**：

```js
// 偏移量存 rec.shift（秒），由 recalcTimes() 在算完所有来源后统一加一次
const sh = +rec.shift || 0;
for(let i = 0; i < n; i++) lines[i].t = t[i] == null ? 0 : Math.max(0, t[i] + sh);
```

- 入口：工具条 `#btnTiming`（文案「调轴」）→ `setShift(true)` 展开 `#shiftPanel`。
- 四个档位按钮用 `data-d` 挂数值（`-0.1 / -0.05 / 0.05 / 0.1`），统一走 `shiftBy(d)`：累加、四舍五入到 2 位、夹在 ±30 秒、写回 `rec.shift`（归零就 `delete`，不留 `shift:0`）。
- 每次调整都 `recalcTimes() → syncCur(true)`，高亮和居中立刻跟着走，不用等下一句。
- **平移不改相对间隔**：`shift` 是最后一步统一加，句子之间的差值原样保留（测试里 9 秒一行的演示轴，平移 2.5 秒后间隔仍是 9）。
- 负数顶到 0 为止（`Math.max(0, ...)`），不会写出负时间。
- 「清零」= 删掉 `rec.shift`；「完成」收起面板。

**为什么不做成逐句的 `manual` 累加**：`manual` 是绝对时间，每句一个数；改成「一个总偏移」后只有一处真相，不会出现「改了一半、另一半还是旧的」。老记录里的 `manual` **仍然照旧读取**（`recalcTimes` 里优先级最高），只是不再提供编辑入口——以前打过的点不会白费。

**几个连带改动**：

- 重贴歌词时 `shift` 跟着走（偏移跟音频有关，与歌词文本无关）；`manual` 只在行数不变时保留（行号错位就没意义了），因此删掉了「保留已打点的时间」勾选框。
- 重新从网易云取轴（`applyNet` 重建 `rec` 的分支）也保留 `shift`。
- 切歌时 `setShift(false)` 收面板，避免面板上挂着上一首的数值。
- 演示数据（`?demo`）改成 `hasTs: true` + `entries[i].t = i*9`：预览里没有音频，`au.duration` 是 0，均分算不出间隔，会退化成一堆 0.1 秒。

**怎么验**：无头 Edge 起 `proto.html?demo&noengine`，点「调轴」→ 点档位，读 `#shVal`、`cur.rec.shift`、`lines[0].t`；再读 `DB.get('lyr:demo.mp3')` 确认落盘；把 `shift` 设到 30 再点 +0.1 应提示上限。

---

### 5.17 「调」是标记，不是移调；顺带修纯英文歌词行（2026-12-07，`SHELL v37`）

**「调」按钮不做声音处理，别自作主张去接 DSP。** 用户要的是「这首我该降几度」的记号——真正的降调他在全民K歌里做，那边是原生 DSP。评估过的三条路，将来真要做时照这个走：

| 方案 | 结论 |
|---|---|
| `preservesPitch = false` + `playbackRate` | 一行代码，但是磁带式「变速变调」，速度和音高绑死；还会和现有「`0.75×` 保音高变速」抢同一个 `playbackRate` |
| `createMediaElementSource(au)` → `AudioWorklet`（WSOLA，窗口 2048 / 步长 512，立体声共用分析偏移） | **唯一可行的真移调**。比例 `2^(n/12)` 精确，音准不会跑；但 ±4 半音下鼓和钢琴有可闻「合成感」，音质上限低于原生播放器 —— 这是当时放弃的原因 |
| 离线预渲染成 WAV 再喂回 `<audio>` | 4 分钟歌 ≈ 84MB PCM + 42MB WAV，中端安卓有 OOM 风险，且每次切调要重算几秒 |

真接的话只有三处会翻车，且都只能真机验：锁屏媒体卡片还在不在、后台会不会被 suspend、40–80ms 延迟要不要用 `ctx.outputLatency` 补偿歌词高亮。

**当前实现**（`fd70994`）：工具行最右一颗 `#btnKey`，点开 `#keyMenu` 九档 `-4…+4` 整数，按歌存 `key:<歌名>`（0 不落盘），按钮显示 `调` / `调+2` / `调-3`。备份包新增 `keys` 桶，导入时「本机没记过的才补」，老包没有该字段照常导入。

**工具行是「刚好塞满」的**：360 宽下原样只剩约 1px 余量，多一颗按钮就被 `.tools` 的 `overflow-x` 从右边缘裁掉。所以补了 `.tools.cramp` 紧凑档（`gap:3px`、`tbtn` 27、`pill` 5/6），由 `fitTools()` 按 `scrollWidth > clientWidth` 自动挂上，宽屏不触发。**以后往这行加东西，先看它。**

**纯英文歌词行**（同一提交）：`parseLyrics()` 以前只按「有没有假名」分行，没假名一律当上一句的中文译文 —— 英文段于是要么被塞成上一句下面的小字，要么（上一句已有译文时）被静默丢掉。现在三条同时成立才算英文歌词行：有 `[A-Za-z]`、无假名、**无汉字**（`Baby 不要走` 这种带汉字的译文仍留在译文位）。带时间轴的 LRC 分支共用同一个 `jpLike()` 判断。已知取舍：`日文句 + 纯英文译文` 的对照会被当成独立歌词行。

---

### 5.18 五处使用反馈：歌单行、居中基准、全假名不再注音、任意标注、注音总开关（2026-12-09）

用户一次提了 6 条，前 5 条已改在 `proto.html`（未发版），第 6 条（多行选段循环）只出了方案，**还没实现**，见文末。

**① 歌单累计时长挪到行尾。** 原来 `总3h12m` 跟在歌手后面，读起来像歌手名的一部分，副标题行也太挤。现在 `.song` 的子元素是 `[序号][歌名/歌手][.tail]`，`.tail` 里按 `时长 → ✓已学会 → 词` 排一行，`gap:6px`（比 `.song` 的 12px 小，否则窄屏歌名被挤没）。390 / 320 两档实测都在一行内，无溢出。播放队列（`.qrow`）没动。

**② 高亮行永远停在同一个高度。** 两件事：
- `paintPad()` 把 `#lyrics` 的上下 padding 写成「可视高度的一半」，于是**第一句、最后一句也能滚到正中**。以前被 `scrollTop` 的 0 / 最大值卡住，歌头歌尾贴边，看着就是「位置不固定」。转屏、`#shiftPanel` 开合都要 `padH = -1` 重量一次。
- 切译文（`译`）和点单行展开时行高会变，当前句跟着漂。`applyAllTr()` 现在先挂 `#lyrics.notrans`（`transition:none`）让高度一步到位，再 `pinCur()` → `centerCur(true)` 瞬时把当前句钉回原位；`onLineTap` 只在展开的是当前句或它上面那句时才钉。
- 瞬时对齐会写 `scrollTop`，必然派发 scroll 事件。除了 `progScrolling` 那 150→260ms 的护栏，另加了 `progTop`：事件晚到（慢机型）时位置对得上就认下，不再把跟随误关。**这条别删**——以前「切两下译文高亮就不回正了」就是这类误判。

实测（无头 Edge，710px 歌词区）：当前句顶端 `308 / 308 / 308 / 308 / 308`，分别对应「居中后 / 切全译后 / 关注音后 / 第一句 / 最后一句」，一次都没漂。

**③ 全假名的词不再注音。** `かけがえのない` 这种被注了一遍原文，根因是 `rubyWithGloss()`（有释义那条路）和 `rubyWrap()` 没有「必须有汉字」的检查，而 `rubyFor()` 只有部分分支挡了。现在**底线收在 `rubyHtml()` 里**（唯一的 ruby 出口）：`rt === surf` 直接不注；`!KANJI.test(surf)` 且不是手动标的也不注。

**④ 手动注音可以写任意标注。** `cleanKana()` → `cleanNote()`：片假名照旧转平假名、控制字符丢掉，其余**原样保留**（空格、`/`、`～`、`・`、括号都行），只去首尾空白。传 `force=true` 进 `rubyWrap/rubyHtml/rubyWithGloss` 就能挂在全假名的词上——这是「记连读、断拍」的唯一入口，也是 ③ 里唯一允许绕过的情形。用例（真函数跑过）：`かけがえのない`+`か～けがえ` → `<ruby>…<rt>か～けがえ</rt></ruby>`；`大人`+`おと/な` → 整词一个 ruby。

**⑤ 全曲注音一键开关。** `#btnRuby`（`あ`）挂在**进度条那行右端**——工具行已经塞满，塞进去必然横向滚动把「调」挤出屏幕。关掉只是给 `<body>` 加 `.noruby`，CSS `body.noruby .line rt{display:none}`：不重新分词、行距/正文/释义一律不动，纯粹「看不见假名」，用来验证能不能无注音唱下来。状态存 `noRuby`，下次打开接着上次。

**⑥ 多行选段循环（当时未实现，现已落地，见 §5.19）**：单句循环的 `loopOn/loopIdx` 扩成 `abA/abB`，终点 `lines[abB+1].t`（B 是末句用 `au.duration`）；入口最初设想「单句」长按，最终按用户要求改成**独立按钮** `#btnAb` 放在「单句」右边，点两句选两端，按钮显示 `A-B`；区间临时、不落盘。另注：①（时长与徽章同排）已被 §5.19 返工，别照这节去改歌单行。

**无头验证的坑**：`?demo-noengine` 在 `--headless=new` 下 IIFE 会卡在 IndexedDB 的 await 上，`runDemo()` 根本不跑；且 rAF 不推进，`startCenterAnim` 会停在 `animId≠0` 且 `scrollTop=0`。要量布局得另写外层页 `iframe` + `w.eval('runDemo()')` + `centerCur(true)` 强制瞬时，并**在沙箱外**跑 Edge（沙箱内静默无输出）。

---

### 5.19 歌单行返工、点三角即跟随、工具行拆两行、A-B 选段（2026-12-09 深夜，`03f8652`）

§5.18 的①被用户打回：把时长和徽章塞进行尾那一列之后，**长歌名真的被挤成「…」了**。这一轮是它的修正版，另外落了 §5.18 里只出了方案的选段循环。

**① 歌单行重排。** `.song .ti` 现在是 `flex` 行：`[歌名 .tt][✓会][词]`，`.tt` 用 `flex:0 1 auto`（**按内容宽度排、放不下才缩**），徽章 `flex:none` 永远不参与压缩。副标题行 `.ar` 回到 `[歌手][总时长]`。要点：

- 「✓ 已学会」→「**✓会**」，省一半宽度。
- 别把 `.tt` 改回 `flex:1`：那样徽章会被甩到最右边，虽然标题宽度一样，但读起来是「歌名 …… [✓会]」，跟单独一列没区别。
- 实测（无头，注入假数据）：390 宽标题 288px、320 宽 218px 都不省略；超长标题（90 多字）才出「…」，且徽章仍在同一行可见，`.songlist` 无横向溢出。

**② 点行首三角 = 「我要听这句」。** `seekToLine()` 里补 `follow = true`（并清掉待执行的 `centerTimer`），于是手动滑走、`fab` 挂着的情况下点三角，高亮换过去的同时会自动滚到正中，不用再点「回到当前句」。实测：`follow` false → 点第 7 句 → `follow` true、`fab` 自动隐藏、瞬时居中后当前句顶端 `309`（= 682/2 − 64/2），与常规居中位置完全一致。

**③ 工具行拆成两行。** 上排 `全注 译 音 词 轴`，下排 `1× 单句 选段 调轴 模式 调`。

- 「全注」就是原来的 `#btnRuby`（`あ`），从进度条那行搬过来，改成 `.tbtn.wide`（`width:auto`，30px 装不下两个字）；关掉时仍是 `.off` 删除线 + 灰底。
- `.tools` 去掉了 `padding-bottom`，改由 `.tools.last` 提供 `safe-b + 8`；`fitTools()` 改成 `querySelectorAll('.tools')` **逐行**判定是否挂 `.cramp`。
- `#modeMenu` / `#keyMenu` 的 `bottom` 从 `safe-b + 44` 抬到 `+76`，否则会盖住上面那一行。实测菜单底边 768、上排顶边 778，留 10px。
- 两行加起来在 320 宽仍不溢出（内容右端 297），**以后再加按钮先量这一行**。

**④ 模式按钮写全称。** `MODE_SHORT` 删掉，`paintMode()` 直接用 `MODE_TXT`：`列表循环 / 单曲循环 / 随机播放`。原来的「单曲」和旁边的「单句」摆在一起，语义直接打架。

**⑤ A-B 选段循环（`#btnAb`，在「单句」右边）。** 状态是 `abOn / abPick / abA / abB`，**纯临时、不落盘、换歌即失效**（`openSong` 里 `abReset()`）。

- 入口：点「选段」→ 按钮变 `选A`，点一句歌词记 A（**此期间点歌词只设端点，不展开译文**，`onLineTap` 里先判 `abPick`）→ 再点一句记 B（点在 A 上面自动对调）→ `abPick=false`，按钮变 `A-B`、`seekToLine(A, true)` 立刻开播。
- 区间：`abRange()` = `{ s: lines[A].t, e: lines[B+1] ? lines[B+1].t : au.duration }`，`abCheck()` 在 `tick` / `timeupdate` / `ended` 三处兜（后台 rAF 停摆时靠 `timeupdate`，收在歌尾时靠 `ended` 免得被 `playNext` 切走）。
- 视觉：`.line.ab` 铺 `#F5F1E6` + 左端 3px 竖条（`::after`）；当前句仍是 accent 蓝底 + `::before` 竖条，`.line.ab.cur` 把 `::after` 关掉，两层不打架。
- 与「单句」互斥：开一边自动关另一边。
- 实测：A=1、B=4 → `range {9,45}`、4 行带底纹、`curIdx` 跳到 1；点「单句」后 `abOn=false`、底纹清零；再点「选段」重选正常；再点一次 → 全部清空、按钮回「选段」。

**无头复验（沿用 §5.18 那套）**：外层页 `iframe` + `await w.eval('runDemo()')` + `centerCur(true)`，Edge 在沙箱外跑；rAF 不推进，需要量「动画走完」的位置时先 `stopCenterAnim()` 再 `centerCur(true)`。

> 本节的上排按钮（`全注 译 音 词 轴`）和 `.line.ab.cur` 配色，已被 §5.20 改掉；其余结论仍有效。

### 5.20 播放列表行、全注/全译统一、撤读音例外、三处改名、选段叠色（2026-12-10 凌晨）

用户真机截图暴露出 5.19 的一个盲区（①），其余是文案与配色上的收尾。

**① 播放列表弹层是另一套渲染，5.19 只改到了歌单。** 截图里「✓会」只剩「✓」、「徽章夹在歌名和歌手中间」、总时长被挤到徽章左下方，根因全在 `renderQueue()` 的 `#qList`：那里的 `.qrow` 还是老结构——徽章是 `.qt` 的**兄弟元素**（`align-items:center` 于是垂直居中在歌名与歌手之间），文案还是单个 `✓`，`ms` 又塞在 `.qa` 里。所以**改歌单行必须同时看 `renderList()` 和 `renderQueue()` 两处**，它们不共用模板。

- 修法：`.qrow .qi` 变 flex 行 `[歌名 .tt][✓会][词]`（`.tt` 同样 `flex:0 1 auto`），徽章挪进 `.qi`；`.qa` 只留 `[歌手][总时长]`。
- 实测（无头注入假数据，320 宽 + 90 字超长标题 + 已学会）：`tt` 缩到 194、徽章 27px 仍在同一行（`ttY == lrY`），`ms` 落在歌手行、右端 288，行高 61 不变。

**② 「全注」「全译」统一成一套显示逻辑。** 新增 `paintTr()`，和 `paintRuby()` 对称：

- 开 = `.act`（蓝圈、蓝底、蓝字），关 = `.off`。`.off` 去掉 `--faint` 与 `--surf` 底（用户说的「不用淡显」），只保留一道删除线 + 正常 `--muted` 字色，所以关着看起来跟旁边「贴词/取轴」一样清楚。
- 两字的四个按钮（全注 / 全译 / 贴词 / 取轴）统一 `.tbtn.wide`：`font-size:12px`（原来是 11px + `letter-spacing:.5px`，比旁边小一号）、`padding:0 5px`、`white-space:nowrap`。

**③ 撤掉「读音例外」（原 `#btnDic`「音」）。** 双击歌词逐词标读音已经覆盖同一需求，两个入口做同一件事没必要。**只删了 UI**（按钮 + `#dicSheet` + 三个 handler），`applyDict()` 与 `rec.dict` 原样保留——老歌词里存过的例外照常生效，只是不能再从界面改。

**④ 改名：** 词 → **贴词**、轴 → **取轴**、调 → **音调**（`paintKey()` 的文案同步：`音调` / `音调+2` / `音调-3`，HTML 初值也改了，避免首帧闪一下「调」）。上排现在只有 4 颗，320 宽右端 174；下排右端 308，都不触发 `.cramp`。

**⑤ 选段里的当前句要能看出「在区间内」。** 原来 `.line.ab.cur` 直接沿用标准蓝底、并把暖条关掉，于是它跟区间外的当前句一模一样——A/B 正好是当前句时最明显。

- 改法：`.line.ab.cur` 用 `#DAE7F3`（比 `--accent-soft` 压深一档，仍属蓝色系，一眼还是当前句）+ **暖条继续画**（`.cur::before` 让位）。整段 3px 暖条因此是连着的，当前句也落在暖色带里。
- 试过的另外三种：纯蓝底+暖条（能看出在区间，但当前句弱）、灰绿混合 50/50（发脏、像禁用）、蓝底+上下暖描边+双竖条（过重、像加了个框）。最后选压深一档的蓝。
- 无头实测：A=1、B=4、`curIdx=2` → `.line.ab` 4 行、当前行同时有 `.ab.cur`，左边缘放大看暖条不断口。

---

### 5.21 徽章回右对齐、关态改灰框、全注不再弹提示、选段混色再调（2026-12-10 凌晨，`b6a6270`）

5.19/5.20 把徽章改成「紧跟歌名」，实测在真机上反而更难扫读，四条都是视觉微调：

- **徽章回右对齐。** `.song .ti .tt` / `.qrow .qi .tt` 从 `flex:0 1 auto` 改成 `flex:1 1 auto`：歌名吃满剩余宽度、自己缩到 `…`，徽章（`flex:none`）因此被顶到行尾、上下永远同一列。**别再改回「紧跟歌名」**，位置会随歌名长短乱跳。
- **关态去掉删除线。** `.tbtn.off` 从 `text-decoration:line-through` 改成浅灰框灰底（`border-color:#DDD8CB; background:#F5F3ED; color:#8A857E`）。`.tbtn` 的基础边框一直是 `1px solid transparent`，所以开关两态盒子尺寸完全一样，切换不抖。**关态的字色要比旁边「贴词/取轴」的 `--muted`(#7C7870) 再浅一档**，否则看起来只是普通按钮；底色用 `--surf`/`--line` 实测太淡（几乎看不见框），故写死一档。**（这条的「虚线」后来在真机上糊成实线，`f0639e7` 改成 SVG dasharray，见 §5.22）**
- **「全注」开关不再弹 toast**，状态只看按钮本身；`pinCur()` 仍保留（藏 rt 后行高会动一点）。
- **选段内当前句**：`#DAE7F3` → `#DEEDEC`（偏暖的浅青蓝，亮度贴近暖色带、色相往黄侧偏），真机上一眼能分出「在区间内 + 当前句」；左端暖条 `#D8C9A6` → `#C8A24B`（更醒目，宽度仍 3px、不断口）。四种候选（`#DCEBEC/#E3ECEC/#E6EDE7/#E2EBE9`）做过对照页截图，选了青蓝这档——纯绿的会像「禁用/成功」，纯蓝又回到分不清。

### 5.22 关态虚线在真机上连成实线 → 改用 SVG `dasharray`（2026-12-10，`f0639e7`，未发版）

**现象**：`border:1px dashed` 的「全注/全译」关态框，在真机上看起来是一条实线。

**真因（重要，别再走回头路）**：`border-style:dashed` 的段长和间距由浏览器自己定（Chrome 约 3px 段 / 3px 空），**CSS 没有任何参数能调**。在 2x/3x 屏上，1px 细线落在子像素边界、密集像素一糊就成了实线。这是个「看起来能调、其实完全不可控」的属性。

**改法**：把边框画进 `background-image` 的内联 SVG，段长/间距自己说了算。最终值：

```css
.tbtn.off{
  color:#8A857E;border-color:transparent;background-color:#F5F3ED;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 34 26' preserveAspectRatio='none'%3E%3Crect x='0.5' y='0.5' width='33' height='25' rx='6.5' fill='none' stroke='%23C9C1AF' stroke-width='1' stroke-dasharray='5 4' vector-effect='non-scaling-stroke'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-size:100% 100%;
}
```

三个必须同时具备的细节，缺一个就不对：

1. **`viewBox` 必须写死数值**（`0 0 34 26`）。背景图里的 SVG 是「无内在尺寸」的，写 `width='100%'` 解析不出来，rect 直接不绘制 —— 表现是「什么框都没有」。
2. **`preserveAspectRatio='none'` + `background-size:100% 100%`**：按钮宽窄不一（「全注」34px、「全译」34px，但将来两字/三字混排会变），靠拉伸填满盒子。拉伸会把线段也拉变形，所以第 3 条必须加。
3. **`vector-effect='non-scaling-stroke'`**：线宽和 dash 长度不随拉伸缩放，1px 恒是 1px。

`border-color` 改成 `transparent`、`border-width` 仍是 1px，所以盒子尺寸和开态蓝实线框**逐像素一致**。虚线颜色 `#C9C1AF` 比原实线的 `#DDD8CB` 深一档 —— 1px 虚线段太碎，不加深会糊得看不见。

**验证**：`--force-device-scale-factor=1/2/3` 各截一张。3x 下 5/4 的段与空清清楚楚（15/12 设备像素），1x 下是含蓄的一圈虚线。**结论：任何 1px 级、需要精确控制线型的边框都不要用 `border-style`**（同类的还有 `dotted`、`double`）。

---

### 5.23 界面美化 A + B + C + D（`proto-ui.html`，2026-12-10，`5cdc08e` / `e609eae` / `340a2ed`）

**文件边界**：从 `proto.html` 原样复制出 `proto-ui.html`，只改这一份。`proto.html`、`index.html`、`sw.js`、`SHELL v38` 一律没动。线上与 proto 同目录并列，真机可来回切着比；不满意直接删文件。定稿后按 §6.1 那套把 diff 并回 `proto.html`，**别在 proto-ui 上发版**。

> 同源同库名 `kashicho`：两个页面共用歌单、词典、设置、`key:<歌名>`。不用重新导歌，改坏词典也会一起坏（已决定先共享）。

**A. 歌词主次（收益最大的一条）**

| 项 | 值 |
|---|---|
| 正文 | `font-size:21px` / `line-height:40px`，**所有行统一按这个排版** |
| 非当前句 | `transform:scale(.88)` + `font-weight:400`，视觉 ≈18.5px / 400（**跟原型一模一样**）；颜色 `--fg` 满墨，**不转灰、不加粗** |
| 当前句 | `transform:none` + `font-weight:500`，21px 满墨 + 原有浅蓝底与左竖条 |
| 带释义行 | `.hasgl` 局部把行高抬到 52px（多出来的 12px 给 rt 和释义线） |
| 窄屏 ≤379 | 整套降一档：19px / 36px / 48px；非当前句缩得轻一点 `.95`（视觉 18px） |
| 上下渐隐 | `#lyrics` 挂 `mask-image` 线性渐变，两端各 24px |

四条不能踩的：

1. **别改成「只给 `.line.cur` 改 `font-size`」**。那是回流：临界长度的句子一成为当前句就多折一行，行高一变，滚动位置、`follow` 判定、居中动画全跟着乱（§5.18 就是被这类事顶过一遍）。现在所有行按同一个字号排版，只用 `transform` 改「画多大」——transform 不参与布局，换句时**行高、换行点、`offsetTop` 全不变**。
2. **字重只给当前句**（`340a2ed`）。邻句 400、当前句 500——邻句要和原型完全一致，用户明确要求「也不用加粗」。代价：500 会略微改字宽，**只有长到临界的句子**在成为当前句时可能多折一行（实测 demo 11 行 `curIdx` 2→5 行高全等，没触发）。真机上如果换句时某句行距跳一下，删掉 `.line.cur .jp` 的 500 即可，当前句只靠 21px + 底色 + 竖条区分，观感几乎不变。
3. **邻句不许降档、不许转灰、不许加粗**（用户明确要求，`e609eae` / `340a2ed` 改回来）。学一首日文歌要提前看到下一句、上两句；邻句缩到 .78 + `--muted` + 500 之后，那几句基本只能看个轮廓。现在邻句＝原型的 18.5px / 400 / 满墨色，只比当前句小一档、轻一档。
4. **窄屏必须降一档**。21px 在 320 宽只剩 13 个字，「歩き出すよ　この街の向こうへ」会把末两字甩到第二行（`うへ` 孤零零一行）。19px 在 320 宽正好收进一行，主次关系还在。

配套微调：`rt` `.52em → .55em`、释义 `.46em → .5em`；`.line .tk` 从 `margin-top:.42em` 改成 11px（行变高后行首三角要跟着下移）。

**无头实测**（390×844、dsf 2、CDP，`?demo&noengine`，`340a2ed`）：11 行、行高 `70/70/100/70…`（带译文的 100）；`curIdx` 从 2 换到 5，**行高数组完全一致、每行 top 同步平移 225px**（无回流）；当前句 `21px/500/transform:none`，其余 `matrix(0.88,…)`、`rgb(27,26,23)`、`font-weight:400`（与当前句同色、轻一档）；`scrollWidth == clientWidth`；320 / 360 / 390 三档都无孤字折行。

**B. 歌单行**

- **44px 封面缩略图**，圆角 9px。封面**只读 `cover:<歌名>` 这一条库记录**（`b` 走 `URL.createObjectURL`、`u` 直接当 src），**不为列表再解码一遍音频**——没存过封面就一直是占位块。进播放页换过封面再回来，`#back` 会 `renderList()`，自然就是新图。
- **首字占位块**：歌名第一个字符 + 按歌名哈希出的低饱和色（`hsl(h 26% 93%)` 底 / `hsl(h 22% 44%)` 字）。同一首歌永远同一色，一列扫下去有节奏又不吵。
- **踩过的坑**：`img.onload` 里不能写 `cvEl.textContent=''` —— 那会**连刚插进去的 `<img>` 一起删掉**（textContent 清空所有子节点），表现为「有封面记录但列表永远只显示占位块」。改成删那个装着首字的 `<span class="cvc">`。
- **objectURL 要批量回收**：`renderList()` 开头 `revokeThumbs()`，否则来回进播放页十几次就攒一堆 40–90KB 的 blob。异步回填写入前先判 `el.isConnected`（重画后旧节点已经不在文档里）。
- **按下叠 6% 墨色**（`rgba(27,26,23,.06)`），不再整行换成 `--surf` 实色。
- **分隔线内缩短线**：去掉 `.song` 的 `border-bottom`，改 `::after` 绝对定位 `left:100px;right:18px`（100 = 18 padding + 18 序号 + 10 gap + 44 封面 + 10 gap，即文字左缘），末行不画。**这几个数字改版式时必须一起重算**，否则线会横穿封面。

**无头实测**：390 宽 7 行 × 66px、两行真封面（canvas 造的假图）+ 5 个占位块、`titleW 240–272`、徽章右端 372（贴右）；320 宽 `titleW 170–202`、徽章 302、无横向溢出。

**C. 按钮 / 徽章统一（`e609eae`）**

三档高度，全是写死 `height`，不再靠 `padding` 撑（中英文、有无图标时高度才不会各差 1~2px）：

| 档 | 高度 | 用在哪 |
|---|---|---|
| 小 | 26px | `.tbtn`（注/译/音/词/轴）、`.pill`（1× 单句 选段 调轴 模式 音调） |
| 中 | 34px | `#shiftPanel .tpr button`、`.modemenu button`、`.keymenu button`(30×30) |
| 大 | 38px | `.btn`（各抽屉的取消/保存/覆盖） |

- `.pill` 从 `padding:5px 8px` 改成 `height:26px;display:inline-flex`，跟 `.tbtn` 同高；**圆角保留 999px**——pill 是胶囊、tbtn 是方角小键，两种形状在语义上分开。
- `.qbtn`（`0/0` 计数）特意留在 20px 档：它贴进度条，撑到 26 会把 `seekwrap` 顶高 6px、dock 整块变高、歌词区少 6px。
- **按下统一 `scale(.96)`**，不再换底色（换底色会让整块「翻白」）。transform 不参与布局，不会把邻居推走。一条规则挂在 `.tbtn/.pill/.qbtn/.btn/.badge/.lrn/.fab/.modemenu button/.keymenu button/#shiftPanel .tpr button/.pickbtn/.hact/.emptybtn` 上。
  - ⚠️ `.pside .lrn` 原来有自己的 `transition:color,background`，通用规则会把这条 `transition` 整个覆盖掉（颜色切换失去过渡）——要给它的 `transition` 末尾补上 `transform .1s`，两条声明合并，别留两份。
- **徽章改填充式**：`.song .badge` 20px 高 / 圆角 6 / 无描边 / `--accent-soft` 实底；`.lr`（✓会）用 `#E4F1E9` 绿底 + `#2E7D4F` 字。`.pside .lrn`（控制行那颗「学习中/已学会」）同步成 20px + 圆角 6：灰底 `rgba(27,26,23,.05)` / 绿底 `#E4F1E9`。
  - 原来的 10px 字 + 1px 描边 + 4px 圆角，扫一列歌时是一串毛边小框，噪音比信息多；实底块边缘干净，两个徽章并排也有分量。

**D. 浮层质感（`e609eae`）**

- `.modemenu` / `.keymenu`：`rgba(255,255,255,.82)` + `backdrop-filter:blur(16px) saturate(1.8)`，圆角 9→12，边框改 `rgba(27,26,23,.07)`（实色 `--line` 在毛玻璃上偏硬），阴影改成两层（`0 10px 28px .15` + `0 1px 2px .06`）。`bottom` 从 76 抬到 80（工具行 chip 高了 3px，不抬会压住第二行）。
- `.sheet .inner`（所有底部抽屉：粘贴歌词、查词、播放列表、导入、取轴、歌名、封面）：`rgba(251,250,247,.94)` + `blur(20px) saturate(1.6)`，圆角 16→20，上沿加 `inset 0 1px 0 rgba(255,255,255,.9)` 压一条亮边。遮罩从 `.34` 淡到 `.30`。
- 不支持 `backdrop-filter` 的老浏览器退回 82% / 94% 半透明白底，字照样看得清——**别把透明度再往下压**，压到 .7 以下日本語的细笔画就开始跟背后歌词糊在一起。

**无头实测**（`e609eae`）：`.pill` 全部 26px、`.tbtn` 26px、`.btn` 38px、`#shiftPanel` 按钮 34px；390 与 320 宽两行工具行都 `scrollWidth == clientWidth`（不横滑）；浮层 `backgroundColor: rgba(255,255,255,.82)` / `borderRadius:12px`；`#sheet .inner` `rgba(251,250,247,.94)` / `20px 20px 0 0`、按钮 38px。

**顺手改的**：`<title>` → `肥嘟嘟音乐 · 界面美化`（两个标签页好分），控制台那条「看排版 demo」改跳 `./proto-ui.html?demo`。

**还没做**：真机验收。另外 C 没碰 `.pickbtn`（选文件夹那颗 42px 大按钮）和 `.wstabs`（查词抽屉里的标签），它们各在自己的场景里自洽，硬并进三档反而别扭。

**已知风险（只能真机看）**：
1. `#lyrics` 上挂 `mask-image` 会给滚动容器多一层合成，安卓低端机可能掉帧（§5.15 那个「帧数有点低」的老账）。若真机滑不顺，先把 mask 那两行删掉，渐隐另找办法（比如两端盖渐变遮罩层）。
2. `backdrop-filter` 同样吃 GPU：抽屉是整屏 20px 模糊，老机上打开抽屉那一下可能卡半帧。真机觉得卡就把 `.sheet .inner` 的 blur 降到 8px 或直接删掉两行，`.94` 白底本身已经够用。
3. 非当前句的 `.88` 缩放是亚像素渲染，个别机型上细笔画可能略「软」。若真机上觉得糊，把邻句改成 `.92`（视觉 19.3px，比原尺寸大一档，仍比当前句小）或干脆统一 21px 只靠底色区分。

---

## 6. 发版流程（固定）

> **默认只在 `proto.html` 上改**（用户 2026-12-02 明确要求：「先改 proto，我说发布再发布」）。
> 改完跑语法自检 → 提交推送，请用户在 `https://feibi666.github.io/kashicho/proto.html` 上验收。
> **用户明确说「发布」之后**才做 §6.1 同步到 `index.html` 并 bump `SHELL`。
> 只改 proto 不 bump `SHELL`：它不在 `ASSETS` 里（缓存永远不命中，每次都从网络拿），改完立即生效。

1. 改代码（默认改 `proto.html`）
2. 动了 `dict-worker.js` → `index.html` 里的 `?v=N` 加一
3. 动了 `index.html` / `sw.js` → `sw.js` 的 `SHELL` 加一
4. 语法自检（内联脚本要先抽出来）：
   ```powershell
   $p="index.html"; $lines=Get-Content $p -Encoding UTF8
   $s=($lines|Select-String '^<script>$'|Select-Object -Last 1).LineNumber
   $e=($lines|Select-String '^</script>$'|Select-Object -Last 1).LineNumber
   $js=$lines[$s..($e-2)] -join "`n"
   [System.IO.File]::WriteAllText("$env:TEMP\kc.js",$js,(New-Object System.Text.UTF8Encoding($false)))
   node --check "$env:TEMP\kc.js"
   ```
5. 提交（message 用英文，中文会乱码）
6. push **必须挂 Clash**：
   ```
   git -c http.proxy=http://127.0.0.1:7897 -c https.proxy=http://127.0.0.1:7897 push origin main
   ```
7. 等 50–60 秒，抓线上核对。**用 ASCII 标记匹配**（`msSetState('paused')`、`kashicho-shell-v16`），别用中文，PowerShell 会乱码
8. 告诉用户：把主屏图标那个窗口**整个划掉再打开**（或杀掉 Chrome），可能要两次才换到新版

### 6.1 原型 → 正式版同步（用户说「发布」时才做）

业务代码必须**逐字一致**，唯一允许的差异是 envbar。

```powershell
Copy-Item proto.html index.html -Force
```

然后补回三处：① `<title>肥嘟嘟音乐 · 原型</title>` → `<title>肥嘟嘟音乐</title>`；② 删 `#envbar` 那段 CSS（8 行）；③ 删 `<div id="envbar">` 并把 `renderEnv()` 换成只判断 `!env.hasDir` 的版本（照 `675b9ef` 抄）。

验收：`git diff --no-index --stat proto.html index.html` 应只剩环境自检条那点差异——`edd08a0` 当次是 **4 insertions / 32 deletions**（title 1、`#envbar` CSS 块 8、`<div id="envbar">` 1、`renderEnv()` 主体 21，换上正式版注释+toast 4 行）。若数字明显变大，说明业务代码又分叉了，先查清楚再推。

再补三步防漏：① `Select-String -Pattern 'envbar|envCopy|envDemo'` 必须**零命中**（否则有悬空引用）；② 抽内联 `<script>` 跑 `node --check`；③ 抓线上 `index.html` 核对 ASCII 特征串，并确认**不含** `envbar`。最后 bump `SHELL`。

#### 6.1.1 反过来：改了正式版，怎么补原型

原型没跟上时 `git diff --no-index --stat proto.html index.html` 会明显变大（v24→v25 那次是 264/64）。修法是同一套反向操作：

```powershell
Copy-Item index.html proto.html -Force
```

自检条那三处会一起被抹掉，按顺序补回（内容照抄旧 `proto.html` / 本节上面）：

1. `<title>肥嘟嘟音乐</title>` → `<title>肥嘟嘟音乐 · 原型</title>`
2. `#toast.on{opacity:1}` 之后插回 `#envbar` CSS 块（注释 + 8 行）
3. `</header>` 之后、`#pickDir` 之前插回 `<div id="envbar">检测中…</div>`
4. `renderEnv()` 换成完整自检条版本（`#envCopy` / `#envDemo` / 降级提示，照 `675b9ef`）

验收同样是 **4/32**（1 title + 10 CSS + 1 div + `renderEnv` 主体换回 32 行）。**proto.html 不在 `ASSETS` 里**，所以只动它**不用 bump `SHELL`**；但 §5.9 之后所有 `.html` 走网络优先，改完照样立刻生效。

### 6.2 两个 PowerShell 假失败

- `git push` 把进度写 stderr，PS 5.1 当 `NativeCommandError`，红字 + 退出码 1，但**实际成功**。以 `git ls-remote --heads origin main` 的 hash 为准
- 同理 `Get-Content` 输出中文会乱码，核对线上用 ASCII 特征串
- **Clash 没开时 `-c http.proxy=…:7897` 会直接 `Failed to connect … over proxy`**。2026-12-05 遇到过一次：先 `Test-NetConnection 127.0.0.1 -Port 7897` 确认端口死没死，直连能通就改用 `git -c http.proxy= -c https.proxy= push origin main`（把代理显式清空，别只删参数——环境变量里可能还留着）

---

## 7. 已知坑（别再重复调查）

| 现象 | 真因 |
|---|---|
| 组合词里的假名也被标音（`立ち尽く` 整体标 `たちつく`） | 旧 `rubyWrap` 只剥首尾送假名，汉字之间夹的假名跟着整词进了 ruby。`493d00c` 改为按汉字段切读音、拿假名当锚点，对不齐退回整词标 |
| 新歌一开居中就失效：高亮一路往下、跑出屏幕，得手动点「回到当前句」 | 旧判定「距上次程序滚动 >700ms 即用户滑动」，但切歌回顶本身就是平滑动画、时间戳还停在上一次，第一个 scroll 事件就把 `follow` 关了。`f651943` 改为 `progScrolling` 标志 + `scrollend` 收尾，回顶走 `jumpTop()` 也挡一下 |
| 听歌两三分钟屏幕自己黑 | 纯音频不会阻止息屏（只有视频会）。`f651943` 加了 Screen Wake Lock：播放申请、暂停释放、回前台重取 |
| 卡在「正在准备注音词典」 | 词典从 jsdelivr 直连 17MB 下不完（早期）；现为本地 + SW 代理 |
| 「此页面没有响应」 | 主线程构建 17MB 词典，已移入 Worker |
| Worker 一个日志都不报，45 秒判卡死 | SW 吐了旧版 Worker 脚本，URL 没版本参数 |
| 12 个 `GET dict/*.dat.gz 404`，地址里站点域名后跟着 `fastly.jsdelivr.net` | kuromoji 的 `path.join` 压斜杠（§5.1） |
| `rubyWrap` 给纯假名注音（`する[する]`） | 已加汉字检查 |
| 切歌过早 `revokeObjectURL` 导致新歌无声 | 已改为延迟 5 秒回收 |
| `一人` 被拆成 `一(いち)人(にん)` | 读音例外表 + 词元合并 |
| 首屏 `await DB.get('dict')` 卡死 | 改后台加载 + 2.5s 超时 |
| 无头浏览器里 Worker 永远不返回 | virtual-time 不推进 Worker 的网络请求，**不是 bug**，别用它验证 Worker |
| 无头量窄屏尺寸不准 | `--window-size` 受 DPI 影响且最小约 500px，实测 `clientWidth` 跑到 754，截出来是**裁切**不是溢出。可靠做法：外层页放 `<iframe width=390>` |
| 拿不到 `lines` / `wsIdx` | 顶层 `let` 不挂 `window`，`iframe.contentWindow.lines` 是 undefined。要在 iframe 里**注入 script** 才同 realm |
| 人工注音按词形全局存 → 换歌读音串 | 已改存 `rec.read`，按歌隔离（§4） |
| 查词面板开着切歌，接着点词写到新歌上 | `openSong()` 里清 `wsIdx`/`wsPick` 并关面板 |
| 改了页面但手机还是旧版 | 旧 SW 缓存优先 + `./` 被 precache + Pages 给 HTML/sw.js 都发 `max-age=600`，划窗口重开七八次也没用（§5.9）。先开 `?任意参数` 判断是不是缓存问题 |
| 勾「同时套用到其他歌」有的歌没变 | 按设计：只写进「歌词里确实出现该词形」的歌，且已有不同读音的不覆盖 |
| 锁屏 / 通知栏没有媒体卡片 | 代码要齐：`metadata`（artwork 必须**绝对 URL**）、`prev/nexttrack`、`setPositionState`、`playbackState`。齐了还没有 → 查系统（§9） |
| 卡片出来一会儿又消失 | ① 切歌设了 `playbackState='none'`（主动撤卡）；② 系统「固定媒体播放器」没开；③ Chrome 电池是「优化」，锁屏后后台被冻结 |
| 歌单里看不到收听时长 / 刚点的「已学会」 | `#back` 原来只切页面不重画，列表还是进播放页那一刻的 DOM。`d559523` 起在 `#back` 里 `flushStats()` + `renderList()`。**凡是在播放页改的东西（时长、标记）都得靠这次重画带到列表**，以后加类似状态别忘了 |
| 听了半分钟还是「总0m」 | 早期 `statText` 只到分钟。`d559523` 起不足 1 分钟显示 `总7s` |
| 单曲循环重开后歌词高亮停在最后一句，得手动点 | `ended` 只把 `currentTime` 拉回 0，没碰歌词状态。`f0c74e2` 起走 `restartSong()`：高亮回第一句 + `jumpTop()` + `follow = true` + `startTick()` |
| 前奏里一行高亮都没有 | `syncCur` 会算出 `idx = -1`。`f0c74e2` 起 clamp 到 0，前奏停在第 1 句 |
| 长距离回顶后跟随被关掉（高亮往下走、视口不动） | 程序滚动期间 `progScrolling` 被提前清掉，后续 scroll 就被当成手指滑动。现在动画期间 `endProgScroll()` 直接 `return`，收尾还延后一帧（§5.15） |
| 切下一句时滚动「一卡一卡」 | 原生 `behavior:'smooth'` 的时长缓动不可控，iOS 还是主线程插值；外加每帧重写 `#pTime` 的 `textContent` 抢布局。已改 rAF 自绘 + 90 帧上限（§5.15） |
| 拿歌曲 id 去镜像换封面，图全是 404 | `types=pic` 的 `id` 参数要的是**图片 id**，喂歌曲 id 它不查库、直接拼成 `.../<歌曲id>.jpg` 返回（`1822869564.jpg` 实测 404）。要么先 `types=search` 按歌名搜、**按 id 对上那条**再取它的 `pic_id`，要么用官方 `api/song/detail` 拿 `album.picUrl`（但那个不返 CORS 头、也不认 `callback`，静态页读不到） |
| 封面解析出来是偏移的乱码（flac） | `p += rd()` 这种复合赋值会**先读 p 的旧值**再算右值，rd 自己走的 4 字节白丢了。要写成 `const n = rd(); p += n;` |
| 无头截图量 390px 尺寸不对 | 除了 `--window-size` 不可靠（§8.3），**无头 Edge 里 `?demo` 也常常没跑到**：`/json/list` 里第一个 page 不一定是你的页。可靠做法是 CDP 连上任意 page target → `Page.navigate` 到目标 URL → `Emulation.setDeviceMetricsOverride(390×844, dsf 2, mobile)` |
| 1px 虚线框在真机上连成实线 | `border-style:dashed` 的段长/间距由浏览器写死（≈3px/3px），CSS 无参数可调，2x/3x 屏上糊成一条。改 SVG `stroke-dasharray`，见 §5.22。**`dotted`/`double` 同理，别再靠 `border-style` 做线型** |

---

## 8. 验证手段

### 8.1 本地跑

```powershell
cd "G:\WorkBuddy work\2026-11-26-19-46-28\kashicho"
python -m http.server 8765 --bind 127.0.0.1
```

打开 `http://127.0.0.1:8765/?demo`。`file://` 不行——Service Worker 要求 http。

### 8.2 原型专用调试入口

- `?demo`：无音频看排版
- `?demo&noengine`：不走分词引擎，注音写死（无头环境 Worker 起不来时用）
- `&w390`：把播放页套进 390px 的框，桌面上看真机换行

### 8.3 无头验证（只适合主线程路径）

```powershell
msedge --headless=new --disable-gpu --no-sandbox --virtual-time-budget=150000 `
  --user-data-dir=$env:TEMP\kc-test --dump-dom "http://127.0.0.1:8765/?demo&v=x"
```

更靠谱的方式是用 CDP 直连（Node 22 自带 `WebSocket`）：起 Edge 带 `--remote-debugging-port`，`Runtime.enable` 挂 `exceptionThrown` 收 JS 异常，`Runtime.evaluate` 读状态。这套跑过多次，比 `--dump-dom` 能看到真错误。

### 8.4 只能用户自己验的

文件夹授权、锁屏 / 通知栏表现、后台续播、单句循环接缝、重开续接位置。

---

## 9. 媒体通知：代码做完了，剩下的在系统侧

安卓的媒体卡片由 Chrome 生成，依据两件事：**audio 真的在出声**、**mediaSession 上有东西**。代码侧已齐（`msBind()` 一带）：

- `metadata`：`title` / `artist` / `album` / `artwork`（**绝对 URL**，`new URL('.', location.href)` 拼）
- action handlers：`play` / `pause` / `stop` / `previoustrack` / `nexttrack` / `seekbackward` / `seekforward` / `seekto`
- `setPositionState`：`updProgress()` 里节流 1 秒
- `playbackState`：`play`→`playing`、`pause`→`paused`、切歌→`paused`（**不是 `none`**）
- 后台保活：2 秒 `setInterval`，`document.hidden && !au.paused` 时顶回 `playing` 并同步位置（rAF 进后台会停摆）
- 回到前台重设一遍 `metadata` + 状态 + 位置

**用户必须自己开的四项**：

| 设置 | 位置 | 为什么 |
|---|---|---|
| 固定媒体播放器（Pin media player） | 设置 → 声音与振动 → 媒体 | 关着时一暂停系统就收走控件 |
| 电池 → 无限制 | 设置 → 应用 → Chrome → 电池 | 默认「优化」会在锁屏后冻结后台标签页 |
| 通知权限 + 锁屏显示通知 | 设置 → 应用 → Chrome → 通知 | 被禁则卡片不出现 |
| 自启动 / 锁定后台 | 国产 ROM 的额外项 | 防进程回收 |

**平台天花板**：PWA 没有前台服务（Foreground Service），做不到原生音乐 App 那种绝对常驻。四项都开了仍偶尔掉属能力边界，彻底解决只能 Capacitor 加壳 + 原生前台服务。

### 9.1 屏幕常亮（`f651943` 起，已上线）

纯音频播放**不会**阻止系统息屏（只有视频会），所以看歌词看到两三分钟屏就黑了。`wakeAcquire()` / `wakeRelease()` 用 Screen Wake Lock 兜住：

- `play` → 申请 `navigator.wakeLock.request('screen')`；`pause` → 释放
- 页面被切后台时浏览器会**自动释放**锁（规范行为），回前台且仍在播时重取一次
- 申请失败（省电模式、电量过低、不支持）静默降级，不影响播放
- ⚠️ 挡不住用户按电源键主动锁屏；锁屏后继续听靠的是上面的媒体会话 + 系统四项设置

---

## 10. 网易云 `.ncm` 解码器

用户的歌来自手机网易云直下，路径 `/storage/emulated/0/Download/netease/cloudmusic/Music/`，文件名形如 `大原ゆい子-旅人の唄.ncm`。公共 Download 目录 Chrome 的目录选择器够得着（`Android/data/` 里的够不着）。

**格式依据**：`taurusxin/ncmdump` v1.5.1 的 `src/ncmcrypt.cpp` + `src/utils/aes.cpp`。**不要凭记忆改，任何字段都回去对源码。**

结构：

1. 头 8 字节 magic `CTENFDAM`，再跳 2 字节
2. u32 LE 密钥长度 → 密钥区每字节 `^0x64` → AES-128-ECB 解密（key `hzHRAmso5kInbaxW`），去 PKCS7
3. 明文前 17 字节是 `neteasecloudmusic`，**从第 17 字节起**才是 RC4 初始 key
4. u32 LE 元数据长度 → 每字节 `^0x63` → 去掉前 22 字节（`163 key(Don't modify):`）→ base64 → AES-128-ECB（key `#14ljk_!\]&0U<('`）→ 去掉前 6 字节（`music:`）→ JSON
5. 跳 5 字节（CRC32 4 + 版本 1）→ u32 封面帧长 → u32 封面长 → 封面数据 → 跳到 `封面起点 + 封面帧长`
6. 剩下全是音频，逐字节 XOR

两个实现要点：

- Web Crypto 不支持 ECB，AES 必须自己写。**S-box 用 GF(2⁸) 求逆 + 仿射变换现算**，别手抄 256 字节表（抄错一个字全盘失败）。改完必须用 `crypto.createDecipheriv('aes-128-ecb')` 随机对拍
- 音频密钥流只跟 `i mod 256` 有关，预计算 256 字节再 `audio[i] ^= ks[i & 255]`，10MB 约 0.1s

**验证**（仓库自带 `test/test.ncm`，474KB）：解码后应以 `fLaC` 或 `ID3` 开头；解析 FLAC 的 STREAMINFO 应得 44100Hz / 2ch / 16bit / 176400 采样 = 4.00s，元数据「贝贝 / 李荣浩 / 耳朵」。

**失败时**：抛「不是 ncm 文件」或「解出来后不是已知音频格式」，页面直接显示原因，不静默。

---

## 11. 网易云时间轴与译文

**数据在哪**：`https://music.163.com/api/song/lyric?id=X&lv=-1&kv=-1&tv=-1` 返回 `{lrc, klyric, tlyric, transUser, lyricUser}`，`tlyric.lyric` 就是带时间戳的中文译文，**时间戳与 `lrc` 完全一致**，按时间直接配对，不需要对齐算法。

**为什么不能直接用**（2026-11-27 逐条实测，别再试）：

| 接口 | 有译文 | 认 `callback` | 发 CORS 头 |
|---|---|---|---|
| `/api/song/media?id=` | ✗ 只有原文 | ✓ | ✗ |
| `/api/song/lyric?id=&lv=-1&kv=-1&tv=-1` | ✓ | ✗ | ✗ |

`callback` / `jsoncallback` / `cb` / `format=jsonp` / `jsonp` / `jsonpCallback` 全试过，`/api/song/lyric` 一律原样返回 JSON。纯静态页两头堵：没有 JSONP 也没有 CORS。

**GitHub 也当不了中转**：Pages 是纯静态没有服务端；Actions 触发要 PAT，公开页塞不了 token；「Actions 定时预抓 → 提交 JSON → 页面从 raw 读」是预缓存，不能点一下就要。公共 CORS 中转同时段实测全挂（allorigins 522、codetabs 522、corsproxy 401、cors.lol 429 等）。

**现在的做法**——公开镜像，零部署：

```
https://music-api.gdstudio.xyz/api.php?types=lyric&source=netease&id=<歌曲id>
→ { lyric: "...", tlyric: "...", from: "..." }
```

- 带 `ACAO:*`，国内可直连（实测 1.2–3.0 秒）
- `lyric` + `tlyric` 一次拿齐，`fetchNetAll()` 一个请求
- 镜像不通时退回官方 `/api/song/media` 的 JSONP，**只有轴没有译文**，功能不中断
- 译文只补 `zh` 为空的句子（`fillZh`），手写译文永不被覆盖
- 常量 `MIRROR_API` 是唯一外部依赖（第三方，随时可能挂）。挂了按序处理：① 换同类镜像；② 退回官方 JSONP；③ 自建 Worker 中转（代码在 git 历史 `e16e425` 的 `relay-worker.js`）

**已知数据问题**：网易云译文偶有跨行错位（例 `旅人の唄` id 2692705089，31.82s 的「満ち足りぬ 心に」对到「满溢而出的清泉」），是译者拆长句造成，官方 App 同样如此，**不是 bug，别修**。

---

## 12. 用户偏好（影响沟通方式）

- **结论先行**、表格化、篇幅受控；要能直接执行，不要长篇原理
- **不愿为小功能装第三方软件**，也不接受「用前要先手动开某个程序」
- 优先用助手自身能力，别急着找外部工具
- 担心过度依赖单一 AI / 云服务，方案要考虑数据留在本地
- 技术底子硬（自己部署 SillyTavern、调 mpv 补帧、配 LADA），可以直接上硬核内容，但要给他「放大器」而不是替他做决定
- **技术参数绝不凭记忆写**——快捷键、API、字段必须回权威来源核对。他被错误的文档坑过
- 习惯先出原型、真机验证，再决定是否发布；改视觉位置时经常返工（释义从词上改到词下，「译」从「轴」右边改到「音」左边），先照做再讨论

---

## 13. 换机 / 换手机

### 13.1 换电脑

代码全在 GitHub，规模 32MB，无需备份。**新机 clone 下来这份文档就在仓库里**（`HANDOVER.md`）。

```powershell
git clone https://github.com/feibi666/kashicho.git "G:\WorkBuddy work\kashicho"

git config --global user.name  "feibi666"
git config --global user.email "1297517237@qq.com"
git config --global credential.helper manager
git config --global core.autocrlf false   # 这条别省
```

`core.autocrlf false` 必须设：旧仓文件是纯 LF，被设成 `true` 会检成 CRLF，diff 变脏。

新机需要：**Git**（建议 `I:\Git`）、**静态服务器**（Python 3 或任意）。Node 可以不装，WorkBuddy 自带一份。

首次 push 会弹 GitHub 授权，之后永久记住。

本地预览：

```powershell
cd "G:\WorkBuddy work\kashicho"
python -m http.server 8765 --bind 127.0.0.1
```

### 13.2 换手机

| 项 | 结果 |
|---|---|
| 代码 / 线上 | 不受影响，同一 URL 打开就是新版 |
| 歌词、注音、释义 | **全丢**（存在旧机 IndexedDB）。**先用「备份」导出 JSON** |
| 音乐文件夹授权 | 重新授权一次 |
| 播放位置、上次那首 | 重置 |

新机装好后用「恢复」导入备份：歌词、释义、读音都能回来；同名歌会问「覆盖 / 跳过」。

---

## 14. 已知限制与可选方向

**限制（都是既定取舍，不是 bug）**

- 无假名的纯汉字日文行会被当成译文行（如「東京」）。要分清只能靠时间轴
- 倍速只有 `1×` / `0.75×` 两档
- 歌词只存本机 IndexedDB，靠备份/恢复手工迁移
- 文件夹授权不跨会话，每次重开要点一次「允许」
- PWA 无法常驻媒体通知（§9）
- 网易云译文依赖第三方镜像，可能失效
- 封面存在 IndexedDB 的 `cover:<文件名>`（Blob 或图片 URL）。**备份会带封面**（打包时压到 512 转 dataURL，每张约 40–90KB，实测 2MB 原图压到 4.7KB）；从文件里抠的也会一起打包，压得动的都不大

**如果以后还要做**（按性价比排序）

1. **双 audio 元素热切换** —— 消除切歌那几秒卡片闪断。改动涉及事件绑定整体结构，中等风险
2. **0.5× 倍速**、倍速记忆
3. **歌词导出为 `.lrc`**（带假名/译文的扩展格式），方便导入其他播放器
4. **Capacitor 加壳 + 原生前台服务** —— 只有这个能根治媒体通知常驻，工程量大

### 界面美化：YesPlayMusic 参数提炼（A+B 已落地在 `proto-ui.html`）

用户 2026-12-10 说「现在的界面有点朴素，想美化」，并选了参考 **YesPlayMusic**。

**看过的两个项目，结论先说**

- `YUCLing/open-orpheus`（MIT）：**没有可借鉴的美化内容**。它是网易云官方网页客户端的 Electron 外壳，全局样式就是 shadcn-svelte 默认主题，好看的部分来自网易云皮肤图片。不用再读。
- `qier222/YesPlayMusic`：**有价值，但只提参数不抄代码**。它主线已改成 Flutter（Dart）重写版，**许可证 GPL-3.0**，代码结构不能进我们的 MIT 项目。读过的文件：`lib/theme.dart`、`lib/ui/tags.dart`、`lib/ui/buttons.dart`、`lib/pages/lyrics_geometry.dart`（约 30KB ≈ 8k token）。

**可搬的参数（7 条）**

1. **调色板按角色分层**：`ground`/`surface`/`raised`(按钮、输入框)/`hover`/`line`/`ink`/`muted`/`faint`/`floating`(浮层)/`accent`。我们现在只有 bg/fg/muted/faint/line/surf —— **缺「浮层面」和「按钮面」两层**，所以工具行、选段面板、菜单全堆在同一平面上，出不了层次。
2. **主色只作强调**：正文永远是 `ink`。我们的 `#185FA5` 现在被用在徽章、注音、按钮、高亮四处，**用得太散**。
3. **半透明层按底色解方程**（`glass()`）：算出让叠加结果恰好等于目标色的最小透明度。我们的 `--surf`/`#F0EDE5` 是写死实色，将来若上封面背景会显脏。
4. **按钮三档**：48/40/32 高，字号 18/18/13，左右内边距 20/20/16；按下 `scale(0.95)`、120ms。我们只有 `:active{opacity}`，手感差一截。
5. **徽章 / 标签两套规范**：Badge 高 20、圆角 6、内边距 6、字号 11、字重 600；Tag 高 28 胶囊、墨色 8% 底。我们的徽章 10px / 圆角 4 / 1px 描边 —— **偏小偏硬，而且用描边不用填充**。
6. **歌词靠字号差建立主次（最关键）**：当前句 40pt，其余 ×0.55（≈22pt），译文 18pt 再 ×0.8，行距 34；**所有行都按 40pt 排版、只是绘制时缩放**，所以换行不重排。我们正好相反：全部 18.5px 等大，只用一块浅蓝底表示当前句 —— **这就是「朴素」的根本原因：只有颜色差，没有尺度差**。
7. **中文/日文小字重封顶 600**：iOS 苹方最粗只到 Semibold，请求 700 会伪粗，13–16pt 汉字糊成一团。

**四档落地方案（按性价比）· 进度**：**A ✅ B ✅ C ✅ D ✅**（`5cdc08e` → `e609eae` → `340a2ed`，在 `proto-ui.html`）

- **A ✅ 歌词主次**（`5cdc08e`，`e609eae` / `340a2ed` 两轮修正）：当前句 **21px / 500** 满墨；邻句 **视觉 18.5px / 400 / `--fg`**（`transform:scale(.88)`，因为布局仍按 21px，所以折行点不变）、**不缩小、不转灰、不加粗**—— 用户原话「学歌需要提前看到下一句歌词」。上下 24px 渐隐保留。**实现上不是改 `font-size`，是「所有行按 21px 排版 + `transform` 收尺度」**，理由见 §5.23。
- **B ✅ 歌单行**（`5cdc08e`）：44px 封面缩略图（只读库里 `cover:`，没有就用歌名首字 + 哈希色占位块）、按下叠 6% 墨色、分隔线改成从文字左缘内缩短线。
- **C ✅ 按钮/徽章统一**（`e609eae`）：三档高度 26 / 34 / 38 + 按下统一 `scale(.96)` + 徽章改 20px 高 / 圆角 6 / 填充式（无描边）。320 宽工具行实测不横滑。
- **D ✅ 浮层质感**（`e609eae`）：模式菜单 / 音调菜单 / 所有底部抽屉改半透明 + `backdrop-filter` 模糊，菜单圆角 12、抽屉 20。

**下一步**：等用户真机验收这一屏（重点看三条：滑动是否掉帧、邻句 `.88` 是否发软、抽屉打开那一下是否卡）。满意 → 把 `proto-ui.html` 的 diff 并回 `proto.html`，按 §6.1 发版并 bump `SHELL v39`。

**副本实验策略（用户 2026-12-10 明确要求）**

> 「可以不改当前这一版吗？另外复制一份来修改」

- 复制 `proto.html` → **`proto-ui.html`**，改动只落新文件。`proto.html`、`index.html`、`sw.js` 的 `SHELL`（现 v38）全部不动。
- 线上地址 `https://feibi666.github.io/kashicho/proto-ui.html`，与 proto 同目录并列，真机可来回切着比。不满意直接删文件，零成本。
- 定稿后再把 diff 合并回 `proto.html`，走原发版流程。**别直接在 proto-ui 上发版。**
- **耦合点一（必须是共享的）**：同源同库名 `kashicho` → 两个页面共用歌单、词典、设置、`key:<歌名>`。好处是不用重新导歌；代价是一边改坏词典另一边也坏。**决定：先共享，不隔离。**
- **耦合点二（已确认）**：SW 作用域覆盖整个 `/kashicho/`，`proto-ui.html` 也在内。`sw.js` 只对 `scopePath` / `scopeBase` / `scopePath + 'index.html'` 走缓存优先，其余 `.html`（proto、proto-ui）一律 `no-cache` 回源且**不写缓存**（§5.14 `bfaf8c5`）→ **改完 proto-ui 刷新就是新版，不需要 bump `SHELL`**，也不会污染正式版缓存。

**已做**：A + B + C + D（`5cdc08e` / `e609eae` / `340a2ed`）→ 线上 `https://feibi666.github.io/kashicho/proto-ui.html`。

---

## 15. 版本编年（找回归点时用）

| 提交 | 事 |
|---|---|
| `3e82602` | 基线：PWA 上线、注音引擎本地化、Worker、SW 词典代理（`SHELL v13`） |
| `c1e07be` → `9abb8f1` | 原型阶段：下沉控制区、居中跟随、译开关、生词释义、ncm 解码、递归扫盘、查词三 tab |
| `ed748b3` | 释义移到词下、译左移、ncm、递归 |
| `c57023f` | 网易云改走 gdstudio 镜像（此前 CF Worker 中转方案作废） |
| `c796836` | 人工读音改按歌存（`rec.read`），旧全局键转 `read_legacy` |
| `675b9ef` | 原型转正为 `index.html` + 「同时套用到其他歌」勾选（`SHELL v14`） |
| `022e0b2` | 媒体会话补齐（artwork/prev-next/positionState）+ 备份导入导出（`SHELL v15`） |
| `26d4287` | 切歌不再设 `playbackState='none'`、后台位置保活（`SHELL v16`） |
| `f651943` | 居中跟随改 `progScrolling` + `scrollend` 判定（修切歌后不回正）、加 Screen Wake Lock 屏幕常亮（`SHELL v17`） |
| `493d00c` | 混合词只给汉字标音（`立[た]ち尽[つ]くす`），夹在汉字间的假名不再被标（`SHELL v18`） |
| `f6f2db8` | 释义词范围加棕色虚线下划线，范围=整个词（含假名），释义小字居中在下方；`body.nogloss` 时线一起隐藏（`SHELL v19`） |
| `3d406c0` | 范围线改用 `::after` 单线（v19 的 border 在 ruby inline 盒上画成两条、且太淡看不见），2px dotted 深棕、释义下移让位（`SHELL v20`） |
| `c35cd33` | 释义改挂字典形 `basic_form`，渲染时吸收活用尾巴（助动词/て/で）成一整块；卡片补「＝原形」提示；demo 加一句 `立ち尽くした` 做回归样例（`SHELL v21`） |
| `6c673f6` | 吸收尾巴前先判「是不是活用形」(`surface !== basic_form`)，修「ぴったりだ」被划成一整块；demo 加用户报的那句 `"宝物"がぴったりだね`（`SHELL v22`） |
| `edd08a0` | **正式版上线**：v17–v22 全部同步进 `index.html`（同步前验收 `git diff --no-index --stat` 只剩 4/32，即仅环境自检条差异）（`SHELL v23`） |
| `45bc83e` | 修「正式版改完怎么都不生效」：`sw.js` 导航请求改网络优先 + `cache:'reload'`、precache 逐条绕 HTTP 缓存、注册加 `updateViaCache:'none'` 与主动 `update()`、新增 `?flush` 自救入口（`SHELL v24`） |
| `2853107` | 释义改两层（`rec.gloss` 本歌为默认，勾「适用全部歌曲」才进全局表）、歌词 18.5px + 行高改 px 保持行距、译文 14px、歌单/播放页加「已学会」标记、每首累计收听时长（`总3h12m`，只记时长不记次数）（`SHELL v25`） |
| `c4000f3` | v25 回同步进 `proto.html`（此前只在正式版做），差异回到只剩环境自检条的 4/32；`proto.html` 不在 `ASSETS`，未 bump `SHELL` |
| `d559523` | 修「歌单不显示收听时长」：`#back` 补 `flushStats()` + `renderList()`（此前返回不重画，整份列表是进播放页那一刻的 DOM）；`statText` 不足 1 分钟改为 `总7s`（原 `总0m` 看着像没统计）（`SHELL v26`） |
| `204b17b` | 播放列表抽屉也显示每首累计时长：`renderQueue()` 副标题行改成「歌手 + 右端 `总Xm`」，与歌单同一套 `.aa` / `.ms` 结构；歌手那行改成常驻，没有歌手时高度也不再跳（`SHELL v27`） |
| `f0c74e2` | 歌名栏改成 `歌名–歌手（出处）`：点播放页标题弹 `#nameSheet` 三个输入框，存 `meta`；`nameLine()` / `nameSub()` 统一拼接，歌单、播放列表、锁屏（`album` 取出处）一起刷新；没手填时 ncm 自带 `musicName` 才生效。单曲循环改走 `restartSong()`（高亮回第一句 + 回顶 + 跟随重开），`syncCur` 前奏 clamp 到第 1 句，`centerCur` 滚动保护改按距离给时长（`SHELL v28`） |
| `3110e73` | 播放页标题挤不下：已学会徽章从 `.npinfo` 移出，与控制行右端时长合成 `.pside` 一列（徽章上、时长下，绝对定位不干扰播放键居中）；`.npinfo .tt` 改 `-webkit-line-clamp:2`，长标题换两行不再省略；徽章两态常驻，未标记显示 `学习中`（原来的灰），标记后 `✓ 已学会`（绿）（`SHELL v29`） |
| `fda8287` | 控制行加封面：`#pCover` 绝对定位在「‹」和 ⏮ 之间（390px 下 65–107，42×42、圆角 6），不占 flex 流所以播放键不倒。封面三条来源：ncm 解密时 `ncmDecode` 已经切好的 `r.cover`、mp3 的 ID3v2 `APIC`、flac 的 `PICTURE`、m4a/aac 的 `covr`（`coverFromFile`）；取不到显示音符占位，点它弹 `#coverSheet` 贴网易云链接兜底。缓存存 `cover:<文件名>`（Blob 或 URL），备份不含封面。**未 bump `SHELL`**（只改 proto） |
| `f83d141` | 面板不再抢焦点：`#coverSheet` / `#nameSheet` / `#sheet` / 点词后的释义·注音输入框都去掉 `focus()`（原来一开面板就弹键盘、把内容顶上去）。`#coverSheet` 内加 `#cvBig` 1:1 大图预览（底部那颗只有 42px 看不清），打开时照当前封面、没封面显示占位文字；`paintCover` 里挂钩：面板开着时换封面大图同步刷新。「取封面」成功后不再关面板，就地看大图确认（状态行提示点「取消」关闭）。**未 bump `SHELL`**（只改 proto） |
| `e8abeaf` | 大图放大到 300px：`width:min(300px,80vw,44vh)` + `aspect-ratio:1/1`，窄屏按 80vw、矮屏按 44vh 兜底，保证按钮不会被挤出面板（390×844 下实测 300、面板高 534；390×700 仍是 300）。**未 bump `SHELL`**（只改 proto） |
| `478d8fc` | **正式版上线**：`fda8287` / `f83d141` / `e8abeaf` 三次 proto 改动全部同步进 `index.html`（控制行封面、面板去 5 处 `focus()`、300px 大图预览）。同步按 §6.1 反向剥离自检条，验收 `git diff --no-index --stat proto.html index.html` = **4/32**，`envbar|envCopy|envDemo` 零命中（`SHELL v30`） |
| `a36441f` | **同句断句联动**（已由 `8bfdf09` 发布）：副歌重复的句子一字不差，而 `rec.seg` 按行号存，改第一遍等于每遍都要手改。改成按「这句文字」（`dispOf()` 显示串）认身份：`sameLinesOf()` 找同句，`segToggle()` 写给每一处并逐行重画，`#segAuto` 一并清掉（只删当前行会被兄弟行喂回来），`segOverride()` 读时借同句的证据 → 老记录无需迁移。面板状态行显示「同句共 N 处，一起改」。demo 曲加了一段重复副歌供验收。详见 §5.11 |
| `896cbb6` | **相册选图当封面**（已由 `8bfdf09` 发布）：封面面板加「从相册选图」+ 隐藏 `input[type=file]`，`coverFromImage()` 认 EXIF 方向、居中裁正方形、缩到 512×512 JPEG q0.86（40–90KB）存 `cover:<名>.b`；选完不关面板，大图就地确认。顺带修数据丢失：`loadCover()` 以前先写 ncm 自带封面再读库，等于每次打开都把用户换的封面冲掉，改成**先读库**再退文件。清掉封面不再关面板，并说明重开会读回文件自带的。详见 §5.12 |
| `e2211de` | **封面进备份**（已由 `8bfdf09` 发布）：包格式 `ver:2` 加 `covers`，blob 转 dataURL；打包时把非 `me` 的图压到 512（实测 1600×1200/2MB → 4.7KB），压完 >700KB 的不带。导入跟歌词走（跳过同名不动本机封面），恢复写 `{b, me:1}`；老包无 `covers` 照常导入；导入提示和导出 toast 都报封面数。导出加 mask（打包要一会儿）。详见 §5.12 |
| `91b6bef` | **断句 tab**（已由 `8bfdf09` 发布）：词面板最左加第 4 个 tab，句子铺成「一字一间隙」，点一下切开、再点合回；存 `rec.seg[行号]` 词串（`join` 自校验），歌词渲染 / 查词 / 注音 / 释义范围四处共用同一份切法；顺手修掉切 tab 太快时旧渲染盖掉新内容的竞态（`wsGen`）。详见 §5.11 |
| `480ccbf` | 断句的间隙热区加宽：间隙要看着窄（词内几乎贴着），但 6px 宽的按钮手指点不中，用不占布局的 `::before` 把点击区撑到 14px。实测 `elementFromPoint` 在中心 ±6px 仍命中 |
| `8bfdf09` | **正式版上线**：`91b6bef` / `480ccbf` / `a36441f` / `896cbb6` / `e2211de` 五次 proto 改动全部同步进 `index.html`（断句 tab + 同句联动 + 相册选封面 + 封面进备份）。按 §6.1 反向剥离自检条，验收 `git diff --no-index --stat proto.html index.html` = **4/32**，`envbar|envCopy|envDemo` 零命中；正式版页（无查询串）冒烟：11 行 demo 渲染、tab 顺序 `seg,copy,read,gloss`、点间隙 7→8 个词并写 `rec.seg`、还原后清空、`buildBackup()` 返回 `ver 2` 带 `covers`、零异常（`SHELL v31`） |
| `8afa84c` | **改名 + 换图标**（`SHELL v32`）：`歌詞帳` → **肥嘟嘟日语歌**（manifest / `<title>` / `#list h1` / 备份报错文案 / MediaSession 兜底字段 / 新增 `apple-mobile-web-app-title`）；标识符一律未动（库名、`BAK_APP`、缓存前缀、`start_url`/`scope`/`id`）。图标 1254 WebP → PNG 512/192/180（Pillow LANCZOS），**不发 WebP**（iOS apple-touch-icon 只认 PNG）；满幅图兼作 `maskable`。加窄屏规则 `@media (max-width:379px){#list h1 span{display:none}}`，390 单行、360/320 只留标题不折行。详见 §5.13 |
| `d6d6c3d` | **启动改成缓存优先**（`SHELL v33`）：用户反馈「打开先闪几秒 App 图标」。那不是我们画的，是安卓给已安装 PWA 盖的系统启动页（图标 + `background_color`），**一直盖到页面画出第一帧**；而 `sw.js` 导航当时是「网络优先 + `cache:'reload'`」，每次启动重下 174KB HTML，国内线路就是几秒。改成缓存优先 + 后台 `cache:'no-cache'` 校验（`'./'` 与 `'./index.html'` 两个键都写、`put` await 在链里）。线上实测 `transferSize=0`、TTFB 3–8ms、DCL 13–17ms（改前 99–230ms / 999–1549ms）；断网仍可开。代价：没 bump `SHELL` 就改 HTML 时新内容下一次启动才生效。详见 §5.14 |
| `bfaf8c5` | **堵住缓存污染**（`SHELL v34`）：v33 的缓存优先分支按 `.html` 匹配，`proto.html` 同在一个 scope 里 → 打开原型页会把**原型内容写进** `'./index.html'` 和 `'./'`，之后从主屏打开看到的是带自检条的原型页。改成用 `self.registration.scope` 判定，只认 `scopePath` / `scopeBase` / `scopePath + 'index.html'`，其余 `.html` 走 `no-cache` 回源且不写缓存（proto 仍即时生效）。实测开过 proto 后缓存字节数不变、`envbar` 仍为 false，正式版 TTFB 6ms、`transferSize=0`、零异常 |
| `08e6cde` | **切句居中改 rAF 自绘**（只改 proto）：原生 `scrollTo({behavior:'smooth'})` 的时长缓动不可控，一行 64px 被压成很短一段，iOS 上还是主线程插值，观感「跳着走」；外加每帧重写 `#pTime` 造成布局失效。改成 rAF 逐帧写 `scrollTop`（时长 `min(520, 180+dist*0.5)`、ease-out cubic、累加节拍限帧）。最大的坑：`scrollend` 在**每次**写 `scrollTop` 后都触发，一调 `endProgScroll()` 就把 `progScrolling` 清了，下一帧 scroll 事件被当用户滑动 → 跟随被静默关掉。详见 §5.15 |
| `9282e6c` | 限帧上限 90 → **120**（只改 proto）：手机是自动刷新率，90 会白压 120Hz 屏。丢帧容差同时放宽到**半帧**，否则屏幕正好 120Hz 时帧间隔≈预算，几毫秒抖动就白丢一帧、多一次 16ms 停顿。实测 90 上限 84fps、120 上限 111–124fps（无头 143Hz 虚拟时钟） |
| `3a1237a` | **逐句打点 → 整首平移**（只改 proto）：打点太费手且必然慢半拍（旧代码靠 `TAP_LAG=0.18` 补），而偏差通常整首一致。删掉 `#tapPanel` 与整套 tap 状态机，换成 `#shiftPanel` 四档 `±0.05/±0.1s`，偏移存 `rec.shift`，在 `recalcTimes()` 最后统一加一次（相对间隔不变，负数 clamp 0，范围 ±30s）。老 `rec.manual` 仍只读兼容。详见 §5.16 |
| `0fc7ed3` | **正式版上线**（`SHELL v35`）：`08e6cde` / `9282e6c` / `3a1237a` 三次 proto 改动同步进 `index.html`（rAF 居中滚动 + 120 帧上限 + 整轴微调）。按 §6.1 反向剥离自检条，验收 `git diff --no-index --stat proto.html index.html` = **4/32**，`envbar|envCopy|envDemo` 零命中。线上核对：`id="shiftPanel"` / `function shiftBy` / `>调轴<` 命中、`envbar` 与 `· 原型` 均无、`sw.js` 为 `kashicho-shell-v35`；正式版页冒烟：11 行 demo、无 `#envbar`、面板 ±0.00s → +0.1 后 `lines[0].t=0.1` → −0.1 归零且 `shift` 字段删除、零异常 |
| `9b358d9` | **改名 肥嘟嘟日语歌 → 肥嘟嘟音乐**（`SHELL v36`）：安卓主屏标签只给约 **5 个汉字**，6 个字被截成「肥嘟嘟日…」。只改显示串（manifest `name`/`short_name`、`<title>`、`apple-mobile-web-app-title`、`#list h1`、备份不匹配提示、MediaSession 兜底三个字段），**proto 与 index 一起改**——标签来自 manifest、装到桌面的是 index，只改原型页在桌面上不会有任何变化。标识符一律未动（库名 / `BAK_APP` / 缓存前缀 / `start_url`/`scope`/`id`），老歌词和老备份照旧能读。页头实测：390 宽单行 214px、副标题可见；360/320 走窄屏规则只留标题；三档均无横向溢出。详见 §5.13 |
| `fd70994` | **「调」标记 + 纯英文歌词行**（只改 proto）：工具行最右加 `#btnKey`（`#keyMenu` 九档 `-4…+4`，按歌存 `key:<名>`，备份新增 `keys` 桶）；`.tools.cramp` + `fitTools()` 防窄屏裁掉最右按钮。`parseLyrics()` 不再把纯英文行当成上一句译文（判据：有 A-Z、无假名、无汉字），LRC 分支共用 `jpLike()`。**不移调**，理由与将来若要接 DSP 的三条路见 §5.17 |
| `50e3168` | **正式版上线**（`SHELL v37`）：`fd70994` 同步进 `index.html`。按 §6.1 反向剥离自检条，验收 `git diff --no-index --stat proto.html index.html` = **4/32**，`envbar\|envCopy\|envDemo` 零命中；线上核对 `id="btnKey"` / `function isLatinLine` / `function fitTools` / `id="keyMenu"` 均命中、`<title>肥嘟嘟音乐</title>`、`sw.js` 为 `kashicho-shell-v37`，`index.html` 与 `sw.js` 的 MD5 与本地逐字节一致 |
| `f147a32` | **五条使用反馈**（只改 proto，未发版）：歌单时长挪到行尾与两个徽章同排；歌词上下各留半屏让首末句也居中，切译文关过渡并瞬时回中（`progTop` 兜晚到的 scroll 事件）；`rubyHtml()` 收口「全假名不注音 / 读音与原文相同不注音」；手动注音保留任意标注（`cleanNote` + `force`）；新增 `#btnRuby` 一键隐藏全曲 rt。详见 §5.18 |
| `03f8652` | **歌单行返工 + 工具行拆两行 + A-B 选段**（只改 proto，未发版）：徽章改为「✓会 / 词」紧跟歌名同一行（`.tt` `flex:0 1 auto`），长歌名不再被挤没，时长回副标题行；点行首三角自动恢复 `follow` 并滚到正中；`.tools` 拆两行（上排 `全注 译 音 词 轴`、下排 `1× 单句 选段 调轴 模式 调`），`fitTools()` 逐行判 `.cramp`，两个浮层菜单 `bottom` 抬到 `+76`；模式按钮显示全称；新增 `#btnAb` 选段循环（`abA/abB`，tick/timeupdate/ended 三处兜，与单句互斥、不落盘）。详见 §5.19 |
| `f6c392b` | **播放列表行返工 + 全注/全译统一 + 撤读音例外 + 三处改名 + 选段叠色**（只改 proto，未发版）：`renderQueue()` 是独立模板，此前徽章是 `.qt` 兄弟、垂直居中在歌名与歌手之间且文案只有 `✓`，改成 `[歌名][✓会][词]`；`paintTr()` 与 `paintRuby()` 共用一套状态（开 `.act` / 关 `.off` 划一道但不淡显），四个两字按钮统一 `.tbtn.wide` + 12px；删 `#btnDic`「音」及其面板（`applyDict`/`rec.dict` 保留）；词→贴词、轴→取轴、调→音调；`.line.ab.cur` 改 `#DAE7F3` + 暖条不断。详见 §5.20 |
| `b6a6270` | **徽章回右对齐 + 关态灰框 + 全注静默 + 选段混色再调**（只改 proto，未发版）：`.ti .tt` / `.qi .tt` 从 `flex:0 1 auto` 回 `flex:1 1 auto`，徽章（`flex:none`）钉回行尾同一列，长歌名照旧缩到 `…`；`.tbtn.off` 去掉删除线，改 1px **虚线**灰框 + 浅灰底 + 比 `--muted` 浅一档的灰字（`1px dashed #D3CDBE / #F5F3ED / #8A857E`，盒子尺寸与 `.act` 完全一致）；`#btnRuby` 的 toast 撤掉；`.line.ab.cur` `#DAE7F3` → `#DEEDEC`（偏暖浅青蓝），`.line.ab::after` 暖条 `#D8C9A6` → `#C8A24B` 更醒目。详见 §5.21 |
| `070546d` | **正式版上线**（`SHELL v38`）：`b6a6270` / `7fd5c73` / `f97424f` 三次 proto 改动同步进 `index.html`（徽章右对齐、关态虚线灰框、全注静默、选段混色与暖条）。按 §6.1 反向剥离自检条，验收 `git diff --no-index --stat proto.html index.html` = **4/32**，`envbar\|envCopy\|envDemo` 零命中；线上 `index.html` / `proto.html` / `sw.js` 三者 MD5 与本地逐字节一致；正式版 iframe 冒烟：11 行 demo、`.tbtn.off` 实测 `dashed 1px / #F5F3ED / #8A857E`、`.tbtn.act` 实线 + `#E9F1FA`、`.line.ab.cur` = `#DEEDEC`、暖条 `#C8A24B`、无 `#envbar`、零异常 |
| `f0639e7` | **关态虚线改 SVG `dasharray`**（只改 proto，未发版，线上 proto 已生效）：`border:1px dashed` 在真机上连成实线（段长/间距浏览器写死，CSS 不可调）。改 `background-image` 内联 SVG `<rect>` + `stroke-dasharray='5 4'`，配 `viewBox='0 0 34 26'`、`preserveAspectRatio='none'`、`vector-effect='non-scaling-stroke'`，线色 `#C9C1AF`（比原实线深一档）。`border-color:transparent` 保盒子尺寸。1x/2x/3x 三档截图验收。详见 §5.22 |
| `5cdc08e` | **界面美化副本起步：A 歌词主次 + B 歌单行**（新建 `proto-ui.html`，`proto.html`/`index.html`/`sw.js` 未动）：从 proto 原样复制一份专供改版式，线上与 proto 并列、真机来回切。A：所有歌词行统一按 21px（≤379 窄屏 19px）排版，非当前句 `transform:scale(.78)` + `--muted`，当前句满尺寸满墨色，另加上下 24px 渐隐遮罩 —— **用 transform 而不是改 font-size，是为了换句时零回流、长句不重新折行**（详见 §5.23）。B：44px 封面缩略图（只读库里 `cover:`，没有就用歌名首字 + 哈希色占位块）、按下叠 6% 墨色、分隔线改为从文字左缘内缩的短线。C / D 未做 |
| `e609eae` | **C 按钮徽章统一 + D 浮层质感 + A 修正**（只动 `proto-ui.html`）：A 邻句不再缩到 .78、不再转灰，改 `scale(.88)`——布局仍 21px、视觉回到原型的 18.5px；C 三档高度 26/34/38、按下统一 `scale(.96)`、徽章改 20px 填充式；D 模式/音调菜单与所有底部抽屉改半透明毛玻璃（圆角 12 / 20） |
| `340a2ed` | **A 再修：邻句不加粗**（只动 `proto-ui.html`）：非当前句回到 `font-weight:400`，只有当前句 500 —— 邻句与原型完全一致（18.5px / 400 / 满墨），学歌时下一句就是原样 |
