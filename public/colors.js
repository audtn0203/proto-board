// 두 팀의 화면 색. ESPN이 주는 팀 색을 쓰되, 화면에서 어색한 팀은 아래 표로 바꾼다.
// 색이 비슷한 두 팀이 만나면 원정팀이 두 번째 색을 쓴다(원정 유니폼처럼).
const FIX = {
  basketball: { 2: '00713A BA9653', 5: '860038 FDBB30', 7: '0E2240 FEC524', 9: 'FFC72C 1D428A', 10: 'CE1141 1D1D21', 13: 'FDB927 552583', 14: '98002E F9A01B', 15: '00471B EEE1C6', 16: '0C2340 78BE20', 18: 'F47B30 1D4F9E', 20: '0057A8 ED174C', 24: '1D1D21 C4CED4', 25: 'F4623A 007AC1' },
  soccer: {
    331: '0057B8 FFCD00', 349: 'DA291C 1D1D21', 357: 'FFCD00 1D428A', 359: 'DB0007 063672', 360: 'DA020E 1D1D21', 379: '6C1D45 99D6EA', 361: '1D1D21 41B6E6', 362: '670E36 95BFE5', 363: '034694 DBA111', 364: 'C8102E 00877C', 366: 'EB172B 1D1D21', 367: '132257 B8BCC8',
    368: '003399 FFC72C', 370: '1D1D21 CC0000', 373: '0044A9 DE2C37', 382: '6CABDD 1C2C5B', 384: '1B458F C4122E',
    83: '004D98 A50044', 86: 'E9E4F0 3E3A8C', 160: '004170 DA291C', 110: '0068A8 1D1D21', 111: '1D1D21 E3C565', 103: 'C8102E 1D1D21', 124: 'FDE100 1D1D21', 132: 'DC052D 0066B2',
  },
};
const DARK = '#1D1D21', PALE = '#D9DAE0', INK = '#141414';
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const hex = (c) => `#${c.map((x) => Math.round(Math.min(1, Math.max(0, x)) * 255).toString(16).padStart(2, '0')).join('')}`.toUpperCase();
const lin = (x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
const lum = (h) => { const [r, g, b] = rgb(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
function lab(h) { // OKLab: 눈에 보이는 색 차이를 재기 좋은 좌표
  const [r, g, b] = rgb(h).map(lin), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
export const distance = (a, b) => { const x = lab(a), y = lab(b); return Math.hypot(...x.map((v, i) => v - y[i])); };

function hsl(h) {
  const [r, g, b] = rgb(h), hi = Math.max(r, g, b), lo = Math.min(r, g, b), d = hi - lo, l = (hi + lo) / 2;
  const t = !d ? 0 : hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [t * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l];
}
const fromHsl = (h, s, l) => { const f = (n) => { const k = (n + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return hex([f(0), f(8), f(4)]); };
// 형광에 가까운 색은 누그러뜨리고, 검정은 앱의 먹색으로 맞춘다. 흰색은 흰 바탕에서 안 보여 뺀다(null).
export function tone(raw) {
  if (!/^#?[0-9a-f]{6}$/i.test(raw ?? '')) return null;
  const c = `#${raw.replace('#', '')}`.toUpperCase();
  if (lum(c) > 0.86 && hsl(c)[1] < 0.6 || lum(c) > 0.94) return null;
  if (lum(c) < 0.008) return DARK;
  const [h, s, l] = hsl(c);
  if (s > 0.85 && h > 215 && h < 260 && l > 0.38) return fromHsl(Math.min(h, 226), 0.8, 0.4);
  if (s > 0.85 && h > 52 && h < 72) return fromHsl(50, 0.95, 0.52);
  if (s > 0.85 && l > 0.42 && h >= 72 && h <= 200) return fromHsl(h, 0.7, 0.36);
  if (s > 0.85 && l > 0.42 && h > 285 && h < 335) return fromHsl(h, 0.65, 0.42);
  if (s > 0.85 && l > 0.45 && (h < 15 || h > 345)) return fromHsl(h, 0.78, 0.48);
  return c;
}
// 글자가 잘 읽히는 바탕과 글자색 한 쌍
function pair(c) {
  for (let bg = c; ; ) {
    const ink = contrast(bg, '#FFFFFF') >= 4.5 ? '#FFFFFF' : INK;
    if (contrast(bg, ink) >= 4.5) return { bg, ink };
    const [h, s, l] = hsl(bg); bg = fromHsl(h, s, l - 0.02);
  }
}
const colors = (sport, t) => { const own = FIX[sport]?.[t.id], list = own ? own.split(' ').map((c) => `#${c}`) : (t.colors ?? []).map(tone).filter(Boolean); return list.length ? list : [PALE]; };
const FAR = 0.16; // 이만큼은 달라야 두 팀이 나뉘어 보인다
export function paint(g) {
  const home = pair(colors(g.sport, g.home)[0]), far = (c) => distance(home.bg, c) >= FAR;
  const away = [...colors(g.sport, g.away), DARK, PALE].map(pair).find((p) => far(p.bg));
  return { home, away };
}
