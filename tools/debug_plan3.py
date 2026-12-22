from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox','--disable-dev-shm-usage'])
    ctx = b.new_context(viewport={'width':1280,'height':900})
    pg = ctx.new_page()
    pg.add_init_script("""
      window.addEventListener('unhandledrejection', (e) => {
        console.error('UNHANDLED_REJECTION', (e.reason && (e.reason.stack || e.reason.message)) || String(e.reason));
      });
      window.addEventListener('error', (e) => console.error('WINDOW_ERROR', e.message));
    """)
    pg.on('console', lambda m: print(f'[{m.type}] {m.text[:400]}') if 'hmr' not in m.text else None)
    pg.on('pageerror', lambda e: print('PAGEERROR', str(e)[:400]))
    pg.goto('http://127.0.0.1:3000/', wait_until='domcontentloaded', timeout=60000)
    pg.wait_for_timeout(800)
    pg.get_by_role('button', name='Try with a demo wardrobe').first.click()
    pg.wait_for_url('**/wardrobe', timeout=30000)
    pg.wait_for_timeout(1500)
    print('items in store hint:', pg.locator('.topbar').inner_text()[:60])
    pg.goto('http://127.0.0.1:3000/planner', wait_until='domcontentloaded')
    pg.wait_for_timeout(5000)
    print('filled:', pg.locator('.look-slot:not([data-empty="true"])').count())
    # Try the manual button to see if the engine works at all in this context
    pg.get_by_role('button', name='Plan my week').click()
    pg.wait_for_timeout(5000)
    print('filled after manual:', pg.locator('.look-slot:not([data-empty="true"])').count())
    print('status:', pg.locator('[role=status]').first.inner_text()[:200] if pg.locator('[role=status]').count() else 'none')
    b.close()
