// Generates PWA icons from an inline SVG. Run: node scripts/make-icons.mjs
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const svg = (pad) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7B4DFF"/><stop offset="1" stop-color="#2F80ED"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" fill="url(#bg)"/>
  <g transform="translate(${pad} ${pad}) scale(${(512 - 2 * pad) / 512})">
    <path d="M96 150a54 54 0 0 1 54-54h212a54 54 0 0 1 54 54v150a54 54 0 0 1-54 54H214l-74 62v-62h10a54 54 0 0 1-54-54z" fill="#fff"/>
    <path d="M178 154h132v34h-92v40h82v32h-82v42h96v34H178z" fill="#5B3DF0"/>
    <circle cx="392" cy="128" r="58" fill="#22C55E" stroke="#fff" stroke-width="14"/>
    <path d="M364 128l20 20 36-38" fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>`;

mkdirSync("public/icons", { recursive: true });
const out = [
  ["public/icons/icon-192.png", 192, 0], ["public/icons/icon-512.png", 512, 0],
  ["public/icons/icon-maskable-512.png", 512, 70], ["public/icons/apple-touch-icon.png", 180, 30],
];
for (const [file, size, pad] of out) await sharp(Buffer.from(svg(pad))).resize(size, size).png().toFile(file);
console.log("icons written");
