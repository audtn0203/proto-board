// 해외 배당 → 수수료를 뺀 확률 → 베트맨에서 살 만한 최소 배당
export const CUT = 0.03; // 기대값이 이만큼은 남아야 살 만하다고 본다
export const SD_MARGIN = 13.5; // 점수차 표준편차. 2026-12-24 NBA 15경기의 승패·핸디캡 배당이 서로 가장 잘 맞는 값
export const SD_TOTAL = 18; // 총점도 같은 의미. 통상적인 값을 가정했고, 기준점이 서로 다를 때만 쓰인다.

export function impliedFromAmerican(v) {
  const n = /^even$/i.test(String(v)) ? 100 : Number(v);
  if (!Number.isFinite(n) || Math.abs(n) < 100) return null;
  return n > 0 ? 100 / (n + 100) : -n / (-n + 100);
}
export function decimalOdds(v) { const p = impliedFromAmerican(v); return p ? 1 / p : null; }
// 여러 결과의 내재 확률을 합이 1이 되도록 나눈다. 하나라도 없으면 null
export function fair(list) {
  const q = list.map(impliedFromAmerican);
  if (q.some((x) => x === null)) return null;
  const sum = q.reduce((a, b) => a + b, 0);
  return q.map((x) => x / sum);
}

export function cdf(z) { // 표준정규 누적분포 (Abramowitz-Stegun 26.2.17)
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const q = Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI)
    * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return z >= 0 ? 1 - q : q;
}
function inv(p) { let a = -8, b = 8; for (let i = 0; i < 60; i++) { const m = (a + b) / 2; if (cdf(m) < p) a = m; else b = m; } return (a + b) / 2; }

// 해외 기준점의 확률을 베트맨 기준점의 확률로 옮긴다. first = 홈(핸디캡 적용) 또는 언더.
export function shiftSpread(p, from, to) { return from === to ? p : cdf(inv(p) + (to - from) / SD_MARGIN); }
export function shiftTotal(pUnder, from, to) { return from === to ? pUnder : cdf(inv(pUnder) + (to - from) / SD_TOTAL); }

// 이 배당 이상이면 기대값이 CUT 이상 (소수 둘째 자리에서 올림)
export const needOdds = (p) => Math.ceil((1 + CUT) / p * 100 - 1e-9) / 100;

const side = (name, p, odds = null) => ({ name, p, odds, need: needOdds(p) });
const WDL = ['승', '무', '패'], WL = ['승', '패'], UO = ['언더', '오버'];

// ref: { p:[...], odds:[...], line }  첫 번째가 홈 또는 언더
function market(kind, names, ref, ladder = []) {
  return { kind, names, line: ref?.line ?? null, sides: ref ? names.map((n, i) => side(n, ref.p[i], ref.odds?.[i])) : null, ladder };
}
const row = (line, p, names, same = false) => ({ line, same, p, need: names.map((_, i) => needOdds(p[i])) });

// 농구·야구. 농구만 기준점이 다를 때의 표를 만든다. 야구는 득점 분포가 정규분포와 달라 환산하지 않는다.
export function twoWay(book, ladders) {
  const steps = (line) => (Number.isInteger(line) ? [-1.5, -0.5, 0.5, 1.5] : [-2, -1, 0, 1, 2]);
  const make = (ref, shift) => (ref && ladders ? steps(ref.line).map((d) => { const p = shift(ref.p[0], ref.line, ref.line + d); return row(ref.line + d, [p, 1 - p], WL, d === 0); }) : []);
  return [market('승패', WL, book?.ml && { ...book.ml, line: null }), market('핸디캡', WL, book?.spread, make(book?.spread, shiftSpread)), market('언더오버', UO, book?.total, make(book?.total, shiftTotal))];
}

