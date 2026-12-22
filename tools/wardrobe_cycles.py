"""Cycle 2 wardrobe review screenshots at three widths."""
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage'])
    for width, height, tag in [(1440, 950, '1440'), (768, 1000, '768'), (360, 800, '360')]:
        ctx = b.new_context(viewport={'width': width, 'height': height}, device_scale_factor=1)
        pg = ctx.new_page()
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:150]))
        pg.on('console', lambda m: errs.append(m.text[:150]) if m.type == 'error' and 'hmr' not in m.text else None)
        pg.goto('http://127.0.0.1:3000/wardrobe', wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_timeout(2600)
        heading = pg.locator('h1').first.inner_text()
        shoe_labels = pg.locator('.shoe-label').count()
        shoe_box = pg.locator('.shoe').first.bounding_box()
        pg.screenshot(path=f'shots/cycle2-wardrobe-{tag}.png', full_page=True)
        print(f'{tag}px: heading={heading!r} shoeLabels={shoe_labels} shoeBox={shoe_box["width"]:.0f}x{shoe_box["height"]:.0f} errors={errs[:2]}')
        # hover spread check
        pg.locator('.garment').first.hover()
        pg.wait_for_timeout(400)
        transform = pg.locator('.rail-slot').first.locator('.hanger-assembly').evaluate("el => getComputedStyle(el).transform")
        print(f'   hover transform: {transform}')
        ctx.close()
    b.close()
