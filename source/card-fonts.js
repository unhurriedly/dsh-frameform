(() => {
  const active = new WeakMap();
  const loading = new Map();
  const names = new Map([['outfit','Frameform Outfit'], ['misans','Frameform MiSans']]);
  window.CardFonts = {
    use(ctx, config) { active.set(ctx, config.fontPreset); },
    family(ctx, fallback) {
      const name = names.get(active.get(ctx));
      return name ? `"${name}", ${fallback}` : fallback;
    },
    ready(id) {
      if (!names.has(id)) return Promise.resolve();
      if (!loading.has(id)) {
        const loads = (id === 'outfit' ? [500] : [400,500,600]).map(w =>
          document.fonts.load(`${w} 32px "${names.get(id)}"`, id === 'outfit' ? 'Model' : '场景'));
        loading.set(id, Promise.all(loads).then(groups => {
          if (groups.some(group => !group.length)) throw Error('所选字体不可用');
        }).catch(error => { loading.delete(id); throw error; }));
      }
      return loading.get(id);
    }
  };
})();