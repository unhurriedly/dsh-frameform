(() => {
  'use strict';

  const fps = 30;
  const unsupported = '当前浏览器不支持 MP4 视频导出，请使用最新版 Chrome、Edge 或 Safari。';
  const types = ['video/mp4;codecs=avc1', 'video/mp4', 'video/mp4;codecs=vp9'];

  function record(canvas, stream, draw, duration, report) {
    return new Promise((resolve, reject) => {
      let recorder, timer, watchdog, finishing = false;
      const chunks = [];
      const clear = () => {
        clearTimeout(timer);
        clearTimeout(watchdog);
        document.removeEventListener('visibilitychange', visibility);
        if (recorder) recorder.onstart = recorder.ondataavailable = recorder.onstop = recorder.onerror = null;
      };
      const fail = message => {
        clear();
        if (recorder && recorder.state !== 'inactive') {
          try { recorder.stop(); } catch (_) { /* Already stopped. */ }
        }
        reject(new Error(message));
      };
      const visibility = () => {
        if (document.hidden) fail('导出已中断：请保持此页面在前台，然后重试。');
      };
      for (const mimeType of types) {
        try {
          if (MediaRecorder.isTypeSupported && !MediaRecorder.isTypeSupported(mimeType)) continue;
          recorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 12000000 });
          recorder.start();
          break;
        } catch (_) { recorder = null; }
      }
      if (!recorder) return fail(unsupported);
      recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
      recorder.onerror = () => fail('MP4 编码失败，请关闭其他占用资源的页面后重试。');
      recorder.onstop = () => {
        clear();
        if (!finishing || !chunks.length) return reject(new Error('录制未完成或没有生成视频数据，请重试。'));
        resolve(new Blob(chunks, { type: 'video/mp4' }));
      };
      document.addEventListener('visibilitychange', visibility);
      const start = performance.now();
      const frames = Math.max(2, Math.round(duration * fps));
      const interval = duration * 1000 / frames;
      let index = 0;
      // Anchor deadlines to the start so slow paints don't accumulate timing drift.
      function tick() {
        try {
          draw(index / (frames - 1));
          report(index / frames);
          const elapsed = performance.now() - start;
          index = Math.min(frames - 1, Math.max(index + 1, Math.floor(elapsed / interval)));
          if (lastDrawn) {
            timer = setTimeout(() => {
              try {
                finishing = true;
                recorder.stop();
                watchdog = setTimeout(() => fail('MP4 编码超时，请重试。'), 15000);
              } catch (_) { fail('无法完成录制，请重试。'); }
            }, Math.max(0, duration * 1000 - elapsed));
          } else {
            lastDrawn = index === frames - 1;
            timer = setTimeout(tick, Math.max(0, index * interval - elapsed));
          }
        } catch (error) { fail('渲染视频帧失败：' + (error.message || error)); }
      }
      let lastDrawn = false;
      tick();
    });
  }

  window.exportScene = async function exportScene(config, portraitBoolean, onProgress) {
    const duration = Number(config && config.duration);
    if (!Number.isFinite(duration) || duration <= 0) throw new Error('视频时长必须是大于零的秒数。');
    if (!window.MotionEngine || typeof window.MotionEngine.draw !== 'function') throw new Error('动画引擎尚未加载，无法导出。');
    await Promise.all([...new Set((config.sequence || [config]).map(c=>c.fontPreset))].map(id=>CardFonts.ready(id)));
    const canvas = document.createElement('canvas');
    if (!window.MediaRecorder || !canvas.captureStream) throw new Error(unsupported);
    if (document.hidden) throw new Error('请切回此页面，再开始导出。');
    canvas.width = portraitBoolean ? 1080 : 1920;
    canvas.height = portraitBoolean ? 1920 : 1080;
    const draw = progress => window.MotionEngine.draw(canvas, config, progress);
    const report = typeof onProgress === 'function' ? onProgress : () => {};
    let stream, link, url;
    try {
      draw(0);
      stream = canvas.captureStream(fps);
      const blob = await record(canvas, stream, draw, duration, report);
      const signature = await blob.slice(4, 8).text();
      if (signature !== 'ftyp') throw new Error('浏览器没有生成有效的 MP4 容器，请使用其他浏览器重试。');
      link = document.createElement('a');
      url = URL.createObjectURL(blob);
      link.href = url;
      link.download = `motion-${canvas.width}x${canvas.height}-${Date.now()}.mp4`;
      document.body.appendChild(link);
      link.click();
      report(1);
    } catch (error) {
      if (error && error.name === 'SecurityError') throw new Error('无法录制画布：请检查图片等素材的跨域权限。');
      throw new Error('视频导出失败：' + (error.message || error));
    } finally {
      if (stream) stream.getTracks().forEach(track => track.stop());
      if (link) link.remove();
      if (url) setTimeout(() => URL.revokeObjectURL(url), 60000);
      canvas.width = canvas.height = 0;
    }
  };
})();
