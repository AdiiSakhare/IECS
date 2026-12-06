# IECS website

Five pages: Home, About, Services, Products and Contact. The Products page is served at `products.html`. A complete redesign with pure white backgrounds, orange accents, self-hosted Manrope and IBM Plex Mono, responsive layouts and reduced-motion support.

## Run locally

Serve the project root with any static HTTP server. For example, with Python 3:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open http://127.0.0.1:4173. The home-page product dialog loads `js/catalog.json` over HTTP. To use the project's optional preview server with cache disabled, run `node scripts/serve.mjs`.

The optional maintenance scripts use Node.js 20 or newer. Run them from the project root after updating the page templates, configuration or cache-versioned assets:

```sh
node scripts/build.mjs
node scripts/check.mjs
node scripts/content-check.mjs
```

## Editing

- `config/site.json`: client-provided contact person, phone, email, Bhosari address and GSTIN.
- `config/services.json`: 23 documented capabilities organised into six service groups.
- `config/equipment.json`: six equipment capability groups and their supported application descriptions.
- `docs/FINAL-CONTENT-AUDIT.md`: 20-service brochure mapping, web verification sources, copy decisions and current QA results.
- `docs/CLIENT-ALIGNMENT.md`: source mapping, editorial decisions and validation for the company alignment.
- `scripts/build.mjs`: shared page templates, family summaries, navigation and copy. Running the build regenerates all five HTML pages, `js/catalog.json` and the page inventory in `js/pages.json`.
- `css/typography.css`: local fonts, responsive type scale, line heights, and letter spacing.
- `css/components.css`: shared component styles, variants, and responsive states.
- `css/site.css`: spacing and color tokens, global styles, and page layouts. Use the shared `--space-*` tokens for gaps, margins, and padding. Prefer 8px steps, with 4px steps for finer spacing.
- `js/site.js`: navigation, section index highlighting, home-page equipment dialogs, and service interactions.
- `assets/generated/`: optimized new visuals; originals remain in `/workspace/generated_images` in the creation workspace.

For GitHub Pages, publish from the branch root. If you upload the site to a static host manually, upload the five root HTML pages, `css/`, `js/`, and the public images, fonts and icons under `assets/`.

## Browser checks

With Playwright installed and the preview server running:

```sh
node scripts/browser-check.mjs
```

Optional environment variables: `CHROMIUM_PATH` for an existing Chromium executable, `PLAYWRIGHT_MODULE` for a provisioned Playwright module and `PREVIEW_URL` for another local preview address. The check covers every page at 320, 390, 768 and 1440 pixels, then exercises product section links, home-page product dialogs and service accordions. `--flows-only` reruns just those interactions.

## Contact behavior

The Contact page is a static directory with email, phone and address. There is no enquiry form, brief export, submission handler or backend requirement. Contact values live in `config/site.json`. The published directory uses the supplied client details, standard email and phone links, and an address search on Google Maps. The map link searches the address; it is not a verified coordinate pin. Unconfirmed opening hours are not published. The site supports GitHub Pages, including hosting under a repository subpath or a custom domain.

## Equipment imagery

The Products page lists individual equipment entries on one page. Its catalogue images are 960 × 720 WebP assets under `assets/generated/catalog/`, with original product photos where available and illustrative images for the remaining entries. Generated images do not establish exact specifications or commercial configurations. The About page includes workshop illustrations based on client references.
