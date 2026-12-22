from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox','--disable-dev-shm-usage'])
    ctx = b.new_context(viewport={'width':1280,'height':900})
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: print('PAGEERROR', str(e)[:200]))
    pg.goto('http://127.0.0.1:3000/planner', wait_until='domcontentloaded', timeout=60000)
    pg.wait_for_timeout(6000)
    print('filled:', pg.locator('.look-slot:not([data-empty="true"])').count())
    first = pg.locator('.day-card').first
    first.get_by_role('button', name='Mark worn').click()
    pg.wait_for_timeout(1200)
    print('worn before reload:', pg.locator('.day-card[data-worn="true"]').count())
    pg.reload(wait_until='domcontentloaded')
    pg.wait_for_timeout(3500)
    print('worn after reload:', pg.locator('.day-card[data-worn="true"]').count())
    print('filled after reload:', pg.locator('.look-slot:not([data-empty="true"])').count())
    print('lastWorn visible anywhere:', 'last worn' in pg.inner_text('body'))
    b.close()
