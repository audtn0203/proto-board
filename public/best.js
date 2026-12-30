// 추천 픽: 해외 배당 확률이 60% 이상이고, 배당을 쓰지 않는 상황 예측도 같은 쪽을 고른 경기만 확률 순으로 뽑는다.
// 기준은 해외 배당이 남아 있는 지난 경기로 정했다(README의 '추천 픽'). 둘의 의견이 다르면 확률보다 덜 맞아서 뺀다.
export const FLOOR = 0.6, TOP = 5;
const SPAN = [24, 48, 120]; // 24시간 안에 경기가 모자라면 더 먼 경기까지 본다
const near = (all, now, min) => { const within = (h) => all.filter((x) => x.g.start - now <= h * 36e5), hours = SPAN.find((h) => within(h).length >= min) ?? SPAN.at(-1); return { hours, picks: within(hours) }; };

// 역배 후보: 지난 경기에서 배당 예상보다 역배가 더 났고, 옛 시즌과 최근 시즌에서 방향이 같았던 상황만 쓴다. NBA에서 두 가지만 남았다.
// tired: 정배만 이틀 연속 경기, view: 결장까지 넣은 상황 예측이 역배 쪽. 역배 확률이 25%도 안 되는 경기는 손해가 커서 뺀다.
export const UPSET = { floor: 0.25, top: 3, hours: 24 };
export function upset({ g, f }) {
  const s = g.mk[0].sides;
  if (g.league !== 'NBA' || !s || !f.p || s[0].p === s[1].p) return null;
  const i = s[0].p < s[1].p ? 0 : 1, fav = 1 - i, why = [];
  if (f.tired?.[fav] && !f.tired[i]) why.push('tired');
  if (f.miss && f.p[i] > f.p[fav]) why.push('view');
  return s[i].p >= UPSET.floor && why.length ? { g, i, p: s[i].p, q: f.p[i], odds: s[i].odds, need: s[i].need, why } : null;
}
export const upsets = (list, now) => list.filter(({ g }) => g.start > now && g.start - now <= UPSET.hours * 36e5).map(upset).filter(Boolean).sort((a, b) => b.p - a.p).slice(0, UPSET.top);

// 역배 신호가 있는 경기는 정배로 추천하지 않는다.
// list: [{ g 경기, f 상황 예측 }] → { hours, picks: [{ g, i 결과 번호, p 배당 확률, q 예측 확률, odds, need, good, bad }] }
export function bestPicks(list, now) {
  const all = list.flatMap(({ g, f }) => {
    const s = g.mk[0].sides;
    if (!s || !f.p || g.start <= now || upset({ g, f })) return [];
    const i = s.reduce((m, x, k) => (x.p > s[m].p ? k : m), 0);
    if (s[i].p < FLOOR || f.p.some((x) => x > f.p[i]) || (s.length === 3 && i === 1)) return [];
    const side = i ? 1 : 0, keys = (same) => f.parts.filter((x) => x.gain >= 0.01 && (x.side === side) === same).map((x) => x.key);
    return [{ g, i, p: s[i].p, q: f.p[i], odds: s[i].odds, need: s[i].need, good: keys(true), bad: keys(false) }];
  }).sort((a, b) => b.p - a.p);
  const { hours, picks } = near(all, now, 2);
  return { hours, picks: picks.slice(0, TOP) };
}
// 무승부 추천: 해외 배당의 무승부 확률이 29% 이상인 축구 경기를 확률 순으로. 상황 예측이나 최근 무승부 수를 더해도 더 맞지 않아 쓰지 않는다.
// 시험한 리그만 다루려고 상황 예측이 있는 경기로 좁힌다.
export const DRAW = { floor: 0.29, top: 3 };
export function drawPicks(list, now) {
  const all = list.flatMap(({ g, f }) => {
    const s = g.mk[0].sides;
    if (s?.length !== 3 || !f.p || g.start <= now || s[1].p < DRAW.floor) return [];
    return [{ g, i: 1, p: s[1].p, odds: s[1].odds, need: s[1].need, win: [s[0].p, s[2].p] }];
  }).sort((a, b) => b.p - a.p);
  const { hours, picks } = near(all, now, 1);
  return { hours, picks: picks.slice(0, DRAW.top) };
}
// 위에서부터 n경기를 함께 고를 때: 모두 맞을 확률과 해외 배당으로 곱한 배수
export const combos = (picks) => picks.slice(1).map((_, k) => { const l = picks.slice(0, k + 2); return { n: k + 2, p: l.reduce((s, x) => s * x.p, 1), mult: l.reduce((s, x) => s * (Math.round(x.odds * 100) / 100), 1) }; });
