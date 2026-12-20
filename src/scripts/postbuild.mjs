import fs from 'node:fs';
import path from 'node:path';

const outDir = path.resolve('out');
const llmsDir = path.join(outDir, 'llms.mdx');

if (!fs.existsSync(llmsDir)) {
  throw new Error(`Expected ${llmsDir} to exist. Did "next build" run?`);
}

function* walkFiles(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walkFiles(full);
    else yield full;
  }
}

let copied = 0;
for (const file of walkFiles(llmsDir)) {
  const relative = path.relative(llmsDir, file);
  if (relative === 'llms.txt' || relative === 'llms-full.txt') continue;

  const target = path.join(outDir, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(file, target);
  copied++;
}

console.log(`Post-build: copied ${copied} Markdown files from out/llms.mdx (e.g. /docs/*.md).`);
