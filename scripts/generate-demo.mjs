import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const out = join(process.cwd(), 'public', 'demo');
mkdirSync(out, { recursive: true });

const palettes = {
  cream: '#d8c9ae', ivory: '#e9dfcc', white: '#f4f1e8', black: '#2f302c', charcoal: '#55534f',
  grey: '#96958e', navy: '#2c3e58', denim: '#68849c', sage: '#8b957d', olive: '#6d7050',
  terracotta: '#b56e52', rust: '#9b5038', mustard: '#c49a45', maroon: '#713d44', brown: '#8b6247', teal: '#376c68',
};

const items = [
  ['shirt', 'cream', 1.00], ['tee', 'white', 1.00], ['jacket', 'sage', 1.00], ['shirt', 'navy', 1.00],
  ['kurta', 'terracotta', 1.00], ['knit', 'black', 1.00], ['shirt', 'ivory', 1.00], ['jacket', 'olive', 1.00],
  ['shirt', 'denim', 1.00], ['tee', 'mustard', 1.00], ['kurta', 'maroon', 1.00], ['knit', 'grey', 1.00],
  ['trousers', 'navy', 1.00], ['trousers', 'black', 1.00], ['trousers', 'cream', 1.00], ['cargos', 'olive', 1.00],
  ['trousers', 'charcoal', 1.00], ['churidar', 'cream', 1.00], ['corduroy', 'brown', 1.00], ['trousers', 'navy', 1.00],
  ['loafer', 'brown', 1.00], ['sneaker', 'white', 1.00], ['derby', 'black', 1.00], ['sandal', 'brown', 1.00],
  ['flat', 'cream', 1.00], ['boot', 'olive', 1.00], ['watch', 'brown', 1.00], ['belt', 'brown', 1.00],
  ['scarf', 'sage', 1.00], ['tote', 'cream', 1.00], ['earrings', 'ivory', 1.00], ['cap', 'navy', 1.00],
  ['coat', 'rust', 1.00], ['kurta', 'ivory', 1.00], ['blazer', 'maroon', 1.00], ['shirt', 'terracotta', 1.00],
];

/* colour helpers */
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
const shade = (hex, amt) => `#${rgb(hex).map((c) => toHex(c + amt)).join('')}`;
const mix = (hex, other, t) => `#${rgb(hex).map((c, i) => toHex(c + (rgb(other)[i] - c) * t)).join('')}`;

const C = (base) => ({
  base,
  light: shade(base, 26),
  dark: shade(base, -34),
  deep: shade(base, -58),
  line: shade(base, -50),
  thread: mix(base, '#f6ecd9', 0.55),
});

const button = (x, y, c, r = 3.1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.thread}" stroke="${c.deep}" stroke-width="0.7" opacity="0.95"/>`;

