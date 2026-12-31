# Sasiri Plantation website

The live site is built from the React application in `src/`.
`sasiri-plantation.html` is the standalone prototype; editing it alone does not update the live React catalogue.

## Develop and build

```sh
npm ci
npm run dev
npx tsc --noEmit
npm run build
```

The plant catalogue is in `src/data/plants.ts`. Local plant photos are served from `public/images/`.
The Bombu and Etamba `*-illustration.jpg` assets are AI-generated leaf close-ups based on the supplied photographic style reference. Their cards are labelled "Illustrative image".
Bombu and Etamba support the stock editor and cart like the other plants. Their default stock is zero until the owner enters the correct quantities in Admin Stock. Existing browser stock values are preserved.
The original invoice logo remains in `src/assets/sasiri-logo.png`; its licence number is displayed in white by the header and footer.

## Stock editor

Open **Buy Plants → Admin Stock** and use the existing prototype password (`1234`).
Save Stock updates availability, quantity limits, and the current cart. Reset restores the last saved values.
Zero stock disables adding that plant to the cart.

Stock is stored under `sasiri_admin_stock_v1` in this browser's localStorage.
It is not shared across visitors, browsers, or devices. The password is a client-side editing gate, not server authentication.
Adding plants to an invoice does not record a sale or reduce stock automatically.

## SEO and AI agents

`npm run build` writes real HTML for every page, plus `404.html`, `robots.txt`, `sitemap.xml` and `llms.txt`.
Page titles, descriptions, business details and `llms.txt` text live in `src/utils/seo.ts`; update them there when the address, phone or hours change.
A new page needs a route in `src/App.tsx` and an entry in `PAGES`.
The public address defaults to `https://sasiriplantation.com` in `scripts/build.mjs`; set `SITE_URL` to build for another one.

## Publish to S3

```sh
npm run build
```

Upload the contents of `dist/`. With S3 website hosting, set the index document to `index.html` and the error document to `404.html`.
With CloudFront and a private bucket, map 403 and 404 errors to `/404.html` with status 404, and attach this viewer-request function so `/plants/` finds its file:

```js
function handler(event) {
  var request = event.request;
  if (request.uri.endsWith('/')) request.uri += 'index.html';
  else if (!request.uri.split('/').pop().includes('.')) request.uri += '/index.html';
  return request;
}
```

## Publish to GitHub Pages

```sh
SITE_URL=https://chamath2004.github.io/sasiri-plantation-website-design npm run build
```

GitHub Pages serves the `gh-pages` branch. Commit source changes to `master`, then copy the contents of `dist/` to `gh-pages`.
Push both branches and verify the Pages deployment workflow succeeds.
