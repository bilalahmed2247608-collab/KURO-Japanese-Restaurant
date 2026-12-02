"""Render self-contained static pages. No third-party dependencies required."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PAGES = {
    'home': ('index.html', 'KURO — Stay Late. Eat Well.', 'Contemporary Japanese cooking, low lights and good company. Discover the KURO kitchen, explore our signature dishes and make an evening of it.', 'interior'),
    'menu': ('menu.html', 'The Menu — KURO Japanese Kitchen', 'Explore six signature Japanese dishes with an interactive tasting menu, ingredient reveals and a pickup order preview.', 'wagyu'),
    'story': ('story.html', 'Our Story — KURO Japanese Kitchen', 'Ingredient, instinct and intention. Discover the spirit of KURO and our contemporary approach to Japanese cooking.', 'craft'),
    'visit': ('visit.html', 'Your Evening — KURO Japanese Kitchen', 'Plan your KURO evening. Discover the dining concept, dinner hours, counter seating, reservations and pickup menu.', 'interior'),
}

def header(page):
    links = [('home', 'index.html', 'HOME'), ('menu', 'menu.html', 'MENU'), ('story', 'story.html', 'OUR STORY'), ('visit', 'visit.html', 'YOUR EVENING')]
    nav = ''
    for key, url, label in links:
        current_class = ' is-current' if key == page else ''
        current_attribute = ' aria-current="page"' if key == page else ''
        nav += f'<a href="{url}" class="nav-link{current_class}"{current_attribute}>{label}</a>'
    return f'''<header class="site-header">
      <a class="wordmark" href="index.html" aria-label="KURO home"><span class="brand-stamp" lang="ja">黒</span><span>KURO</span></a>
      <nav class="main-nav" aria-label="Main navigation">{nav}</nav>
      <div class="header-actions"><button class="header-reserve" data-reserve>BOOK A TABLE <span aria-hidden="true">↗</span></button><button class="order-button" id="open-cart" aria-label="Open order, 0 items" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Zm4 0V6a3 3 0 0 1 6 0v2"/></svg><span>ORDER</span><span class="cart-count" id="cart-count">0</span><span class="cart-amount" id="cart-amount">$0.00</span></button></div>
    </header>'''

FOOTER = '''<footer class="site-footer"><div class="footer-top"><div class="footer-intro"><span class="brand-stamp" lang="ja">黒</span><p>A modern Japanese kitchen.<br>For the food. For the feeling.</p></div><div class="footer-links"><span class="eyebrow">TAKE A LOOK AROUND</span><a href="index.html">Home</a><a href="menu.html">The menu</a><a href="story.html">Our story</a><a href="visit.html">Your evening</a></div><div class="footer-service"><span class="eyebrow">STAY A LITTLE LONGER</span><p>Dinner, Tuesday — Sunday<br>17:00 — late</p><button class="underlined-link" data-reserve>BOOK A TABLE <span aria-hidden="true">↗</span></button></div></div><a class="footer-wordmark" href="index.html" aria-label="KURO home">KURO<span lang="ja" aria-hidden="true">黒</span></a><div class="footer-bottom"><span>© KURO 2026</span><span>A RESTAURANT CONCEPT. ORDERS & RESERVATIONS ARE PREVIEWS.</span><button class="footer-allergens" data-allergens>ALLERGEN NOTE ↗</button></div></footer>'''

modals = (ROOT / 'src/modals.html').read_text()
for page, (filename, title, description, preload) in PAGES.items():
    menu_script = '<script src="menu.js" defer></script>' if page == 'menu' else ''
    skip = '#dish-title' if page == 'menu' else '#main-content'
    content = (ROOT / f'src/{page}.html').read_text()
    html = f'''<!doctype html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><meta name="theme-color" content="#290d0d"><meta name="description" content="{description}"><meta property="og:title" content="{title}"><meta property="og:description" content="{description}"><meta property="og:type" content="website"><title>{title}</title><link rel="icon" href="assets/favicon.svg" type="image/svg+xml"><link rel="preload" as="font" type="font/ttf" href="assets/antonio-400.ttf" crossorigin><link rel="preload" as="image" href="assets/{preload}.webp"><link rel="stylesheet" href="style.css"><link rel="stylesheet" href="brand.css"><script src="app.js" defer></script>{menu_script}</head>
<body data-page="{page}"><a class="skip-link" href="{skip}">Skip to content</a><div class="grain" aria-hidden="true"></div>
{header(page)}
{content}
{FOOTER if page != 'menu' else ''}
{modals}
</body></html>
'''
    (ROOT / filename).write_text(html)
    print(filename)
