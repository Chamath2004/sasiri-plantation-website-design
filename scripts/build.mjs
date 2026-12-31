// Builds the site, then writes real HTML for every route so crawlers and AI agents need no JavaScript.
import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { build } from 'vite';

// Also read by vite.config.ts. Override it to build for another address, such as GitHub Pages.
process.env.SITE_URL ||= 'https://sasiriplantation.com';
const { origin, pathname } = new URL(process.env.SITE_URL);

await build();
await build({ build: { ssr: 'src/entry-server.tsx', outDir: 'dist-ssr', copyPublicDir: false } });

const { render, headTags, llmsTxt, PAGES } = await import('../dist-ssr/entry-server.js');
const template = await readFile('dist/index.html', 'utf8');

for (const path of [...Object.keys(PAGES), '/404']) {
  const html = template
    .replace(/<title>.*?<\/title>/s, () => headTags(path, origin))
    .replace('<div id="root"></div>', () => `<div id="root">${render(path)}</div>`);
  assert.equal(html.match(/<title>/g)?.length, 1, `${path}: expected one title`);
  assert.equal(html.match(/<h1[ >]/g)?.length, 1, `${path}: expected one h1`);
  assert.equal(html.includes('Page not found'), path === '/404', `${path}: wrong page rendered`);
  if (path === '/404') await writeFile('dist/404.html', html);
  else {
    await mkdir(`dist${path}`, { recursive: true });
    await writeFile(`dist${path}index.html`, html);
  }
}

await writeFile('dist/llms.txt', llmsTxt(origin));
const base = origin + pathname.replace(/\/*$/, '/');
const urls = Object.keys(PAGES).map(path => `  <url><loc>${base}${path.slice(1)}</loc></url>`).join('\n');
await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${base}sitemap.xml\n`);
