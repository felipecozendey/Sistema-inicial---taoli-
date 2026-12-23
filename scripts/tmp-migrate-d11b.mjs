import fs from 'fs';

const file = 'src/components/master/site-settings-tab.tsx';
const src = fs.readFileSync(file, 'utf8');
const lines = src.split('\n');

// Presentation hex -> tokens (project rules from D1–D11a)
const FLAT = {
  '#58CC02': 'var(--brand-green)',
  '#1CB0F6': 'var(--brand-blue)',
  '#FFC800': 'var(--brand-amber)',
  '#CE82FF': 'var(--brand-purple)',
  '#FF4B4B': 'var(--brand-red)',
  // darker 3D-edge / gradient variants -> 75% black mix
  '#46A302': 'color-mix(in srgb, var(--brand-green) 75%, black)',
  '#1899D6': 'color-mix(in srgb, var(--brand-blue) 75%, black)',
  '#A653EB': 'color-mix(in srgb, var(--brand-purple) 75%, black)',
  '#CCA000': 'color-mix(in srgb, var(--brand-amber) 75%, black)',
  '#0284c7': 'color-mix(in srgb, var(--brand-blue) 75%, black)',
};
// special: /90 opacity modifier = hover darker, per project rule
const SPECIAL_90 = (hex) =>
  `color-mix(in srgb, ${FLAT[hex.toUpperCase()]} 90%, black)`;

// Tailwind arbitrary values need no spaces (underscores)
const tw = (s) => s.replace(/, /g, ',');

let plainCount = 0;
let alphaCount = 0;

const out = lines.map((line, idx) => {
  const ln = idx + 1;
  // PRESERVED DATA: THEME_COLORS palette (lines 83-88) and default color line
  if (ln >= 83 && ln <= 88) return line;
  if (/color:\s*['"]#[0-9A-Fa-f]{6}['"]/.test(line)) return line;

  // pattern: #HEX, #HEX/NN, case-insensitive — inside arbitrary classes
  return line.replace(
    /#([0-9A-Fa-f]{6})(?:\/(\d{1,3}))?/g,
    (match, hex, alpha) => {
      const upper = hex.toUpperCase();
      if (!FLAT[upper]) return match; // unknown hex: leave untouched
      if (alpha) {
        alphaCount++;
        if (alpha === '90') return tw(SPECIAL_90(hex));
        return tw(
          `color-mix(in srgb, ${FLAT[upper]} ${alpha}%, transparent)`
        );
      }
      plainCount++;
      return FLAT[upper];
    }
  );
});

fs.writeFileSync(file, out.join('\n'));
console.log('plain replacements:', plainCount);
console.log('alpha replacements:', alphaCount);
