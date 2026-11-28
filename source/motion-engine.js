(() => {
  'use strict';
  const presets = [
    { name: '标题入场', text: 'OttoPlex Harness', color: '#242424', bg: '#ffffff', size: 96, weight: 600, duration: 4, kind: 'diagonal' },
    { name: '色块揭幕', text: 'COLOR SHIFT', color: '#fff5dc', bg: '#bd3524', size: 160, weight: 900, duration: 3, kind: 'reveal' },
    { name: '字距呼吸', text: 'BREATHE', color: '#104c45', bg: '#cfe9ca', size: 146, weight: 400, duration: 5, kind: 'breathe' },
    { name: '波形跃动', text: 'Frequency', color: '#f3ff5b', bg: '#34319b', size: 156, weight: 700, duration: 4, kind: 'wave' }
  ];
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => 1 - (1 - clamp(x)) ** 3;
  const tau = Math.PI * 2;
  const splitter = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;

  function draw(canvas, config = {}, progress = 0) {
    const ctx = canvas.getContext('2d');
    if (!ctx || !canvas.width || !canvas.height) return;
    const base = presets.find(p => p.kind === config.kind) || presets[0];
    const c = { ...base, ...config };
    const t = clamp(Number(progress) || 0);
    const unit = Math.min(canvas.width, canvas.height) / 1080;
    const w = canvas.width / unit, h = canvas.height / unit;
    ctx.save();
    try {
      ctx.setTransform(unit, 0, 0, unit, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = c.bg;
      ctx.fillRect(0, 0, w, h);
      const img = c.image;
      if (img && img.complete && img.naturalWidth && img.naturalHeight) {
        const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
        const iw = img.naturalWidth * scale, ih = img.naturalHeight * scale;
        ctx.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
      }
      ctx.translate(w / 2, h / 2);
      const text = String(c.text ?? '');
      const size = Math.max(1, Number(c.size) || base.size);
      ctx.font = `${c.weight} ${size}px ${CardFonts.family(ctx,'-apple-system, BlinkMacSystemFont, "Segoe UI", Arial, sans-serif')}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      const byWord = c.kind === 'diagonal' && (!c.textEffect || c.textEffect === 'diagonal');
      const words = text.match(/\S+/gu) || [], tints = c.tokenColors || {};
      let colorIndex = -1, afterSpace = true;
      let wordIndex = 0;
      const wordCount = byWord ? (text.match(/\S+/gu) || []).length : 0;
      const rows = text.split(/\r\n?|\n/).map(line => {
        const glyphs = byWord ? (line.match(/\S+|\s+/gu) || []) : splitter ? Array.from(splitter.segment(line), g => g.segment) : Array.from(line);
        const widths = glyphs.map(g => ctx.measureText(g).width);
        return { glyphs, widths, width: widths.reduce((sum, n) => sum + n, 0) };
      });
      const maxTracking = c.kind === 'breathe' ? size * .34 : 0;
      const maxWidth = rows.reduce((v, r) => Math.max(v, r.width + maxTracking * Math.max(0, r.glyphs.length - 1)), 1);
      const fit = Math.min(1, w * .88 / maxWidth, h * .78 / (size * rows.length * 1.15));
      const pulse = (1 - Math.cos(t * tau)) / 2;
      if (c.kind === 'reveal') {
        ctx.fillStyle = '#ffac50';
        const cut = -w * .35 + w * .16 * Math.sin(t * tau);
        ctx.fillRect(-w / 2, h * .32, cut + w / 2, h * .18);
        ctx.fillRect(-cut, -h / 2, w / 2 + cut, h * .18);
      } else if (c.kind === 'breathe') {
        ctx.strokeStyle = c.color;
        ctx.lineWidth = 2.8;
        ctx.globalAlpha = .27;
        for (let j = 0; j < 4; j++) {
          ctx.beginPath();
          ctx.ellipse(0, 0, w * (.30 + j * .10 + pulse * .036), h * (.22 + j * .11 + pulse * .04), 0, 0, tau);
          ctx.stroke();
        }
      } else if (c.kind === 'wave') {
        ctx.strokeStyle = '#a6a3ff';
        ctx.lineWidth = 3;
        for (let j = 0; j < 9; j++) {
          ctx.beginPath();
          for (let i = 0; i <= 120; i++) {
            const u = i / 120;
            const y = h * (.23 + j * .027 + .055 * Math.sin(tau * (u * 1.7 - t) + j * .15));
            if (i === 0) ctx.moveTo(-w / 2, y); else ctx.lineTo((u - .5) * w, y);
          }
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      const effect = c.kind === 'diagonal' ? (c.textEffect || 'diagonal') : '';
      if (effect === 'fly') {
        const travel = w / 2 + maxWidth * fit / 2 + size;
        ctx.translate(travel * (1 - ease(t / .19) - clamp((t - .81) / .19) ** 3), 0);
      } else if (effect === 'zoom') {
        const enter = ease(t / .34), exit = clamp((t - .68) / .32);
        const zoom = 1 + 9 * (1 - enter + exit ** 2);
        ctx.scale(zoom, zoom);
        ctx.globalAlpha = clamp(t / .08) * (1 - exit ** 2);
      }
      ctx.scale(fit, fit);
      const ref = ctx.measureText(text.split(/\r|\n/)[0] || 'Hg');
      const mid = Number.isFinite(ref.actualBoundingBoxAscent) ? (ref.actualBoundingBoxAscent - ref.actualBoundingBoxDescent) / 2 : size * .34;
      const tracking = maxTracking * pulse;
      rows.forEach((r, row) => {
        const width = r.width + Math.max(0, r.glyphs.length - 1) * tracking;
        const y = (row - (rows.length - 1) / 2) * size * 1.15 + mid;
        let x = -width / 2;
        const show = c.kind === 'reveal' ? ease((t - .1) / .36) : 1;
        ctx.save();
        if (c.kind === 'reveal') {
          ctx.beginPath();
          ctx.rect(x - size * .08, y - size, (width + size * .16) * show, size * 1.35);
          ctx.clip();
        }
        ctx.fillStyle = c.color;
        afterSpace = true;
        r.glyphs.forEach((glyph, i) => {
          let dx = 0, dy = 0;
          if (/\S/u.test(glyph)) {
            if (afterSpace) colorIndex++;
            afterSpace = false;
            ctx.fillStyle = tints[words[colorIndex]] || c.color;
          } else afterSpace = true;
          if (effect === 'diagonal') {
            if (!/\S/u.test(glyph)) { x += r.widths[i]; return; }
            const delay = .21 * wordIndex++ / Math.max(1, wordCount - 1);
            const enter = ease((t - delay) / .27);
            const exit = clamp((t - .72) / .28) ** 2;
            const travel = (1 - enter) * size * 1.15;
            dx = travel - size * 2.4 * exit;
            dy = -travel;
            ctx.globalAlpha = enter * (1 - exit);
          } else if (c.kind === 'wave') {
            dy = size * .27 * Math.sin(i * .61 - t * tau);
          }
          ctx.fillText(glyph, x + dx, y + dy);
          x += r.widths[i] + tracking;
        });
        ctx.restore();
        if (c.kind === 'reveal') {
          const lead = ease(t / .34), trail = ease((t - .10) / .36);
          ctx.fillStyle = '#ffc15c';
          ctx.fillRect(-width / 2 - size * .08 + (width + size * .16) * trail, y - size * .87, (width + size * .16) * (lead - trail), size * 1.12);
        }
      });
    } finally {
      ctx.restore();
    }
  }
  window.MotionEngine = { presets, draw };
})();
