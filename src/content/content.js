(() => {
  if (globalThis.Reelo.detector) return;
  const DELAY_MS = 100;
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
      badge.id = "reelo-control";
      badge.type = "button";
      badge.setAttribute("aria-label", "Reelo auto-scroll");
      badge.title = "Reelo · Auto-scroll";
      badge.innerHTML = '<svg width="100%" height="100%" viewBox="0 0 48 32" aria-hidden="true" focusable="false"><path d="M24 16C18 7 13 4 8.5 7.5 2 12.5 7 25 15 24c3.2-.4 6-4 9-8 3-4 5.8-7.6 9-8 8-1 13 11.5 6.5 16.5C35 28 30 25 24 16Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      badge.style.cssText = [
        "all:initial",
        "position:fixed",
        "top:18px",
        "right:18px",
        "z-index:2147483647",
        "width:46px",
        "height:46px",
        "display:grid",
        "place-items:center",
        "box-sizing:border-box",
        "padding:10px",
        "border:1px solid",
        "border-radius:50%",
        "opacity:.1",
        "cursor:pointer",
        "transition:opacity 180ms ease, color 180ms ease, background 180ms ease, border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease",
        "backdrop-filter:blur(12px)",
        "-webkit-backdrop-filter:blur(12px)",
        "outline:none"
      ].join(";");
      const isDarkInstagram = () => {
        const root = getComputedStyle(document.documentElement);
        const candidates = [
          root.getPropertyValue("--ig-primary-background").trim(),
          root.getPropertyValue("--ig-secondary-background").trim(),
          getComputedStyle(document.body).backgroundColor,
          root.backgroundColor
        ];
        for (const value of candidates) {
          const match = value.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
          if (match) {
            const [r, g, b] = match.slice(1).map(Number);
            return (0.2126 * r + 0.7152 * g + 0.0722 * b) < 128;
          }
        }
        return matchMedia("(prefers-color-scheme: dark)").matches;
      };
      let hovered = false;
      const syncTheme = () => {
        if (!badge) return;
        const dark = isDarkInstagram();
        badge.dataset.theme = dark ? "dark" : "light";
        badge.style.background = dark ? "rgba(0,0,0,.88)" : "rgba(255,255,255,.92)";
        badge.style.color = dark ? "#fff" : "#000";
        badge.style.borderColor = dark ? "rgba(255,255,255,.34)" : "rgba(0,0,0,.24)";
        badge.style.boxShadow = hovered
          ? (dark ? "0 0 0 1px rgba(255,255,255,.22)" : "0 0 0 1px rgba(0,0,0,.16)")
          : "none";
      };
      const brighten = () => {
        hovered = true;
        syncTheme();
        badge.style.opacity = "1";
        badge.style.transform = "scale(1.06)";
      };
      const dim = () => {
        if (document.activeElement === badge) return;
        hovered = false;
        syncTheme();
        badge.style.opacity = ".1";
        badge.style.transform = "scale(1)";
      };
      syncTheme();
      badge.addEventListener("mouseenter", brighten);
      badge.addEventListener("mouseleave", dim);
      badge.addEventListener("focus", brighten);
      badge.addEventListener("blur", dim);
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
      syncTheme();
    }
    badge.setAttribute("aria-pressed", String(enabled));
    badge.setAttribute("aria-label", `Reelo auto-scroll ${enabled ? "on" : "off"}${note}`);
    badge.title = `Reelo · Auto-scroll ${enabled ? "ON" : "OFF"}${note}`;
    badge.style.borderColor = enabled ? (badge.dataset.theme === "dark" ? "rgba(255,255,255,.72)" : "rgba(0,0,0,.52)") : (badge.dataset.theme === "dark" ? "rgba(255,255,255,.34)" : "rgba(0,0,0,.24)");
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

  const themeObserver = new MutationObserver(() => {
    if (badge) {
      const wasHovered = badge.matches(":hover") || document.activeElement === badge;
      syncTheme();
      if (wasHovered) {
        badge.style.opacity = "1";
        badge.style.transform = "scale(1.06)";
      }
    }
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
  if (document.body) themeObserver.observe(document.body, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });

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
