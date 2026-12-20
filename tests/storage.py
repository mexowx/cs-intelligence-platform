"""Exercise non-persistent and incomplete storage without real user records."""
import os
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.webkit.launch(executable_path=pw.webkit.executable_path)
    page = browser.new_page(**{k:v for k,v in pw.devices["iPhone 13"].items() if k!="default_browser_type"})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text[:240]) if m.type=='error' else None)
    page.add_init_script("""
    if (location.hash === '#malformed') localStorage.setItem('cs-plan-v3','{');
    if (location.hash === '#stale') localStorage.setItem('cs-plan-v3','{"plans":{},"it":{},"hq":[]}');
    if (location.hash === '#quota') Storage.prototype.setItem = () => {throw new DOMException('full','QuotaExceededError')};
    """)
    for case in ("malformed","stale","quota"):
        page.goto("about:blank")
        page.goto(os.environ["BASE_URL"]+"#"+case)
        page.locator(".verdict").tap()
        assert "33,768" in page.locator(".report").inner_text()
        page.get_by_role("button", name="Guided demo").tap()
        assert "154" in page.locator(".guide").first.inner_text()
        assert not errors,errors
        print("PASS",case,"WebKit",browser.version,flush=True)
    browser.close()
