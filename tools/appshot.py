import sys, asyncio
from playwright.sync_api import sync_playwright

url = sys.argv[1]; out = sys.argv[2]; w = int(sys.argv[3]); h = int(sys.argv[4])
full = len(sys.argv) > 5 and sys.argv[5] == 'full'
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1)
    pg = ctx.new_page()
    errs = []
    pg.on('console', lambda m: errs.append(f"{m.type}: {m.text}") if m.type in ('error','warning') else None)
    pg.on('pageerror', lambda e: errs.append(f"pageerror: {e}"))
    pg.goto(url, wait_until='domcontentloaded', timeout=45000)
    pg.wait_for_timeout(2500)
    pg.wait_for_timeout(1800)
    pg.screenshot(path=out, full_page=full)
    print('SHOT', out)
    for e in errs[:20]: print('LOG', e)
    b.close()
