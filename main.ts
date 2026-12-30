import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, basename } from 'node:path';

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const inName = readdirSync(inputDir).find((n) => n.endsWith('.in'))!;
const outName = basename(inName).replace(/\.in$/, '.out');
const buf = readFileSync(join(inputDir, inName));

mkdirSync(outputDir, { recursive: true });
if (buf.length === 0) {
  writeFileSync(join(outputDir, outName), '');
} else {
  const lines = buf.toString('utf8').split('\n');
  lines.pop();
  const seen = new Set<string>();
  const kept: string[] = [];
  for (let i = lines.length - 1; i >= 0; i--) {
    const l = lines[i];
    if (!seen.has(l)) {
      seen.add(l);
      kept.push(l);
    }
  }
  kept.reverse();
  writeFileSync(join(outputDir, outName), kept.join('\n') + '\n');
}
