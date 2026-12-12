/* Detects one completed play-through per active video element. */
(() => {
  class PlaybackMonitor {
    constructor({ onFinish, onResume }) {
      Object.assign(this, { onFinish, onResume });
    }

    attach(video) {
      if (video === this.video) return;
      this.detach();
      this.video = video;
      this.wasLoop = video.loop;
      video.loop = false;
      this.done = false;
      this.last = video.currentTime || 0;
      this.abort = new AbortController();

      const on = (type, fn) => video.addEventListener(type, fn, { signal: this.abort.signal });
      const finish = (reason) => {
        // Keep the completion latch set until a different active video is
        // attached. Instagram can restart the same media element at 0s.
        if (this.done) return;
        this.done = true;
        console.info("[Reelo] playback finished:", reason, {
          currentTime: video.currentTime,
          duration: video.duration,
          ended: video.ended,
          loop: video.loop
        });
        this.onFinish(video);
      };

      on("ended", () => finish("ended"));
      on("timeupdate", () => {
        const now = video.currentTime || 0;
        const duration = video.duration;
        const wrapped = Number.isFinite(duration) && duration > 2 &&
          this.last > duration - 0.75 && now < 0.75 && this.last > now;
        const nearEnd = Number.isFinite(duration) && duration > 2 &&
          !video.seeking && now >= duration - 0.25;
        this.last = now;
        if (wrapped) finish("loop-wrap");
        else if (nearEnd) finish("timeupdate-near-end");
        if (video.loop) video.loop = false;
      });

      // Do not clear completion on play/playing/emptied. Instagram may restart
      // the same element after the end, which previously cancelled the timer.
      // A newly detected active video resets the latch in attach().
      on("loadedmetadata", () => {
        if (!this.done) this.last = video.currentTime || 0;
      });
    }

    detach() {
      if (!this.video) return;
      this.abort.abort();
      this.video.loop = this.wasLoop;
      this.video = null;
      this.abort = null;
      this.done = false;
    }
  }

  globalThis.Reelo = { ...globalThis.Reelo, PlaybackMonitor };
})();
