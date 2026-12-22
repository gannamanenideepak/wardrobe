from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(args=['--no-sandbox', '--disable-dev-shm-usage'])
    pg = b.new_page(viewport={'width': 1200, 'height': 800})
    pg.on('console', lambda m: print(f'[{m.type}] {m.text[:300]}'))
    pg.on('pageerror', lambda e: print('PAGEERROR', str(e)[:500]))
    pg.goto('http://127.0.0.1:3000/wardrobe', wait_until='domcontentloaded', timeout=60000)
    pg.wait_for_timeout(5000)
    print('IDB present:', pg.evaluate("typeof indexedDB"))
    print('body:', pg.inner_text('body')[:200].replace('\n',' | '))
    info = pg.evaluate("""async () => {
      try {
        const dbs = await indexedDB.databases();
        return { dbs };
      } catch (e) { return { error: String(e) }; }
    }""")
    print('databases:', info)
    b.close()
