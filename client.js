// Studio SHA-256: a2b4e815e16397adf18838c5b76e8a71058bb77028727ad8d48fb8e84e6989d2
window.__ModuleLoader__.load({
  id: 'dsh-frameform',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const DB = 'dsh-frameform', STORE = 'workspace';
    function openDb() {
      return new Promise((resolve, reject) => {
        const req = indexedDB.open(DB, 1);
        req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE); };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }
    async function readState() {
      try {
        const db = await openDb();
        return await new Promise((resolve, reject) => {
          const req = db.transaction(STORE).objectStore(STORE).get('doc');
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => reject(req.error);
        });
      } catch (_) { return null; }
    }
    async function writeState(state) {
      try {
        const db = await openDb();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(STORE, 'readwrite');
          tx.objectStore(STORE).put(state, 'doc');
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch (_) { /* Storage unavailable: the editor still works for this visit. */ }
    }
    const id = 'frameform-motion-studio';
    const dictionaries = {
      en: { panel: 'Frameform', title: 'Frameform motion studio', loading: 'Opening Frameform…', error: 'The studio could not be loaded.', retry: 'Retry' },
      zh: { panel: 'Frameform', title: 'Frameform 动效工作台', loading: '正在打开 Frameform…', error: '无法加载工作台。', retry: '重试' },
    };
    async function loadStudio() {
      const { html } = await require.async('./client.studio.js');
      // The sandboxed document cannot inherit custom properties from the host.
      return html.replace('</head>', `<style>
        header .brand{margin-inline-start:var(--ff-leading,0px)}
        @media(max-width:560px){html[data-ff-inset] header{flex-wrap:wrap;height:auto;min-height:58px;padding-block:8px;row-gap:6px}html[data-ff-inset] .brand{font-size:18px}html[data-ff-inset] #scope{margin-inline-start:auto}}
      </style><script>if(parent!==window)addEventListener('message',e=>{const m=e.data;if(e.source!==parent||m?.type!=='frameform:leading'||!Number.isFinite(m.px))return;const v=Math.max(0,Math.min(m.px,innerWidth));document.documentElement.style.setProperty('--ff-leading',v+'px');document.documentElement.toggleAttribute('data-ff-inset',v>0)});</script></head>`);
    }
    function Icon({ size = 18 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 35 34', 'aria-hidden': true },
        h('path', { fill: 'currentColor', d: 'M3 7 31 1 26 11 0 17zm2 12 21-5-4 9-21 5zm2 11 13-4-4 7-12 1z' }));
    }
    function Studio({ t }) {
      const probe = React.useRef(null), frame = React.useRef(null);
      const sendInset = React.useCallback(() => {
        if (probe.current && frame.current) frame.current.contentWindow?.postMessage({type:'frameform:leading', px:probe.current.getBoundingClientRect().width}, '*');
      }, []);
      React.useLayoutEffect(() => {
        const observer = new ResizeObserver(sendInset);
        observer.observe(probe.current);
        return () => observer.disconnect();
      }, [sendInset]);
      React.useLayoutEffect(() => {
        const onMessage = event => {
          if (event.source !== frame.current?.contentWindow) return;
          const message = event.data;
          if (message?.type === 'frameform:save' && message.state) writeState(message.state);
        };
        addEventListener('message', onMessage);
        return () => removeEventListener('message', onMessage);
      }, []);
      const handleFrameLoad = React.useCallback(() => {
        sendInset();
        const win = frame.current?.contentWindow;
        readState().then(state => win?.postMessage({ type: 'frameform:restore', state }, '*')).catch(() => {});
      }, [sendInset]);
      const [attempt, setAttempt] = React.useState(0);
      const [state, setState] = React.useState({});
      React.useEffect(() => {
        let active = true;
        setState({});
        loadStudio().then(html => { if (active) setState({ html }); }, () => { if (active) setState({ error: true }); });
        return () => { active = false; };
      }, [attempt]);
      return h('section', { 'aria-label': t('title'), style: {
        width: '100%', height: '100%', minHeight: 0, boxSizing: 'border-box',
        display: 'flex', flexDirection: 'column', position: 'relative',
      } }, h('span', { ref: probe, 'aria-hidden': true, style: { position: 'absolute', visibility: 'hidden', pointerEvents: 'none', width: 'var(--dsh-frame-leading-clearance, 0px)', height: 0 } }), state.html
        ? h('iframe', { ref: frame, onLoad: handleFrameLoad, title: t('title'), srcDoc: state.html, sandbox: 'allow-scripts allow-downloads allow-modals',
          allow: 'fullscreen *', allowFullScreen: true, referrerPolicy: 'no-referrer',
          style: { display: 'block', flex: '1 1 0', width: '100%', minHeight: 0, border: 0 } })
        : h('div', { style: { margin: 'auto', textAlign: 'center' } },
          h('p', { role: state.error ? 'alert' : 'status' }, t(state.error ? 'error' : 'loading')),
          state.error && h('button', { type: 'button', onClick: () => setAttempt(n => n + 1) }, t('retry'))));
    }
    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(id, dictionaries));
        const t = ctx.locale.bind(id);
        ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: id, locale: id }, Studio));
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({ name: 'sidebar.panellist', id, order: 60, label: () => t('panel'), locale: id }, Icon));
      },
    };
  },
});
