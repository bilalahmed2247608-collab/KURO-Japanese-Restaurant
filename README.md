# KURO — Japanese Kitchen

A responsive restaurant concept with a dedicated home page and a separate interactive menu inspired by the supplied reference reel. Static HTML, CSS and JavaScript. No runtime dependencies.

## GitHub Pages

The complete website is at the repository root. In **Settings → Pages**, use **Deploy from a branch**, choose **main** and **/ (root)**, and save. The `.nojekyll` file makes GitHub serve the static files directly.

## Run locally

Open `index.html` in a browser, use VS Code Live Server, or run `python3 -m http.server 8000` and visit `http://localhost:8000`.

`src/` contains the page bodies and shared dialogs. After changing a template, run `python3 scripts/build-pages.py` to regenerate the four HTML pages in the project root. The browser serves the generated files directly.

## Pages and visual identity

- `index.html`: restaurant introduction, atmospheric room photography, signature plates, kitchen craft, dining and booking calls to action.
- `menu.html`: the original animated six-dish menu, now the second main-navigation page. `?dish=nigiri` and other dish IDs open the relevant plate directly.
- `story.html`: the restaurant's philosophy, kitchen approach and dining room.
- `visit.html`: sample service hours, counter/table dining information, pickup and accessible FAQ disclosures.
- Primary background: `#290d0d`. Secondary colour: `#dfe0c1`.
- Self-hosted Antonio display typography and DM Sans body typography. Their OFL licences are in `assets/`.

## Experience

- Six signature dishes, animated plate transitions, pointer tilt and ingredient callouts.
- Menu selection by mouse wheel, arrows, keyboard and mobile swipe.
- Persistent cart with quantity controls, pickup times, itemised tax and a complete order preview.
- Shared reservation previews and allergen notes on every page.
- Cart persistence between pages, home-page quick add buttons and direct menu links.
- Responsive layouts, keyboard focus management and reduced-motion support.

Orders and reservations are clearly labelled previews. They are stored only in the visitor's browser and are not submitted to a restaurant or payment provider. The restaurant, menu, prices and tax rate are illustrative. Replace them and connect a real ordering/reservations service before taking real bookings or orders.

## Assets

The six original dish cutouts were made with the built-in image generation tool and optimised into alpha-preserving WebP files. Final project paths: `assets/wagyu.webp`, `assets/nigiri.webp`, `assets/ramen.webp`, `assets/cod.webp`, `assets/chirashi.webp`, `assets/matcha.webp`.

The shared image prompt requested: “one square, ultra-sharp overhead product photograph, perfectly vertical camera, one fully visible circular matte charcoal-black ceramic plate centred at 90% of the canvas, subtle grey rim, soft directional studio lighting from the top left, actual transparent background outside the plate, authentic food texture, no table, utensils, text, logos or watermark.” Individual subjects were wagyu tataki with ponzu and black truffle; eight diagonal omakase nigiri; tonkotsu ramen with chashu, ajitama and nori; lacquered miso black cod with pickled ginger; colourful sashimi chirashi; and matcha cheesecake with black sesame and cream.

The new room photograph (`assets/interior.webp`) and kitchen-craft photograph (`assets/craft.webp`) were created with the built-in image generation tool. The room prompt requested a realistic intimate contemporary Japanese restaurant after dusk, walnut counter, burgundy walls, cream linen noren, softly lit tables, a darker left third for type, and no prominent people, text or logos. The kitchen prompt requested an authentic documentary close-up of hands shaping nigiri at a walnut counter, a burgundy apron, fish slices, linen and a Japanese knife, with warm side light and no face or text.

Antonio and DM Sans are self-hosted with their SIL Open Font License files. Japanese glyphs use browser font fallbacks. All images and application assets are self-hosted.
