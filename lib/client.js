/**
 * dsha-startup-screen — 浏览器半侧（设置页「启动动画」）
 * ----------------------------------------------------------------------------
 * 以 dsh.client bundle 格式加载（手写 ModuleLoader bundle，无需构建）：
 * 在 DSH 设置里注册一个 `settings.section`，用来改启动动画的身份名称、
 * 权限等级、配色、速度、交互开关等等。
 *
 * 数据不走 settings 命名空间，而是走 Host 半侧自带的 HTTP API
 * （GET/POST /dsha-startup/config）——与 dsh-meme 同款做法，少受
 * dsh-settings 版本变更影响。注册 id 必须等于 loader entry 名
 * （dsha-startup-screen），否则 ModuleLoader 会报
 * "loaded without registering dsha-startup-screen"。
 */
window.__ModuleLoader__.load({
  id: 'dsha-startup-screen',
  factory: (require) => {
    var module = { exports: {} }
    var exports = module.exports
    Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' })

    var react = require('react')
    var h = react.createElement

    var API = '/dsha-startup/config'

    /* ── CSS ─────────────────────────────────────────────────────────────── */
    var CSS = [
      '.__ss_root{max-width:620px;display:flex;flex-direction:column;gap:14px;font-size:13px;color:var(--dsw-alias-label-primary)}',
      '.__ss_version{font-family:ui-monospace,Consolas,monospace;font-size:12px;letter-spacing:.04em;color:var(--dsw-alias-label-tertiary)}',
      '.__ss_group{border:1px solid var(--dsw-alias-border-l2);border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:11px}',
      '.__ss_groupTitle{font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary)}',
      '.__ss_toc{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:6px;padding:6px 0 8px;margin:0 0 2px;background:var(--dsw-alias-bg-layer-1,transparent)}',
      '.__ss_tocItem{font:inherit;font-size:12px;line-height:1;padding:5px 10px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-secondary);cursor:pointer}',
      '.__ss_tocItem:hover{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-state-business-primary)}',
      '.__ss_tocItem:active{transform:translateY(1px)}',
      '.__ss_field{display:flex;flex-direction:column;gap:5px}',
      '.__ss_label{font-size:12px;font-weight:600;color:var(--dsw-alias-label-primary)}',
      '.__ss_hint{font-size:11px;line-height:1.55;color:var(--dsw-alias-label-tertiary)}',
      '.__ss_row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
      '.__ss_input{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);font:inherit;color:var(--dsw-alias-label-primary);border-radius:8px;padding:6px 10px;font-size:13px;box-sizing:border-box;width:100%;outline:none}',
      '.__ss_input:focus{border-color:var(--dsw-alias-state-business-primary)}',
      '.__ss_inputMono{font-family:ui-monospace,Consolas,monospace;font-size:12px;letter-spacing:.06em}',
      '.__ss_select{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);border-radius:8px;padding:6px 8px;font:inherit;font-size:13px;min-width:180px}',
      '.__ss_check{display:flex;align-items:flex-start;gap:8px;cursor:pointer}',
      '.__ss_check input{margin-top:2px;accent-color:var(--dsw-alias-state-business-primary)}',
      '.__ss_checkText{display:flex;flex-direction:column;gap:2px}',
      '.__ss_two{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
      '.__ss_actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:2px}',
      /* 底部固定操作条：滚到哪都够得着「保存」 */
      '.__ss_actionsSticky{position:sticky;bottom:-2px;z-index:3;margin-top:0;padding:9px 0 7px;background:var(--dsw-alias-bg-layer-1,transparent);border-top:1px solid var(--dsw-alias-border-l2);box-shadow:0 -10px 18px -14px rgba(0,0,0,.45);display:flex;flex-direction:column;gap:6px}',
      '.__ss_barHint{font-size:11px;line-height:1.5;color:var(--dsw-alias-label-tertiary);word-break:break-all}',
      '.__ss_barFile{display:block;opacity:.85;font-family:ui-monospace,Consolas,monospace;font-size:10.5px}',
      '.__ss_dirty{font-size:12px;color:var(--dsw-alias-state-business-primary,#c26a00);font-weight:600}',
      '.__ss_btn{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);border-radius:8px;padding:6px 14px;font:inherit;font-size:13px;cursor:pointer}',
      '.__ss_btn:hover:not(:disabled){border-color:var(--dsw-alias-state-business-primary)}',
      '.__ss_btn:disabled{opacity:.5;cursor:default}',
      '.__ss_btnPrimary{border-color:var(--dsw-alias-state-business-primary,#3964fe);background:var(--dsw-alias-state-business-primary,#3964fe);color:#fff}',
      '.__ss_status{font-size:12px;color:var(--dsw-alias-label-tertiary)}',
      '.__ss_ok{font-size:12px;color:var(--dsw-alias-state-business-primary)}',
      '.__ss_err{font-size:12px;color:var(--dsw-alias-state-error-primary,#f85149)}',
      '.__ss_swatch{width:38px;height:26px;padding:0;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;background:transparent;cursor:pointer}',
      '.__ss_preview{margin-top:2px;border:1px dashed var(--dsw-alias-border-l2);border-radius:10px;padding:10px 12px;display:flex;align-items:center;justify-content:space-between;gap:12px}',
      '.__ss_previewText{font-size:12px;color:var(--dsw-alias-label-tertiary);line-height:1.5}'
    ].join('')
    var tagId = 'dsha-startup-screen/main.css'
    if (typeof document !== 'undefined' && document.querySelector('style[data-plugin-css="' + tagId + '"]') === null) {
      var tag = document.createElement('style')
      tag.dataset.plugin = 'dsha-startup-screen'
      tag.dataset.pluginCss = tagId
      tag.textContent = CSS
      document.head.appendChild(tag)
    }

    /* ── 表单原子 ────────────────────────────────────────────────────────── */
    function Field(props) {
      return h('div', { className: '__ss_field' },
        h('label', { className: '__ss_label' }, props.label),
        props.children,
        props.hint ? h('div', { className: '__ss_hint' }, props.hint) : null
      )
    }

    function TextInput(props) {
      return h('input', {
        className: '__ss_input' + (props.mono ? ' __ss_inputMono' : ''),
        type: 'text',
        value: props.value == null ? '' : String(props.value),
        placeholder: props.placeholder || '',
        maxLength: props.maxLength || 64,
        spellCheck: false,
        onChange: (e) => props.onChange(e.target.value)
      })
    }

    function Select(props) {
      return h('select', {
        className: '__ss_select',
        value: props.value,
        onChange: (e) => props.onChange(e.target.value)
      }, props.options.map((o) => h('option', { key: o[0], value: o[0] }, o[1])))
    }

    function Check(props) {
      return h('label', { className: '__ss_check' },
        h('input', {
          type: 'checkbox',
          checked: !!props.checked,
          onChange: (e) => props.onChange(e.target.checked)
        }),
        h('span', { className: '__ss_checkText' },
          h('span', null, props.label),
          props.hint ? h('span', { className: '__ss_hint' }, props.hint) : null
        )
      )
    }

    function ColorInput(props) {
      return h('input', {
        className: '__ss_swatch',
        type: 'color',
        value: props.value,
        onChange: (e) => props.onChange(e.target.value)
      })
    }

    function Range(props) {
      return h('div', { className: '__ss_row' },
        h('input', {
          type: 'range',
          min: props.min, max: props.max, step: props.step || 0.05,
          value: props.value,
          style: { flex: '1 1 200px' },
          onChange: (e) => props.onChange(Number(e.target.value))
        }),
        h('span', { className: '__ss_status' }, props.display)
      )
    }

    /* ── 旁白试听 ──────────────────────────────────────────────────────────
     * 声音不再走系统 TTS：每一句都是随插件打包的中文女声 mp3
     * （lib/voice/line-1.mp3 …），这里只做一个"点一下听第一句"的入口。 */
    var PREVIEW_SRC = '/dsha-startup/voice/line-1.mp3'
    function previewVoice(draft) {
      try {
        var a = new window.Audio(PREVIEW_SRC)
        a.volume = Math.min(1, Math.max(0, Number(draft && draft.voiceVolume != null ? draft.voiceVolume : 0.9)))
        var p = a.play()
        if (p && typeof p.catch === 'function') p.catch(function () { /* 自动播放策略挡下，忽略 */ })
        return true
      } catch (e) { return false }
    }

    /* ── 面板 ────────────────────────────────────────────────────────────── */
    /* 本地兜底默认值：Host 半侧若是旧版本（配置里还没有语音字段），
       面板也要能正常显示这些控件，而不是一片 undefined。 */
    var FALLBACK = {
      voice: true, voiceLang: 'en', voiceVolume: 0.9,
      glass: true, glassOpacity: 0.75, glassBlur: 22, glassSaturate: 160,
      glassBackdropBlur: 28
    }
    function num(v, d) {
      var n = Number(v)
      return isFinite(n) ? n : d
    }

    /* 版本号的来源，按可靠性排序：
       1) 面板自己从 /dsha-startup/config 拿到的（Host 读的是它自己的 package.json）
       2) Host 往 index 里注入的 window.__DSHA_STARTUP_VERSION__
          —— 桌面端走浏览器半侧自举时没有 1，就靠这一条
       3) 下面这个常量：两份都没拿到时的兜底，别让面板显示 undefined
       版本号本身只在 lib/index.js 里读一次，这里不重复维护。 */
    var FALLBACK_VERSION = '1.2.0'
    function readInjectedVersion() {
      try {
        var v = window.__DSHA_STARTUP_VERSION__
        return v ? String(v) : ''
      } catch (e) { return '' }
    }

    function Panel() {
      var [draft, setDraft] = react.useState(null)
      var [defaults, setDefaults] = react.useState(null)
      var [file, setFile] = react.useState('')
      var [version, setVersion] = react.useState(readInjectedVersion)
      var [error, setError] = react.useState(null)
      var [notice, setNotice] = react.useState(null)
      var [busy, setBusy] = react.useState(false)
      /* 有未保存的改动时，底部固定操作条上会亮一个点 */
      var [dirty, setDirty] = react.useState(false)

      function load() {
        setError(null)
        return fetch(API, { headers: { Accept: 'application/json' } })
          .then((r) => r.json())
          .then((j) => {
            if (!j || j.ok !== true) throw new Error((j && j.error) || 'load failed')
            setDraft(Object.assign({}, FALLBACK, j.config))
            setDefaults(Object.assign({}, FALLBACK, j.defaults))
            setDirty(false)
            setFile(j.file || '')
            if (j.version) setVersion(String(j.version))
          })
          .catch((e) => setError('读取配置失败：' + String(e && e.message ? e.message : e)))
      }

      react.useEffect(() => { load() }, [])

      function set(key, value) {
        setNotice(null)
        setDirty(true)
        setDraft((d) => Object.assign({}, d, { [key]: value }))
      }

      function save() {
        if (!draft) return
        setBusy(true); setNotice(null); setError(null)
        fetch(API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ patch: draft })
        })
          .then((r) => r.json())
          .then((j) => {
            if (!j || j.ok !== true) throw new Error((j && j.error) || 'save failed')
            setDraft(j.config)
            setDirty(false)
            setNotice('已保存。下次打开 DSH 生效；点「立即预览」可以先看效果。')
          })
          .catch((e) => setError('保存失败：' + String(e && e.message ? e.message : e)))
          .then(() => setBusy(false))
      }

      function reset() {
        setBusy(true); setNotice(null); setError(null)
        fetch(API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'reset' })
        })
          .then((r) => r.json())
          .then((j) => {
            if (!j || j.ok !== true) throw new Error((j && j.error) || 'reset failed')
            setDraft(j.config)
            setDirty(false)
            setNotice('已恢复默认。')
          })
          .catch((e) => setError('恢复默认失败：' + String(e && e.message ? e.message : e)))
          .then(() => setBusy(false))
      }

      /** 在独立标签页打开预览页（Host 的 /dsha-startup/preview 路由）。
          和设置面板读同一份配置，动画、语音、版式都和真实启动完全一致。 */
      function openPreviewPage() {
        try { window.open('/dsha-startup/preview', '_blank', 'noopener') } catch (e) { /* 弹窗被挡时退回就地重播 */ }
      }

      /** 用宿主里已经注入好的配置做一次即时预览；没有就退回刷新页面。 */
      function preview() {
        var api = window.__DSHA_STARTUP_API__
        if (api && typeof api.replay === 'function') {
          var threw = false
          try { api.replay() } catch (e) { threw = true }
          /* 双保险：重挂失败时（旧实现会静默什么都不做）1.2 秒后直接刷新页面，
             保证「立即预览」这个按钮永远有反应。 */
          setTimeout(function () {
            if (threw) { window.location.reload(); return }
            var root = document.getElementById('dsha-startup-root')
            var running = window.__DSHA_STARTUP_RUNNING__ === true
            if (!root && !running) window.location.reload()
          }, 1200)
          return
        }
        window.location.reload()
      }

      /* 版本号常驻顶部，不进骨架屏 —— 它不依赖配置接口，
         接口挂了也该看得见当前装的是哪一版。 */
      var versionLine = h('div', { className: '__ss_version' }, '版本 v' + (version || FALLBACK_VERSION))

      if (!draft) {
        return h('div', { className: '__ss_root' },
          versionLine,
          h('div', { className: '__ss_status' }, error ? error : '读取配置中…'),
          error ? h('div', { className: '__ss_actions' },
            h('button', { className: '__ss_btn', onClick: load }, '重试')
          ) : null
        )
      }

      var modeOptions = [
        ['session', '每个浏览器会话一次'],
        ['daily', '每天一次'],
        ['always', '每次打开都播放']
      ]

      /* 分类目录：点一下平滑滚到对应分组。分组节点用 __ss_group_<key> 做锚点。 */
      var GROUPS = [
        ['play', '播放'],
        ['identity', '身份资料'],
        ['interact', '交互'],
        ['voice', '旁白'],
        ['visual', '视觉'],
        ['text', '文案']
      ]
      function jumpTo(key) {
        if (typeof document === 'undefined' || !document.getElementById) return
        var node = document.getElementById('__ss_group_' + key)
        if (!node) return
        if (typeof node.scrollIntoView === 'function') {
          node.scrollIntoView({ block: 'start', behavior: 'smooth' })
        }
      }
      var toc = h('div', { className: '__ss_toc', key: 'toc' },
        GROUPS.map(function (g) {
          return h('button', {
            key: g[0],
            type: 'button',
            className: '__ss_tocItem',
            onClick: function () { jumpTo(g[0]) }
          }, g[1])
        })
      )

      return h('div', { className: '__ss_root' },
        versionLine,
        toc,

        /* 开关 */
        h('div', { className: '__ss_group', id: '__ss_group_play' },
          h('div', { className: '__ss_groupTitle' }, '播放'),
          h(Check, {
            label: '启用启动动画',
            hint: '关闭后直接进主界面，不再显示启动界面。',
            checked: draft.enabled,
            onChange: (v) => set('enabled', v)
          }),
          h(Field, { label: '播放时机' },
            h(Select, { value: draft.mode, options: modeOptions, onChange: (v) => set('mode', v) })
          ),
          h(Field, { label: '速度倍率', hint: '0.35 慢放 · 1 原速 · 3 快放；参考片时长约 27 秒，默认整套约 16 秒。' },
            h('div', { className: '__ss_row' },
              h('input', {
                type: 'range', min: 0.35, max: 3, step: 0.05,
                value: draft.speed,
                style: { flex: '1 1 240px' },
                onChange: (e) => set('speed', Number(e.target.value))
              }),
              h('span', { className: '__ss_status' }, Number(draft.speed).toFixed(2) + '×')
            )
          )
        ),

        /* 身份 */
        h('div', { className: '__ss_group', id: '__ss_group_identity' },
          h('div', { className: '__ss_groupTitle' }, '身份资料'),
          h(Field, {
            label: '身份名称',
            hint: '终幕「欢迎 xxx 访问 / WELCOME, XXX」里的 xxx，也出现在第二步的身份卡上。'
          }, h(TextInput, { value: draft.identity, placeholder: '例如：宿主', onChange: (v) => set('identity', v) })),
          h('div', { className: '__ss_two' },
            h(Field, { label: '身份编号', hint: '显示在第二步身份卡上，建议用样本编号（如 DSHA-08）。' },
              h(TextInput, { value: draft.identityId, mono: true, onChange: (v) => set('identityId', v) })),
            h(Field, { label: '权限等级' },
              h(TextInput, { value: draft.accessLevel, mono: true, onChange: (v) => set('accessLevel', v) }))
          )
        ),

        /* 交互 */
        h('div', { className: '__ss_group', id: '__ss_group_interact' },
          h('div', { className: '__ss_groupTitle' }, '交互'),
          h(Check, {
            label: '需要人工确认',
            hint: '第 1、2 步停下来等按钮 / Enter / 空格；关闭则整段自动播放。',
            checked: draft.requireInteraction,
            onChange: (v) => set('requireInteraction', v)
          }),
          h(Check, {
            label: '允许跳过',
            hint: '右上角显示 SKIP，按 Esc 也能直接进主界面。',
            checked: draft.allowSkip,
            onChange: (v) => set('allowSkip', v)
          })
        ),

        /* 旁白 */
        h('div', { className: '__ss_group', id: '__ss_group_voice' },
          h('div', { className: '__ss_groupTitle' }, '旁白'),
          h(Check, {
            label: '旁白播报',
            hint: '每一句旁白都是随插件打包的真人女声素材（不走系统 TTS，安卓上也能出声）。'
              + '动画会等这句念完再走下一步；浏览器要求先有一次点击才准放声，'
              + '所以第一次点按钮/按 Enter 时会把被挡下的那行补念一次。',
            checked: draft.voice,
            onChange: (v) => set('voice', v)
          }),
          draft.voice ? h(Field, {
            label: '语音语言',
            hint: 'en：英式女声（默认，冷冽的通报腔）；zh：中文女声（同一套台词）。'
          }, h(Select, {
            value: draft.voiceLang === 'zh' ? 'zh' : 'en',
            options: [['en', 'English · 英式女声'], ['zh', '中文 · 中文女声']],
            onChange: (v) => set('voiceLang', v)
          })) : null,
          draft.voice ? h(Field, { label: '音量' },
            h(Range, { value: num(draft.voiceVolume, 0.9), min: 0, max: 1, display: Math.round(num(draft.voiceVolume, 0.9) * 100) + '%', onChange: (v) => set('voiceVolume', v) })
          ) : null,
          draft.voice ? h('div', { className: '__ss_row' },
            h('button', {
              className: '__ss_btn',
              type: 'button',
              onClick: () => previewVoice(draft)
            }, '▶ 试听一句'),
            h('span', { className: '__ss_hint' }, '试听播放当前语言的第一句，音量跟随上面的设置。')
          ) : null
        ),

        /* 视觉 */
        h('div', { className: '__ss_group', id: '__ss_group_visual' },
          h('div', { className: '__ss_groupTitle' }, '视觉'),
          h(Field, { label: '主题' },
            h(Select, {
              value: draft.theme,
              options: [['light', '骨白 · 档案底板（默认）'], ['dark', '深空 · 夜航暗底板']],
              onChange: (v) => set('theme', v)
            })
          ),
          h(Check, {
            label: '液态玻璃（透出桌面 / 背后窗口）',
            hint: '开启后底板与黑幕改成半透明磨砂玻璃：能直接看到桌面壁纸或后面的窗口。'
              + '文字、线条、鲸鱼标识、读数这些主体素材保持实心，只让背景层透。'
              + '桌面端效果最好（背后就是壁纸）；浏览器里透出的是页面本身的底色。',
            checked: !!draft.glass,
            onChange: (v) => set('glass', v)
          }),
          draft.glass ? h(Field, { label: '玻璃不透明度', hint: '越低越透。0.15 几乎全透，0.95 接近实心。' },
            h(Range, {
              value: num(draft.glassOpacity, 0.75), min: 0.15, max: 0.95, step: 0.01,
              display: Math.round(num(draft.glassOpacity, 0.75) * 100) + '%',
              onChange: (v) => set('glassOpacity', v)
            })
          ) : null,
          draft.glass ? h(Field, { label: '磨砂模糊', hint: '背后的东西被磨掉多少。0 = 完全清晰，40px = 重度磨砂。' },
            h(Range, {
              value: num(draft.glassBlur, 22), min: 0, max: 60, step: 1,
              display: Math.round(num(draft.glassBlur, 22)) + ' px',
              onChange: (v) => set('glassBlur', v)
            })
          ) : null,
          draft.glass ? h(Field, { label: '玻璃饱和度', hint: '透过玻璃看到的颜色浓度。高于 100% 更通透，是液态玻璃的常见做法。' },
            h(Range, {
              value: num(draft.glassSaturate, 160), min: 100, max: 200, step: 5,
              display: Math.round(num(draft.glassSaturate, 160)) + '%',
              onChange: (v) => set('glassSaturate', v)
            })
          ) : null,
          draft.glass ? h(Field, {
            label: '背景模糊',
            hint: '单独糊「玻璃背后的画面」，和上面的「磨砂模糊」是两档独立参数。0 = 清晰；20–30px 是照片那种「看得见轮廓的柔化」；超过 60 会糊成一片纯色（看起来像背景没了）。'
          },
            h(Range, {
              value: num(draft.glassBackdropBlur, 28), min: 0, max: 80, step: 1,
              display: Math.round(num(draft.glassBackdropBlur, 28)) + ' px',
              onChange: (v) => set('glassBackdropBlur', v)
            })
          ) : null,
          h('div', { className: '__ss_two' },
            h(Field, { label: '强调色 · 橙' },
              h('div', { className: '__ss_row' },
                h(ColorInput, { value: draft.accent, onChange: (v) => set('accent', v) }),
                h('span', { className: '__ss_status' }, draft.accent)
              )
            ),
            h(Field, { label: '故障色 · 蓝' },
              h('div', { className: '__ss_row' },
                h(ColorInput, { value: draft.glitchB, onChange: (v) => set('glitchB', v) }),
                h('span', { className: '__ss_status' }, draft.glitchB)
              )
            )
          ),
          h(Field, { label: '故障色 · 红' },
            h('div', { className: '__ss_row' },
              h(ColorInput, { value: draft.glitchA || '#ff3b30', onChange: (v) => set('glitchA', v) }),
              h('span', { className: '__ss_status' }, draft.glitchA || '#ff3b30')
            )
          )
        ),

        /* 文案 */
        h('div', { className: '__ss_group', id: '__ss_group_text' },
          h('div', { className: '__ss_groupTitle' }, '文案'),
          h('div', { className: '__ss_two' },
            h(Field, { label: '左上 · 主标题' }, h(TextInput, { value: draft.brand1, onChange: (v) => set('brand1', v) })),
            h(Field, { label: '左上 · 产品行' },
              h('div', { className: '__ss_row' },
                h(TextInput, { value: draft.brand3a, onChange: (v) => set('brand3a', v) }),
                h('span', { className: '__ss_status' }, '+'),
                h(TextInput, { value: draft.brand3b, onChange: (v) => set('brand3b', v) })
              )
            )
          ),
          h(Field, { label: '左上 · 副标题' }, h(TextInput, { value: draft.brand2, maxLength: 40, onChange: (v) => set('brand2', v) })),
          h('div', { className: '__ss_two' },
            h(Field, { label: '黑幕 · 中文' }, h(TextInput, { value: draft.orgZh, onChange: (v) => set('orgZh', v) })),
            h(Field, { label: '黑幕 · 英文' }, h(TextInput, { value: draft.orgEn, mono: true, onChange: (v) => set('orgEn', v) }))
          ),
          h('div', { className: '__ss_two' },
            h(Field, { label: '黑幕 · 小字' }, h(TextInput, { value: draft.orgSub, mono: true, onChange: (v) => set('orgSub', v) })),
            h(Field, { label: '终幕 · 黑框' }, h(TextInput, { value: draft.welcomeBox, onChange: (v) => set('welcomeBox', v) }))
          ),
          h(Field, { label: '右下 · 页脚' }, h(TextInput, { value: draft.footer, mono: true, onChange: (v) => set('footer', v) }))
        ),

        /* 预览说明 + 配置文件路径都已并到底部固定操作条，这里不再重复 */

        h('div', { className: '__ss_actionsSticky' },
          h('div', { className: '__ss_actions' },
            h('button', {
              className: '__ss_btn __ss_btnPrimary',
              disabled: busy,
              onClick: save
            }, busy ? '处理中…' : '保存'),
            h('button', { className: '__ss_btn', onClick: openPreviewPage }, '打开预览页'),
            h('button', { className: '__ss_btn', onClick: preview }, '就地重播'),
            h('button', { className: '__ss_btn', disabled: busy, onClick: reset }, '恢复默认'),
            h('button', { className: '__ss_btn', disabled: busy, onClick: load }, '放弃修改'),
            dirty ? h('span', { className: '__ss_dirty' }, '● 未保存') : null,
            notice ? h('span', { className: '__ss_ok' }, notice) : null,
            error ? h('span', { className: '__ss_err' }, error) : null
          ),
          h('div', { className: '__ss_barHint' },
            '预览会按当前「已保存」的配置重播一次；想先看新配置，先点保存再预览。',
            file ? h('span', { className: '__ss_barFile' }, '配置文件：' + file) : null
          )
        )
      )
    }

    /* ── 桌面端自举 ──────────────────────────────────────────────────────── */
    /* Host 半侧靠 ctx.webServer.tapIndex 往 index.html 里注入启动界面。
       web profile 一定走这条路；但 Electron 也可能改用 file:// + IPC 直接下发
       前端（dsh-host-webserver 的注释就写着 "Electron uses file:// plus IPC
       instead"），那时 index 注入整条不生效。所以浏览器半侧自己兜一层：
       没被 Host 接管时，由本侧建根节点 + 拉 splash.css/splash.js 自举。

       判定全在 window 上，不去猜宿主类型：
         __DSHA_STARTUP_BOOT__  Host 已经注入过（index）/ 本侧已经自举过（client）
         __DSHA_STARTUP_SKIP__  Host 侧的兜底脚本已判定"这次不播"
         __DSHA_STARTUP__       配置已就位（Host 注入的）
       Host 判定失效时不该被静默吃掉，所以这里在拦到 SKIP 之前，还要看一眼
       Host 侧根本没跑过（BOOT 标记为空）这种情况：把兜底脚本的同款判定补做一遍。 */
    var BOOT_ROUTE = '/dsha-startup'

    function readFlag(store, key) {
      try {
        var s = window[store]
        return s ? s.getItem(key) : null
      } catch (e) { return null }
    }

    function writeFlag(store, key, value) {
      try {
        var s = window[store]
        if (s) s.setItem(key, value)
      } catch (e) { /* 隐私模式下可能抛，忽略 */ }
    }

    function markBooted() {
      try { window.__DSHA_STARTUP_BOOT__ = 'client' } catch (e) { /* noop */ }
    }

    /** 挂一个 <script src>；失败时调 fail(err)。 */
    function loadScript(src, fail) {
      var s = document.createElement('script')
      s.src = src
      s.async = false
      if (typeof fail === 'function') {
        s.addEventListener('load', function () { fail(null) })
        s.addEventListener('error', function () { fail(new Error('script load failed: ' + src)) })
      }
      ;(document.head || document.documentElement).appendChild(s)
    }

    /** 挂一份 <link rel=stylesheet>；失败时调 fail(err)。 */
    function loadCss(href, fail) {
      var link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = href
      if (typeof fail === 'function') {
        link.addEventListener('load', function () { fail(null) })
        link.addEventListener('error', function () { fail(new Error('css load failed: ' + href)) })
      }
      ;(document.head || document.documentElement).appendChild(link)
    }

    /** 移除根节点、解开滚动锁定 —— 自举任何一步失败都要把页面还回去。 */
    function release(ok) {
      if (ok) return
      try {
        var r = document.getElementById('dsha-startup-root')
        if (r && r.parentNode) r.parentNode.removeChild(r)
        if (document.documentElement.classList) document.documentElement.classList.remove('dsr-lock')
        if (document.body && document.body.style) document.body.style.overflow = ''
        window.__DSHA_STARTUP_FAILED__ = true
      } catch (e) { /* 兜底不再抛 */ }
    }

    function injectRoot(cfg, onReady) {
      var root = document.getElementById('dsha-startup-root')
      if (!root) {
        root = document.createElement('div')
        root.id = 'dsha-startup-root'
        document.body.appendChild(root)
      }
      root.className = 'dsr-root dsr-boot'
      if (document.documentElement.classList) document.documentElement.classList.add('dsr-lock')
      if (document.body && document.body.style) document.body.style.overflow = 'hidden'

      /* 样式与运行时都从 Host 路由取 —— 同一份文件，不额外维护内联副本 */
      var failed = false
      var cssReady = false
      var scriptReady = false
      var readyCalled = false
      function guard(err) {
        if (err) {
          if (!failed && typeof console !== 'undefined' && console.warn) {
            console.warn('[dsha-startup-screen] 启动界面自举失败，已放开页面：', err.message)
          }
          failed = true
          release(false)
          return
        }
        if (cssReady && scriptReady && !readyCalled) {
          readyCalled = true
          release(true)
          /* 只有真的挂上了才算播过：失败时不留标记，下次还能重试 */
          if (typeof onReady === 'function') {
            try { onReady() } catch (e) { /* 记标记失败不影响播放 */ }
          }
        }
      }

      loadCss(BOOT_ROUTE + '/splash.css', function (err) {
        if (err) { guard(err); return }
        cssReady = true
        guard(null)
      })

      /* 配置先落 window：splash.js 载入时直接读它 */
      window.__DSHA_STARTUP__ = cfg || {}
      try {
        delete window.__DSHA_STARTUP_LOADED__
      } catch (e) { window.__DSHA_STARTUP_LOADED__ = undefined }
      loadScript(BOOT_ROUTE + '/splash.js?t=' + Date.now(), function (err) {
        if (err) { guard(err); return }
        scriptReady = true
        guard(null)
      })

      /* 自愈：样式与脚本都拿到了、这个标记还在，就说明动画没接管，放行 */
      setTimeout(function () {
        try {
          var r = document.getElementById('dsha-startup-root')
          if (r && r.className && r.className.indexOf('dsr-boot') !== -1) release(false)
        } catch (e) { /* 兜底不再抛 */ }
      }, 9000)
    }

    function selfBoot() {
      try {
        if (typeof window === 'undefined' || typeof document === 'undefined') return
        if (!document.body) return
        if (window.__DSHA_STARTUP_BOOT__) return          /* 已被 Host 或本侧接管 */
        if (window.__DSHA_STARTUP__) return               /* 配置已在页面上：Host 注入过 */
        if (document.getElementById('dsha-startup-root')) return
        /* 已经出过错的地方不要再扑一次 */
        if (window.__DSHA_STARTUP_FAILED__ === true) return
        markBooted()
        fetch(API, { headers: { Accept: 'application/json' } })
          .then(function (r) { return r.json() })
          .then(function (j) { return j && j.ok === true ? j.config : null })
          .catch(function () { return null })
          .then(function (cfg) {
            cfg = cfg || { enabled: true, mode: 'session', speed: 1 }
            if (cfg.enabled === false) return
            var today = new Date().toISOString().slice(0, 10)
            if (cfg.mode === 'session' && readFlag('sessionStorage', 'dsha-startup-screen:shown') === '1') return
            if (cfg.mode === 'daily' && readFlag('localStorage', 'dsha-startup-screen:day') === today) return
            /* 回填判定标记：放到「样式与脚本都拿到之后」再写（与 Host 侧 finish() 语义一致）。
               自举失败时不留标记，这一整个会话还能再试。 */
            return injectRoot(cfg, function () {
              if (cfg.mode === 'session') writeFlag('sessionStorage', 'dsha-startup-screen:shown', '1')
              if (cfg.mode === 'daily') writeFlag('localStorage', 'dsha-startup-screen:day', today)
            })
          })
          .catch(function () { /* 自举失败就算了，页面本来就是好的 */ })
      } catch (e) { /* 自举是兜底，绝不许把宿主带崩 */ }
    }

    /* ── 插件 ────────────────────────────────────────────────────────────── */
    var inject = ['slots']

    function apply(ctx) {
      /* 桌面端兜底：Host 的 index 注入不生效时，由这里自举启动界面。
         正常 web 流程下 __DSHA_STARTUP__/__DSHA_STARTUP_BOOT__ 已就位，本调用直接返回。 */
      selfBoot()
      ctx.slots.inject('settings.section', function () {
        return ctx.slots.register(
          { name: 'settings.section', id: 'startup-screen', order: 26, label: '启动动画' },
          function () { return h(Panel, {}) }
        )
      })
    }

    exports.apply = apply
    exports.inject = inject
    return module.exports
  }
})
