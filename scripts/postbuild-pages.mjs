import fs from 'node:fs';
import path from 'node:path';
import QRCode from 'qrcode';

const cwd = process.cwd();
const docsDir = path.resolve(cwd, 'docs');
const webDir = path.join(docsDir, 'web');
const indexPath = path.join(webDir, 'index.html');
const manifestPath = path.join(webDir, 'manifest.json');
const nojekyllPath = path.join(docsDir, '.nojekyll');

// 1. Ensure .nojekyll exists at root of GitHub Pages so /web/_expo/ serves cleanly
fs.writeFileSync(nojekyllPath, '');

// 2. Write fullscreen PWA manifest for /web/
const manifest = {
  name: 'VetoID — NZ 18+ ID Scanner',
  short_name: 'VetoID',
  start_url: '/_vetoid/web/',
  scope: '/_vetoid/web/',
  display: 'fullscreen',
  orientation: 'portrait',
  background_color: '#000000',
  theme_color: '#000000',
  description:
    'Zero-retention on-device 18+ ID verification for New Zealand hospitality venues.',
};
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

// 3. Write version.json for automatic web update checks on launch
fs.writeFileSync(
  path.join(webDir, 'version.json'),
  JSON.stringify({ version: '2.2.0', updatedAt: new Date().toISOString() }, null, 2)
);

// 4. Copy marketing landing site (/, /apk/, /ios/) + icons into docs/
const siteSrc = path.resolve(cwd, 'site');
if (fs.existsSync(siteSrc)) {
  fs.cpSync(siteSrc, docsDir, { recursive: true });
}
for (const asset of ['icon.png', 'codebynikko-logo.png']) {
  const src = path.resolve(cwd, 'assets', asset);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(docsDir, asset));
  }
}

// 5. Generate scannable APK download QR PNG into docs/apk/apk-qr.png
const apkDir = path.join(docsDir, 'apk');
fs.mkdirSync(apkDir, { recursive: true });
await QRCode.toFile(
  path.join(apkDir, 'apk-qr.png'),
  'https://github.com/mrmegatronix/_vetoid/releases/latest/download/VetoID-release.apk',
  { width: 420, margin: 2 }
);

// 6. Preserve Privacy Policy, Support, and Documentation Guides
for (const page of ['privacy.html', 'support.html']) {
  const src = path.resolve(cwd, page);
  const dst = path.join(docsDir, page);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dst);
  }
}
const guidesSrc = path.resolve(cwd, 'guides');
const guidesDst = path.join(docsDir, 'guides');
if (fs.existsSync(guidesSrc)) {
  fs.cpSync(guidesSrc, guidesDst, { recursive: true });
}

// 7. Inject full-screen mobile/iOS PWA meta tags into docs/web/index.html
if (fs.existsSync(indexPath)) {
  let html = fs.readFileSync(indexPath, 'utf8');
  const pwaMeta = [
    '<meta name="theme-color" content="#000000" />',
    '<meta name="mobile-web-app-capable" content="yes" />',
    '<meta name="apple-mobile-web-app-capable" content="yes" />',
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />',
    '<meta name="apple-mobile-web-app-title" content="VetoID" />',
    '<link rel="manifest" href="/_vetoid/web/manifest.json" />',
  ].join('\n    ');

  if (!html.includes('apple-mobile-web-app-capable')) {
    html = html.replace('</head>', `    ${pwaMeta}\n  </head>`);
    fs.writeFileSync(indexPath, html);
  }
}

console.log('Post-build landing site, /web/, /apk/, /ios/, and PWA manifest applied.');
