// Copies the static web app into www/ so Capacitor can bundle it. No bundler: the app has no build step.
import { cpSync, rmSync, mkdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'www');
const FILES = ['index.html', 'manifest.webmanifest', 'sw.js', 'icons', 'fonts', 'src', 'styles'];

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const f of FILES) {
  const from = path.join(root, f);
  if (!existsSync(from)) throw new Error(`Missing ${f}`);
  cpSync(from, path.join(out, f), { recursive: true });
}
console.log(`Copied ${FILES.join(', ')} into www/`);
