"""Check the printable decision in both languages for each synthetic initiative."""
from pathlib import Path
import os
import fitz
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME") or None, args=["--no-sandbox"])
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    page.goto(Path("dist/index.html").resolve().as_uri())
    page.locator(".verdict").click()
    for j, key in enumerate(["RP-01", "QW-02", "CR-03"]):
        page.locator(".initiative select").select_option(index=j)
        for label, needle in [("English","Business problem"),("한국어","경영 현안")]:
            page.get_by_role("button",name=label,exact=True).first.click()
            page.emulate_media(media="print")
            assert page.locator(".report").is_visible()
            pdf = page.pdf(format="A4",margin={k:"10mm" for k in ("left","right","top","bottom")})
            doc = fitz.open(stream=pdf, filetype="pdf")
            content = "".join(p.get_text() for p in doc)
            print(key, label, len(doc), "page(s)",len(content),"chars",flush=True)
            assert len(doc)==1 and key in content and needle.replace(" ","") in "".join(content.split()),content[:160]
            assert "Independent portfolio" in content
            page.emulate_media(media="screen")
    browser.close()

