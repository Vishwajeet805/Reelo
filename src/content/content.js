(() => {
  if (globalThis.Reelo.detector) return; // prevent duplicate initialisation
  const DEBUG = true;
  const isReelPage = () => /^\/reels?(\/|$)/.test(location.pathname) || globalThis.REELO_TEST === true;

  let badge = null;
  function show(video) {
    if (!DEBUG) return;
    if (!video) { badge?.remove(); badge = null; return; }
    if (!badge) {
      badge = document.createElement('div');
      badge.id = 'reelo-debug';
      badge.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147483647;padding:6px 10px;' +
        'background:#11152b;color:#c4b5fd;font:12px sans-serif;border-radius:8px;pointer-events:none';
      document.documentElement.append(badge);
    }
    const d = Number.isFinite(video.duration) ? `${video.duration.toFixed(1)}s` : 'loading';
    badge.textContent = `Reelo: active video (${d})`;
  }

  const detector = new globalThis.Reelo.VideoDetector({
    isEnabled: isReelPage,
    onChange(video) {
      show(video);
      if (DEBUG) console.debug('[Reelo] active video:', video ?? 'none', location.pathname);
    },
  });
  globalThis.Reelo.detector = detector;
  detector.start();
})();
