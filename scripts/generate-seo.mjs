import { mkdir, readFile, writeFile } from 'node:fs/promises';

const config = JSON.parse(await readFile(new URL('../src/seo.json', import.meta.url), 'utf8'));
const template = await readFile(new URL('../dist/index.html', import.meta.url), 'utf8');
const destination = new URL('../dist/seo/', import.meta.url);
await mkdir(destination, { recursive: true });

const escapeHtml = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
for (const [path, page] of Object.entries(config.pages)) {
  if (path === '/') continue;
  const html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(page.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/>/, `<meta name="description" content="${escapeHtml(page.description)}" />`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${escapeHtml(config.origin + path)}" />`);
  await writeFile(new URL(`${path.split('/').pop()}.html`, destination), html);
}
