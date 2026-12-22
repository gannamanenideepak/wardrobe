from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox','--disable-dev-shm-usage'])
    pg = b.new_page(viewport={'width':1280,'height':900})
    logs=[]
    pg.on('console', lambda m: logs.append(f'[{m.type}] {m.text[:200]}') if 'hmr' not in m.text else None)
    pg.on('pageerror', lambda e: logs.append('PAGEERROR ' + str(e)[:300]))
    pg.goto('http://127.0.0.1:3000/', wait_until='domcontentloaded', timeout=60000)
    pg.wait_for_timeout(1000)
    pg.get_by_role('button', name='Try with a demo wardrobe').first.click()
    pg.wait_for_url('**/wardrobe', timeout=30000)
    pg.wait_for_timeout(2000)
    print('wardrobe heading:', pg.locator('h1').first.inner_text())
    pg.goto('http://127.0.0.1:3000/planner', wait_until='domcontentloaded')
    for i in range(6):
        pg.wait_for_timeout(1500)
        filled = pg.locator('.look-slot:not([data-empty="true"])').count()
        reason = pg.locator('.day-reason').first.inner_text()[:50]
        print(f't+{(i+1)*1.5:.1f}s filled={filled} reason={reason!r}')
    print('--- logs ---')
    for l in logs[-12:]: print(l)
    b.close()
