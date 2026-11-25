// Studio SHA-256: 0b6f593f8b7dc448f5834d738fe689943eb6224b85b7c6e90c57ccedd0737e6e
window.__ModuleLoader__.load({
  id: 'dsh-frameform',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const id = 'frameform-motion-studio';
    const dictionaries = {
      en: { panel: 'Frameform', title: 'Frameform motion studio', loading: 'Opening Frameform…', error: 'The studio could not be loaded.', retry: 'Retry' },
      zh: { panel: 'Frameform', title: 'Frameform 动效工作台', loading: '正在打开 Frameform…', error: '无法加载工作台。', retry: '重试' },
    };
    async function loadStudio() {
      const { html } = await require.async('./client.studio.js');
      return html;
    }
    function Icon({ size = 18 }) {
      return h('svg', { width: size, height: size, viewBox: '0 0 35 34', 'aria-hidden': true },
        h('path', { fill: 'currentColor', d: 'M3 7 31 1 26 11 0 17zm2 12 21-5-4 9-21 5zm2 11 13-4-4 7-12 1z' }));
    }
    function Studio({ t }) {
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
        display: 'flex', flexDirection: 'column', paddingTop: 'var(--dsh-frame-top-clearance, 0px)',
      } }, state.html
        ? h('iframe', { title: t('title'), srcDoc: state.html, sandbox: 'allow-scripts allow-downloads allow-modals',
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
