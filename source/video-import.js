(() => {
  'use strict';

  const FPS = 24, MAX_SECONDS = 12, MAX_SIDE = 720;
  const MAX_PIXELS = 96 * 1024 * 1024 / 4;
  const timeoutError = () => new Error('Video import timed out. Try a smaller or re-encoded video.');

  // Subscribe before loading or seeking so cached media cannot race the listener.
  function waitFor(video, event, start, deadline) {
    return new Promise((resolve, reject) => {
      const cleanup = () => {
        clearTimeout(timer);
        video.removeEventListener(event, ready);
        video.removeEventListener('error', failed);
      };
      const ready = () => { cleanup(); resolve(); };
      const failed = () => {
        cleanup();
        reject(new Error('Cannot decode this video. Try a browser-supported MP4 or WebM.'));
      };
      const remaining = Math.min(15000, deadline - performance.now());
      if (remaining <= 0) { reject(timeoutError()); return; }
      const timer = setTimeout(() => { cleanup(); reject(timeoutError()); }, remaining);
      video.addEventListener(event, ready);
      video.addEventListener('error', failed);
      try { if (video.error) failed(); else start(); }
      catch (error) { cleanup(); reject(error); }
    });
  }

  window.importFocusVideo = async function importFocusVideo(file, onProgress) {
    if (!(file instanceof Blob) || !file.size) throw new Error('Select a non-empty video file.');
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    const frames = [];
    const deadline = performance.now() + 120000;
    const url = URL.createObjectURL(file);
    try {
      onProgress?.(0);
      await waitFor(video, 'loadeddata', () => { video.src = url; video.load(); }, deadline);
      const duration = Math.min(video.duration, MAX_SECONDS);
      if (!Number.isFinite(video.duration) || duration <= 0 || !video.videoWidth || !video.videoHeight) {
        throw new Error('A seekable video with a known duration and a video track is required.');
      }
      const count = Math.ceil(duration * FPS);
      const w = video.videoWidth, h = video.videoHeight;
      const scale = Math.min(1, MAX_SIDE / Math.max(w, h), Math.sqrt(MAX_PIXELS / (count * w * h)));
      const width = Math.max(1, Math.floor(w * scale)), height = Math.max(1, Math.floor(h * scale));
      const surface = typeof OffscreenCanvas !== 'undefined' && OffscreenCanvas.prototype.transferToImageBitmap
        ? new OffscreenCanvas(width, height) : null;
      const context = surface?.getContext('2d');
      for (let i = 0; i < count; i++) {
        if (i) await waitFor(video, 'seeked', () => { video.currentTime = i / FPS; }, deadline);
        if (video.readyState < 2) throw new Error('No decoded frame available at the requested time.');
        if (context) {
          context.drawImage(video, 0, 0, width, height);
          frames.push(surface.transferToImageBitmap());
        } else {
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Not enough memory to capture video frames.');
          ctx.drawImage(video, 0, 0, width, height);
          frames.push(canvas);
        }
        onProgress?.((i + 1) / count);
      }
      return { frames, fps: FPS, duration, name: file.name || 'Video' };
    } catch (error) {
      for (const frame of frames) {
        if (frame.close) frame.close(); else frame.width = frame.height = 0;
      }
      throw error;
    } finally {
      video.removeAttribute('src');
      try { video.load(); } finally { URL.revokeObjectURL(url); }
    }
  };
})();