/* ---------------- garment templates (240 x 320 viewBox) ---------------- */
const templates = {
  shirt: (c) => `
    <path d="M72 64C86 52 102 46 120 46s34 6 48 18l29 23-11 40-15-6v168c-20 7-41 10-51 10s-31-3-51-10V121l-15 6-11-40z" fill="${c.base}"/>
    <path d="M72 64C86 52 102 46 120 46s34 6 48 18l-9 8c-12-9-25-14-39-14s-27 5-39 14z" fill="${c.light}" opacity="0.6"/>
    <path d="M120 60v193" stroke="${c.dark}" stroke-width="1.1" opacity="0.5"/>
    ${[100, 132, 164, 196, 228].map((y) => button(120, y, c)).join('')}
    <path d="M104 50l16 27 16-27-10-4-6 9-6-9z" fill="${c.light}" stroke="${c.dark}" stroke-width="0.8"/>
    <path d="M70 122l-6 2v60l6 3z" fill="${c.dark}" opacity="0.18"/>
    <path d="M171 122l5 2v60l-5 3z" fill="${c.dark}" opacity="0.18"/>
    <path d="M62 118c-9 13-12 27-15 42M178 118c9 13 12 27 15 42" stroke="${c.dark}" stroke-width="1" fill="none" opacity="0.35"/>`,

  tee: (c) => `
    <path d="M80 66C94 54 106 50 120 50s26 4 40 16l33 23-20 40-13-8v158c-18 6-34 8-40 8s-22-2-40-8V121l-13 8-20-40z" fill="${c.base}"/>
    <path d="M104 54c4 15 10 22 16 22s12-7 16-22" fill="none" stroke="${c.dark}" stroke-width="1.6"/>
    <path d="M104 54c4 15 10 22 16 22s12-7 16-22" fill="${c.light}" opacity="0.45"/>
    <path d="M80 66c14-12 26-16 40-16s26 4 40 16" fill="none" stroke="${c.light}" stroke-width="3" opacity="0.4"/>
    <path d="M67 279c18 6 34 8 40 8s22-2 40-8" fill="none" stroke="${c.dark}" stroke-width="1.2" opacity="0.4"/>
    <path d="M73 122l-6 3v55l6 2z" fill="${c.dark}" opacity="0.15"/>`,

  knit: (c) => `
    <path d="M80 68C94 56 106 52 120 52s26 4 40 16l32 22-18 38-12-7v152c-18 6-34 8-42 8s-24-2-42-8V121l-12 7-18-38z" fill="${c.base}"/>
    <path d="M104 56c4 14 10 20 16 20s12-6 16-20" fill="none" stroke="${c.dark}" stroke-width="5" opacity="0.7"/>
    <path d="M104 56c4 14 10 20 16 20s12-6 16-20" fill="none" stroke="${c.light}" stroke-width="1" opacity="0.5"/>
    <g stroke="${c.dark}" stroke-width="0.9" opacity="0.22">
      ${Array.from({ length: 9 }, (_, i) => `<path d="M${72 + i * 12} 268v14"/>`).join('')}
      ${Array.from({ length: 5 }, (_, i) => `<path d="M${54 + i * 5} 106l-10 26"/>`).join('')}
    </g>
    <path d="M74 126l-6 3v50l6 2z" fill="${c.dark}" opacity="0.15"/>`,

  jacket: (c) => `
    <path d="M74 62C88 52 104 46 120 46s32 6 46 16l28 22-10 42-16-6v166c-20 7-38 10-48 10s-28-3-48-10V120l-16 6L46 84z" fill="${c.base}"/>
    <path d="M120 50v238" stroke="${c.deep}" stroke-width="3" opacity="0.55"/>
    <path d="M104 50l16 30-24 12-8-34z" fill="${c.light}" opacity="0.8"/>
    <path d="M136 50l-16 30 24 12 8-34z" fill="${c.light}" opacity="0.8"/>
    <rect x="74" y="170" width="34" height="30" rx="4" fill="none" stroke="${c.dark}" stroke-width="1.2" opacity="0.55"/>
    <rect x="134" y="170" width="34" height="30" rx="4" fill="none" stroke="${c.dark}" stroke-width="1.2" opacity="0.55"/>
    ${[120, 132].map((y) => `<circle cx="112" cy="${y}" r="2" fill="${c.thread}"/><circle cx="130" cy="${y}" r="2" fill="${c.thread}"/>`).join('')}
    <path d="M66 280c18 8 36 12 54 12s36-4 54-12" fill="none" stroke="${c.dark}" stroke-width="2" opacity="0.35"/>`,

  coat: (c) => `
    <path d="M72 60C88 50 104 44 120 44s32 6 48 16l28 24-12 46-16-6v176c-20 8-36 12-48 12s-28-4-48-12V124l-16 6-12-46z" fill="${c.base}"/>
    <path d="M104 48l16 44 16-44-16-6z" fill="${c.light}" opacity="0.5"/>
    <path d="M120 92v214" stroke="${c.deep}" stroke-width="2.5" opacity="0.5"/>
    <rect x="74" y="196" width="34" height="34" rx="4" fill="none" stroke="${c.dark}" stroke-width="1.2" opacity="0.5"/>
    <rect x="134" y="196" width="34" height="34" rx="4" fill="none" stroke="${c.dark}" stroke-width="1.2" opacity="0.5"/>
    <rect x="66" y="184" width="108" height="12" rx="5" fill="${c.dark}" opacity="0.75"/>
    <circle cx="120" cy="190" r="5" fill="${c.thread}" stroke="${c.deep}" stroke-width="1"/>
    <path d="M62 290c20 9 38 13 58 13s38-4 58-13" fill="none" stroke="${c.dark}" stroke-width="2" opacity="0.3"/>`,

  blazer: (c) => `
    <path d="M74 62C88 52 104 46 120 46s32 6 46 16l26 22-10 40-15-6v166c-20 7-37 10-47 10s-27-3-47-10V118l-15 6-10-40z" fill="${c.base}"/>
    <path d="M104 50l16 52 16-52-10-4-6 8-6-8z" fill="${c.light}" opacity="0.85"/>
    <path d="M104 50L92 116l28 40M136 50l12 66-28 40" fill="none" stroke="${c.dark}" stroke-width="1.1" opacity="0.5"/>
    ${[140, 176].map((y) => button(120, y, c, 3.4)).join('')}
    <path d="M76 190h30M134 190h30" stroke="${c.dark}" stroke-width="1.1" opacity="0.4"/>
    <circle cx="106" cy="146" r="2" fill="${c.thread}"/><circle cx="134" cy="146" r="2" fill="${c.thread}"/>
    <path d="M67 282c18 7 35 10 53 10s35-3 53-10" fill="none" stroke="${c.dark}" stroke-width="1.6" opacity="0.3"/>`,

  kurta: (c) => `
    <path d="M82 58L120 50l38 8 28 22-8 40-14-5v186c-16 6-30 8-44 8s-28-2-44-8V115l-14 5-8-40z" fill="${c.base}"/>
    <path d="M106 54h28v14h-28z" fill="${c.light}" opacity="0.7"/>
    <path d="M120 52v92" stroke="${c.dark}" stroke-width="1.1" opacity="0.45"/>
    ${[70, 86, 102, 118, 134].map((y) => button(120, y, c, 2.6)).join('')}
    <path d="M84 250l6 48M156 250l-6 48" stroke="${c.dark}" stroke-width="1" opacity="0.3" fill="none"/>
    <path d="M76 116c-8 12-11 25-13 39M164 116c8 12 11 25 13 39" stroke="${c.dark}" stroke-width="1" fill="none" opacity="0.3"/>
    <path d="M70 288c16 6 34 9 50 9s34-3 50-9" fill="none" stroke="${c.dark}" stroke-width="1.6" opacity="0.28"/>`,

  trousers: (c) => `
    <path d="M62 58h116l8 58-9 190h-44l-13-142-13 142H63L54 116z" fill="${c.base}"/>
    <rect x="62" y="58" width="116" height="17" fill="${c.dark}" opacity="0.55"/>
    <path d="M120 75v28" stroke="${c.dark}" stroke-width="1" opacity="0.35"/>
    <path d="M96 75c0 12 4 18 12 18M144 75c0 12-4 18-12 18" fill="none" stroke="${c.light}" stroke-width="1.2" opacity="0.5"/>
    <path d="M62 118l58 3M178 118l-58 3" stroke="${c.dark}" stroke-width="0.9" opacity="0.3" fill="none"/>
    <path d="M76 130l-4 160M164 130l4 160" stroke="${c.light}" stroke-width="1" opacity="0.35"/>
    <path d="M105 306h30M92 306h50" stroke="${c.dark}" stroke-width="0" />
    <rect x="94" y="299" width="22" height="7" rx="3" fill="${c.dark}" opacity="0.3"/>
    <rect x="124" y="299" width="22" height="7" rx="3" fill="${c.dark}" opacity="0.3"/>`,

  cargos: (c) => `
    <path d="M62 58h116l8 58-9 190h-44l-13-142-13 142H63L54 116z" fill="${c.base}"/>
    <rect x="62" y="58" width="116" height="17" fill="${c.dark}" opacity="0.5"/>
    <rect x="66" y="150" width="34" height="40" rx="4" fill="${c.light}" opacity="0.55" stroke="${c.dark}" stroke-width="1"/>
    <rect x="140" y="150" width="34" height="40" rx="4" fill="${c.light}" opacity="0.55" stroke="${c.dark}" stroke-width="1"/>
    <path d="M66 158h34M140 158h34" stroke="${c.dark}" stroke-width="1" opacity="0.5"/>
    <path d="M120 75v30" stroke="${c.dark}" stroke-width="1" opacity="0.3"/>
    <path d="M76 200l-4 100M164 200l4 100" stroke="${c.dark}" stroke-width="0.9" opacity="0.25"/>`,

  churidar: (c) => `
    <path d="M64 58h112l6 54-16 194h-40l-6-132-6 132H74L58 112z" fill="${c.base}"/>
    <rect x="64" y="58" width="112" height="15" fill="${c.dark}" opacity="0.45"/>
    <g stroke="${c.dark}" stroke-width="0.9" opacity="0.28" fill="none">
      <path d="M82 190c10 8 10 20 2 30M94 186c10 10 10 22 2 34M150 190c-10 8-10 20-2 30M162 186c-10 10-10 22-2 34"/>
      <path d="M72 250h40M128 250h40"/>
    </g>
    <path d="M120 73v26" stroke="${c.dark}" stroke-width="1" opacity="0.3"/>`,

  corduroy: (c) => `
    <path d="M62 58h116l8 58-9 190h-44l-13-142-13 142H63L54 116z" fill="${c.base}"/>
    <g stroke="${c.light}" stroke-width="1.6" opacity="0.5">
      ${Array.from({ length: 21 }, (_, i) => `<path d="M${64 + i * 5.5} 60v248" />`).join('')}
    </g>
    <rect x="62" y="58" width="116" height="17" fill="${c.dark}" opacity="0.5"/>
    <path d="M120 75v28" stroke="${c.dark}" stroke-width="1" opacity="0.4"/>
    <path d="M62 118l58 3M178 118l-58 3" stroke="${c.deep}" stroke-width="0.9" opacity="0.3" fill="none"/>`,

  loafer: (c) => `
    <path d="M42 240c0-16 12-27 28-31l54-13c18-4 34 1 44 13l20 24v7H42z" fill="${c.base}" stroke="${c.deep}" stroke-width="1.2"/>
    <path d="M42 240c0-16 12-27 28-31l10-2-4 24-4 9H42z" fill="${c.light}" opacity="0.55"/>
    <path d="M168 209l20 24v7h-26l-2-24z" fill="${c.dark}" opacity="0.32"/>
    <ellipse cx="126" cy="202" rx="27" ry="8" transform="rotate(-10 126 202)" fill="${c.deep}"/>
    <ellipse cx="126" cy="199" rx="25" ry="7" transform="rotate(-10 126 199)" fill="${c.dark}" opacity="0.85"/>
    <path d="M70 224c12-4 26-6 38-5" fill="none" stroke="${c.thread}" stroke-width="1.7" opacity="0.55"/>
    <path d="M42 240h148c6 0 9 4 9 9s-3 9-9 9H48c-6 0-9-4-9-9s0-9 3-9z" fill="${c.deep}"/>
    <path d="M44 249h152" stroke="${c.thread}" stroke-width="1.1" opacity="0.22"/>
    <path d="M186 244c4 0 6 3 6 7s-2 7-6 7z" fill="${c.dark}" opacity="0.5"/>`,

  sneaker: (c) => `
    <path d="M42 242c0-14 12-24 28-29l34-10c10-2 18 1 24 7l22 20c10 9 24 12 38 13 10 1 15 5 15 12H42z" fill="${c.base}" stroke="${c.deep}" stroke-width="1.2"/>
    <path d="M42 242c0-14 12-24 28-29l14-4-6 36H42z" fill="${c.light}" opacity="0.75"/>
    <path d="M190 226c-1 6-4 9-10 9h-18l-6-22 18 6c10 3 17 4 16 7z" fill="${c.dark}" opacity="0.22"/>
    <ellipse cx="142" cy="216" rx="24" ry="8" transform="rotate(-12 142 216)" fill="${c.deep}" opacity="0.85"/>
    <g stroke="${c.dark}" stroke-width="1.8" stroke-linecap="round" opacity="0.55">
      <path d="M96 216l22 12M104 207l22 12M112 198l22 12M120 190l20 12"/>
    </g>
    <path d="M42 242h166c4 0 6 3 6 7v9c0 3-2 5-6 5H48c-4 0-6-2-6-5z" fill="#faf6ec" stroke="${c.dark}" stroke-width="1.1"/>
    <path d="M42 255h172" stroke="${c.dark}" stroke-width="1" opacity="0.28"/>
    <path d="M152 186c8-6 18-4 24 4" fill="none" stroke="${c.dark}" stroke-width="4" opacity="0.3"/>`,

  derby: (c) => `
    <path d="M42 238c0-18 14-29 32-34l42-9c18-4 32 2 42 14l24 23v6H42z" fill="${c.base}" stroke="${c.deep}" stroke-width="1.2"/>
    <path d="M42 238c0-18 14-29 32-34l12-3-4 40H42z" fill="${c.light}" opacity="0.22"/>
    <path d="M164 214l22 23v6h-24l-4-28z" fill="${c.dark}" opacity="0.3"/>
    <ellipse cx="132" cy="202" rx="25" ry="8" transform="rotate(-16 132 202)" fill="${c.deep}"/>
    <ellipse cx="132" cy="199" rx="23" ry="7" transform="rotate(-16 132 199)" fill="${c.dark}" opacity="0.9"/>
    <g stroke="${c.thread}" stroke-width="2.2" stroke-linecap="round" opacity="0.8">
      <path d="M94 212l20 8M98 204l20 8M104 196l20 8M110 189l20 8"/>
    </g>
    <path d="M42 238h158c6 0 9 4 9 9s-3 9-9 9H48c-6 0-9-4-9-9s0-9 3-9z" fill="#c9ac82"/>
    <path d="M42 247h158" stroke="${c.dark}" stroke-width="1" opacity="0.32"/>
    <path d="M42 238h158" stroke="${c.deep}" stroke-width="1.4" opacity="0.5"/>`,

  sandal: (c) => `
    <path d="M40 240c0-16 12-28 30-32l66-14c18-4 34 2 44 16l18 24c3 5 2 9-3 9H42c-2 0-2-1-2-3z" fill="${c.base}" stroke="${c.deep}" stroke-width="1.1"/>
    <path d="M46 236c8-10 20-16 34-19l74-16" fill="none" stroke="${c.light}" stroke-width="2" opacity="0.45"/>
    <path d="M40 240h162c6 0 9 4 9 9s-3 9-9 9H46c-6 0-9-4-9-9s0-9 3-9z" fill="${c.deep}"/>
    <path d="M42 249h160" stroke="${c.thread}" stroke-width="1.1" opacity="0.24"/>
    <path d="M62 236c8-16 22-26 40-28" fill="none" stroke="${c.base}" stroke-width="11" stroke-linecap="round"/>
    <path d="M62 236c8-16 22-26 40-28" fill="none" stroke="${c.light}" stroke-width="2" opacity="0.4"/>
    <path d="M104 208c18-6 38-2 52 10" fill="none" stroke="${c.base}" stroke-width="10" stroke-linecap="round"/>
    <path d="M156 218c10-12 22-18 36-16" fill="none" stroke="${c.base}" stroke-width="10" stroke-linecap="round"/>
    <rect x="118" y="196" width="17" height="12" rx="2" fill="#c9a35c" stroke="${c.deep}" stroke-width="1"/>
    <circle cx="104" cy="208" r="2.4" fill="${c.thread}" stroke="${c.deep}" stroke-width="0.8"/>
    <circle cx="158" cy="218" r="2.4" fill="${c.thread}" stroke="${c.deep}" stroke-width="0.8"/>
    <path d="M66 236c8-4 18-6 26-6" fill="none" stroke="${c.dark}" stroke-width="1" opacity="0.2"/>`,

  flat: (c) => `
    <path d="M46 218c0-14 16-22 34-24l48-4c24 0 44 8 60 18 10 6 18 10 24 12 6 2 6 12-2 14H58c-8-2-12-8-12-16z" fill="${c.base}" stroke="${c.deep}" stroke-width="1.2"/>
    <path d="M46 218c0-14 16-22 34-24l16-2-6 30H46z" fill="${c.light}" opacity="0.5"/>
    <path d="M172 212c10 6 18 10 24 12 6 2 6 12-2 14h-24z" fill="${c.dark}" opacity="0.25"/>
    <path d="M46 230h168c4 0 6 3 6 6s-2 6-6 6H50c-4 0-6-3-6-6s0-6 2-6z" fill="${c.deep}" opacity="0.6"/>
    <path d="M104 206c4-10 18-10 22 0-5 8-17 8-22 0z" fill="${c.light}" stroke="${c.dark}" stroke-width="1.1"/>
    <path d="M104 206l-11-8M126 206l11-8" stroke="${c.dark}" stroke-width="1.3" opacity="0.45"/>
    <path d="M74 226c6-2 12-2 16 0" stroke="${c.thread}" stroke-width="1.2" opacity="0.5" fill="none"/>
    <path d="M152 218c8-2 16-2 24 0" stroke="${c.dark}" stroke-width="1" opacity="0.2" fill="none"/>`,

  boot: (c) => `
    <path d="M80 126h48l10 104 38 12c19 6 26 18 22 31l-2 8H84c-5-9-4-17-3-25z" fill="${c.base}" stroke="${c.deep}" stroke-width="1.2"/>
    <path d="M80 126h48l2 18H80z" fill="${c.light}" opacity="0.4"/>
    <path d="M78 126c0-8 5-13 13-13h36c8 0 13 5 13 13v7H78z" fill="${c.dark}" opacity="0.32"/>
    <path d="M86 238c14-8 32-10 48-6l32 10c9 3 15 9 18 17l-2 8H86c-3-9-3-17 0-29z" fill="${c.light}" opacity="0.22"/>
    <path d="M84 266h120v11H87c-2-4-3-7-3-11z" fill="${c.thread}"/>
    <path d="M86 270h116" stroke="${c.dark}" stroke-width="1" opacity="0.3"/>
    <path d="M132 238l-2 28" stroke="${c.dark}" stroke-width="1.4" opacity="0.4"/>
    <g stroke="${c.dark}" stroke-width="1" opacity="0.35">
      <path d="M94 156h30M94 184h30M94 212h30"/>
    </g>
    <circle cx="119" cy="156" r="2.2" fill="${c.thread}"/><circle cx="119" cy="184" r="2.2" fill="${c.thread}"/><circle cx="119" cy="212" r="2.2" fill="${c.thread}"/>
    <path d="M169 240l4 26h-12z" fill="${c.dark}" opacity="0.35"/>`,

  watch: (c) => `
    <rect x="104" y="96" width="32" height="130" rx="12" fill="${c.base}"/>
    <rect x="104" y="96" width="32" height="20" rx="8" fill="${c.dark}" opacity="0.5"/>
    <rect x="104" y="206" width="32" height="20" rx="8" fill="${c.dark}" opacity="0.5"/>
    <circle cx="120" cy="160" r="38" fill="${c.light}" stroke="#b08b4c" stroke-width="6"/>
    <circle cx="120" cy="160" r="30" fill="#f4ecd9"/>
    <g stroke="#4a3a28" stroke-width="2" stroke-linecap="round">
      <path d="M120 142v18M120 160l12 8"/>
    </g>
    ${Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return `<circle cx="${(120 + Math.sin(a) * 24).toFixed(1)}" cy="${(160 - Math.cos(a) * 24).toFixed(1)}" r="1.2" fill="#8a7454"/>`;
    }).join('')}
    <rect x="156" y="152" width="8" height="14" rx="3" fill="#b08b4c"/>`,

  belt: (c) => `
    <ellipse cx="120" cy="196" rx="72" ry="52" fill="none" stroke="${c.base}" stroke-width="19"/>
    <ellipse cx="120" cy="196" rx="72" ry="52" fill="none" stroke="${c.light}" stroke-width="2" opacity="0.5"/>
    <g stroke="${c.dark}" stroke-width="1.4" opacity="0.45" fill="none">
      <ellipse cx="120" cy="196" rx="80" ry="60"/>
      <ellipse cx="120" cy="196" rx="64" ry="44"/>
    </g>
    <rect x="150" y="160" width="42" height="30" rx="6" fill="none" stroke="#c9a35c" stroke-width="6"/>
    <path d="M170 160v30" stroke="#c9a35c" stroke-width="4"/>
    <circle cx="150" cy="175" r="4" fill="${c.thread}" stroke="${c.dark}" stroke-width="1"/>`,

  scarf: (c) => `
    <path d="M120 84l72 72-72 72-72-72z" fill="${c.base}" stroke="${c.deep}" stroke-width="1.2"/>
    <path d="M120 106l50 50-50 50-50-50z" fill="none" stroke="${c.light}" stroke-width="2" opacity="0.6"/>
    <path d="M120 128l28 28-28 28-28-28z" fill="${c.light}" opacity="0.3"/>
    <path d="M120 84l40 40-40 40-40-40z" fill="${c.light}" opacity="0.18"/>
    <g stroke="${c.dark}" stroke-width="1.1" opacity="0.3" stroke-linecap="round">
      <path d="M120 84l-5-10M132 86l6-9M144 92l8-7M156 104l10-5M166 116l10-3M72 124l10-4M84 112l9-6"/>
      <path d="M120 228l-6 10M132 226l5 9M144 220l8 7M156 208l10 5M166 196l10 3M72 188l10 4M84 200l9 6"/>
    </g>
    <path d="M120 84l72 72" stroke="${c.dark}" stroke-width="0.9" opacity="0.15"/>`,

  tote: (c) => `
    <path d="M66 130h108l14 138c1 12-6 18-18 18H70c-12 0-19-6-18-18z" fill="${c.base}"/>
    <path d="M88 136V112c0-22 14-34 32-34s32 12 32 34v24" fill="none" stroke="${c.dark}" stroke-width="7" stroke-linecap="round" opacity="0.75"/>
    <path d="M88 136V112c0-22 14-34 32-34s32 12 32 34v24" fill="none" stroke="${c.light}" stroke-width="1.4" opacity="0.35"/>
    <path d="M80 150h80" stroke="${c.dark}" stroke-width="2" opacity="0.25"/>
    <path d="M96 196h48v34H96z" fill="${c.light}" opacity="0.35" stroke="${c.dark}" stroke-width="0.8"/>
    <path d="M72 268c30 6 66 6 96 0" fill="none" stroke="${c.dark}" stroke-width="1" opacity="0.22"/>`,

  earrings: (c) => `
    <circle cx="94" cy="150" r="30" fill="${c.base}" stroke="${c.dark}" stroke-width="1.2"/>
    <circle cx="84" cy="140" r="9" fill="#fffdf6" opacity="0.75"/>
    <circle cx="94" cy="118" r="5" fill="#c9a35c" stroke="#7e6033" stroke-width="1"/>
    <path d="M94 123v-8" stroke="#c9a35c" stroke-width="2.4"/>
    <circle cx="146" cy="150" r="30" fill="${c.base}" stroke="${c.dark}" stroke-width="1.2"/>
    <circle cx="136" cy="140" r="9" fill="#fffdf6" opacity="0.75"/>
    <circle cx="146" cy="118" r="5" fill="#c9a35c" stroke="#7e6033" stroke-width="1"/>
    <path d="M146 123v-8" stroke="#c9a35c" stroke-width="2.4"/>
    <path d="M64 196c18 10 38 12 58 6M154 202c14-2 26-8 34-18" fill="none" stroke="${c.dark}" stroke-width="1.2" opacity="0.15"/>`,

  cap: (c) => `
    <path d="M58 194c0-40 28-70 62-70s62 30 62 70z" fill="${c.base}"/>
    <path d="M120 124v70" stroke="${c.dark}" stroke-width="1.2" opacity="0.45"/>
    <path d="M84 194c0-30 16-54 36-62M156 194c0-30-16-54-36-62" fill="none" stroke="${c.dark}" stroke-width="1" opacity="0.3"/>
    <path d="M58 194h112c18 0 32 8 38 20 4 8-2 14-12 14H96c-20 0-38-16-38-34z" fill="${c.light}"/>
    <path d="M58 194h112c18 0 32 8 38 20" fill="none" stroke="${c.dark}" stroke-width="1.2" opacity="0.35"/>
    <circle cx="120" cy="134" r="4" fill="${c.thread}" stroke="${c.dark}" stroke-width="1"/>`,
};

