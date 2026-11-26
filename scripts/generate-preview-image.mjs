import sharp from 'sharp';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

async function generate() {
  const width = 1200;
  const height = 630;

  // Trim and scale the official PauseAI Nigeria logo
  const logoPath = path.join(root, 'public', 'Pause-Nigeria-Logo.png');
  const logoBuffer = await sharp(logoPath)
    .trim()
    .resize(360, 360, { fit: 'inside' })
    .toBuffer();

  // Build high-resolution SVG overlay without the AI-looking pill badge
  const svg = `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0B0F17" />
        <stop offset="50%" stop-color="#0E1420" />
        <stop offset="100%" stop-color="#080B10" />
      </linearGradient>

      <!-- Glow accents matching brand colors -->
      <radialGradient id="glowOrange" cx="15%" cy="25%" r="55%">
        <stop offset="0%" stop-color="#FF9416" stop-opacity="0.20" />
        <stop offset="100%" stop-color="#FF9416" stop-opacity="0" />
      </radialGradient>

      <radialGradient id="glowGreen" cx="85%" cy="75%" r="55%">
        <stop offset="0%" stop-color="#355E3B" stop-opacity="0.25" />
        <stop offset="100%" stop-color="#355E3B" stop-opacity="0" />
      </radialGradient>

      <!-- Subtle technical grid -->
      <pattern id="grid" width="44" height="44" patternUnits="userSpaceOnUse">
        <path d="M 44 0 L 0 0 0 44" fill="none" stroke="rgba(255, 255, 255, 0.04)" stroke-width="1" />
      </pattern>
    </defs>

    <!-- Base Canvas -->
    <rect width="100%" height="100%" fill="url(#bgGrad)" />
    <rect width="100%" height="100%" fill="url(#glowOrange)" />
    <rect width="100%" height="100%" fill="url(#glowGreen)" />
    <rect width="100%" height="100%" fill="url(#grid)" />

    <!-- Outer Frame Card -->
    <rect x="28" y="28" width="1144" height="574" rx="20" fill="none" stroke="rgba(255, 255, 255, 0.09)" stroke-width="1.5" />

    <!-- Main Title -->
    <text x="80" y="165" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="88" font-weight="900" letter-spacing="-1">
      <tspan fill="#FF9416">Pause</tspan><tspan fill="#FFFFFF">AI</tspan> <tspan fill="#38a169">Nigeria</tspan>
    </text>

    <!-- Headline -->
    <text x="80" y="250" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="36" font-weight="700" fill="#F9FAFB">
      Frontier AI must not be deployed
    </text>
    <text x="80" y="300" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="36" font-weight="700" fill="#F9FAFB">
      without democratic control.
    </text>

    <!-- Mission statement -->
    <text x="80" y="375" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="22" font-weight="400" fill="#9CA3AF">
      Mobilizing citizens, researchers, and policymakers for safe AI governance.
    </text>

    <!-- Bottom Info -->
    <g transform="translate(80, 475)">
      <!-- URL pill -->
      <rect x="0" y="0" width="160" height="46" rx="10" fill="#FF9416" />
      <text x="80" y="29" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="18" font-weight="800" fill="#000000" text-anchor="middle">
        pauseai.ng
      </text>

      <text x="180" y="29" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="18" font-weight="500" fill="#9CA3AF">
        First West Africa chapter of PauseAI Global
      </text>
    </g>

    <!-- Right side decorative circular glow behind logo -->
    <circle cx="935" cy="315" r="190" fill="rgba(255, 255, 255, 0.03)" stroke="rgba(255, 255, 255, 0.06)" stroke-width="1.5" />
    <circle cx="935" cy="315" r="150" fill="rgba(255, 148, 22, 0.05)" />
  </svg>
  `;

  // Composite SVG + logo buffer onto canvas
  const image = sharp({
    create: {
      width,
      height,
      channels: 4,
      background: { r: 11, g: 15, b: 23, alpha: 1 }
    }
  }).composite([
    { input: Buffer.from(svg), top: 0, left: 0 },
    // 360x360 logo centered on cx=935, cy=315 -> left = 935 - 180 = 755, top = 315 - 180 = 135
    { input: logoBuffer, top: 135, left: 755 }
  ]);

  const outputPaths = [
    path.join(root, 'src', 'assets', 'pauseai-nigeria-preview.png'),
    path.join(root, 'public', 'pauseai-nigeria-preview.png'),
    path.join(root, 'public', 'og-image.png')
  ];

  for (const outPath of outputPaths) {
    await image.clone().png({ quality: 95 }).toFile(outPath);
    console.log(`Generated: ${outPath}`);
  }
}

generate().catch((err) => {
  console.error(err);
  process.exit(1);
});
