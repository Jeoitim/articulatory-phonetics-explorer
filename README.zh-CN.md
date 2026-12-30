<div align="center" style="text-align: center;">
  <p align="center" style="text-align: center;">
    <img alt="Articulatory Phonetics Explorer" src="docs/logo.png" width="72" height="77" />
  </p>
  <h1 align="center" style="text-align: center;">Articulatory Phonetics Explorer</h1>
  <p align="center" style="text-align: center;"><strong>看见声音，如何发生。</strong></p>
  <p align="center" style="text-align: center;">
    交互式调音语音学实验室。<br />
    使用 React、TypeScript strict 和可变形 SVG 展示调音部位、方法、声带、软腭、发声态与气流的共同作用。
  </p>
  <p align="center" style="text-align: center;">
    <a href="README.md">English</a> &nbsp;|&nbsp; <strong>简体中文</strong>
  </p>
</div>

## 界面预览

![Articulatory Phonetics Explorer 中英双语浅色界面，展示发音器官剖面、调音关系与音标信息](docs/screenshots/explorer-bi-light.png)

*最新中英双语浅色界面（中文系统默认），展示可交互矢状面实验台、调音关系与音标信息面板，右上角可在 `EN`、`中/EN`、`中文` 三种语言模式间即时切换。*

## 本地化与语言模式

右上角语言切换器提供三种整体界面模式（也支持通过 URL 参数 `?lang=en|bi|zh` 覆盖）：

- **英语（`EN`）**：默认语言（SSR、页面元数据及非中文系统环境），界面、说明、音标表、弹窗与 SVG 标签全部显示英文。
- **中英双语（`中/EN`）**：当检测到用户系统/浏览器主语言为中文（`zh*`）时自动默认启用，采用中文说明并保留英文语音学术语对照。
- **纯中文（`中文`）**：纯中文界面，移除冗余英文副标题与英文术语后缀，保留国际通用的音标符号、Unicode 码位与声学单位（`F0`–`F3`、`Hz`、`kHz`、`dB`、`ms`）。

语言偏好自动保存在 `localStorage` 中；音标表检索在所有模式下均同时支持中文、英文、IPA 符号和 Unicode 码位。

## 启动与检查

```sh
npm install
npm run dev
npm run typecheck
npm test
npm run build
```

静态导出与产物检查：

```sh
npm run build:static
npm run deployment:check
```

## 文档

- [部署指南](docs/deployment.md)：跨平台构建、静态产物目录、`PAGES_BASE_PATH` 子路径配置和音频故障排查。
- [架构说明](docs/architecture.md)：页面、数据、几何引擎和资源之间的关系。
- [语音学审计](docs/phonetic-audit.md)：辅音、元音和动画模型的范围与审阅记录。
- [验证记录](docs/validation.md)：提交前应运行的检查及其用途。
- GitHub Pages 自动部署：[工作流文件](.github/workflows/deploy-pages.yml)。

## 核心功能

- **音标表双向检索**：跨辅音、元音、附加符号、超音段和声调检索音标、中英文名称及 Unicode 码位（如 `ɕ`、`U+0255`、`[tɕ]`、`t͜ɕ`、`U+0325`）。仅匹配单个辅音或元音时按回车直接选音。
- **92 个辅音条目**：59 个肺部主表符号、19 个常用扩展音，以及 5 个搭嘴音、5 个浊内爆音和 4 个官方挤喉音示例。
- **28 个 IPA 元音与普通话舌尖元音**：支持点击符号、拖动舌位空间与键盘滑块调节高低、前后、圆唇度；侧面舌形与正面唇形同步过渡，普通话舌尖元音 `[ɿ]`、`[ʅ]` 单列展示。
- **六种交互模式**：探索 IPA（Explore）、构造声音（Build）、元音（Vowels）、发声态（Phonation）、对比（Compare）、引导课程（Lessons，共 11 课）。
- **龈腭辅音与连续体**：独立区分 `[s] → [ʃ] → [ɕ] → [ç]`，课程内含连续体滑块；提供 24 个主动调音与次要调音变体，使用 IPA 附加符号直接标示。
- **发声态实验室**：覆盖 11 种基本发声态与 5 种复合态，含详细声带俯视图、声门开口示意、6 项独立喉部参数、教学路径滑块、`[a]` 实时合成与公开录音对照。
- **120 份本地缓存录音与 204 份 IPA 参考录音**：优先本地播放，缺失或不支持时回退至 Wikimedia Commons 在线媒体；运行 `node scripts/check-audio-cache.mjs --require-complete` 可核对完整性。
- **元音合成与声学图**：Rosenberg 型声门脉冲 + 五级串联共振峰滤波器，在浏览器中实时合成；对比 Praat Burg 估计的实录 F1–F2。
- **内嵌 Explorer IPA 字体**：基于 Charis SIL 6.101 子集化（SIL OFL 1.1），离线完整保留组合附加符号与声调连字。

## 项目结构

- `src/i18n`：三语言模式解析（`en` / `bi` / `zh`）、系统语言检测与格式化工具。
- `src/domain`：严格类型与独立语音学特征。
- `src/data`：辅音（含中英数据）、主表、课程、解剖路径、动画阶段与录音时间轨。
- `src/engine`：几何联动与约束、接触检测、推断、元音合成、发声态模型、动画与音频接口。
- `src/components/vocal-tract`：可变形 SVG 解剖、声带、正面唇形与俯视小图。
- `src/features`：元音、发声态、对比与课程模式。
- `tests`：模型、边界、动画、资源与本地化回归测试。

## 资料与许可

- 解剖轮廓改编自 [ish shwar / Rohieb 的参考图](https://commons.wikimedia.org/wiki/File:Places_of_articulation.svg)（CC BY-SA 3.0）。
- 辅音主表布局依据 [International Phonetic Association 官方 IPA 表](https://www.internationalphoneticassociation.org/content/ipa-chart)（CC BY-SA 4.0）。
- 中文术语翻译参考[中国语言学会（2007）](https://www.cambridge.org/core/journals/journal-of-the-international-phonetic-association/article/abs/chart-of-the-international-phonetic-alphabet-in-chinese-2007/372C851EDD231F03709B56339F4DB400)。
- 录音与第三方素材分别遵循 `public/attribution` 中列出的来源与许可。