// ── 축구: 예상 득점(포아송 + 저득점 보정)을 해외 승무패·언더오버 배당에 맞춘다 ──
const N = 13;
export function grid(lh, la, rho) {
  const pois = (l) => { const a = [Math.exp(-l)]; for (let i = 1; i < N; i++) a.push(a[i - 1] * l / i); return a; };
  const h = pois(lh), a = pois(la), g = h.map((x) => a.map((y) => x * y));
  g[0][0] *= 1 - lh * la * rho; g[0][1] *= 1 + lh * rho; g[1][0] *= 1 + la * rho; g[1][1] *= 1 - rho; // Dixon-Coles 보정
  const sum = g.flat().reduce((x, y) => x + y, 0);
  return g.map((r) => r.map((x) => x / sum));
}
const total = (g, test) => { let s = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (test(i, j)) s += g[i][j]; return s; };
export const handicap = (g, line) => [total(g, (i, j) => i - j + line > 0), total(g, (i, j) => i - j + line === 0), total(g, (i, j) => i - j + line < 0)];
export const under = (g, line) => { const u = total(g, (i, j) => i + j < line), o = total(g, (i, j) => i + j > line); return u / (u + o); };

export function fitGoals(ml, tot) { // ml: [홈,무,원정], tot: {p,line} 또는 null
  const f = ([a, b, r]) => { const g = grid(Math.exp(a), Math.exp(b), r), w = handicap(g, 0); return [w[0] - ml[0], w[1] - ml[1], tot ? under(g, tot.line) - tot.p[0] : r + 0.05]; };
  const err = (e) => e.reduce((s, x) => s + x * x, 0);
  let x = [Math.log(1.4) + (ml[0] - ml[2]) * 0.7, Math.log(1.2) - (ml[0] - ml[2]) * 0.7, -0.05], e = f(x);
  for (let n = 0; n < 60 && err(e) > 1e-14; n++) { // 수치 미분을 쓰는 뉴턴법, 나빠지면 걸음을 줄인다
    const J = x.map((_, c) => { const y = [...x]; y[c] += 1e-5; return f(y).map((v, i) => (v - e[i]) / 1e-5); });
    const det = (a, b, c) => a[0] * (b[1] * c[2] - b[2] * c[1]) - b[0] * (a[1] * c[2] - a[2] * c[1]) + c[0] * (a[1] * b[2] - a[2] * b[1]);
    const D = det(...J);
    if (Math.abs(D) < 1e-12) break;
    const d = [det(e, J[1], J[2]) / D, det(J[0], e, J[2]) / D, det(J[0], J[1], e) / D];
    let t = 1, y, fy;
    do { y = x.map((v, i) => v - t * d[i]); y[2] = Math.max(-0.3, Math.min(0.3, y[2])); fy = f(y); t /= 2; } while (!(err(fy) < err(e)) && t > 1e-4);
    if (!(err(fy) < err(e))) break;
    x = y; e = fy;
  }
  return Math.sqrt(err(e)) < 0.01 ? grid(Math.exp(x[0]), Math.exp(x[1]), x[2]) : null; // 배당과 1%p 넘게 어긋나면 쓰지 않는다
}

export function threeWay(book) {
  const g = book?.ml ? fitGoals(book.ml.p, book.total) : null;
  const wdl = market('승무패', WDL, book?.ml && { ...book.ml, line: null });
  if (!g) return [wdl, market('핸디캡', WDL, null), market('언더오버', UO, book?.total)];
  // 베트맨 축구 핸디캡은 정수면 승/무/패, 0.5 단위면 승/패다. 목록에는 강한 쪽이 접어주는 정수 기준점을 보여준다.
  const deep = Math.abs(book.spread?.line ?? 0) >= 2.5 ? 2 : 1, line = book.ml.p[0] >= book.ml.p[2] ? -deep : deep;
  const hc = market('핸디캡', WDL, { p: handicap(g, line), line }, [-2, -1, 1, 2].map((l) => row(l, handicap(g, l), WDL, l === line)));
  hc.half = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((l) => { const p = handicap(g, l); return row(l, [p[0], p[2]], WL); });
  const lines = [...new Set([1.5, 2.5, 3.5, 4.5, book.total?.line].filter((l) => l !== undefined))].sort((a, b) => a - b);
  const uo = lines.map((l) => { const same = l === book.total?.line, p = same ? book.total.p[0] : under(g, l); return row(l, [p, 1 - p], UO, same); });
  return [wdl, hc, market('언더오버', UO, book.total, uo)];
}