const PAIR = new Set(['loafer', 'sneaker', 'derby', 'sandal', 'flat', 'boot']);
const VIEWBOX = {
  shirt: '42 28 156 282', tee: '52 30 136 272', knit: '56 32 128 268', jacket: '42 26 156 284',
  coat: '44 28 152 282', blazer: '46 28 148 280', kurta: '50 36 140 270', trousers: '46 48 148 266',
  cargos: '46 48 148 266', churidar: '48 48 144 266', corduroy: '46 48 148 266',
  loafer: '18 150 204 128', sneaker: '18 142 204 136', derby: '18 148 204 128',
  sandal: '20 150 200 128', flat: '16 176 208 88', boot: '48 84 168 216',
  watch: '78 88 84 144', belt: '34 132 172 136', scarf: '40 72 160 168',
  tote: '58 70 124 220', earrings: '58 106 124 84', cap: '50 114 150 118',
};

const svgFor = (template, paletteKey, scale = 1) => {
  const c = C(palettes[paletteKey]);
  const vb = VIEWBOX[template] ?? '0 0 240 320';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="240" height="320" role="img">
  <defs>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#2a1d14" flood-opacity="0.32"/>
    </filter>
    <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.14"/>
      <stop offset="0.55" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.07"/>
    </linearGradient>
  </defs>
  <g filter="url(#soft)" opacity="${scale}">
    ${PAIR.has(template)
      ? `<g transform="translate(20 -20)" style="filter:brightness(0.7) saturate(0.9)">${templates[template](c)}</g>
         <g transform="translate(0 14)">${templates[template](c)}</g>`
      : templates[template](c)}
    <rect x="0" y="0" width="240" height="320" fill="url(#sheen)" style="mix-blend-mode:soft-light"/>
  </g>
</svg>`;
};

items.forEach(([template, colour, scale], index) => {
  const name = `garment-${String(index + 1).padStart(2, '0')}.svg`;
  writeFileSync(join(out, name), svgFor(template, colour, scale));
});

writeFileSync(join(process.cwd(), 'public', 'icon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="14" fill="#3b2a1e"/>
  <rect x="9" y="18" width="46" height="30" rx="3" fill="none" stroke="#c9a668" stroke-width="2.5"/>
  <path d="M32 18v30M14 26h14M36 26h14" stroke="#c9a668" stroke-width="1.6" opacity="0.8"/>
  <circle cx="28" cy="34" r="2" fill="#e2c48c"/><circle cx="36" cy="34" r="2" fill="#e2c48c"/>
</svg>`);

console.log(`Wrote ${items.length} demo garments + icon`);
