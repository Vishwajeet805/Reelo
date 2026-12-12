/* Moves to the next Reel by scrolling, then verifies that the active video changed. */
(() => {
  function findScroller(video) {
    for (let el = video.parentElement; el && el !== document.body; el = el.parentElement) {
      if (/auto|scroll|overlay/.test(getComputedStyle(el).overflowY) && el.scrollHeight > el.clientHeight + 10) return el;
    }
    const root = document.scrollingElement;
    return root && root.scrollHeight > root.clientHeight + 10 ? root : null;
  }

  class Navigator {
    constructor({ getActive, verifyMs = 1500 }) {
      Object.assign(this, { getActive, verifyMs, busy: false });
    }

    // Resolves 'moved', 'failed' or 'ignored'.
    async next(video) {
      if (this.busy) return 'ignored';
      const scroller = findScroller(video);
      if (!scroller) return 'failed'; // never scroll blindly
      this.busy = true;
      const src = video.currentSrc;
      const stuck = () => this.getActive() === video && video.currentSrc === src;
      const wait = () => new Promise((resolve) => setTimeout(resolve, this.verifyMs));
      try {
        const page = () => scroller.scrollBy({ top: scroller.clientHeight, behavior: 'smooth' });
        const top = video.getBoundingClientRect().top;
        const target = [...scroller.querySelectorAll('video')]
          .find((v) => v !== video && v.getBoundingClientRect().top > top + 10);
        if (target) target.scrollIntoView({ block: 'center', behavior: 'smooth' });
        else page();
        await wait();
        if (stuck()) { page(); await wait(); } // one retry, only if nothing moved
        return stuck() ? 'failed' : 'moved';
      } finally {
        this.busy = false;
      }
    }
  }
  globalThis.Reelo = { ...globalThis.Reelo, Navigator, findScroller };
})();
