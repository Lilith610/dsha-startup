/* ============================================================================
 * dsha-startup-screen — 启动动画运行时（浏览器端，零依赖）
 * ----------------------------------------------------------------------------
 * 由 Host 半侧注入到 index.html，在 React 应用挂载之前接管首屏：
 *
 *   第一幕  黑幕 + DeepSeek 鲸鱼标识／"DSHA"／"DEEPSEEK HARNESS"（字距收紧 + 扫光）
 *   过场    过曝洗白（黑 → 灰 → 暖白底板），对应参考片的硬切洗白
 *   第二幕  暖白"技术档案"底板：左上品牌块左→右擦出、右下 POWERED BY、进度条
 *   序列    需要访问许可 → 身份资料确认 → 接收访问需求 → 读取完毕 → 验证通过
 *           → 欢迎 <身份名称> 访问；每步中文大字 + 英文等宽字幕 + 底部长句日志
 *   旁白    每一步配一句中文女声（lib/voice/*.mp3，随插件打包，不依赖系统 TTS）
 *   交互    第 1、2 步等待用户确认（按钮 / Enter / 空格 / 点击），可跳过
 *   终幕    WELCOME TO / [DEEPSEEK HARNESS] / 鲸鱼标识，青红色散故障后揭幕
 *
 * 配置来自 window.__DSHA_STARTUP__（Host 侧注入），也可用
 * window.__DSHA_STARTUP_API__.replay() 重播。
 * ========================================================================== */
