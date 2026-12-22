"""Screenshots a demo garment into a real PNG so the upload flow can be tested with a genuine photo file."""
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox','--disable-dev-shm-usage'])
    pg = b.new_page(viewport={'width': 360, 'height': 480})
    pg.goto('http://127.0.0.1:3000/demo/garment-13.svg', wait_until='load')
    pg.wait_for_timeout(400)
    pg.screenshot(path='shots/journey/test-trousers.png')
    b.close()
print('wrote shots/journey/test-trousers.png')
