(() => {
  if (globalThis.Reelo.detector) return; // prevent duplicate initialisation
  const DEBUG = true;
  const DELAY_MS = 1000;
  const isReelPage = () => /^\/reels?(\/|$)/.test(location.pathname) || globalThis.REELO_TEST === true;
  const log = (...args) => { if (DEBUG) console.debug('[Reelo]', ...args); };

  let enabled = false; // off until clicked; saved settings arrive in Phase 3
  let timer = null;
  let badge = null;
  let note = '';

  const cancel = () => { clearTimeout(timer); timer = null; };

  function render() {
    if (!detector.active) { badge?.remove(); badge = null; return; }
    if (!badge) {
      badge = document.createElement('button');
      badge.id = 'reelo-debug';
      badge.type = 'button';
      badge.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147483647;padding:8px 12px;' +
        'background:#11152b;color:#c4b5fd;font:12px sans-serif;border:1px solid #6d5bd0;border-radius:8px;cursor:pointer';
      badge.addEventListener('click', () => {
        enabled = !enabled;
        note = '';
        cancel();
        if (enabled) monitor.attach(detector.active);
        else monitor.detach();
        render();
      });
      document.documentElement.append(badge);
    }
    badge.textContent = `Reelo: Auto Scroll ${enabled ? 'ON' : 'OFF'}${note}`;
  }

  async function advance(video) {
    const result = await navigator_.next(video);
    log('navigation', result);
    if (result === 'failed' && enabled && detector.active === video) {
      note = ' (could not move on)';
      monitor.detach(); // restores looping
      video.play().catch(() => {});
      render();
    }
  }

  const monitor = new globalThis.Reelo.PlaybackMonitor({
    onResume: cancel,
    onFinish(video) {
      cancel();
      const src = video.currentSrc;
      timer = setTimeout(() => {
        const userPaused = video.paused && !video.ended;
        if (enabled && detector.active === video && video.currentSrc === src && !userPaused) advance(video);
      }, DELAY_MS);
    },
  });

  const detector = new globalThis.Reelo.VideoDetector({
    isEnabled: isReelPage,
    onChange(video) {
      cancel();
      monitor.detach();
      note = '';
      if (enabled && video) monitor.attach(video);
      render();
      log('active video:', video ?? 'none', location.pathname);
    },
  });
  const navigator_ = new globalThis.Reelo.Navigator({ getActive: () => detector.active });
  globalThis.Reelo.detector = detector;
  detector.start();
})();
