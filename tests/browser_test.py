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
    page.evaluate("document.documentElement.style.setProperty('--ig-primary-background', '255, 255, 255')")
    page.wait_for_timeout(100)
    assert control.get_attribute("data-theme") == "light"
    assert control.evaluate("(el) => getComputedStyle(el).backgroundColor") == "rgb(255, 255, 255)"
    page.evaluate("document.documentElement.style.setProperty('--ig-primary-background', '12, 16, 20')")
    page.wait_for_timeout(100)
    assert control.get_attribute("data-theme") == "dark"
    assert control.evaluate("(el) => getComputedStyle(el).backgroundColor") == "rgb(12, 16, 20)"
    print("PASS Instagram light/dark theme sync")
    page.add_script_tag(url=URL.replace("tests/harness.html", "src/content/content.js"))
    assert page.locator("#reelo-control").count() == 1
    print("PASS duplicate init")

    page.evaluate("Reelo.detector.stop()")
    check("stop cleans up", None)
    browser.close()
