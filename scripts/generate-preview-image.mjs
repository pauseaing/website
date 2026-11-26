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
    .resize(340, 340, { fit: 'inside' })
    .toBuffer();

  // Build high-resolution SVG overlay for crisp vector rendering of text and graphics
  const svg = `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0B0F17" />
        <stop offset="50%" stop-color="#0E1420" />
        <stop offset="100%" stop-color="#080B10" />
      </linearGradient>

      <!-- Glow accents matching brand colors -->
      <radialGradient id="glowOrange" cx="15%" cy="20%" r="55%">
        <stop offset="0%" stop-color="#FF9416" stop-opacity="0.22" />
        <stop offset="100%" stop-color="#FF9416" stop-opacity="0" />
      </radialGradient>

      <radialGradient id="glowGreen" cx="85%" cy="80%" r="55%">
        <stop offset="0%" stop-color="#355E3B" stop-opacity="0.28" />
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

    <!-- Chapter Pill Badge -->
    <rect x="80" y="76" width="370" height="38" rx="19" fill="rgba(53, 94, 59, 0.22)" stroke="#355E3B" stroke-width="1.2" />
    <circle cx="98" cy="95" r="5" fill="#4ade80" />
    <text x="114" y="100" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="13" font-weight="700" fill="#86efac" letter-spacing="1.5">
      NIGERIA CHAPTER · PAUSEAI GLOBAL
    </text>

    <!-- Main Title -->
    <text x="80" y="200" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="82" font-weight="900" letter-spacing="-1">
      <tspan fill="#FF9416">Pause</tspan><tspan fill="#FFFFFF">AI</tspan> <tspan fill="#38a169">Nigeria</tspan>
    </text>

    <!-- Headline -->
    <text x="80" y="272" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="33" font-weight="700" fill="#F9FAFB">
      Frontier AI must not be deployed
    </text>
    <text x="80" y="318" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="33" font-weight="700" fill="#F9FAFB">
      without democratic control.
    </text>

    <!-- Mission statement -->
    <text x="80" y="380" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="21" font-weight="400" fill="#9CA3AF">
      Mobilizing citizens, researchers, and policymakers for safe AI governance.
    </text>

    <!-- Bottom Pill and Indicators -->
    <g transform="translate(80, 480)">
      <!-- URL pill -->
      <rect x="0" y="0" width="160" height="46" rx="10" fill="#FF9416" />
      <text x="80" y="29" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="18" font-weight="800" fill="#000000" text-anchor="middle">
        pauseai.ng
      </text>

      <text x="180" y="29" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" font-size="17" font-weight="500" fill="#6B7280">
        First West Africa chapter of PauseAI
      </text>
    </g>

    <!-- Right side decorative circular glow behind logo -->
    <circle cx="940" cy="315" r="180" fill="rgba(255, 255, 255, 0.03)" stroke="rgba(255, 255, 255, 0.06)" stroke-width="1.5" />
    <circle cx="940" cy="315" r="145" fill="rgba(255, 148, 22, 0.05)" />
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
    // Place 340x340 logo centered on cx=940, cy=315 -> left = 940 - 170 = 770, top = 315 - 170 = 145
    { input: logoBuffer, top: 145, left: 770 }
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
