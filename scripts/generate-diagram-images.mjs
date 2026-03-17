#!/usr/bin/env node
/**
 * Generate JPG images from Mermaid source files in docs/diagrams/source/.
 * Uses @mermaid-js/mermaid-cli (Puppeteer) to render PNG, then sharp to convert to JPG.
 * Output: docs/diagrams/images/*.jpg
 *
 * Run: pnpm docs:diagrams
 */

import { readdir, unlink, mkdir } from 'fs/promises';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const root = join(__dirname, '..');
const sourceDir = join(root, 'docs', 'diagrams', 'source');
const imagesDir = join(root, 'docs', 'diagrams', 'images');

async function main() {
  const { run } = await import('@mermaid-js/mermaid-cli');
  const sharp = (await import('sharp')).default;

  await mkdir(imagesDir, { recursive: true });
  const files = (await readdir(sourceDir)).filter((f) => f.endsWith('.mmd'));
  if (files.length === 0) {
    console.log('No .mmd files in docs/diagrams/source/');
    return;
  }

  for (const file of files) {
    const base = file.replace(/\.mmd$/, '');
    const inputPath = join(sourceDir, file);
    const pngPath = join(imagesDir, `${base}.png`);
    const jpgPath = join(imagesDir, `${base}.jpg`);

    try {
      await run(inputPath, pngPath, {
        outputFormat: 'png',
        quiet: true,
      });
      await sharp(pngPath)
        .jpeg({ quality: 92 })
        .toFile(jpgPath);
      await unlink(pngPath);
      console.log('OK', base + '.jpg');
    } catch (err) {
      console.error('FAIL', file, err.message);
    }
  }

  console.log('Done. Images in docs/diagrams/images/');
}

main();
