// Build-if-missing wrapper around static-server.ts for `preview:*` scripts.
// The caller sets M2_CHROME/M2_APPBAR/M2_SEARCH/M2_OUT (see package.json)
// so the build below produces exactly the variant being served. Warm runs skip the build.
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? 'docs/dist');
const port = process.argv[3] ?? '4321';
const index = join(root, 'index.html');

if (!existsSync(index)) {
  console.log(`No build at ${root}; building…`);
  const build = Bun.spawnSync(['bun', 'run', '--cwd', 'docs', 'build'], {
    stdio: ['inherit', 'inherit', 'inherit'],
  });
  if (!build.success) process.exit(build.exitCode ?? 1);
} else {
  console.log(`Build found at ${root}; skipping build.`);
}

const server = Bun.spawn(['bun', 'scripts/static-server.ts', root, port], {
  stdio: ['inherit', 'inherit', 'inherit'],
});
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP'] as const) {
  process.on(signal, () => server.kill());
}
process.exit(await server.exited);
