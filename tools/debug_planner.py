from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox','--disable-dev-shm-usage'])
    pg = b.new_page(viewport={'width':1280,'height':900})
    pg.on('console', lambda m: print(f'[{m.type}] {m.text[:240]}') if 'hmr' not in m.text else None)
    pg.on('pageerror', lambda e: print('PAGEERROR', str(e)[:400]))
    pg.goto('http://127.0.0.1:3000/planner', wait_until='domcontentloaded', timeout=60000)
    pg.wait_for_timeout(4000)
    def state():
        return pg.evaluate("""() => {
          const cards = [...document.querySelectorAll('.day-card')];
          return cards.map(c => ({
            day: c.querySelector('.day-name')?.textContent,
            filled: c.querySelectorAll('.look-slot:not([data-empty="true"])').length,
            reason: c.querySelector('.day-reason')?.textContent?.slice(0, 40)
          }));
        }""")
    print('after auto-plan:', state())
    pg.get_by_role('button', name='Plan my week').click()
    pg.wait_for_timeout(4000)
    print('after manual plan:', state())
    print('notice:', pg.locator('[role=status]').first.inner_text()[:200] if pg.locator('[role=status]').count() else 'none')
    b.close()
