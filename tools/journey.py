"""Tester journey: setup, upload, plan week, swap, mark worn, reload, persistence."""
import re
from playwright.sync_api import sync_playwright, expect

BASE = 'http://127.0.0.1:3000'
results = []

def check(name, ok, detail=''):
    results.append((name, bool(ok), detail))
    print(('PASS ' if ok else 'FAIL ') + name + (f'  -- {detail}' if detail and not ok else ''))

with sync_playwright() as p:
    browser = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage'])
    ctx = browser.new_context(viewport={'width': 1280, 'height': 900})
    page = ctx.new_page()
    errors = []
    page.on('console', lambda m: errors.append(m.text[:200]) if m.type == 'error' and 'hmr' not in m.text else None)
    page.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)[:200]))

    # 1. Landing -> demo wardrobe
    page.goto(BASE + '/', wait_until='domcontentloaded', timeout=60000)
    page.wait_for_timeout(1200)
    page.get_by_role('button', name='Try with a demo wardrobe').first.click()
    page.wait_for_url('**/wardrobe', timeout=30000)
    page.wait_for_timeout(2200)
    check('landing demo button reaches wardrobe', page.url.endswith('/wardrobe'), page.url)
    heading = page.locator('h1').first.inner_text()
    check('wardrobe shows the demo owner', 'Aarav' in heading, heading)
    check('wardrobe has 36 pieces', '36 pieces' in page.inner_text('body'), '')

    # 2. Open an item, check detail card, close it
    page.locator('.garment').first.click()
    page.wait_for_timeout(700)
    dialog = page.locator('[role="dialog"]')
    check('tapping a garment opens the detail card', dialog.count() == 1)
    page.screenshot(path='shots/journey/01-item-detail.png')
    page.keyboard.press('Escape')
    page.wait_for_timeout(400)
    check('Escape closes the detail card', page.locator('[role="dialog"]').count() == 0)

    # 3. Search dims non-matching pieces, then list view
    page.fill('#wardrobe-search', 'linen')
    page.wait_for_timeout(500)
    dimmed = page.locator('.rail-slot[data-dim="true"]').count()
    check('search dims non-matching rail pieces', dimmed > 0, f'dimmed={dimmed}')
    page.screenshot(path='shots/journey/02-search.png')
    page.get_by_role('button', name='Clear ·', exact=False).click()
    page.get_by_role('button', name='List').click()
    page.wait_for_timeout(400)
    check('accessible list view renders rows', page.locator('.item-row').count() > 10, str(page.locator('.item-row').count()))
    page.get_by_role('button', name='Wardrobe').last.click()
    page.wait_for_timeout(300)

    # 4. Planner: auto plan exists, re-plan, shuffle, mark worn
    page.goto(BASE + '/planner', wait_until='domcontentloaded')
    page.wait_for_timeout(800)
    cards = page.locator('.day-card')
    check('planner renders seven days', cards.count() == 7, str(cards.count()))
    try:
        page.wait_for_function("document.querySelectorAll('.look-slot:not([data-empty=\"true\"])').length >= 18", timeout=20000)
    except Exception as exc:
        print('   (waited for slots)', str(exc)[:80])
    filled = page.locator('.look-slot:not([data-empty="true"])').count()
    check('planner fills outfit slots for the week', filled >= 18, f'filled slots={filled}')
    first = cards.first
    reason_before = first.locator('.day-reason').inner_text()
    first.get_by_role('button', name=re.compile('Shuffle')).click()
    page.wait_for_timeout(1200)
    reason_after = first.locator('.day-reason').inner_text()
    check('shuffle changes the day reason', reason_before != reason_after)
    first.get_by_role('button', name=re.compile('Mark worn')).click()
    page.wait_for_timeout(900)
    check('mark worn updates the card', first.get_attribute('data-worn') == 'true', first.get_attribute('data-worn') or '')
    page.screenshot(path='shots/journey/03-planner.png')

    # 5. Swap one slot via the picker
    first.locator('.look-slot').first.click()
    page.wait_for_timeout(600)
    picker = page.locator('.swap-grid .swap-item')
    check('swap picker lists eligible pieces', picker.count() > 0, str(picker.count()))
    second_piece = picker.nth(1)
    label = second_piece.inner_text()
    second_piece.click()
    page.wait_for_timeout(900)
    check('swap picker closes after choosing', page.locator('.swap-grid').count() == 0)
    check('swapped day reason is rewritten', 'put together by you' in first.locator('.day-reason').inner_text(), first.locator('.day-reason').inner_text()[:80])

    # 6. Mirror from the day
    first.get_by_role('link', name=re.compile('Mirror')).first.click()
    page.wait_for_url('**/mirror**', timeout=15000)
    page.wait_for_timeout(1600)
    check('mirror opens for the day', '/mirror' in page.url, page.url)
    check('mirror shows a flat lay', page.locator('.flat-piece').count() >= 2, str(page.locator('.flat-piece').count()))
    page.screenshot(path='shots/journey/04-mirror.png')
    page.get_by_role('button', name=re.compile('Save look')).first.click()
    page.wait_for_timeout(900)
    check('mirror saves a look', 'Saved to favourite looks' in page.inner_text('body'))

    # 7. Upload a photo
    page.goto(BASE + '/add', wait_until='domcontentloaded')
    page.wait_for_timeout(1200)
    before = page.inner_text('body')
    page.locator('input[type=file]').first.set_input_files('shots/journey/test-trousers.png')
    page.wait_for_timeout(2600)
    drafts = page.locator('.draft-card')
    check('upload creates a draft card', drafts.count() == 1, str(drafts.count()))
    page.fill('.draft-fields input', 'Test corduroy trousers')
    page.locator('.draft-fields select').first.select_option('bottom')
    page.screenshot(path='shots/journey/05-upload.png')
    page.get_by_role('button', name=re.compile('Save 1 piece')).click()
    page.wait_for_timeout(1200)
    check('upload saves into the wardrobe', 'added to your wardrobe' in page.inner_text('body'))

    # 8. Onboarding
    page.goto(BASE + '/profile?onboarding=1', wait_until='domcontentloaded')
    page.wait_for_timeout(1500)
    page.fill('#profile-name', 'Aarav Test')
    page.get_by_role('button', name='Continue').click()
    page.wait_for_timeout(300)
    page.get_by_role('button', name='Skip this').click()
    page.wait_for_timeout(300)
    for _ in range(8):
        save = page.get_by_role('button', name=re.compile('Save my wardrobe'))
        if save.count() > 0:
            save.first.click()
            break
        cont = page.get_by_role('button', name='Continue')
        if cont.count() == 0:
            break
        cont.first.click()
        page.wait_for_timeout(250)
    page.wait_for_timeout(1800)
    check('onboarding saves and returns to the wardrobe', '/wardrobe' in page.url, page.url)
    check('saved name appears in the wardrobe heading', 'Aarav Test' in page.locator('h1').first.inner_text(), page.locator('h1').first.inner_text())

    # 9. Reload persistence
    page.reload(wait_until='domcontentloaded')
    page.wait_for_timeout(2500)
    body = page.inner_text('body')
    check('data survives a reload', 'Aarav Test' in body and '37 pieces' in body, body[:120].replace('\n', ' | '))
    page.goto(BASE + '/insights', wait_until='domcontentloaded')
    page.wait_for_timeout(1800)
    insights = page.inner_text('body')
    check('insights counts the saved look', 'Saved looks' in insights)
    page.screenshot(path='shots/journey/06-insights.png')
    page.goto(BASE + '/planner', wait_until='domcontentloaded')
    page.wait_for_timeout(2000)
    check('planner keeps the worn mark after reload', page.locator('.day-card[data-worn="true"]').count() >= 1, str(page.locator('.day-card[data-worn="true"]').count()))

    check('no unexpected console errors during the journey', len(errors) == 0, '; '.join(errors[:4]))
    browser.close()

failed = [r for r in results if not r[1]]
print(f'\n{len(results) - len(failed)}/{len(results)} checks passed')
if failed:
    print('FAILED:', [r[0] for r in failed])
