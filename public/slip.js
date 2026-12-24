// 고른 배당을 모아 합계 배수를 계산한다. 화면과 상관없는 부분만 둔다.
export const MAX = 10, STAKE_MAX = 100000;
const KEY = 'slip';

// 기준점 표의 칸처럼 해외 배당이 없는 선택은, 같은 경기의 해외 배당에 붙은 수수료만큼 낮춰 어림한다
function margin(book) {
  const o = (book?.ml ?? book?.total ?? book?.spread)?.odds;
  return o ? o.reduce((s, x) => s + 1 / x, 0) : 1;
}
// 경기 g의 mi번째 유형에서 기준점 line, i번째 결과를 찾는다. 없으면 null
export function option(g, mi, line, i) {
  const m = g.mk[mi];
  if (!m) return null;
  let p, odds = null, name;
  if (m.sides && m.line === line) ({ p, odds, name } = m.sides[i] ?? {});
  else for (const [rows, names] of [[m.ladder, m.names], [m.half, ['승', '패']]]) {
    const r = rows?.find((x) => x.line === line);
    if (r) { p = r.p[i]; name = names[i]; break; }
  }
  if (!(p > 0)) return null;
  const est = !odds, cents = (x) => Math.round(x * 100) / 100; // 화면에 보이는 두 자리 배당 그대로 곱한다
  return { sport: g.sport, id: g.id, home: g.home.name, away: g.away.name, start: g.start, mi, i, line, kind: m.kind, name, p, est, odds: Math.max(1.01, cents(odds ?? 1 / (p * margin(g.book)))) };
}
export const same = (a, b) => a.sport === b.sport && a.id === b.id && a.mi === b.mi && a.line === b.line && a.i === b.i;

// 같은 것을 다시 누르면 빼고, 같은 경기의 다른 결과를 누르면 바꾼다. 가득 찼으면 null
export function toggle(items, o) {
  const n = items.findIndex((x) => x.sport === o.sport && x.id === o.id);
  if (n >= 0) return same(items[n], o) ? items.filter((_, k) => k !== n) : items.map((x, k) => (k === n ? { ...o, mine: null } : x));
  return items.length >= MAX ? null : [...items, { ...o, mine: null }];
}
// 새로 받은 배당으로 바꾼다. 직접 넣은 배당은 그대로 두고, 배당이 사라진 선택은 이전 값을 유지한다
export function sync(items, gamesOf) {
  return items.map((x) => { const g = gamesOf(x.sport)?.find((y) => y.id === x.id), o = g && option(g, x.mi, x.line, x.i); return o ? { ...o, mine: x.mine } : x; });
}
export function totals(items, now = Date.now()) {
  const live = items.filter((x) => x.start > now), prod = (f) => live.reduce((s, x) => s * f(x), 1);
  const p = prod((x) => x.p);
  return { n: live.length, gone: items.length - live.length, mult: live.length ? prod((x) => x.mine ?? x.odds) : 0, p, need: 1.03 / p, mine: live.filter((x) => x.mine).length };
}
export const two = (x) => (Math.floor(x * 100 + 1e-6) / 100).toLocaleString('ko-KR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const payout = (stake, mult) => Math.floor(stake * mult + 1e-6);
export function readOdds(text) { const s = text.trim().replace(',', '.'), n = Number(s); return s && Number.isFinite(n) && n > 1 && n <= 10000 ? n : null; }

export function load(now = Date.now()) {
  try { const j = JSON.parse(localStorage.getItem(KEY)); return { stake: Number(j.stake) || 10000, items: j.items.filter((x) => x.start > now && x.p > 0 && x.odds > 1) }; } catch { return { stake: 10000, items: [] }; }
}
export function save(slip) { try { localStorage.setItem(KEY, JSON.stringify(slip)); } catch { /* 저장이 막혀도 화면에서는 쓸 수 있다 */ } }
