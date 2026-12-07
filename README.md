# dsha-startup-screen

DSHA（DeepSeek Harness）的开机启动界面：黑幕鲸鱼 → 过曝洗白 → 骨白档案底板 → 六幕访问授权 → 色散揭幕。
装进 DSH 之后，**设置里会多出一个「启动动画」板块**，身份资料、配色、语速、旁白、玻璃质感全在那里调。

- Host 半侧：`/dsha-startup/splash.css` · `/splash.js` · `/voice/<lang>/*.mp3` · `/config` · `/preview`
- 浏览器半侧：`settings.section` 注册「启动动画」面板 + 桌面端自举
- 零依赖、无构建、不走 WebAudio 合成、不依赖系统 TTS（安卓 WebView 也有声音）

## 1.2.0 变更

- **插件更名为 `dsha-startup-screen`**，路由统一到 `/dsha-startup/*`，配置落在 `~/.dsh/dsha-startup-screen.json`。
- **旁白换成英式女声 + 中文女声双套素材**（`lib/voice/en|zh/`，各 7 段，共 190 KB），
  设置里可整套切换；台词随字幕一起走，素材缺失时才退回系统 TTS。
- **字不再顶出屏幕**：竖屏状态行收了两档，另外加了一道运行时兜底 ——
  状态行 / 英文副标题按最终文案离屏量宽、超宽等比缩，品牌行、阶段计数、页脚走 scrollWidth 兜底，
  任何设备宽度下都整行入屏（Playwright 在 360 / 390 / 768 / 1440 下扫过全部文本节点，零溢出）。
- **重排竖屏顶栏**：品牌三行（DSHA / DEEPSEEK HARNESS / 深度求索 智能体宿主）居左，
  SKIP 居右，阶段计数回到底部左侧，三者分居三角，不再互相压字。
- **新增数据条**：规则线下面一行 `OPERATOR / CLEARANCE / IDENTITY` 三格读数，补掉中间的空场。
- **新增独立预览页 `/dsha-startup/preview`**：设置面板里的「打开预览页」直接开新标签，
  载入当前已保存的配置，和真实启动同一套 HTML / CSS / JS，底部带重播按钮。
- 设置面板补上「语音语言」下拉，试听跟随语言。

## 安装

```bash
# 方案 A：插件管理
dsh plugin --profile web add /path/to/dsha-startup-screen

# 方案 B：把整个目录放进 profile 的插件目录，重启 DSH
```

装好后打开 **设置 → 启动动画**。改完点「保存」，下次打开 DSH 生效；
想立刻看效果就点「打开预览页」或「就地重播」。

## 配置项

| 分组 | 字段 | 说明 |
| --- | --- | --- |
| 播放 | `enabled` / `mode` | 总开关；`session` 每会话一次、`daily` 每天一次、`always` 每次都播 |
| 播放 | `speed` | 时间线倍速 0.35–3 |
| 身份 | `identity` / `identityId` / `accessLevel` | 终幕欢迎语、身份读数、权限等级 |
| 交互 | `requireInteraction` / `allowSkip` | 第 1、2 步是否停下来等确认；是否允许 SKIP / Esc |
| 旁白 | `voice` / `voiceLang` / `voiceVolume` | 开关、`en`（默认）/ `zh`、音量 |
| 视觉 | `theme` / `accent` / `glitchA` / `glitchB` | 骨白或深空、强调色、色散双色 |
| 视觉 | `glass*` | 液态玻璃：透明度、磨砂、背景模糊 |
| 文案 | `brand1/2/3a/3b`、`orgZh/orgEn/orgSub`、`welcomeBox`、`footer` | 全部可改，超宽自动缩字 |

## 目录

```
lib/index.js       Host：注入首屏、路由、配置落盘、独立预览页
lib/client.js      设置面板（播放/身份/交互/旁白/视觉/文案 + 预览）
lib/splash.js      运行时时间线（零依赖，含字号自适应）
lib/splash.css     版式与动效（桌面 / 横屏手机 / 竖屏手机 / 窄屏 / 矮屏）
lib/voice/en/*.mp3 英式女声旁白（en-GB-Sonia）
lib/voice/zh/*.mp3 中文女声旁白（zh-CN-Xiaoxiao）
preview/index.html 离线预览页（带调试控制台，可 file:// 直接开）
test/*.mjs         冒烟测试：node test/smoke-*.mjs
```

## 测试

```bash
node test/smoke-host.mjs         # 注入、路由、配置读写、预览页
node test/smoke-splash.mjs       # 时间线、旁白、文案、字号适配、卡死防线
node test/smoke-client.mjs       # 设置面板渲染、保存、恢复默认、重播
node test/smoke-desktop-boot.mjs # 无 webServer 时的自举与 FAILED 兜底
```

## 致谢与许可

MIT。版式与时间线的最初实现来自 [6shenhonghong9/dsh-startup-screen](https://github.com/6shenhonghong9/dsh-startup-screen)，
本仓库在其基础上重做品牌、语音、竖屏版式与设置面板。
