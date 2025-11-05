// Genera PNGs locales desde favicon.svg usando sharp
// Requiere: npm i --save-dev sharp
import fs from 'node:fs/promises';
import path from 'node:path';

async function ensureDir(p) {
  await fs.mkdir(p, { recursive: true }).catch(() => {});
}

async function main() {
  const root = process.cwd();
  const srcSvg = path.join(root, 'favicon.svg');
  const outDir = path.join(root, 'icons');
  const applePng = path.join(root, 'apple-touch-icon.png');

  // Carga dinámica de sharp para evitar error si no está instalado
  let sharp;
  try {
    sharp = (await import('sharp')).default;
  } catch (e) {
    console.error('\n[icons] Falta la dependencia sharp. Instalá con:');
    console.error('  npm i --save-dev sharp');
    process.exit(1);
  }

  await ensureDir(outDir);
  const svg = await fs.readFile(srcSvg);

  const targets = [
    { file: path.join(outDir, 'icon-192.png'), size: 192 },
    { file: path.join(outDir, 'icon-512.png'), size: 512 },
    { file: applePng, size: 180 }
  ];

  for (const t of targets) {
    await sharp(svg, { density: 384 })
      .resize(t.size, t.size)
      .png({ compressionLevel: 9 })
      .toFile(t.file);
    console.log('[icons] generado', path.relative(root, t.file));
  }

  console.log('\nListo. Actualizá el manifest/head si cambiás rutas.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

