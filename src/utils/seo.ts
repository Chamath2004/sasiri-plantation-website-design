import { PLANTS } from '../data/plants';

const BASE = import.meta.env.BASE_URL;

/** Resolve a file in public/ from any route. */
export const assetUrl = (path: string) => /^https?:/.test(path) ? path : BASE + path;

/** Paths are served as folders on static hosts, so '/plants' and '/plants/' are the same page. */
export const normalizePath = (path: string) => path.endsWith('/') ? path : `${path}/`;

export const PAGES: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Sasiri Plantation | Plant Nursery in Deraniyagala, Sri Lanka',
    description: 'Sasiri Plantation is a Sri Lankan plant nursery in Noori, Deraniyagala. Native trees, fruit saplings, indoor and flowering plants, with island-wide delivery.',
  },
  '/plants/': {
    title: 'Buy Plants in Sri Lanka: Native, Fruit & Indoor | Sasiri Plantation',
    description: 'Browse native Sri Lankan trees such as Bombu, Etamba, Pelen and Karaw, plus durian, fruit saplings, indoor and flowering plants from Sasiri Plantation.',
  },
  '/location/': {
    title: 'Location, Opening Hours & Contact | Sasiri Plantation',
    description: 'Visit Sasiri Plantation at Ihala Polgaswaththa, Noori, Deraniyagala 71407, Sri Lanka. Open Monday to Sunday. Call or WhatsApp 071 043 7381.',
  },
};

export const NOT_FOUND = { title: 'Page not found | Sasiri Plantation', description: 'This page does not exist.' };

const BUSINESS = {
  '@type': 'GardenStore',
  name: 'Sasiri Plantation',
  description: PAGES['/'].description,
  telephone: '+94710437381',
  email: 'dharmasirihannayaka@gmail.com',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'D349B, Ihala Polgaswaththa, Noori',
    addressLocality: 'Deraniyagala',
    postalCode: '71407',
    addressCountry: 'LK',
  },
  areaServed: { '@type': 'Country', name: 'Sri Lanka' },
  hasMap: 'https://www.google.com/maps/place/Sasiri+Plantation/@6.9366389,80.4357864,17z',
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: '08:00', closes: '18:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Sunday', opens: '09:00', closes: '14:00' },
  ],
};

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** <head> tags for one page. `origin` is the public address without a path. */
export function headTags(path: string, origin: string): string {
  const page = PAGES[path];
  const { title, description } = page ?? NOT_FOUND;
  const tags = [`<title>${escape(title)}</title>`, `<meta name="description" content="${escape(description)}" />`];
  if (!page) return [...tags, '<meta name="robots" content="noindex" />'].join('\n    ');

  const absolute = (file: string) => /^https?:/.test(file) ? file : origin + BASE + file;
  const url = origin + BASE + path.slice(1);
  tags.push(
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="Sasiri Plantation" />',
    `<meta property="og:title" content="${escape(title)}" />`,
    `<meta property="og:description" content="${escape(description)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${absolute('images/hero.jpg')}" />`,
  );

  const graph: object[] = [{ ...BUSINESS, '@id': `${origin}${BASE}#business`, url: origin + BASE, image: absolute('images/hero.jpg') }];
  if (path === '/plants/') graph.push({
    '@type': 'ItemList',
    name: 'Plants at Sasiri Plantation',
    numberOfItems: PLANTS.length,
    itemListElement: PLANTS.map((plant, index) => ({
      '@type': 'ListItem', position: index + 1, name: plant.name, description: plant.description,
      image: absolute(plant.image),
    })),
  });
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  return [...tags, `<script type="application/ld+json">${json}</script>`].join('\n    ');
}

/** Plain-text summary for AI agents (https://llmstxt.org). */
export function llmsTxt(origin: string): string {
  const link = (path: string) => origin + BASE + path.slice(1);
  return `# Sasiri Plantation

> ${PAGES['/'].description}

- Address: D349B, Ihala Polgaswaththa, Noori, Deraniyagala 71407, Sri Lanka
- Phone and WhatsApp: +94 71 043 7381 (https://wa.me/94710437381)
- Email: dharmasirihannayaka@gmail.com
- Hours: Monday to Saturday 08:00-18:00, Sunday 09:00-14:00, public holidays by appointment
- Delivery: across Sri Lanka

## Buying

The website cart only creates a printable invoice. It does not send an order or take payment.
Prices are not published, and quantities shown on the site are not live stock.
Contact the nursery to confirm price and availability and to order.

## Pages

${Object.entries(PAGES).map(([path, page]) => `- [${page.title}](${link(path)}): ${page.description}`).join('\n')}

## Plants

${PLANTS.map(plant => {
    const care = [plant.light && `light: ${plant.light}`, plant.water && `water: ${plant.water}`, plant.level && `care level: ${plant.level}`].filter(Boolean).join(', ');
    return `- **${plant.name}** (${plant.category}): ${plant.description}${care ? ` Care: ${care}.` : ''}`;
  }).join('\n')}
`;
}
