/* Advances to the next Reel using scroll containers and input fallbacks. */
(() => {
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function isScrollable(el) {
    if (!el || el === document.body || el === document.documentElement) return false;
    const style = getComputedStyle(el);
    return /auto|scroll|overlay|hidden|clip/.test(style.overflowY) &&
      el.scrollHeight > el.clientHeight + 24;
  }

  function findScrollers(video) {
    const result = [];
    for (let el = video.parentElement; el; el = el.parentElement) {
      if (isScrollable(el)) result.push(el);
      if (el === document.body) break;
    }
    const root = document.scrollingElement;
    if (root && root.scrollHeight > root.clientHeight + 24) result.push(root);
    return [...new Set(result)];
  }

  class Navigator {
    constructor({ getActive, verifyMs = 1200 }) {
      Object.assign(this, { getActive, verifyMs, busy: false });
    }

    async next(video) {
      if (this.busy || !video?.isConnected) return "ignored";
      this.busy = true;
      const originalSrc = video.currentSrc || video.src;
      const originalTop = video.getBoundingClientRect().top;
      const moved = () => this.getActive() !== video ||
        (video.currentSrc || video.src) !== originalSrc ||
        (video.isConnected && Math.abs(video.getBoundingClientRect().top - originalTop) > Math.max(100, window.innerHeight * 0.15));
      const verify = async () => {
        await sleep(this.verifyMs);
        // Mutation/scroll observers normally refresh this; force a detector evaluation too.
        globalThis.Reelo?.detector?.schedule?.();
        return moved();
      };

      try {
        console.info("[Reelo] trying next Reel", {
          scrollers: findScrollers(video).length,
          videoCount: document.querySelectorAll("video").length
        });

        // Prefer an already-rendered next video. Instagram often keeps several Reels mounted.
        const currentTop = video.getBoundingClientRect().top;
        const nextVideo = [...document.querySelectorAll("video")]
          .filter((item) => item !== video && item.isConnected)
          .map((item) => ({ item, top: item.getBoundingClientRect().top }))
          .filter(({ top }) => top > currentTop + 40)
          .sort((a, b) => a.top - b.top)[0]?.item;

        if (nextVideo) {
          nextVideo.scrollIntoView({ block: "start", behavior: "smooth" });
          if (await verify()) return "moved";
        }

        // Try every real scrollable ancestor, nearest first.
        for (const scroller of findScrollers(video)) {
          const amount = Math.max(1, Math.floor(scroller.clientHeight * 0.9));
          scroller.scrollBy({ top: amount, behavior: "smooth" });
          if (await verify()) return "moved";
        }

        // Some Reel layouts handle wheel input on a non-scrollable overlay.
        const rect = video.getBoundingClientRect();
        const x = Math.max(0, Math.min(window.innerWidth - 1, rect.left + rect.width / 2));
        const y = Math.max(0, Math.min(window.innerHeight - 1, rect.top + rect.height / 2));
        const target = document.elementFromPoint(x, y) || video;
        target.dispatchEvent(new WheelEvent("wheel", {
          deltaY: Math.max(500, window.innerHeight * 0.85),
          deltaMode: WheelEvent.DOM_DELTA_PIXEL,
          bubbles: true,
          cancelable: true,
          composed: true,
          clientX: x,
          clientY: y
        }));
        if (await verify()) return "moved";

        // Keyboard fallback for layouts that expose ArrowDown navigation.
        const keyTarget = document.activeElement || document;
        keyTarget.dispatchEvent(new KeyboardEvent("keydown", {
          key: "ArrowDown", code: "ArrowDown", keyCode: 40, which: 40,
          bubbles: true, cancelable: true
        }));
        keyTarget.dispatchEvent(new KeyboardEvent("keyup", {
          key: "ArrowDown", code: "ArrowDown", keyCode: 40, which: 40,
          bubbles: true, cancelable: true
        }));
        if (await verify()) return "moved";

        // Last safe fallback: scroll the document viewport, not an arbitrary element.
        window.scrollBy({ top: Math.max(500, window.innerHeight * 0.9), behavior: "smooth" });
        if (await verify()) return "moved";

        console.warn("[Reelo] navigation could not verify a Reel change");
        return "failed";
      } finally {
        this.busy = false;
      }
    }
  }

  globalThis.Reelo = { ...globalThis.Reelo, Navigator, findScrollers };
})();
