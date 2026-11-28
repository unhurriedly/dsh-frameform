(() => {
  'use strict';
  const poster = new Image();
  poster.src = '__FOCUS_POSTER_DATA__';
  window.focusPoster = poster;
  const font = '-apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", Arial, sans-serif';
  const clamp = x => Math.max(0, Math.min(1, x));
  function reveal(t, start, end) {
    const x = clamp((t - start) / (end - start));
    return x * x * (3 - 2 * x);
  }
  function sample(clip, seconds) {
    if (!clip || !Array.isArray(clip.frames) || !clip.frames.length) return null;
    const fps = Number(clip.fps) > 0 ? Number(clip.fps) : 24;
    const duration = Number(clip.duration) > 0 ? Number(clip.duration) : clip.frames.length / fps;
    return clip.frames[Math.min(clip.frames.length - 1, Math.floor((seconds % duration) * fps))];
  }
  // Wrap at the requested size, then fit the whole block to its available space.
  const segmenter=Intl.Segmenter ? new Intl.Segmenter(undefined,{granularity:'grapheme'}) : null;
  function label(g, value, size, weight, color, width, height, edge, above, alpha, typing) {
    if (!alpha || !value) return;
    g.save();
    try {
      g.font = `${weight} ${size}px ${CardFonts.family(g,font,above)}`;
      const rows = [];
      for (const para of String(value).trim().split(/\r?\n/)) {
        let row = '';
        for (const token of para.match(/\s+|[\u3000-\u9fff]|[^\s\u3000-\u9fff]+/gu) || []) {
          if (row.trim() && g.measureText(row + token).width > width) {
            rows.push(row.trimEnd()); row = '';
          }
          row += row ? token : token.trimStart();
        }
        rows.push(row.trimEnd());
      }
      const widest = rows.reduce((m, row) => Math.max(m, g.measureText(row).width), 1);
      size *= Math.min(1, width / widest, height / (rows.length * 1.15 * size));
      g.font = `${weight} ${size}px ${CardFonts.family(g,font,above)}`;
      const opacity=typing?1:alpha;
      g.fillStyle = color; g.globalAlpha *= opacity;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      const step = size * 1.15;
      const top = edge - (above ? rows.length * step : 0) + (1 - opacity) * 12;
      if (!typing) rows.forEach((row, i) => g.fillText(row, 0, top + (i + .5) * step));
      else {
        const lines=rows.map(row=>segmenter?Array.from(segmenter.segment(row),item=>item.segment):Array.from(row));
        let remaining=Math.ceil(alpha*lines.reduce((n,line)=>n+line.length,0));
        g.textAlign='left';
        lines.forEach((line,i)=>{const count=Math.min(remaining,line.length);remaining-=count;
          if(count)g.fillText(line.slice(0,count).join(''),-g.measureText(rows[i]).width/2,top+(i+.5)*step);
        });
      }
    } finally { g.restore(); }
  }
  window.drawVideoFocus = function (g, c, t, w, h, clock=t) {
    t = clamp(Number(t) || 0);
    const frame = sample(c.clip, clock * (Number(c.duration) || 4));
    const src = frame || poster;
    const iw = src.displayWidth || src.videoWidth || src.naturalWidth || src.width;
    const ih = src.displayHeight || src.videoHeight || src.naturalHeight || src.height;
    const ready = src.complete !== false && iw > 0 && ih > 0;
    const ratio = ready ? iw / ih : 16 / 9;
    const pos=c.focusPosition || 'split';
    const side=pos==='left'||pos==='right', stacked=pos==='top'||pos==='bottom';
    const width=Math.min(w*(side?.54:.94),h*(side?.84:stacked?.66:.74)*ratio);
    const height = width / ratio;
    const enter = reveal(t, 0, .48);
    const scale = .018 + .982 * (1 - (1 - enter) ** 2);
    const dw = width * scale, dh = height * scale;
    g.save();
    try {
      g.translate(w / 2, h / 2);
      g.save();
      const dx=side?(pos==='left'?1:-1)*w*.19:0;
      const dy=stacked?(pos==='top'?1:-1)*h*.13:0;
      g.translate(dx*enter,dy*enter);
      g.beginPath();
      g.roundRect(-dw / 2, -dh / 2, dw, dh, Math.min(dw, dh) * .095);
      g.clip();
      if (ready) {
        if (frame) g.drawImage(src, -dw / 2, -dh / 2, dw, dh);
        else {
          const zoom = 1.012 + .043 * t, sw = iw / zoom, sh = ih / zoom;
          g.drawImage(src, (iw - sw) * (.32 + .36 * t), (ih - sh) * (.56 - .15 * t), sw, sh,
            -dw / 2, -dh / 2, dw, dh);
        }
      } else {
        g.fillStyle = '#e7e8e5'; g.fillRect(-dw / 2, -dh / 2, dw, dh);
      }
      g.restore();
      const area = (h - height) / 2;
      const gap = Math.min(50, area * .18), maxHeight = area - gap - Math.min(44, area * .15);
      const size = Math.max(1, Number(c.size) || 96), maxWidth = Math.min(w * .9, 1800);
      const caption=(...args)=>label(...args,c.focusTextEffect==='type');
      if(side||stacked){
        const tw=side?w*.32:maxWidth;
        const textX=side?(pos==='left'?-1:1)*w*.30:0;
        const mediaEdge=dy+(pos==='top'?-height/2:height/2);
        const textY=side?0:(mediaEdge+(pos==='top'?-h*.47:h*.47))/2;
        const room=side?h*.68:Math.abs(mediaEdge-(pos==='top'?-h*.47:h*.47));
        const gap=Math.min(18,room*.06);
        // Keep both lines in a separate text zone; the title has more room than the hint.
        g.translate(textX,textY+room*.13);
        caption(g,c.text,size,c.weight||600,c.color||'#222321',tw,room*.62,-gap,true,reveal(t,.18,.60));
        caption(g,c.hint,Math.min(38,Math.max(16,size*.29)),400,'#757773',tw,room*.32,0,false,reveal(t,.36,.76));
        return;
      }
      caption(g,c.text, size, c.weight || 600, c.color || '#222321', maxWidth, maxHeight,
        -height / 2 - gap, true, reveal(t, .18, .60));
      caption(g,c.hint, Math.min(38, Math.max(16, size * .29)), 400, '#757773', maxWidth, maxHeight,
        height / 2 + gap * .72, false, reveal(t, .36, .76));
    } finally { g.restore(); }
  };
})();
