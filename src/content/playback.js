/* Reports when the attached video finishes one play-through. */
(() => {
  class PlaybackMonitor {
    constructor({ onFinish, onResume }) { Object.assign(this, { onFinish, onResume }); }

    attach(video) {
      if (video === this.video) return;
      this.detach();
      this.video = video;
      this.wasLoop = video.loop;
      video.loop = false; // looping videos never fire `ended`
      this.done = false;
      this.last = video.currentTime;
      this.abort = new AbortController();
      const on = (type, fn) => video.addEventListener(type, fn, { signal: this.abort.signal });
      const finish = () => {
        if (this.done) return; // ignores duplicate ended / wrap signals
        this.done = true;
        this.onFinish(video);
      };
      on('ended', finish);
      on('timeupdate', () => {
        const { currentTime: now, duration } = video;
        // Fallback if the page turns loop back on: playback jumped from the end to the start.
        const wrapped = video.loop && this.last > duration - 0.6 && now < 0.6 && this.last > now;
        this.last = now;
        video.loop = false;
        if (wrapped) finish();
      });
      on('play', () => {
        if (this.done && this.last >= video.duration - 0.1) { this.done = false; this.onResume(); }
      });
      on('playing', () => { if (video.currentTime < 0.6) this.done = false; });
      on('emptied', () => { this.done = false; this.last = 0; this.onResume(); });
    }

    detach() {
      if (!this.video) return;
      this.abort.abort();
      this.video.loop = this.wasLoop;
      this.video = null;
    }
  }
  globalThis.Reelo = { ...globalThis.Reelo, PlaybackMonitor };
})();
