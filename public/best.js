// 추천 픽: 해외 배당 확률이 60% 이상이고, 배당을 쓰지 않는 상황 예측도 같은 쪽을 고른 경기만 확률 순으로 뽑는다.
// 기준은 해외 배당이 남아 있는 지난 경기로 정했다(README의 '추천 픽'). 둘의 의견이 다르면 확률보다 덜 맞아서 뺀다.
export const FLOOR = 0.6, TOP = 5;
const SPAN = [24, 48, 120]; // 24시간 안에 두 경기가 안 되면 더 먼 경기까지 본다

// list: [{ g 경기, f 상황 예측 }] → { hours, picks: [{ g, i 결과 번호, p 배당 확률, q 예측 확률, odds, need, good, bad }] }
export function bestPicks(list, now) {
  const all = list.flatMap(({ g, f }) => {
    const s = g.mk[0].sides;
    if (!s || !f.p || g.start <= now) return [];
    const i = s.reduce((m, x, k) => (x.p > s[m].p ? k : m), 0);
    if (s[i].p < FLOOR || f.p.some((x) => x > f.p[i]) || (s.length === 3 && i === 1)) return [];
    const side = i ? 1 : 0, keys = (same) => f.parts.filter((x) => x.gain >= 0.01 && (x.side === side) === same).map((x) => x.key);
    return [{ g, i, p: s[i].p, q: f.p[i], odds: s[i].odds, need: s[i].need, good: keys(true), bad: keys(false) }];
  }).sort((a, b) => b.p - a.p);
  const within = (h) => all.filter((x) => x.g.start - now <= h * 36e5), hours = SPAN.find((h) => within(h).length > 1) ?? SPAN.at(-1);
  return { hours, picks: within(hours).slice(0, TOP) };
}
// 위에서부터 n경기를 함께 고를 때: 모두 맞을 확률과 해외 배당으로 곱한 배수
export const combos = (picks) => picks.slice(1).map((_, k) => { const l = picks.slice(0, k + 2); return { n: k + 2, p: l.reduce((s, x) => s * x.p, 1), mult: l.reduce((s, x) => s * (Math.round(x.odds * 100) / 100), 1) }; });
