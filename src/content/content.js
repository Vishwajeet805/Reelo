(() => {
  if (globalThis.Reelo.detector) return;
  const DELAY_MS = 100;
  const isReelPage = () => /^\/reels?(\/|$)/.test(location.pathname) || globalThis.REELO_TEST === true;
  const log = (...args) => console.info("[Reelo]", ...args);

  let enabled = false;
  let timer = null;
  let badge = null;
  let note = "";
  let hovered = false;
  const cancel = () => { clearTimeout(timer); timer = null; };

  function detectInstagramTheme() {
    const root = document.documentElement;
    const styles = getComputedStyle(root);
    const token = styles.getPropertyValue("--ig-primary-background").trim();
    const darkClass = root.classList.contains("__ig-dark-mode") ||
      root.classList.contains("ig-dark-mode") ||
      document.body?.classList.contains("__ig-dark-mode");
    const triplet = token.match(/(?:rgba?\()?\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i);
    if (triplet) {
      const [r, g, b] = triplet.slice(1).map(Number);
      return (0.2126 * r + 0.7152 * g + 0.0722 * b) < 128 ? "dark" : "light";
    }
    if (darkClass) return "dark";
    if (root.classList.contains("__ig-light-mode") ||
        document.body?.classList.contains("__ig-light-mode")) return "light";
    const background = styles.backgroundColor || getComputedStyle(document.body || root).backgroundColor;
    const rgb = background.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
    if (rgb) {
      const [r, g, b] = rgb.slice(1).map(Number);
      return (0.2126 * r + 0.7152 * g + 0.0722 * b) < 128 ? "dark" : "light";
    }
    return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function syncTheme() {
    if (!badge) return;
    const dark = detectInstagramTheme() === "dark";
    badge.dataset.theme = dark ? "dark" : "light";
    const styles = getComputedStyle(document.documentElement);
    const colorToken = (name, fallback) => {
      const value = styles.getPropertyValue(name).trim();
      if (!value) return fallback;
      return /^\\d{1,3}\\s*,/.test(value) ? "rgb(" + value + ")" : value;
    };
    const palette = dark
      ? {
          background: colorToken("--ig-primary-background", "#0C1014"),
          foreground: colorToken("--ig-primary-icon", "#F5F5F5"),
          border: colorToken("--ig-stroke", "#555555"),
          hover: colorToken("--ig-highlight-background", "#262626")
        }
      : {
          background: colorToken("--ig-primary-background", "#FFFFFF"),
          foreground: colorToken("--ig-primary-icon", "#262626"),
          border: colorToken("--ig-stroke", "#DBDBDB"),
          hover: colorToken("--ig-highlight-background", "#EFEFEF")
        };
    palette.activeBorder = palette.foreground;
    badge.style.background = hovered ? palette.hover : palette.background;
    badge.style.color = palette.foreground;
    badge.style.borderColor = enabled ? palette.activeBorder : palette.border;
    badge.style.boxShadow = hovered
      ? (dark ? "0 0 0 1px rgba(255,255,255,.16)" : "0 0 0 1px rgba(0,0,0,.10)")
      : "none";
  }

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
      badge.setAttribute("aria-label", "Reelo auto-scroll off");
      badge.title = "Reelo · Auto-scroll OFF";
      badge.innerHTML = '<svg width="100%" height="100%" viewBox="0 0 48 32" aria-hidden="true" focusable="false"><path d="M24 16C18 7 13 4 8.5 7.5 2 12.5 7 25 15 24c3.2-.4 6-4 9-8 3-4 5.8-7.6 9-8 8-1 13 11.5 6.5 16.5C35 28 30 25 24 16Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      badge.style.cssText = [
        "all:initial", "position:fixed", "top:18px", "right:18px",
        "z-index:2147483647", "width:46px", "height:46px",
        "display:grid", "place-items:center", "box-sizing:border-box",
        "padding:10px", "border:1px solid", "border-radius:50%",
        "opacity:.1", "cursor:pointer",
        "transition:opacity 180ms ease, color 180ms ease, background 180ms ease, border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease",
        "outline:none"
      ].join(";");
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
    }
    badge.setAttribute("aria-pressed", String(enabled));
    badge.setAttribute("aria-label", "Reelo auto-scroll " + (enabled ? "on" : "off") + note);
    badge.title = "Reelo · Auto-scroll " + (enabled ? "ON" : "OFF") + note;
    syncTheme();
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

  const themeObserver = new MutationObserver(() => syncTheme());
  themeObserver.observe(document.documentElement, {
    attributes: true, attributeFilter: ["class", "style", "data-theme"]
  });
  if (document.body) themeObserver.observe(document.body, {
    attributes: true, attributeFilter: ["class", "style", "data-theme"]
  });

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
