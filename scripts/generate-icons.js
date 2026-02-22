#!/usr/bin/env node

/**
 * PWA Icon Generator
 * Generates required icon sizes from source SVG
 *
 * Usage: node scripts/generate-icons.js
 *
 * Requires: npm install sharp
 */

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const SIZES = [
  { size: 72, prefix: 'icon-72' },
  { size: 96, prefix: 'icon-96' },
  { size: 128, prefix: 'icon-128' },
  { size: 144, prefix: 'icon-144' },
  { size: 152, prefix: 'icon-152' },
  { size: 192, prefix: 'icon-192' },
  { size: 384, prefix: 'icon-384' },
  { size: 512, prefix: 'icon-512' },
];

const ICONS_DIR = path.join(__dirname, '../public/icons');
const SVG_PATH = path.join(ICONS_DIR, 'icon.svg');

async function generateIcons() {
  console.log('🎨 PWA Icon Generator');
  console.log('=====================\n');

  if (!fs.existsSync(SVG_PATH)) {
    console.error('❌ Source SVG not found:', SVG_PATH);
    console.log('\nPlease create public/icons/icon.svg first');
    process.exit(1);
  }

  if (!fs.existsSync(ICONS_DIR)) {
    fs.mkdirSync(ICONS_DIR, { recursive: true });
  }

  try {
    const svgBuffer = fs.readFileSync(SVG_PATH);
    const svgBase64 = svgBuffer.toString('base64');
    const dataUrl = `data:image/svg+xml;base64,${svgBase64}`;

    console.log('✅ Source SVG found');
    console.log('📐 Generating icons...\n');

    for (const { size, prefix } of SIZES) {
      const filename = `${prefix}.png`;
      const filepath = path.join(ICONS_DIR, filename);

      await sharp(Buffer.from(dataUrl))
        .resize(size, size)
        .png()
        .toFile(filepath);

      console.log(`  ✓ ${filename} (${size}x${size})`);
    }

    console.log('\n✅ All icons generated successfully!');
    console.log(`📁 Location: ${ICONS_DIR}\n`);

    console.log('Next steps:');
    console.log('1. Update public/manifest.json if needed');
    console.log('2. Add apple-touch-icon for iOS:');
    console.log('   <link rel="apple-touch-icon" href="/icons/icon-192.png">');
    console.log('3. Test in Chrome DevTools > Application > Manifest');

  } catch (error) {
    console.error('❌ Error generating icons:', error.message);
    process.exit(1);
  }
}

generateIcons();
