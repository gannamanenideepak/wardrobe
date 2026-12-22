"""Mobile pass: 390x844, touches, overflow checks."""
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:3000'
routes = [('/', 'landing'), ('/wardrobe', 'wardrobe'), ('/planner', 'planner'), ('/mirror', 'mirror'), ('/insights', 'insights'), ('/add', 'add'), ('/profile', 'profile')]

with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    pg = ctx.new_page()
    errors = []
    pg.on('console', lambda m: errors.append(m.text[:160]) if m.type == 'error' and 'hmr' not in m.text else None)
    pg.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)[:160]))
    for path, name in routes:
        pg.goto(BASE + path, wait_until='domcontentloaded', timeout=60000)
        pg.wait_for_timeout(2600)
        overflow = pg.evaluate("() => ({ scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth })")
        bad = overflow['scrollW'] > overflow['clientW'] + 1
        print(f"{path:12s} overflow={'YES' if bad else 'no '} ({overflow['scrollW']}>{overflow['clientW']}) errors={len(errors)}")
        pg.screenshot(path=f'shots/mobile-{name}.png', full_page=True)
        if errors:
            for e in errors[:3]:
                print('   !', e)
            errors.clear()

    # touch gesture on the rail
    pg.goto(BASE + '/wardrobe', wait_until='domcontentloaded')
    pg.wait_for_timeout(2500)
    rail = pg.locator('.rail-scroll').first
    box = rail.bounding_box()
    if box:
        pg.mouse.move(box['x'] + box['width'] - 30, box['y'] + box['height'] / 2)
        pg.mouse.down()
        pg.mouse.move(box['x'] + 40, box['y'] + box['height'] / 2, steps=12)
        pg.mouse.up()
        pg.wait_for_timeout(500)
    print('rail scrollLeft after swipe:', pg.evaluate("document.querySelector('.rail-scroll')?.scrollLeft"))

    # drawer tap
    drawer = pg.get_by_role('button', name='Watches & wrist')
    drawer.click()
    pg.wait_for_timeout(600)
    print('drawer expanded:', pg.locator('.drawer[data-open="true"]').count())
    pg.screenshot(path='shots/mobile-wardrobe-drawer.png', full_page=False)

    # tab bar navigation
    pg.get_by_role('link', name='Week').last.click()
    pg.wait_for_url('**/planner', timeout=20000)
    print('tab bar navigates:', pg.url.endswith('/planner'))

    # item detail sheet on mobile
    pg.goto(BASE + '/wardrobe', wait_until='domcontentloaded')
    pg.wait_for_timeout(2000)
    pg.locator('.garment').first.tap()
    pg.wait_for_timeout(900)
    print('mobile detail sheet open:', pg.locator('[role=dialog]').count())
    pg.screenshot(path='shots/mobile-detail.png')
    b.close()
