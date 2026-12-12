"""Simulated DOM test (empty <video> elements, not real Instagram)."""
import pathlib
from playwright.sync_api import sync_playwright

URL = (pathlib.Path(__file__).parent / "harness.html").resolve().as_uri()
ACTIVE = "Reelo.detector.active?.id ?? null"

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 800, "height": 700})
    page.goto(URL)

    def check(name, expected):
        page.wait_for_timeout(300)
        got = page.evaluate(ACTIVE)
        print("PASS" if got == expected else "FAIL", name, got)
        assert got == expected

    check("initial video", "a")
    page.evaluate("b.scrollIntoView({block:'center'})")
    check("manual scroll", "b")
    page.evaluate("b.replaceWith(Object.assign(document.createElement('video'),{id:'d'}))")
    check("replaced", "d")
    page.evaluate("document.querySelectorAll('video').forEach(v=>v.remove())")
    check("all removed", None)
    page.evaluate("document.body.append(Object.assign(document.createElement('video'),{id:'e'})); scrollTo(0,0)")
    check("dynamic insert", "e")

    page.add_script_tag(url=URL.replace("tests/harness.html", "src/content/content.js"))
    control = page.locator("#reelo-control")
    assert control.count() == 1
    assert control.get_attribute("aria-label") == "Reelo auto-scroll off"
    print("PASS floating control")
    page.evaluate("""() => {
      const s = document.documentElement.style;
      s.setProperty('--ig-primary-background', '255, 255, 255');
      s.setProperty('--ig-primary-icon', '38, 38, 38');
      s.setProperty('--ig-stroke', '219, 219, 219');
      s.setProperty('--ig-highlight-background', '239, 239, 239');
    }""")
    page.wait_for_timeout(100)
    assert control.get_attribute("data-theme") == "light"
    assert control.evaluate("(el) => getComputedStyle(el).backgroundColor") == "rgb(255, 255, 255)"
    assert control.evaluate("(el) => getComputedStyle(el).color") == "rgb(38, 38, 38)"
    assert control.evaluate("(el) => getComputedStyle(el).borderColor") == "rgb(219, 219, 219)"
    control.dispatch_event("mouseenter")
    assert control.evaluate("(el) => getComputedStyle(el).backgroundColor") == "rgb(239, 239, 239)"
    page.evaluate("""() => {
      const s = document.documentElement.style;
      s.setProperty('--ig-primary-background', '12, 16, 20');
      s.setProperty('--ig-primary-icon', '245, 245, 245');
      s.setProperty('--ig-stroke', '85, 85, 85');
      s.setProperty('--ig-highlight-background', '38, 38, 38');
    }""")
    page.wait_for_timeout(100)
    assert control.get_attribute("data-theme") == "dark"
    assert control.evaluate("(el) => getComputedStyle(el).color") == "rgb(245, 245, 245)"
    assert control.evaluate("(el) => getComputedStyle(el).borderColor") == "rgb(85, 85, 85)"
    assert control.evaluate("(el) => getComputedStyle(el).backgroundColor") == "rgb(38, 38, 38)"
    print("PASS exact Instagram light/dark theme tokens")
    page.add_script_tag(url=URL.replace("tests/harness.html", "src/content/content.js"))
    assert page.locator("#reelo-control").count() == 1
    print("PASS duplicate init")

    page.evaluate("Reelo.detector.stop()")
    check("stop cleans up", None)
    browser.close()