(function () {
  'use strict'

  if (window.__DSHA_STARTUP_LOADED__) return
  window.__DSHA_STARTUP_LOADED__ = true

  var ROOT_ID = 'dsha-startup-root'

  /* ── DeepSeek 官方鲸鱼标识（取自 DSH 自带 favicon.svg 的路径数据）──────── */
  var WHALE_PATH =
    'M48.8354 10.0479C48.3232 9.79199 48.1025 10.2798 47.8032 10.5278C47.7007 10.6079 ' +
    '47.6143 10.7119 47.5273 10.8076C46.7793 11.624 45.9048 12.1597 44.7622 12.0957C43.0923 ' +
    '12 41.666 12.5356 40.4058 13.8398C40.1377 12.2319 39.2476 11.272 37.8926 10.6558C37.1836 ' +
    '10.3359 36.4668 10.0156 35.9702 9.31982C35.6235 8.82373 35.5293 8.27197 35.356 ' +
    '7.72754C35.2456 7.3999 35.1353 7.06396 34.7651 7.00781C34.3633 6.94385 34.2056 7.2876 ' +
    '34.0479 7.57568C33.418 8.75195 33.1733 10.0479 33.1973 11.3599C33.2524 14.312 34.4736 ' +
    '16.6641 36.8999 18.3359C37.1758 18.5278 37.2466 18.7197 37.1597 19C36.9946 19.5757 ' +
    '36.7974 20.1357 36.624 20.7119C36.5137 21.0801 36.3486 21.1597 35.9624 21C34.6309 ' +
    '20.4321 33.481 19.5918 32.4644 18.5757C30.7393 16.8721 29.1792 14.9917 27.2334 ' +
    '13.52C26.7764 13.1758 26.3193 12.856 25.8467 12.5518C23.8618 10.584 26.1069 8.96777 ' +
    '26.627 8.77588C27.1704 8.57568 26.8159 7.8877 25.0591 7.896C23.3022 7.90381 21.6953 ' +
    '8.50391 19.647 9.30371C19.3477 9.42383 19.0322 9.51172 18.7095 9.58398C16.8501 9.22363 ' +
    '14.9199 9.14355 12.9033 9.37598C9.10596 9.80762 6.07275 11.6396 3.84326 14.7681C1.16455 ' +
    '18.5278 0.53418 22.7998 1.30664 27.2559C2.11768 31.9521 4.46582 35.8398 8.07373 ' +
    '38.8799C11.8159 42.0322 16.1255 43.5762 21.041 43.2803C24.0269 43.104 27.3516 42.6963 ' +
    '31.1016 39.4561C32.0469 39.936 33.0396 40.1279 34.686 40.272C35.9546 40.3921 37.1758 ' +
    '40.208 38.1211 40.0078C39.6021 39.688 39.4995 38.2881 38.9639 38.0322C34.623 35.9678 ' +
    '35.5762 36.8081 34.71 36.1279C36.9155 33.4639 40.2402 30.6958 41.54 21.728C41.6426 ' +
    '21.0161 41.5557 20.5679 41.54 19.9917C41.5322 19.6396 41.6108 19.5039 42.0049 ' +
    '19.4639C43.0923 19.3359 44.1479 19.0317 45.1167 18.4878C47.9292 16.9199 49.064 14.3438 ' +
    '49.3315 11.2559C49.3711 10.7837 49.3237 10.2959 48.8354 10.0479ZM24.3262 ' +
    '37.8398C20.1196 34.4639 18.0791 33.3521 17.2358 33.3999C16.4482 33.4482 16.5898 ' +
    '34.3682 16.7632 34.9678C16.9443 35.5601 17.1812 35.9683 17.5117 36.4878C17.7402 ' +
    '36.832 17.8979 37.3442 17.2832 37.728C15.9282 38.584 13.5728 37.4399 13.4624 ' +
    '37.3838C10.7207 35.7358 8.42822 33.5601 6.81348 30.584C5.25342 27.7197 4.34766 ' +
    '24.6479 4.19775 21.3677C4.1582 20.5757 4.38672 20.2959 5.15869 20.1519C6.17529 ' +
    '19.96 7.22314 19.9199 8.23926 20.0718C12.5327 20.7119 16.1885 22.6719 19.2529 ' +
    '25.7759C21.002 27.5439 22.3252 29.6558 23.6885 31.7202C25.1377 33.9121 26.6978 36 ' +
    '28.6831 37.7119C29.3843 38.312 29.9434 38.7681 30.479 39.104C28.8643 39.2881 26.1699 ' +
    '39.3281 24.3262 37.8398ZM26.3433 24.6001C26.3433 24.248 26.6191 23.9678 26.9658 ' +
    '23.9678C27.0444 23.9678 27.1152 23.9839 27.1782 24.0078C27.2651 24.04 27.3438 ' +
    '24.0879 27.4067 24.1602C27.5171 24.272 27.5801 24.4321 27.5801 24.6001C27.5801 ' +
    '24.9521 27.3042 25.2319 26.9575 25.2319C26.6108 25.2319 26.3433 24.9521 26.3433 ' +
    '24.6001ZM32.6064 27.8799C32.2046 28.0479 31.8027 28.1919 31.4165 28.208C30.8179 ' +
    '28.2397 30.1641 27.9922 29.8096 27.688C29.2583 27.2158 28.8643 26.9521 28.6987 ' +
    '26.1279C28.6279 25.7759 28.6675 25.2319 28.7305 24.9199C28.8721 24.248 28.7144 ' +
    '23.8159 28.2495 23.4238C27.8716 23.104 27.3911 23.0161 26.8633 23.0161C26.666 ' +
    '23.0161 26.4849 22.9277 26.3511 22.856C26.1304 22.7441 25.9492 22.4639 26.1226 ' +
    '22.1201C26.1777 22.0078 26.4458 21.7358 26.5088 21.688C27.2256 21.272 28.0527 ' +
    '21.4077 28.8169 21.7197C29.5259 22.0161 30.0615 22.5601 30.834 23.3281C31.6216 ' +
    '24.2559 31.7632 24.5117 32.2124 25.208C32.5669 25.752 32.8901 26.312 33.1104 ' +
    '26.9521C33.2446 27.3521 33.0713 27.6802 32.6064 27.8799Z'

  /* ── 默认配置（与 Host 侧 lib/index.js 的 DEFAULTS 保持一致）──────────── */
  var DEFAULTS = {
    enabled: true,
    mode: 'session',            // always | session | daily
    theme: 'light',             // light（骨白档案底板）| dark（深空夜景）
    speed: 1,
    requireInteraction: true,   // 第 1、2 步等待用户确认
    allowSkip: true,
    voice: true,                // 旁白播报（素材随插件打包，不依赖系统 TTS）
    voiceLang: 'en',            // 播报语言：en（英式女声，默认）| zh（中文女声）
    voiceVolume: 0.9,
    identity: '宿主',           // ← 设置页可改的「身份名称」
    identityId: 'DSHA-08',
    accessLevel: '3',
    brand1: 'DSHA',
    brand2: 'DEEPSEEK HARNESS',
    brand3a: '深度求索',
    brand3b: '智能体宿主',
    orgZh: 'DSHA',
    orgEn: 'DEEPSEEK HARNESS',
    orgSub: '深 度 求 索 · 智 能 体 宿 主',
    welcomeBox: 'DSHA',
    footer: 'DSHA · DEEPSEEK HARNESS',
    accent: '#0a86b8',
    glitchA: '#ff3b6b',
    glitchB: '#12c8d8'
  }


  /* ── 序列脚本：中文主字 + 英文等宽字幕 + 底部日志 ───────────────────────
     `voice` 是这一句的旁白素材名（lib/voice/<name>.mp3，中文女声，随插件打包）。
     素材缺失时才退回系统 TTS，所以离线 / 换机器也不会没声音。 */
  var STEPS = [
    {
      zh: '需要访问许可',
      en: 'ACCESS PERMISSION REQUIRED',
      voice: 'line-1',
      say: '需要访问许可。',
      sayEn: 'Access permission required.',
      log: '等待用户授权…',
      logEn: 'AWAITING OPERATOR CONSENT',
      badge: 'AUTHORIZATION',
      action: 'grant',
      btnZh: '授予访问权限',
      btnEn: 'GRANT ACCESS',
      hold: 900,
      progress: 0.34
    },
    {
      zh: '身份资料确认',
      en: 'IDENTITY VERIFICATION',
      voice: 'line-2',
      say: '身份资料确认。',
      sayEn: 'Verifying operator identity.',
      log: '核对身份资料…',
      logEn: 'MATCHING OPERATOR RECORD',
      badge: 'IDENTITY',
      action: 'confirm',
      btnZh: '确认身份',
      btnEn: 'CONFIRM IDENTITY',
      hold: 700,
      progress: 0.5
    },
    {
      zh: '接收访问需求',
      en: 'ACCESS REQUEST RECEIVED',
      voice: 'line-3',
      say: '收到访问需求。',
      sayEn: 'Access request received.',
      log: '接收访问需求，建立会话通道…',
      logEn: 'HANDSHAKE ESTABLISHED',
      badge: 'REQUEST',
      action: 'auto',
      hold: 1200,
      progress: 0.66,
      assembleLogo: true
    },
    {
      zh: '开始读取权限',
      en: 'PERMISSION READ STARTED',
      voice: 'line-4',
      say: '开始读取权限。',
      sayEn: 'Reading permission profile.',
      log: '开始读取权限，索引工作区与会话…',
      logEn: 'READING PERMISSION SET',
      badge: 'READ',
      action: 'auto',
      hold: 1200,
      progress: 0.8,
      hex: true
    },
    {
      zh: '读取完毕 · 核验通过',
      en: 'READ COMPLETE · VERIFIED',
      voice: 'line-5',
      say: '读取完毕，核验通过。',
      sayEn: 'Read complete. Access verified.',
      log: '读取完毕，核验通过，权限已授予',
      logEn: 'PERMISSION AUTHORIZED',
      badge: 'VERIFY',
      action: 'auto',
      hold: 1600,
      progress: 0.93,
      reticle: true
    }
  ]

  function cfg() {
    var raw = (window.__DSHA_STARTUP__ && typeof window.__DSHA_STARTUP__ === 'object')
      ? window.__DSHA_STARTUP__
      : {}
    var out = {}
    for (var k in DEFAULTS) if (Object.prototype.hasOwnProperty.call(DEFAULTS, k)) out[k] = DEFAULTS[k]
    for (var k2 in raw) {
      if (Object.prototype.hasOwnProperty.call(raw, k2) && raw[k2] !== undefined && raw[k2] !== null) {
        out[k2] = raw[k2]
      }
    }
    out.speed = Math.min(3, Math.max(0.35, Number(out.speed) || 1))
    out.identity = String(out.identity || DEFAULTS.identity).slice(0, 48)
    /* 代号取身份名称里的字母数字；纯中文名字取不到时退回 OPERATOR */
    out.identityId = String(out.identityId || out.identity).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12)
    if (!out.identityId) out.identityId = 'OPERATOR'
    return out
  }

  var C = cfg()

  /* ── 桌面端标题栏同步（Windows · Windows Controls Overlay）─────────────────
     DeepSeek Harness Desktop 在 Windows 上用 titleBarOverlay 画最小化/最大化/关闭，
     底色跟随应用主题。于是启动动画播放时右上角会留一块与应用主题同色的方块：
     第一幕纯黑时是一条亮带，暖白底板阶段三个深色图标压在浅色块上，色差刺眼。
     这里把 preload 用来测色的隐藏探针改成完全透明，逼它发出
     setTitleBarOverlay({ color: rgba(0,0,0,0), symbolColor: rgba(0,0,0,0) })：
     overlay 与按钮图标一起消失，启动界面直接透上来，任何一幕都天然无缝。
     这正是桌面端欢迎窗自己的写法（titleBarOverlay.color 就是 '#00000000'）。
     探针的 var() 由最近一层声明解析，只改 <html> 上的 token 会被主题层遮蔽，
     所以主路径直改探针自身的内联样式，token 一并改当作双保险。
     揭幕 / 跳过 / 自举失败 / 9 秒兜底一律还原；浏览器与 macOS 下整段空转。
     任何一步失败都静默降级 —— 标题栏保持原样，动画绝不受影响。 */
  var chromeSync = (function () {
    var CLEAR = 'rgba(0, 0, 0, 0)'
    var VARS = ['--dsw-specific-sidebar-fill', '--dsw-alias-label-primary']
    var MAX_HOLD_MS = 60000          /* 硬上限：万一动画卡住，别把按钮永久藏住 */
    var rootEl = document.documentElement
    var state = { applied: false, probe: null, settledHits: 0 }
    var savedVars = {}
    var retryTimers = []
    var keepAlive = null
    var holdTimer = null

    function isDesktopWin() {
      try {
        var nav = (typeof window !== 'undefined' && window.navigator) ||
          (typeof navigator !== 'undefined' ? navigator : null)
        if (!nav || !/Win/.test(nav.userAgent || '')) return false
        /* 判据不只认协议字符串：桌面端还会在文档上打 data-windows-titlebar 标记，
           任一个命中即认为是 Windows 桌面端，避免协议改名后整段静默失效 */
        var loc = (typeof window !== 'undefined' && window.location) ||
          (typeof location !== 'undefined' ? location : null)
        if (loc && loc.protocol === 'dsh-app:') return true
        var de = document.documentElement
        return !!(de && de.hasAttribute && de.hasAttribute('data-windows-titlebar'))
      } catch (e) { return false }
    }

    /* preload 的探针是 span，内联 background-color 的声明值里带这个 token 名 */
    function findProbe() {
      try {
        if (!document.querySelector) return null
        var el = document.querySelector('span[style*="dsw-specific-sidebar-fill"]')
        if (el) return el
        /* 兜底：某些实现不把内联样式暴露给属性选择器 */
        if (!document.querySelectorAll) return null
        var spans = document.querySelectorAll('span')
        for (var i = 0; i < spans.length; i++) {
          var s = spans[i]
          if (!s.style || typeof s.style.getPropertyValue !== 'function') continue
          var bg = s.style.getPropertyValue('background-color')
          if (bg && bg.indexOf('--dsw-specific-sidebar-fill') !== -1) return s
        }
      } catch (e) { /* 兜底不再抛 */ }
      return null
    }

    /* preload 观察 head 的 childList 与 body 的 style；两条一起打，任一条生效即可 */
    function poke() {
      try {
        if (document.head) {
          var st = document.createElement('style')
          st.setAttribute('data-dsr-chrome-poke', '1')
          st.textContent = '/*dsr-poke*/'
          document.head.appendChild(st)
          if (st.parentNode) st.parentNode.removeChild(st)
        }
      } catch (e) { /* 兜底不再抛 */ }
      try {
        if (document.body && document.body.style) {
          document.body.style.setProperty('--dsr-chrome-poke', String(Date.now() % 1000000))
          document.body.style.removeProperty('--dsr-chrome-poke')
        }
      } catch (e) { /* 兜底不再抛 */ }
    }

    /** 探针是否已经真的透明了；拿不到计算样式就当作「未确认」，继续补打。 */
    function settled() {
      try {
        var p = state.probe
        if (!p || p.isConnected === false) return false
        if (typeof getComputedStyle !== 'function') return false
        return getComputedStyle(p).backgroundColor === CLEAR
      } catch (e) { return false }
    }

    function apply() {
      try {
        /* 探针可能被应用重挂（主题切换 / 热重载）：缓存节点一旦脱离文档就重找，
           否则会对着死节点空打，标题栏在动画中途突然回到主题色 */
        var probe = state.probe
        if (!probe || probe.isConnected === false) probe = state.probe = findProbe()
        if (probe) {
          probe.style.setProperty('background-color', CLEAR)
          probe.style.setProperty('color', CLEAR)
        }
        if (rootEl) for (var j = 0; j < VARS.length; j++) rootEl.style.setProperty(VARS[j], CLEAR)
        poke()
      } catch (e) { /* 兜底不再抛 */ }
    }

    function stopTimers() {
      for (var r = 0; r < retryTimers.length; r++) clearTimeout(retryTimers[r])
      retryTimers = []
      if (keepAlive) { clearInterval(keepAlive); keepAlive = null }
      if (holdTimer) { clearTimeout(holdTimer); holdTimer = null }
    }

    function hide() {
      if (!isDesktopWin()) return
      try {
        if (!state.applied) {
          state.applied = true
          state.settledHits = 0
          for (var i = 0; i < VARS.length; i++) savedVars[VARS[i]] = rootEl.style.getPropertyValue(VARS[i])
          state.probe = findProbe()
          /* 万一动画卡住不揭幕，到点强制还原，绝不把三个按钮永久藏住 */
          holdTimer = setTimeout(show, MAX_HOLD_MS)
        }
        apply()
        /* defer 注入路径下 splash.js 可能早于 preload 装探针：补打几次 */
        for (var r = 0; r < retryTimers.length; r++) clearTimeout(retryTimers[r])
        retryTimers = []
        var delays = [140, 520, 1400]
        for (var d = 0; d < delays.length; d++) retryTimers.push(setTimeout(apply, delays[d]))
        /* 自愈：应用挂载过程中若它自己重发（主题就绪）也拉回透明；
           已经连续两次确认透明就收手，别一直空打 IPC */
        if (!keepAlive) {
          keepAlive = setInterval(function () {
            if (!state.applied) return
            if (settled()) {
              if (++state.settledHits >= 2) { clearInterval(keepAlive); keepAlive = null }
              return
            }
            state.settledHits = 0
            apply()
          }, 600)
        }
      } catch (e) { /* 兜底不再抛 */ }
    }

    function show() {
      if (!state.applied) return
      state.applied = false
      try {
        stopTimers()
        var probe = state.probe
        if (probe) {
          probe.style.removeProperty('background-color')
          probe.style.removeProperty('color')
        }
        if (rootEl) {
          for (var k = 0; k < VARS.length; k++) {
            if (savedVars[VARS[k]]) rootEl.style.setProperty(VARS[k], savedVars[VARS[k]])
            else rootEl.style.removeProperty(VARS[k])
          }
        }
        poke()
        state.probe = null
        state.settledHits = 0
      } catch (e) { /* 兜底不再抛 */ }
    }

    /* 双保险：无论从哪条路退出（揭幕 / 跳过 / 自举失败 / 9 秒兜底），
       #dsha-startup-root 一被移除就还原标题栏 */
    var observerInstalled = false
    function installObserver() {
      if (observerInstalled) return
      observerInstalled = true
      try {
        if (typeof MutationObserver !== 'function' || !document.body) return
        var mo = new MutationObserver(function (muts) {
          for (var m = 0; m < muts.length; m++) {
            var nodes = muts[m].removedNodes
            for (var n = 0; nodes && n < nodes.length; n++) {
              if (nodes[n] && nodes[n].nodeType === 1 && nodes[n].id === ROOT_ID) { show(); return }
            }
          }
        })
        mo.observe(document.body, { childList: true })
      } catch (e) { /* 兜底不再抛 */ }
    }
    if (document.body) installObserver()
    else if (document.addEventListener) document.addEventListener('DOMContentLoaded', installObserver)

    return { hide: hide, show: show, isDesktopWin: isDesktopWin }
  })()

  /* 排查 / 冒烟测试用的把手：只读开关，不改变插件行为 */
  try { window.__DSHA_STARTUP_CHROME__ = chromeSync } catch (e) { /* noop */ }

  /* 代际号：replay 会重新挂一份脚本，旧脚本的时间线必须立刻失效 */
  var GEN = (window.__DSHA_STARTUP_GEN__ = (window.__DSHA_STARTUP_GEN__ || 0) + 1)
  function stale() { return window.__DSHA_STARTUP_GEN__ !== GEN }
  function noop() {}

  /* 停滞看门狗：任意一幕卡住（音频不 resolve / 音频设备切换 / 音频上下文被挂起）都要放行。
     每推进一幕重新上弦；等用户操作时 disarm，不把正在犹豫的人踢出去。 */
  var STALL_MS = 15000
  var stallTimer = null
  function disarmStall() {
    if (stallTimer) { clearTimeout(stallTimer); stallTimer = null }
  }
  function armStall() {
    disarmStall()
    stallTimer = setTimeout(function () {
      if (finished || stale()) return
      window.__DSHA_STARTUP_STALLED__ = true
      try { console.warn('[dsha-startup-screen] 时间线停滞超过 ' + STALL_MS + 'ms，强制揭幕') } catch (e) { /* noop */ }
      finish()
    }, STALL_MS)
  }

  /** 拆掉当前实例：停时间线、清定时器、停语音、解滚动锁、摘根节点。replay 前必须先调它。 */
  function dispose() {
    finished = true
    disarmStall()
    try { restoreAppBackdrop() } catch (e) { /* noop */ }
    endStartupExposure()
    try { releaseAll() } catch (e) { /* noop */ }
    try { stopHex() } catch (e) { /* noop */ }
    if (clockTimer) { clearInterval(clockTimer); clockTimer = null }
    try { voice.stop() } catch (e) { /* noop */ }
    try {
      document.documentElement.classList.remove('dsr-lock')
      document.documentElement.style.overflow = ''
      if (document.body) document.body.style.overflow = ''
    } catch (e) { /* noop */ }
    try {
      var r = document.getElementById(ROOT_ID)
      if (r && r.parentNode) r.parentNode.removeChild(r)
    } catch (e) { /* noop */ }
    /* 把"这一轮的状态"也清干净：新实例要重新置位 RUNNING，
       否则它自己的 9 秒兜底会因为 RUNNING 还是 true 而永远不生效 */
    try {
      window.__DSHA_STARTUP_RUNNING__ = false
      window.__DSHA_STARTUP_FINISHED__ = false
    } catch (e) { /* noop */ }
  }

  /** 重播：先拆旧实例（它整条 run() 链和定时器都还活着），再把运行时脚本重新挂一次。 */
  function injectSelf() {
    var prev = window.__DSHA_STARTUP_API__
    if (prev && typeof prev.dispose === 'function' && prev.dispose !== noop) {
      try { prev.dispose() } catch (e) { /* 旧实例拆不干净也不能挡住重播 */ }
    }
    window.__DSHA_STARTUP_LOADED__ = false
    var old = document.getElementById(ROOT_ID)
    if (old && old.parentNode) old.parentNode.removeChild(old)
    window.__DSHA_STARTUP_SKIP__ = false

    /* 先把之前注入过的运行时脚本摘掉：同一个 src 反复挂会留下多条执行上下文，
       某些浏览器还会因为"同一 URL 已执行过"而直接跳过 —— 重播就静默失效了 */
    try {
      var stale = document.querySelectorAll('script[data-dsha-startup-runtime]')
      for (var i = 0; i < stale.length; i++) {
        if (stale[i] && stale[i].parentNode) stale[i].parentNode.removeChild(stale[i])
      }
    } catch (e) { /* noop */ }

    var s = document.createElement('script')
    try { s.setAttribute('data-dsha-startup-runtime', '1') } catch (e) { /* noop */ }
    /* 正式运行时由 Host 路由提供（加时间戳绕开缓存）；
       离线预览页会把相对路径写进 __DSHA_STARTUP_SCRIPT_URL__，file:// 下不加查询串。 */
    if (window.__DSHA_STARTUP_SCRIPT_URL__) {
      s.src = window.__DSHA_STARTUP_SCRIPT_URL__
    } else {
      s.src = '/dsha-startup/splash.js?t=' + Date.now()
    }
    document.head.appendChild(s)
    return s
  }

  /* Host 侧的首屏兜底脚本已经判定"这次不播"（未启用 / 本会话已播 / 今日已播）：
     这里不再建 DOM，但仍然暴露 API，方便设置页按需重播。 */
  if (window.__DSHA_STARTUP_SKIP__ === true) {
    window.__DSHA_STARTUP_API__ = {
      replay: injectSelf,
      skip: function () {},
      finish: function () {},
      dispose: noop,
      config: C
    }
    return
  }

  /* 最后一道保险：脚本连 run() 都没进去（404 / 语法错 / 被拦）时，9 秒后无条件放行。
     判的是「有没有开始跑」而不是类名 —— `dsr-boot` 在 run() 之前就被摘掉了，
     按类名判等于永不生效（这正是旧实现漏掉的那类卡死）。 */
  setTimeout(function () {
    try {
      if (window.__DSHA_STARTUP_RUNNING__ === true) return
      var r = document.getElementById(ROOT_ID)
      if (r && r.parentNode) r.parentNode.removeChild(r)
      document.documentElement.classList.remove('dsr-lock')
      if (document.body) document.body.style.overflow = ''
      window.__DSHA_STARTUP_FAILED__ = true
    } catch (e) { /* 兜底本身不许再抛 */ }
  }, 9000)

  /* ── 小工具 ───────────────────────────────────────────────────────────── */
  function el(tag, cls, text) {
    var n = document.createElement(tag)
    if (cls) n.className = cls
    if (text != null) n.textContent = text
    return n
  }

  function svgWhale(cls) {
    var ns = 'http://www.w3.org/2000/svg'
    var svg = document.createElementNS(ns, 'svg')
    svg.setAttribute('viewBox', '0 0 50 50')
    svg.setAttribute('aria-hidden', 'true')
    if (cls) svg.setAttribute('class', cls)
    var p = document.createElementNS(ns, 'path')
    p.setAttribute('d', WHALE_PATH)
    p.setAttribute('fill-rule', 'nonzero')
    svg.appendChild(p)
    return svg
  }

  /** 逐字渐显：比逐字截断更稳（居中排版不会因为字宽变化而抖动） */
  function typeIn(host, text, stagger) {
    host.textContent = ''
    var frag = document.createDocumentFragment()
    var n = 0
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i)
      if (ch === ' ') {
        frag.appendChild(document.createTextNode('\u00a0'))
        continue
      }
      var s = el('span', 'dsr-ch', ch)
      s.style.transitionDelay = Math.round(n * stagger) + 'ms'
      frag.appendChild(s)
      n++
    }
    host.appendChild(frag)
  }

  function setIn(node, on, cls) {
    if (!node) return
    node.classList.toggle(cls || 'dsr-in', !!on)
  }

  /* ── DOM 搭建 ─────────────────────────────────────────────────────────── */
  var root = document.getElementById(ROOT_ID)
  if (!root) {
    root = el('div')
    root.id = ROOT_ID
    root.className = 'dsr-root'
    document.body.appendChild(root)
  }
  root.classList.toggle('dsr-dark', C.theme === 'dark')
  beginStartupExposure()
  var backdropOn = false
  root.style.setProperty('--dsr-speed', String(C.speed))
  root.style.setProperty('--dsr-accent', C.accent)
  root.style.setProperty('--dsr-glitch-a', C.glitchA)
  root.style.setProperty('--dsr-glitch-b', C.glitchB)

  /* 液态玻璃：只让「背景层」（底板 / 黑幕）半透明 + 磨砂，
     文字、线条、鲸鱼标识、读数这些主体素材保持实心 —— 所以稿面还在，只是透出了背后的界面。 */
  var blurredNodes = []
  /** 是否第三方浮层：约定标记 data-dsh-overlay，或 fixed 且层级低于启动界面。 */
  function isForeignOverlay(node) {
    try {
      if (node.hasAttribute && node.hasAttribute('data-dsh-overlay')) return true
      var cs = window.getComputedStyle(node)
      if (cs && cs.position === 'fixed') {
        var z = parseInt(cs.zIndex, 10)
        if (!isNaN(z) && z < 2147483000) return true
      }
    } catch (e) { /* noop */ }
    return false
  }

  /** 兜底：backdrop-filter 不可用时，直接模糊应用本体（除自己的根节点与第三方浮层）。 */
  function blurAppBackdrop(px) {
    try {
      if (!document.body || !document.body.children) return
      for (var i = 0; i < document.body.children.length; i++) {
        var node = document.body.children[i]
        if (!node || !node.style || node.id === ROOT_ID) continue
        /* 启动界面只处理应用本体：第三方浮层（鲸鱼挂件、播报条等）不糊、也不改写它的 filter，
           否则 !important 自保与 inline 覆盖会互相打架，状态不可预测。 */
        if (isForeignOverlay(node)) continue
        blurredNodes.push({ node: node, filter: node.style.filter || '' })
        node.style.transition = 'filter 420ms ease'
        node.style.filter = px > 0 ? 'blur(' + px + 'px)' : ''
      }
    } catch (e) { /* 兜底不抛 */ }
  }
  /* 启动期对外契约：
     1) body[data-dsha-rhine-running] —— 第三方只需一条 CSS 就能自己隐身；
     2) window.dshwRegisterMask(root) —— 浮层管理器据此把启动界面算进「当前最高可见层」。
     两者都在实例创建时登记、收尾时撤销，幂等且不抛。 */
  var unregisterMask = null
  function beginStartupExposure() {
    try {
      if (document.body) document.body.setAttribute('data-dsha-rhine-running', '')
    } catch (e) { /* noop */ }
    try {
      if (typeof window.dshwRegisterMask === 'function' && !unregisterMask) {
        unregisterMask = window.dshwRegisterMask(root)
      }
    } catch (e) { unregisterMask = null }
  }
  function endStartupExposure() {
    try {
      if (document.body) document.body.removeAttribute('data-dsha-rhine-running')
    } catch (e) { /* noop */ }
    try {
      if (typeof unregisterMask === 'function') unregisterMask()
    } catch (e) { /* noop */ }
    unregisterMask = null
  }

  function restoreAppBackdrop() {
    for (var i = 0; i < blurredNodes.length; i++) {
      var it = blurredNodes[i]
      try {
        it.node.style.filter = it.filter
        it.node.style.transition = ''
      } catch (e) { /* noop */ }
    }
    blurredNodes.length = 0
  }

  if (C.glass) {
    var gAlpha = clamp01(C.glassOpacity, 0.15, 0.95)
    var gBlur = clamp01(C.glassBlur, 0, 60)
    var gSat = clamp01(C.glassSaturate, 100, 200)
    root.classList.add('dsr-glass')
    root.style.setProperty('--dsr-glass-alpha', String(gAlpha))
    root.style.setProperty('--dsr-glass-blur', gBlur + 'px')
    root.style.setProperty('--dsr-glass-sat', gSat + '%')
    /* 这里刻意不置 transparent：DSH 0.2.1 起启动期 body 被强制白底，
       一上来透明就会在首帧露出白色，看起来就是「闪一下」。
       等底板铺满（下方 plate opacity=1 之后）再放开。 */
    /* 背景模糊：独立一层，专门糊「玻璃背后的东西」，和玻璃自身的磨砂是两个参数 */
    backdropOn = true
    var backdropBlur = clamp01(C.glassBackdropBlur, 0, 80)
    root.style.setProperty('--dsr-backdrop-blur', backdropBlur + 'px')
    /* 直接模糊应用本体：backdrop-filter 在跨层级/跨堆叠上下文时会被静默忽略
       （实测表现是「底板透明了但背后不糊」），所以背景模糊不再依赖它 ——
       给 body 里除自己以外的根节点加 filter，效果确定、可在 finish/dispose 还原。 */
    /* 上限 60：再高就只剩一片纯色，看不出「背景变糊」而像「背景没了」 */
    if (backdropBlur > 0) blurAppBackdrop(Math.min(60, backdropBlur))
  } else {
    root.classList.remove('dsr-glass')
  }

  var ui = {}
  var clockTimer = null
  var html =
    '<div class="dsr-plate"></div>' +
    '<div class="dsr-vignette"></div>' +
    '<div class="dsr-watermark"></div>' +
    '<div class="dsr-grain"></div>' +
    '<div class="dsr-black">' +
      '<div class="dsr-black-inner"></div>' +
      '<div class="dsr-sweep"></div>' +
    '</div>' +
    '<div class="dsr-wash"></div>' +
    '<header class="dsr-brand">' +
      '<div class="dsr-brand-1"></div><div class="dsr-brand-2"></div>' +
      '<div class="dsr-brand-3"><b></b><span></span></div>' +
    '</header>' +
    '<div class="dsr-stepcount">[ 00 / 06 ] INIT</div>' +
    '<div class="dsr-center">' +
      '<div class="dsr-status"><span class="dsr-status-zh"></span><i class="dsr-caret"></i></div>' +
      '<div class="dsr-sub-en"></div>' +
      '<div class="dsr-rule"></div>' +
      '<div class="dsr-strip">' +
        '<span><i>OPERATOR</i><b class="dsr-strip-1"></b></span>' +
        '<span><i>CLEARANCE</i><b class="dsr-strip-2"></b></span>' +
        '<span><i>IDENTITY</i><b class="dsr-strip-3"></b></span>' +
      '</div>' +
      '<div class="dsr-logo"></div>' +
      '<div class="dsr-dots" hidden></div>' +
    '</div>' +
    '<div class="dsr-idline"></div>' +
    '<div class="dsr-reticle"></div>' +
    '<div class="dsr-hex"></div>' +
    '<div class="dsr-welcome">' +
      '<div class="dsr-w1">WELCOME TO</div>' +
      '<div class="dsr-w2"></div>' +
      '<div class="dsr-w3"></div>' +
      '<div class="dsr-w4"></div>' +
    '</div>' +
    '<div class="dsr-action">' +
      '<div class="dsr-card" hidden></div>' +
      '<button class="dsr-btn" type="button">' +
        '<span class="dsr-btn-zh"></span><span class="dsr-btn-en"></span>' +
      '</button>' +
      '<div class="dsr-hint"></div>' +
    '</div>' +
    '<div class="dsr-frame">' +
      '<i class="dsr-corner dsr-c-tl"></i><i class="dsr-corner dsr-c-tr"></i>' +
      '<i class="dsr-corner dsr-c-bl"></i><i class="dsr-corner dsr-c-br"></i>' +
      '<div class="dsr-scanline"></div>' +
    '</div>' +
    '<div class="dsr-slats"></div>' +
    '<div class="dsr-voice"><i></i><i></i><i></i><i></i><i></i></div>' +
    '<div class="dsr-meta"><span class="dsr-meta-1"></span><span class="dsr-meta-2"></span></div>' +
    '<div class="dsr-skip">SKIP ▸</div>' +
    '<footer class="dsr-foot"><span></span><i></i></footer>' +
    '<div class="dsr-subtitle">' +
      '<span class="dsr-sub-zh"></span><span class="dsr-sub-en2"></span>' +
    '</div>' +
    '<div class="dsr-progress"><i></i></div>' +
    '<div class="dsr-bloom"></div>' +
    '<div class="dsr-streak"></div>' +
    '<div class="dsr-flash"></div>'

  root.innerHTML = html

  /* 背景层：只在液态玻璃开启时插入，专门做「背景模糊」——
     它自己透明、只带 backdrop-filter，所以和底板/黑幕的磨砂互不影响。 */
  if (backdropOn) {
    var backdropEl = el('div', 'dsr-backdrop')
    root.insertBefore(backdropEl, root.firstChild)
  }

  function q(sel) { return root.querySelector(sel) }
  ui.plate = q('.dsr-plate')
  ui.watermark = q('.dsr-watermark')
  ui.black = q('.dsr-black')
  ui.blackInner = q('.dsr-black-inner')
  ui.sweep = q('.dsr-sweep')
  ui.wash = q('.dsr-wash')
  ui.flash = q('.dsr-flash')
  ui.bloom = q('.dsr-bloom')
  ui.streak = q('.dsr-streak')
  ui.vignette = q('.dsr-vignette')
  ui.brand = q('.dsr-brand')
  ui.center = q('.dsr-center')
  ui.brand1 = q('.dsr-brand-1')
  ui.brand3 = q('.dsr-brand-3')
  ui.brand2 = q('.dsr-brand-2')
  ui.brand3b = q('.dsr-brand-3 b')
  ui.brand3s = q('.dsr-brand-3 span')
  ui.stepcount = q('.dsr-stepcount')
  ui.status = q('.dsr-status')
  ui.statusZh = q('.dsr-status-zh')
  ui.caret = q('.dsr-caret')
  ui.subEn = q('.dsr-sub-en')
  ui.strip = q('.dsr-strip')
  ui.strip1 = q('.dsr-strip-1')
  ui.strip2 = q('.dsr-strip-2')
  ui.strip3 = q('.dsr-strip-3')
  ui.rule = q('.dsr-rule')
  ui.logo = q('.dsr-logo')
  ui.dots = q('.dsr-dots')
  ui.idline = q('.dsr-idline')
  ui.reticle = q('.dsr-reticle')
  ui.hex = q('.dsr-hex')
  ui.welcome = q('.dsr-welcome')
  ui.w1 = q('.dsr-w1')
  ui.w2 = q('.dsr-w2')
  ui.w3 = q('.dsr-w3')
  ui.w4 = q('.dsr-w4')
  ui.action = q('.dsr-action')
  ui.card = q('.dsr-card')
  ui.btn = q('.dsr-btn')
  ui.btnZh = q('.dsr-btn-zh')
  ui.btnEn = q('.dsr-btn-en')
  ui.hint = q('.dsr-hint')
  ui.skip = q('.dsr-skip')
  ui.foot = q('.dsr-foot')
  ui.footText = q('.dsr-foot span')
  ui.subZh = q('.dsr-sub-zh')
  ui.subEn2 = q('.dsr-sub-en2')

  /* ── 字号自适应 ────────────────────────────────────────────────────────
   * 中文主字、英文副标题、品牌行、阶段计数、页脚……都是"必须整行读完"的
   * 短句。字号先由 CSS 按视口给一档，这里再做一次兜底：谁超出可用宽度
   * 就一格一格缩，直到整行入屏（下限 8px，再小就没有可读性了）。
   * 只缩不放，所以重复调用是幂等的。 */
  function padX() {
    var r = ui.brand && ui.brand.getBoundingClientRect ? ui.brand.getBoundingClientRect() : null
    return (r && r.left > 0 ? r.left : 22)
  }

  function fitLine(el, maxW) {
    if (!el || !el.textContent || !el.textContent.trim()) return
    el.style.fontSize = ''
    var cs
    try { cs = window.getComputedStyle(el) } catch (e) { return }
    if (cs.display === 'none' || cs.visibility === 'hidden') return
    var mw = maxW || (root.clientWidth - 2 * padX())
    var fs = parseFloat(cs.fontSize)
    if (!(fs > 0)) return
    var guard = 0
    while (el.scrollWidth > mw + 0.5 && fs > 8 && guard++ < 80) {
      fs -= 0.5
      el.style.fontSize = fs + 'px'
    }
  }

  /* 逐字渐显的状态行 / 副标题没法用 scrollWidth 量（字是一个个加进去的），
     改用一支离屏量尺按最终文案算一次比例：够宽就保持 CSS 给的档位，
     超宽就等比缩到刚好放得下。 */
  function fitToText(el, text, reserve, minPx) {
    if (!el || !text) return
    el.style.fontSize = ''
    var cs
    try { cs = window.getComputedStyle(el) } catch (e) { return }
    var probe = document.createElement('span')
    probe.textContent = text
    probe.style.position = 'absolute'
    probe.style.left = '-10000px'
    probe.style.top = '0'
    probe.style.whiteSpace = 'pre'
    probe.style.visibility = 'hidden'
    probe.style.fontFamily = cs.fontFamily
    probe.style.fontSize = cs.fontSize
    probe.style.fontWeight = cs.fontWeight
    probe.style.fontStyle = cs.fontStyle
    probe.style.letterSpacing = cs.letterSpacing
    probe.style.textIndent = '0'
    root.appendChild(probe)
    var w = probe.getBoundingClientRect().width
    var fs = parseFloat(cs.fontSize)
    root.removeChild(probe)
    var mw = root.clientWidth - 2 * padX() - (reserve || 0)
    if (w > mw && w > 0 && fs > 0) {
      el.style.fontSize = Math.max(minPx || 9, Math.floor(fs * (mw / w) * 10) / 10) + 'px'
    }
  }

  function fitAll() {
    if (finished) return
    fitLine(ui.subEn)
    fitLine(ui.brand1)
    fitLine(ui.brand2)
    fitLine(ui.brand3)
    fitLine(ui.stepcount)
    fitLine(ui.foot)
    fitLine(ui.subZh)
    fitLine(ui.subEn2)
    fitLine(ui.w1)
    fitLine(ui.w2)
    fitLine(ui.w4)
    fitLine(ui.btnZh)
    fitLine(ui.hint)
  }

  var fitTimer = null
  function scheduleFit() {
    if (fitTimer) clearTimeout(fitTimer)
    if (window.requestAnimationFrame) window.requestAnimationFrame(fitAll)
    fitTimer = setTimeout(function () { fitTimer = null; fitAll() }, 620)
  }

  if (window.addEventListener) {
    window.addEventListener('resize', scheduleFit)
  }

  ui.progress = q('.dsr-progress')
  ui.bar = q('.dsr-progress i')
  ui.frame = q('.dsr-frame')
  ui.scanline = q('.dsr-scanline')
  ui.slats = q('.dsr-slats')
  ui.voice = q('.dsr-voice')
  ui.meta = q('.dsr-meta')
  ui.meta1 = q('.dsr-meta-1')
  ui.meta2 = q('.dsr-meta-2')

  /* 内容填充 */
  ui.brand1.textContent = C.brand1
  ui.brand2.textContent = C.brand2
  ui.brand3b.textContent = C.brand3a
  ui.brand3s.textContent = C.brand3b
  ui.footText.textContent = C.footer
  if (ui.strip1) ui.strip1.textContent = C.identity
  if (ui.strip2) ui.strip2.textContent = 'LV ' + C.accessLevel
  if (ui.strip3) ui.strip3.textContent = C.identityId
  ui.w2.textContent = C.welcomeBox
  ui.w4.textContent = '欢迎 ' + C.identity + ' 访问'
  ui.idline.textContent = '· ID CONFIRMED : ' + C.identityId

  ;(function blackStage() {
    var inner = ui.blackInner
    var whale = svgWhale('dsr-whale')
    inner.appendChild(whale)
    inner.appendChild(el('div', 'dsr-black-zh', C.orgZh))
    var en = el('div', 'dsr-black-en', C.orgEn)
    inner.appendChild(en)
    inner.appendChild(el('div', 'dsr-black-sub', C.orgSub))
    ui.blackEn = en
  })()

  ;(function logoStage() {
    ui.logo.appendChild(svgWhale())
    ui.logo.appendChild(el('div', 'dsr-logolabel', 'D E E P S E E K'))
  })()

  ;(function welcomeLogo() {
    ui.w3.appendChild(svgWhale())
    ui.w3.appendChild(el('span', 'dsr-w3label', 'D E E P S E E K  ·  H A R N E S S'))
  })()

  ;(function watermark() {
    var boxes = [
      [0.60, 0.02, 0.16, 0.96], [0.78, 0.02, 0.16, 0.96], [0.96, 0.02, 0.16, 0.96],
      [0.05, 0.02, 0.10, 0.5]
    ]
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i]
      var n = el('div', 'dsr-wm')
      n.style.left = (b[0] * 100) + '%'
      n.style.top = (b[1] * 100) + '%'
      n.style.width = (b[2] * 100) + '%'
      n.style.height = (b[3] * 100) + '%'
      ui.watermark.appendChild(n)
    }
  })()

  /* 左侧六格阶段柱 + 品牌块下方的小字数据行 + 实时时钟 */
  ;(function slatsAndMeta() {
    for (var i = 0; i < STEPS.length + 1; i++) ui.slats.appendChild(el('i', 'dsr-slat'))
    ui.meta1.textContent = 'REV 0.1.0 · WEB PROFILE'
    paintClock()
    clockTimer = setInterval(paintClock, 1000)
  })()

  ;(function reticle() {
    var ns = 'http://www.w3.org/2000/svg'
    var svg = document.createElementNS(ns, 'svg')
    svg.setAttribute('viewBox', '0 0 400 400')
    function arc(cx, cy, r, a0, a1, cls, cap) {
      var rad = function (d) { return (d - 90) * Math.PI / 180 }
      var x0 = cx + r * Math.cos(rad(a0)), y0 = cy + r * Math.sin(rad(a0))
      var x1 = cx + r * Math.cos(rad(a1)), y1 = cy + r * Math.sin(rad(a1))
      var large = (a1 - a0) > 180 ? 1 : 0
      var p = document.createElementNS(ns, 'path')
      p.setAttribute('d', 'M' + x0.toFixed(2) + ' ' + y0.toFixed(2) +
        ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2))
      p.setAttribute('class', cls)
      if (cap) p.setAttribute('stroke-linecap', cap)
      return { node: p, x: x1, y: y1, x0: x0, y0: y0 }
    }
    var gA = document.createElementNS(ns, 'g')
    gA.setAttribute('class', 'dsr-ret-rot-a')
    /* 300° 弧，缺口留在正下方 6 点钟方向：底部字幕永远不会被压到，
       弧末端圆点落在 5 点钟位置，和原片一致。 */
    var a = arc(200, 200, 150, 215, 505, 'dsr-ring-a', 'round')
    gA.appendChild(a.node)
    var da = document.createElementNS(ns, 'circle')
    da.setAttribute('class', 'dsr-dot-a')
    da.setAttribute('cx', a.x.toFixed(2)); da.setAttribute('cy', a.y.toFixed(2)); da.setAttribute('r', '7')
    gA.appendChild(da)
    svg.appendChild(gA)

    var gB = document.createElementNS(ns, 'g')
    gB.setAttribute('class', 'dsr-ret-rot-b')
    var b = arc(200, 200, 104, 200, 490, 'dsr-ring-b', 'round')
    gB.appendChild(b.node)
    var db = document.createElementNS(ns, 'circle')
    db.setAttribute('class', 'dsr-dot-b')
    db.setAttribute('cx', b.x0.toFixed(2)); db.setAttribute('cy', b.y0.toFixed(2)); db.setAttribute('r', '4')
    gB.appendChild(db)
    svg.appendChild(gB)

    var gC = document.createElementNS(ns, 'g')
    var bl = arc(200, 200, 62, 118, 242, 'dsr-bracket', 'round')
    var br = arc(200, 200, 62, 298, 62, 'dsr-bracket', 'round')
    gC.appendChild(bl.node); gC.appendChild(br.node)
    svg.appendChild(gC)

    var pts = [[152, 132], [252, 268], [278, 150]]
    for (var i = 0; i < pts.length; i++) {
      var c = document.createElementNS(ns, 'circle')
      c.setAttribute('class', 'dsr-dot-o')
      c.setAttribute('cx', pts[i][0]); c.setAttribute('cy', pts[i][1]); c.setAttribute('r', '2.8')
      svg.appendChild(c)
    }
    ui.reticle.appendChild(svg)
  })()

  /* ── 时间线引擎 ───────────────────────────────────────────────────────── */
  var timers = []
  var waiters = []
  var skipped = false
  var finished = false
  var hexTimer = null

  function ms(base) { return Math.round(base / C.speed) }

  function wait(base) {
    return new Promise(function (resolve) {
      if (skipped) return resolve()
      var done = false
      function fin() {
        if (done) return
        done = true
        var i = waiters.indexOf(fin)
        if (i >= 0) waiters.splice(i, 1)
        resolve()
      }
      var t = setTimeout(fin, Math.max(0, ms(base)))
      timers.push(t)
      waiters.push(fin)
    })
  }

  function waitAction() {
    return new Promise(function (resolve) {
      if (skipped || !C.requireInteraction) return resolve()
      /* 等用户操作期间不上弦：正在犹豫的人不该被看门狗踢出去 */
      disarmStall()
      var done = false
      function fin() {
        if (done) return
        done = true
        cleanup()
        armStall()
        resolve()
      }
      function onKey(e) {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); fin() }
      }
      function onClick(e) { e.preventDefault(); fin() }
      function cleanup() {
        ui.btn.removeEventListener('click', onClick)
        ui.action.removeEventListener('click', onClick)
        document.removeEventListener('keydown', onKey)
        var i = waiters.indexOf(fin)
        if (i >= 0) waiters.splice(i, 1)
      }
      ui.btn.addEventListener('click', onClick)
      ui.action.addEventListener('click', onClick)
      document.addEventListener('keydown', onKey)
      waiters.push(fin)
    })
  }

  function releaseAll() {
    for (var i = 0; i < timers.length; i++) clearTimeout(timers[i])
    timers.length = 0
    var list = waiters.slice()
    waiters.length = 0
    for (var j = 0; j < list.length; j++) { try { list[j]() } catch (err) { /* noop */ } }
  }

  function setProgress(p) {
    var pct = Math.max(0, Math.min(1, p))
    ui.bar.style.width = Math.round(pct * 100) + '%'
  }

  /** 六格阶段柱：走过的压暗、当前的拉满并点亮主题橙 */
  function setSlats(active) {
    var items = ui.slats.children
    for (var i = 0; i < items.length; i++) {
      var idx = i + 1
      items[i].classList.toggle('dsr-on', idx === active)
      items[i].classList.toggle('dsr-past', idx < active)
    }
  }

  /** 扫描线自上而下扫一遍（底板洗白后一次，验准时再一次） */
  function sweep() {
    if (!ui.scanline) return
    ui.scanline.classList.remove('dsr-go')
    void ui.scanline.offsetWidth
    ui.scanline.classList.add('dsr-go')
  }

  function paintClock() {
    var d = new Date()
    var pad = function (n) { return (n < 10 ? '0' : '') + n }
    ui.meta2.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds())
  }

  function setSubtitle(zh, en) {
    ui.subZh.classList.remove('dsr-in')
    ui.subEn2.classList.remove('dsr-in')
    setTimeout(function () {
      ui.subZh.textContent = zh || ''
      ui.subEn2.textContent = en || ''
      ui.subZh.classList.add('dsr-in')
      if (en) ui.subEn2.classList.add('dsr-in')
      scheduleFit()
    }, ms(140))
  }

  function setStepCount(i, code) {
    var totalSteps = STEPS.length + 1
    ui.stepcount.textContent = '[ ' + String(i).padStart(2, '0') + ' / ' +
      String(totalSteps).padStart(2, '0') + ' ] ' + code
    scheduleFit()
  }

  function startHex() {
    var lines = 12
    function line() {
      var s = ''
      for (var i = 0; i < 26; i++) {
        s += '0123456789ABCDEF'.charAt(Math.floor(Math.random() * 16))
        if (i % 2 === 1) s += ' '
      }
      return s
    }
    function paint() {
      var out = []
      for (var i = 0; i < lines; i++) out.push(line())
      ui.hex.innerHTML = out.join('<br>')
    }
    paint()
    ui.hex.classList.add('dsr-in')
    hexTimer = setInterval(paint, 110)
  }
  function stopHex() {
    if (hexTimer) { clearInterval(hexTimer); hexTimer = null }
    ui.hex.classList.remove('dsr-in')
  }

  /* ── 旁白 ──────────────────────────────────────────────────────────────
   * 只有人声，没有任何界面音效。
   * 主路径是随插件打包的中文女声素材（lib/voice/*.mp3，由 Host 的
   * /dsha-startup/voice/ 路由提供）；系统 TTS 只在素材取不到时兜底 ——
   * 安卓 WebView 大多没有 speechSynthesis，靠它就会整场静音。
   * 浏览器要求"先有用户手势"才许出声：第一次点按/按键解锁，并补播被挡下的那一句。 */
  function clamp01(v, lo, hi) {
    var n = Number(v)
    return isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo
  }

  var voice = (function () {
    var meter = null
    var current = null           /* 正在播的 Audio */
    var pending = null           /* 被自动播放策略挡下、等手势补播的一句 */
    var ttsVoices = []
    var spokenOnce = false

    var ttsSupported = typeof window !== 'undefined' && !!window.speechSynthesis &&
      typeof window.SpeechSynthesisUtterance === 'function'

    function setMeter(on) { if (meter) meter.classList.toggle('dsr-on', !!on) }

    /* 素材根路径：正式路径由 Host 路由提供；离线预览页会改成相对路径。 */
    function voiceBase() {
      var base = window.__DSHA_STARTUP_VOICE_BASE__
      return typeof base === 'string' && base ? base : '/dsha-startup/voice/'
    }

    /* 播报语言：设置页切换 en / zh；素材目录一一对应。 */
    function lang() {
      return C.voiceLang === 'zh' ? 'zh' : 'en'
    }

    function assetUrl(name, ext) {
      return voiceBase() + lang() + '/' + name + '.' + (ext || 'mp3')
    }

    /** 同一句的双语文本，按当前语言挑一条；素材缺失时给 TTS 兜底用。 */
    function sayText(textZh, textEn) {
      return (lang() === 'zh' ? textZh : textEn) || textZh || textEn || ''
    }

    /** 播一段素材。resolve 结果说清楚"为什么没播成"，调用方据此决定要不要退回 TTS。 */
    function playAsset(name) {
      return new Promise(function (resolve) {
        var a
        try {
          if (typeof window.Audio !== 'function') { resolve({ ok: false, reason: 'unsupported' }); return }
          a = new window.Audio(assetUrl(name))
        } catch (e) { resolve({ ok: false, reason: 'unsupported' }); return }

        var settled = false
        var startedAt = 0
        var running = null
        var guard = null

        function done(result) {
          if (settled) return
          settled = true
          if (running) clearTimeout(running)
          if (guard) clearTimeout(guard)
          if (current === a) current = null
          setMeter(false)
          resolve(result)
        }

        try {
          a.preload = 'auto'
          a.volume = clamp01(C.voiceVolume, 0, 1)
        } catch (e) { /* 老浏览器只读，忽略 */ }

        a.addEventListener('playing', function () {
          startedAt = Date.now()
          setMeter(true)
          if (running) clearTimeout(running)
          /* 素材时长兜底：个别 WebView 不派发 ended */
          var dur = (isFinite(a.duration) ? a.duration : 6) * 1000
          running = setTimeout(function () { done({ ok: true, ms: Date.now() - startedAt }) }, dur + 900)
        })
        a.addEventListener('ended', function () { done({ ok: true, ms: Math.max(0, Date.now() - startedAt) }) })
        a.addEventListener('error', function () { done({ ok: false, reason: 'missing' }) })

        current = a
        var p
        try { p = a.play() } catch (e) { done({ ok: false, reason: 'blocked' }); return }
        if (p && typeof p.then === 'function') {
          p.catch(function () { done({ ok: false, reason: 'blocked' }) })
        }
        /* 9 秒还没开口（网络卡 / 策略静默拦下）就不等了 */
        guard = setTimeout(function () { done({ ok: false, reason: 'timeout' }) }, 9000)
      })
    }

    /* ── 系统 TTS 兜底：只在素材拿不到时用 ─────────────────────────────── */
    function loadVoices() {
      if (!ttsSupported) return
      try { ttsVoices = window.speechSynthesis.getVoices() || [] } catch (e) { ttsVoices = [] }
    }

    function pickVoice() {
      var pool = ttsVoices.length ? ttsVoices : []
      var want = lang() === 'zh' ? ['zh', 'cmn', 'yue'] : ['en']
      for (var i = 0; i < pool.length; i++) {
        var lang = String(pool[i].lang || '').toLowerCase()
        for (var j = 0; j < want.length; j++) {
          if (lang.indexOf(want[j]) === 0) return pool[i]
        }
      }
      return pool[0] || null
    }

    function tts(text) {
      return new Promise(function (resolve) {
        if (!ttsSupported || !text) { resolve(0); return }
        try {
          var u = new window.SpeechSynthesisUtterance(text)
          var v = pickVoice()
          if (v) { u.voice = v; u.lang = v.lang || (lang() === 'zh' ? 'zh-CN' : 'en-GB') } else u.lang = lang() === 'zh' ? 'zh-CN' : 'en-GB'
          u.rate = 0.94
          u.pitch = 0.95
          u.volume = clamp01(C.voiceVolume, 0, 1)
          var startedAt = Date.now()
          var settled = false
          function settle() {
            if (settled) return
            settled = true
            setMeter(false)
            resolve(Math.max(0, Date.now() - startedAt))
          }
          u.onstart = function () { setMeter(true) }
          u.onend = settle
          u.onerror = settle
          window.speechSynthesis.speak(u)
          setTimeout(settle, 12000)
          spokenOnce = true
        } catch (e) { resolve(0) }
      })
    }

    return {
      supported: ttsSupported,
      attach: function (node) { meter = node },
      load: loadVoices,

      /**
       * 念一句旁白，resolve 这一句实际占用的时长(ms)。
       * name = 素材名（line-1 …），textZh / textEn = 素材缺失时的 TTS 兜底文本。
       */
      line: function (name, textZh, textEn) {
        if (!C.voice || finished) return Promise.resolve(0)
        var text = sayText(textZh, textEn)
        return playAsset(name).then(function (r) {
          if (r && r.ok) return r.ms
          if (r && r.reason === 'missing') return tts(text)
          /* blocked / timeout：记下来，等用户第一次手势时补播 */
          if (!spokenOnce && name) pending = { name: name, text: text }
          return 0
        })
      },

      /** 不等结果的版本：开场那句、设置页试听 */
      open: function (name, textZh, textEn) { return this.line(name, textZh, textEn) },

      /** 用户第一次手势：解锁 + 补播被挡下的那句 */
      unlock: function () {
        try { if (ttsSupported) window.speechSynthesis.resume() } catch (e) { /* noop */ }
        var item = pending
        pending = null
        if (item) {
          playAsset(item.name).then(function (r) {
            if (!r || !r.ok) tts(item.text)
          })
        }
      },

      listVoices: function () { return ttsVoices.slice() },
      current: function () { var v = pickVoice(); return v ? v.name : '' },
      /** 只有跳过 / 揭幕才真的掐断 */
      stop: function () {
        pending = null
        if (current) {
          try { current.pause() } catch (e) { /* noop */ }
          current = null
        }
        try { if (ttsSupported) window.speechSynthesis.cancel() } catch (e) { /* noop */ }
        setMeter(false)
      }
    }
  })()

  voice.attach(q('.dsr-voice'))
  ;(function wireVoice() {
    voice.load()
    if (voice.supported && typeof window.speechSynthesis.addEventListener === 'function') {
      try { window.speechSynthesis.addEventListener('voiceschanged', loadAgain) } catch (e) { /* noop */ }
    }
    function loadAgain() { voice.load() }
    var unlocked = false
    function unlock() {
      if (unlocked) return
      unlocked = true
      voice.unlock()
      document.removeEventListener('pointerdown', unlock, true)
      document.removeEventListener('keydown', unlock, true)
      document.removeEventListener('touchstart', unlock, true)
    }
    document.addEventListener('pointerdown', unlock, true)
    document.addEventListener('keydown', unlock, true)
    document.addEventListener('touchstart', unlock, true)
  })()

  /* ── 时间线 ───────────────────────────────────────────────────────────── */
  function run() {
    /* 标记「时间线真的跑起来了」：9 秒兜底只放行"压根没跑"的情况，不误杀正常播放 */
    window.__DSHA_STARTUP_RUNNING__ = true
    armStall()
    /* 第一幕就是纯黑：先把桌面端标题栏整层透明化，按钮与色块一并消失 */
    chromeSync.hide()
    return Promise.resolve()
      /* 第一幕：黑幕 --> DeepSeek 标识 */
      .then(function () { return wait(820) })
      .then(function () {
        ui.blackInner.classList.add('dsr-in')
        voice.open('open', 'DSHA，深度求索，安全启动序列已接入。', 'DSHA. Secure boot sequence engaged.')
        return wait(240)
      })
      .then(function () {
        ui.blackEn.classList.add('dsr-tighten')
        return wait(880)
      })
      .then(function () {
        ui.sweep.classList.add('dsr-go')
        return wait(760)
      })
      /* 过场：过曝洗白 */
      .then(function () {
        ui.blackInner.classList.add('dsr-out')
        ui.wash.style.transition = 'opacity ' + ms(220) + 'ms linear'
        ui.wash.style.opacity = '1'
        return wait(260)
      })
      .then(function () {
        ui.plate.style.transition = 'opacity ' + ms(900) + 'ms ease'
        ui.plate.style.opacity = '1'
        /* 底板铺满之后才让根节点透出去；多留 60ms，避免收尾帧仍露出 body 白底。 */
        if (C.glass) {
          setTimeout(function () {
            try { root.style.background = 'transparent' } catch (e) { /* noop */ }
          }, ms(900) + 60)
        }
        ui.watermark.style.transition = 'opacity ' + ms(1100) + 'ms ease'
        ui.watermark.style.opacity = '1'
        ui.wash.style.transition = 'opacity ' + ms(720) + 'ms cubic-bezier(.2,.9,.2,1)'
        ui.wash.style.opacity = '0'
        ui.black.style.transition = 'opacity ' + ms(720) + 'ms ease'
        ui.black.style.opacity = '0'
        return wait(760)
      })
      /* 第二幕：品牌块 / 页脚 / 进度条 */
      .then(function () {
        ui.brand.classList.add('dsr-in')
        ui.foot.classList.add('dsr-in')
        ui.stepcount.classList.add('dsr-in')
        ui.idline.classList.add('dsr-in')
        ui.frame.classList.add('dsr-in')
        ui.slats.classList.add('dsr-in')
        ui.meta.classList.add('dsr-in')
        ui.vignette.classList.add('dsr-in')
        ui.voice.classList.add('dsr-in')
        setProgress(0.12)
        setStepCount(0, 'BOOT')
        setSlats(0)
        setSubtitle('系统自检中…', 'SYSTEM SELF-CHECK')
        if (C.allowSkip) ui.skip.classList.add('dsr-in')
        return wait(700)
      })
      .then(function () { ui.black.style.display = 'none'; sweep() })
      /* 六个阶段 */
      .then(function () { return stepLoop() })
      /* 终幕 */
      .then(function () { return finale() })
      .catch(function (err) {
        try { console.warn('[dsha-startup-screen] 动画异常，直接揭幕：', err) } catch (e2) {}
        return finish()
      })
  }

  function stepLoop() {
    var chain = Promise.resolve()
    STEPS.forEach(function (step, i) {
      chain = chain.then(function () {
        if (finished || stale()) return
        armStall()
        var n = i + 1
        /* 身份读数讲的是「身份已确认」，只属于前两幕。第 3 幕起是「接收访问需求」，
           这句信息已经过期，跟着身份核验一起退场，不再一路挂到终幕。 */
        if (i >= 2) ui.idline.classList.remove('dsr-in')
        setStepCount(n, step.badge)
        setSlats(n)
        setProgress(step.progress)
        setSubtitle(step.log, step.logEn)
        /* 语音在这里起头，但**不阻塞**下面的文字渐显 —— 两者同时发生 */
        var spoke = voice.line(step.voice, step.say, step.sayEn)

        ui.status.classList.toggle('dsr-zhline', true)
        /* 先摘掉 dsr-in 并强制一次样式计算，新的逐字 span 才会重新走渐显动画 */
        ui.status.classList.remove('dsr-in')
        ui.subEn.classList.remove('dsr-in')
        void ui.status.offsetWidth
        fitToText(ui.status, step.zh, 46, 11)
        fitToText(ui.subEn, step.en, 46, 7)
        typeIn(ui.statusZh, step.zh, 46)
        typeIn(ui.subEn, step.en, 13)
        scheduleFit()
        ui.caret.classList.toggle('dsr-on', !!step.action && step.action !== 'auto')
        requestAnimationFrame(function () {
          if (finished) return
          ui.status.classList.add('dsr-in')
          ui.subEn.classList.add('dsr-in')
        })
        ui.rule.classList.add('dsr-in')
        if (ui.strip) ui.strip.classList.add('dsr-in')

        if (step.assembleLogo) assembleLogo()
        if (step.reticle) {
          /* 照原片：准星出现时中央只留状态字，鲸鱼标识和虚线收掉，别挤成一团 */
          ui.logo.classList.remove('dsr-in')
          ui.dots.hidden = true
          ui.reticle.classList.add('dsr-in')
          sweep()
        }
        if (step.hex) startHex()

        /* 这一步停多久 = max(视觉基准, 实际播报时长 + 收尾留白) —— 台词长就多停，
           台词短也不会干等。用户点得快时同样等这一句念完，不掐断。 */
        function holdFor(spoken) {
          var target = Math.max(ms(step.hold), (spoken || 0) + ms(240))
          return wait(Math.max(0, target - (spoken || 0)))
        }

        if (step.action === 'grant' || step.action === 'confirm') {
          showAction(step)
          return wait(520).then(function () { return waitAction() }).then(function () {
            hideAction()
            ui.caret.classList.remove('dsr-on')
            return spoke
          }).then(function () { return wait(ms(320)) })
        }
        if (step.hex) {
          return spoke.then(holdFor).then(function () { stopHex() })
        }
        return spoke.then(holdFor)
      })
    })
    return chain
  }

  function assembleLogo() {
    ui.logo.classList.add('dsr-in')
    ui.dots.hidden = false
    var path = ui.logo.querySelector('path')
    if (path && typeof path.getTotalLength === 'function') {
      try {
        var len = path.getTotalLength()
        path.style.fill = 'none'
        path.style.stroke = 'currentColor'
        path.style.strokeWidth = '1.1'
        path.style.strokeDasharray = len
        path.style.strokeDashoffset = len
        /* 参考片的"一笔画成"：先勾线，再落墨成面 */
        path.animate(
          [{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
          { duration: ms(1400), easing: 'cubic-bezier(.55,.06,.24,1)', fill: 'forwards' }
        )
        setTimeout(function () {
          path.style.transition = 'fill ' + ms(420) + 'ms ease, stroke-width ' + ms(420) + 'ms ease'
          path.style.fill = ''
          path.style.strokeWidth = '0'
        }, ms(1450))
      } catch (err) { /* Web Animations 不可用时直接落墨 */ }
    }
    return wait(300)
  }

  function showAction(step) {
    ui.btnZh.textContent = step.btnZh
    ui.btnEn.textContent = step.btnEn
    ui.card.hidden = step.action !== 'confirm'
    if (step.action === 'confirm') {
      ui.card.innerHTML = ''
      /* 纯中文标签 + 数字/名称，去掉英文双写与主机行，别堆信息 */
      var rows = [
        ['身份名称', C.identity, true],
        ['身份编号', C.identityId, false],
        ['权限等级', C.accessLevel, false]
      ]
      rows.forEach(function (r) {
        var row = el('div', 'dsr-card-row')
        row.appendChild(el('span', null, r[0]))
        row.appendChild(el('b', r[2] ? 'dsr-zhname' : null, r[1]))
        ui.card.appendChild(row)
      })
    }
    ui.hint.innerHTML = '按 <kbd>Enter</kbd> / <kbd>Space</kbd>，或点击按钮继续'
    ui.action.classList.add('dsr-in')
    ui.btn.classList.add('dsr-pulse')
  }

  function hideAction() {
    ui.action.classList.remove('dsr-in')
    ui.btn.classList.remove('dsr-pulse')
  }

  function finale() {
    if (finished || stale()) return Promise.resolve()
    armStall()
    setStepCount(6, 'WELCOME')
    setSlats(6)
    setProgress(1)
    /* 底部日志和终幕里的「欢迎 xxx 访问」区分开，避免同一句出现两遍 */
    setSubtitle('身份验证完成，会话已建立', 'IDENTITY VERIFIED · SESSION ESTABLISHED')
    /* 终幕欢迎语：真正的收尾旁白（"访问已授权，欢迎回来。"）。
       揭幕会等这一句念完 —— 声音收尾比单纯画面淡出更有仪式感。 */
    var welcome = voice.line('welcome', '访问已授权，欢迎回来。', 'Welcome back. Authorization granted.')

    ui.status.classList.remove('dsr-in')
    ui.subEn.classList.remove('dsr-in')
    ui.rule.classList.remove('dsr-in')
    ui.reticle.classList.remove('dsr-in')
    stopHex()
    /* 中央区（状态行/分隔线/鲸鱼/虚线）整体退场：不清掉会和 WELCOME 版式叠字 */
    ui.center.classList.add('dsr-off')
    ui.dots.hidden = true

    return wait(360)
      .then(function () {
        ui.welcome.classList.add('dsr-in')
        ui.idline.classList.remove('dsr-in')
        return wait(420)
      })
      .then(function () {
        /* 结尾色散故障：分片位移 + 0.5px 模糊 + 混合模式，读起来像镜头色散 */
        var targets = [ui.w1, ui.w2, ui.w4]
        targets.forEach(function (t) {
          t.classList.add('dsr-glitch')
          t.setAttribute('data-text', t.textContent)
        })
        ui.w2.classList.add('dsr-glitch-box')   /* 黑底白字那块换加色混合 */
        void ui.welcome.offsetWidth
        targets.forEach(function (t) { t.classList.add('dsr-on') })
        return wait(640)
      })
      /* 光晕从中心炸开 + 变形光条横扫 + 文字青色 halation */
      .then(function () {
        root.classList.add('dsr-peak')
        ui.bloom.classList.add('dsr-go')
        ui.streak.classList.add('dsr-go')
        return wait(430)
      })
      /* 光晕最亮那一下补一记极短高光（是"眨一下"，不是长时间糊白） */
      .then(function () {
        ui.flash.style.transition = 'opacity ' + ms(70) + 'ms linear'
        ui.flash.style.opacity = '0.72'
        return wait(90)
      })
      .then(function () {
        ui.flash.style.transition = 'opacity ' + ms(340) + 'ms cubic-bezier(0.4, 0, 0.2, 1)'
        ui.flash.style.opacity = '0'
        return wait(320)
      })
      /* 欢迎语没播完就不揭幕（素材缺失时这个 Promise 立刻 resolve，不影响节奏） */
      .then(function () { return welcome })
      /* 揭幕：整个机位后撤 + 轻微失焦，比单纯淡出更有镜头感 */
      .then(function () {
        root.classList.add('dsr-handoff')
        return wait(780)
      })
      .then(function () { return finish() })
  }

  function finish() {
    if (finished) return
    finished = true
    window.__DSHA_STARTUP_FINISHED__ = true
    disarmStall()
    /* 揭幕即还原桌面端标题栏（root 被移除时 MutationObserver 还会再兜一次） */
    chromeSync.show()
    try { restoreAppBackdrop() } catch (e) { /* noop */ }
    endStartupExposure()
    releaseAll()
    stopHex()
    voice.stop()
    if (clockTimer) { clearInterval(clockTimer); clockTimer = null }
    try {
      if (C.mode === 'session') window.sessionStorage.setItem('dsha-startup-screen:shown', '1')
      if (C.mode === 'daily') {
        window.localStorage.setItem('dsha-startup-screen:day', new Date().toISOString().slice(0, 10))
      }
    } catch (err) { /* 隐私模式下不可写，忽略 */ }
    /* 解锁：Host 注入的关键样式用 html.dsr-lock 锁滚动，这里必须一并摘掉，
       否则揭幕后主界面会永远滚不动。 */
    document.documentElement.classList.remove('dsr-lock')
    document.documentElement.style.overflow = ''
    if (document.body) document.body.style.overflow = ''
    root.classList.remove('dsr-boot')
    root.classList.add('dsr-gone')
    setTimeout(function () {
      if (root && root.parentNode) root.parentNode.removeChild(root)
      try { window.dispatchEvent(new CustomEvent('dsha-startup:done')) } catch (err) { /* noop */ }
    }, ms(900))
  }

  function requestSkip() {
    if (skipped || finished) return
    skipped = true
    releaseAll()
    finish()
  }

  if (C.allowSkip && ui.skip) {
    ui.skip.hidden = false
    ui.skip.addEventListener('click', function (e) { e.stopPropagation(); requestSkip() })
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') requestSkip()
    })
  } else if (ui.skip) {
    ui.skip.hidden = true
  }

  /* 对外 API：settings 面板里的"立即预览"按钮和重播都走它 */
  window.__DSHA_STARTUP_API__ = {
    /* 设置页试听与冒烟测试用：直接念一行 */
    speak: function (name, textZh, textEn) { return voice.line(name, textZh, textEn) },
    get voice() { return voice.current() },
    replay: injectSelf,
    skip: requestSkip,
    finish: finish,
    dispose: dispose,
    config: C
  }

  /* 锁滚动，动画期间不露出下面的应用 */
  document.documentElement.classList.add('dsr-lock')
  document.documentElement.style.overflow = 'hidden'
  if (document.body) document.body.style.overflow = 'hidden'
  setProgress(0.05)
  root.classList.remove('dsr-boot')

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { run() })
  } else {
    run()
  }
})()
