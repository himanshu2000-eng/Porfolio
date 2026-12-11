import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const browserRoot = resolve('dist/portfolio/browser');
const hashes = new Set();

async function inspect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      await inspect(path);
    } else if (entry.name === 'index.html') {
      const html = await readFile(path, 'utf8');
      for (const [, attributes, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
        if (/\bsrc\s*=/.test(attributes)) continue;
        const type = attributes.match(/\btype\s*=\s*["']([^"']+)["']/)?.[1] ?? 'text/javascript';
        if (type !== 'text/javascript' && type !== 'module') continue;
        hashes.add(`'sha256-${createHash('sha256').update(body).digest('base64')}'`);
      }
    }
  }
}

await inspect(browserRoot);
if (hashes.size === 0) throw new Error('No prerendered inline scripts found for CSP');
let source;
try {
  source = await readFile(resolve('../infra/nginx.conf'), 'utf8');
} catch {
  source = await readFile(resolve('nginx.conf'), 'utf8');
}
if (!source.includes('__CSP_SCRIPT_HASHES__')) throw new Error('Nginx CSP template is missing');
const result = source.replace('__CSP_SCRIPT_HASHES__', [...hashes].sort().join(' '));
await writeFile(resolve('dist/portfolio/nginx.conf'), result);
console.log(`Generated Nginx CSP with ${hashes.size} inline script hashes`);
