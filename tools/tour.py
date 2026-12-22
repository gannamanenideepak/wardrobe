"""Tester harness: open every Alimrah route, capture console errors and screenshots."""
import sys
from playwright.sync_api import sync_playwright

ROUTES = [
    ('/', 'landing'),
    ('/wardrobe', 'wardrobe'),
    ('/planner', 'planner'),
    ('/mirror', 'mirror'),
    ('/insights', 'insights'),
    ('/add', 'add'),
    ('/profile', 'profile'),
]

width = int(sys.argv[1]) if len(sys.argv) > 1 else 1440
height = int(sys.argv[2]) if len(sys.argv) > 2 else 900
suffix = sys.argv[3] if len(sys.argv) > 3 else 'desktop'
full = len(sys.argv) <= 4 or sys.argv[4] != 'viewport'

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage'])
    page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=1)
    problems = []
    page.on('console', lambda m: problems.append(f"console.{m.type}: {m.text[:300]}") if m.type == 'error' else None)
    page.on('pageerror', lambda e: problems.append(f"pageerror: {str(e)[:300]}"))
    page.on('response', lambda r: problems.append(f"http {r.status}: {r.url[:160]}") if r.status >= 400 else None)

    for path, name in ROUTES:
        problems.clear()
        page.goto(f'http://127.0.0.1:3000{path}', wait_until='domcontentloaded', timeout=60000)
        page.wait_for_timeout(2200)
        out = f'shots/{name}-{suffix}.png'
        page.screenshot(path=out, full_page=full)
        title = page.title()
        body = page.inner_text('body')[:120].replace('\n', ' | ')
        print(f'== {path} :: {title}')
        print(f'   text: {body}')
        if problems:
            for problem in problems[:8]:
                print('   !', problem)
        else:
            print('   clean (no console errors, no failed requests)')
    browser.close()
