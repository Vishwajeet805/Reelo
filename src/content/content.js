(() => {
  if (globalThis.Reelo.detector) return;
  const DELAY_MS = 1000;
  const isReelPage = () => /^\/reels?(\/|$)/.test(location.pathname) || globalThis.REELO_TEST === true;
  const log = (...args) => console.info("[Reelo]", ...args);

  let enabled = false;
  let timer = null;
  let badge = null;
  let note = "";

  const cancel = () => { clearTimeout(timer); timer = null; };

  function render() {
    if (!detector.active) {
      badge?.remove();
      badge = null;
      return;
    }
    if (!badge) {
      badge = document.createElement("button");
      badge.id = "reelo-debug";
      badge.type = "button";
      badge.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:2147483647;padding:8px 12px;" +
        "background:#11152b;color:#c4b5fd;font:12px sans-serif;border:1px solid #6d5bd0;border-radius:8px;cursor:pointer";
      badge.addEventListener("click", () => {
        enabled = !enabled;
        note = "";
        cancel();
        if (enabled) monitor.attach(detector.active);
        else monitor.detach();
        log("auto scroll", enabled ? "ON" : "OFF");
        render();
      });
      document.documentElement.append(badge);
    }
    badge.textContent = `Reelo: Auto Scroll ${enabled ? "ON" : "OFF"}${note}`;
  }

  async function advance(video) {
    log("advancing from Reel", video.currentSrc || video.src);
    const result = await navigator_.next(video);
    log("navigation result:", result);
    if (result === "failed" && enabled && detector.active === video) {
      note = " (could not move on)";
      monitor.detach();
      video.play().catch(() => {});
      render();
    }
  }

  const monitor = new globalThis.Reelo.PlaybackMonitor({
    onResume: () => {
      cancel();
      log("playback resumed");
    },
    onFinish(video) {
      cancel();
      const src = video.currentSrc || video.src;
      log("finish detected; navigating in", DELAY_MS, "ms");
      timer = setTimeout(() => {
        const userPaused = video.paused && !video.ended &&
          (!Number.isFinite(video.duration) || video.currentTime < video.duration - 0.75);
        if (enabled && detector.active === video &&
            (video.currentSrc || video.src) === src && !userPaused) {
          advance(video);
        } else {
          log("navigation cancelled: state changed", {
            enabled, stillActive: detector.active === video, userPaused
          });
        }
      }, DELAY_MS);
    }
  });

  const detector = new globalThis.Reelo.VideoDetector({
    isEnabled: isReelPage,
    onChange(video) {
      cancel();
      monitor.detach();
      note = "";
      if (enabled && video) monitor.attach(video);
      render();
      log("active video:", video ?? "none", location.pathname);
    }
  });

  const navigator_ = new globalThis.Reelo.Navigator({ getActive: () => detector.active });
  globalThis.Reelo.detector = detector;
  log("content script loaded", location.pathname, "Reels page:", isReelPage());
  detector.start();
})();
