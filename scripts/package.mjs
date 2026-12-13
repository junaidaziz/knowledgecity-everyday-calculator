import { cp, mkdir, access, rename } from 'node:fs/promises';
import { resolve, join } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const base = join(root, 'submission', 'junaid-aziz-calculator');
const target = base;
try {
  await access(target);
  await rename(target, `${base}-previous-${Date.now()}`);
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
await mkdir(target, { recursive: true });
const entries = [
  'README.md', '.nvmrc', '.gitignore', 'package.json', 'package-lock.json',
  'index.html', 'tsconfig.json', 'vitest.config.ts', 'playwright.config.ts',
  '.github', 'src', 'public', 'tests', 'docs', 'transcripts', 'scripts',
];
for (const entry of entries) {
  await cp(join(root, entry), join(target, entry), { recursive: true });
}
console.log(`Source package: ${target}`);
console.log('Check transcripts/README.md for the native-export delivery requirement.');
