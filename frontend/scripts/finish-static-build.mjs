import { readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve('dist/portfolio/browser');
const indexable = [
  '/',
  '/lab/',
  '/lab/accounting/',
  '/lab/realtime/',
  '/lab/api/',
  '/lab/assistant/',
  '/lab/agent/',
  '/github/',
  '/connect/',
];
const origin = process.env['PUBLIC_SITE_URL']?.replace(/\/$/, '') ?? '';
if (origin && !/^https:\/\/[a-z0-9]+(?:[a-z0-9.-]*[a-z0-9])?$/i.test(origin)) {
  throw new Error('PUBLIC_SITE_URL must be a public HTTPS origin without a path or credentials');
}

if (origin) {
  const projectPaths = (await Promise.all(['work', 'projects'].map(async (section) =>
    (await readdir(resolve(root, section), { withFileTypes: true }).catch(() => []))
      .filter((entry) => entry.isDirectory())
      .map((entry) => `/${section}/${entry.name}/`)
  ))).flat();
  const paths = [...indexable, '/work/', ...projectPaths];
  for (const path of paths) {
    const file = resolve(root, path.slice(1), 'index.html');
    const html = await readFile(file, 'utf8');
    const extras = `<meta name="portfolio-site-origin" content="${origin}"><link rel="canonical" href="${origin}${path}"><meta property="og:url" content="${origin}${path}">`;
    await writeFile(file, html.replace('</head>', `${extras}</head>`));
  }
  const entries = indexable.map((path) => `  <url><loc>${origin}${path}</loc></url>`).join('\n');
  await writeFile(root + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`);
}

await writeFile(root + '/robots.txt', `User-agent: *\nAllow: /\n${origin ? `Sitemap: ${origin}/sitemap.xml\n` : ''}`);
console.log(origin ? `SEO origin configured: ${origin}` : 'SEO origin pending: canonical URLs and sitemap withheld');
