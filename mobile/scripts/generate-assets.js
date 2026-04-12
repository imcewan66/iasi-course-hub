// Run with: cd mobile && npm i -D sharp && node scripts/generate-assets.js
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '..', '..', 'logo.png');
const out = path.join(__dirname, '..', 'assets');
fs.mkdirSync(out, { recursive: true });

const NAVY = { r: 7, g: 56, b: 78, alpha: 1 };       // #07384e
const WHITE = { r: 255, g: 255, b: 255, alpha: 1 };

async function run() {
  // icon.png — 1024x1024, solid navy background, centered logo
  await sharp({
    create: { width: 1024, height: 1024, channels: 4, background: NAVY },
  })
    .composite([{ input: await sharp(src).resize(720, 720, { fit: 'inside' }).toBuffer(), gravity: 'center' }])
    .png()
    .toFile(path.join(out, 'icon.png'));

  // adaptive-icon.png — 1024x1024, transparent bg (Android adaptive foreground)
  await sharp({
    create: { width: 1024, height: 1024, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: await sharp(src).resize(640, 640, { fit: 'inside' }).toBuffer(), gravity: 'center' }])
    .png()
    .toFile(path.join(out, 'adaptive-icon.png'));

  // splash.png — 1284x2778 (iPhone 14 Pro Max), navy bg, centered logo
  await sharp({
    create: { width: 1284, height: 2778, channels: 4, background: NAVY },
  })
    .composite([{ input: await sharp(src).resize(720, 720, { fit: 'inside' }).toBuffer(), gravity: 'center' }])
    .png()
    .toFile(path.join(out, 'splash.png'));

  // favicon.png — 48x48
  await sharp(src).resize(48, 48, { fit: 'inside' }).flatten({ background: WHITE }).png().toFile(path.join(out, 'favicon.png'));

  console.log('generated:', fs.readdirSync(out));
}

run().catch((e) => { console.error(e); process.exit(1); });
