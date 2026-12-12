"""Simulated test with real video playback (generated clip), not real Instagram."""
import base64, pathlib, subprocess, tempfile
from playwright.sync_api import sync_playwright

URL = (pathlib.Path(__file__).parent / "harness.html").resolve().as_uri()
with tempfile.TemporaryDirectory() as tmp:
    clip = pathlib.Path(tmp) / "clip.webm"
    subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "lavfi", "-i", "color=s=90x160:d=1.5",
                    "-c:v", "libvpx", str(clip)], check=True)
    SRC = "data:video/webm;base64," + base64.b64encode(clip.read_bytes()).decode()

LOAD = """([src, id]) => { const v = document.getElementById(id); v.loop = true; v.src = src;
  return v.play(); }"""
ACTIVE = "Reelo.detector.active?.id"

def check(name, ok):
    print("PASS" if ok else "FAIL", name)
    assert ok

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 800, "height": 700})
    def fresh():
        page.goto(URL)
        page.wait_for_timeout(300)
        page.evaluate(LOAD, [SRC, "a"])

    fresh(); page.wait_for_timeout(4500)
    check("disabled: stays and loops", page.evaluate(ACTIVE) == "a" and page.evaluate("a.loop"))

    fresh(); page.click("#reelo-control"); page.wait_for_timeout(4500)
    check("ended: moves exactly one video", page.evaluate(ACTIVE) == "b")

    fresh(); page.click("#reelo-control"); page.evaluate("a.loop = true")
    page.wait_for_timeout(4500)
    check("page re-enables loop: still moves", page.evaluate(ACTIVE) == "b")

    fresh(); page.click("#reelo-control"); page.wait_for_timeout(1900)
    page.evaluate("a.dispatchEvent(new Event('ended')); a.dispatchEvent(new Event('ended'))")
    page.wait_for_timeout(3000)
    check("duplicate ended: one move", page.evaluate(ACTIVE) == "b")

    fresh(); page.click("#reelo-control")
    page.evaluate("a.dispatchEvent(new Event('ended'))")
    page.click("#reelo-control")
    page.wait_for_timeout(500)
    check("disable during 100ms delay: cancels", page.evaluate(ACTIVE) == "a" and page.evaluate("a.loop"))

    fresh(); page.evaluate("b.remove(); c.remove(); document.querySelector('#next-reel').remove()"); page.click("#reelo-control")
    page.wait_for_timeout(4000)
    check("nothing to scroll: fails safely", "could not move on" in page.locator("#reelo-control").get_attribute("title")
          and page.evaluate("a.loop && !a.paused"))
    browser.close()
