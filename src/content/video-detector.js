/* Selects the active Reel video. Classic script: MV3 content scripts cannot be declared as ES modules. */
(() => {
  const MIN_RATIO = 0.6;   // share of the video that must be on screen
  const SWITCH_MARGIN = 0.1; // hysteresis: a challenger must beat the current video by this

  function visibility(rect, vw, vh) {
    const w = Math.max(0, Math.min(rect.right, vw) - Math.max(rect.left, 0));
    const h = Math.max(0, Math.min(rect.bottom, vh) - Math.max(rect.top, 0));
    const area = rect.width * rect.height;
    const distance = Math.hypot((rect.left + rect.right - vw) / 2, (rect.top + rect.bottom - vh) / 2);
    return { ratio: area ? (w * h) / Math.min(area, vw * vh) : 0, distance };
  }

  // Order: enough visibility > playing > more visible > nearer the centre.
  function selectActive(candidates, current) {
    const eligible = candidates.filter((c) => c.ratio >= MIN_RATIO)
      .sort((a, b) => (b.playing - a.playing) || (b.ratio - a.ratio) || (a.distance - b.distance));
    const best = eligible[0];
    if (!best) return null;
    const held = eligible.find((c) => c.video === current);
    if (held && held.playing >= best.playing && best.ratio - held.ratio < SWITCH_MARGIN &&
        held.distance <= best.distance) return current;
    return best.video;
  }

  class VideoDetector {
    constructor({ onChange, isEnabled = () => true }) {
      this.onChange = onChange;
      this.isEnabled = isEnabled;
      this.videos = new Set();
      this.active = null;
      this.timer = null;
      this.schedule = () => {
        if (this.timer === null) this.timer = setTimeout(() => this.evaluate(), 100);
      };
    }

    start() {
      if (this.abort) return;
      this.abort = new AbortController();
      const options = { capture: true, passive: true, signal: this.abort.signal };
      // Media events do not bubble, so listen in the capture phase.
      for (const type of ['play', 'playing', 'pause', 'loadedmetadata', 'emptied', 'scroll', 'visibilitychange']) {
        document.addEventListener(type, this.schedule, options);
      }
      window.addEventListener('resize', this.schedule, options);
      window.addEventListener('popstate', this.schedule, options);
      this.intersection = new IntersectionObserver(this.schedule, { threshold: [0, 0.25, 0.6, 0.9, 1] });
      this.mutation = new MutationObserver(this.schedule);
      this.mutation.observe(document.documentElement, { childList: true, subtree: true });
      this.evaluate();
    }

    sync() {
      const found = new Set(document.querySelectorAll('video'));
      for (const video of this.videos) {
        if (!found.has(video)) { this.intersection.unobserve(video); this.videos.delete(video); }
      }
      for (const video of found) {
        if (!this.videos.has(video)) { this.videos.add(video); this.intersection.observe(video); }
      }
    }

    evaluate() {
      clearTimeout(this.timer);
      this.timer = null;
      if (!this.abort) return;
      this.sync();
      const candidates = !this.isEnabled() || document.hidden ? [] : [...this.videos].map((video) => ({
        video,
        playing: Number(!video.paused && !video.ended),
        ...visibility(video.getBoundingClientRect(), window.innerWidth, window.innerHeight),
      }));
      const next = selectActive(candidates, this.active);
      if (next === this.active) return;
      const previous = this.active;
      this.active = next;
      this.onChange(next, previous);
    }

    stop() {
      if (!this.abort) return;
      this.abort.abort();
      this.abort = null;
      clearTimeout(this.timer);
      this.timer = null;
      this.intersection.disconnect();
      this.mutation.disconnect();
      this.videos.clear();
      this.active = null;
    }
  }

  globalThis.Reelo = { ...globalThis.Reelo, VideoDetector, selectActive, visibility };
})();
