// Minimal static file server for the built docs used by Playwright.
import { existsSync } from 'node:fs';
import { basename, join, normalize, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? 'docs/dist');
const port = Number(process.argv[3] ?? 4321);

const BUILDS: Record<string, string> = {
  flat: 'M2_CHROME=flat M2_OUT=dist/flat bun run --cwd docs build',
  contrast: 'M2_CHROME=contrast M2_OUT=dist/contrast bun run --cwd docs build',
  'appbar-logo': 'M2_APPBAR=centered-logo M2_OUT=dist/appbar-logo bun run --cwd docs build',
  'search-right': 'M2_APPBAR=search-right M2_OUT=dist/search-right bun run --cwd docs build',
  'search-button': 'M2_APPBAR=centered-logo M2_SEARCH=button M2_OUT=dist/search-button bun run --cwd docs build',
  'two-logos': 'M2_APPBAR=two-logos M2_OUT=dist/two-logos bun run --cwd docs build',
};
if (!existsSync(join(root, 'index.html'))) {
  const build = BUILDS[basename(root)] ?? 'bun run build:test';
  console.error(`No build output at ${root}. Build it first:\n  ${build}`);
  process.exit(1);
}

const TYPES: Record<string, string> = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  mjs: 'text/javascript; charset=utf-8',
  json: 'application/json; charset=utf-8',
  svg: 'image/svg+xml',
  png: 'image/png',
  jpg: 'image/jpeg',
  webp: 'image/webp',
  woff: 'font/woff',
  woff2: 'font/woff2',
  ico: 'image/x-icon',
  xml: 'application/xml',
  txt: 'text/plain; charset=utf-8',
};

Bun.serve({
  port,
  async fetch(request) {
    const { pathname } = new URL(request.url);
    const decoded = decodeURIComponent(pathname);
    let target = normalize(join(root, decoded));
    if (!target.startsWith(root)) return new Response('Forbidden', { status: 403 });

    if (decoded.endsWith('/') || !decoded.split('/').pop()?.includes('.')) {
      target = join(target, 'index.html');
    }

    const file = Bun.file(target);
    if (!(await file.exists())) return new Response('Not found', { status: 404 });

    const ext = target.split('.').pop() ?? '';
    return new Response(file, {
      headers: { 'content-type': TYPES[ext] ?? 'application/octet-stream' },
    });
  },
});

console.log(`Serving ${root} at http://localhost:${port}`);
