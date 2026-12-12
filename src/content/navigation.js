/* Advances to the next Reel by clicking Instagram's own visible Next Reel control. */
(() => {
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const NEXT_SELECTOR = '[aria-label="Navigate to next Reel"][role="button"]';

  function findNextButton() {
    return [...document.querySelectorAll(NEXT_SELECTOR)].find((button) => {
      const rect = button.getBoundingClientRect();
      const style = getComputedStyle(button);
      return button.isConnected && rect.width > 0 && rect.height > 0 &&
        style.display !== "none" && style.visibility !== "hidden" &&
        Number(style.opacity) !== 0;
    }) || null;
  }

  class Navigator {
    constructor({ getActive, verifyMs = 1200 }) {
      Object.assign(this, { getActive, verifyMs, busy: false });
    }

    async next(video) {
      if (this.busy || !video?.isConnected) return "ignored";
      this.busy = true;
      const originalSrc = video.currentSrc || video.src;
      try {
        const button = findNextButton();
        if (!button) {
          console.warn("[Reelo] Next Reel button not found");
          return "failed";
        }
        console.info("[Reelo] clicking Instagram Next Reel button");
        button.click();
        await sleep(this.verifyMs);
        globalThis.Reelo?.detector?.schedule?.();
        const changed = this.getActive() !== video ||
          (video.currentSrc || video.src) !== originalSrc ||
          !video.isConnected;
        if (changed) {
          console.info("[Reelo] Next Reel button click verified");
          return "moved";
        }
        console.warn("[Reelo] Next Reel button was clicked, but Reel change was not detected");
        return "failed";
      } finally {
        this.busy = false;
      }
    }
  }

  globalThis.Reelo = { ...globalThis.Reelo, Navigator, findNextButton };
})();
