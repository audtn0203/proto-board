// 프리미어리그 공식 판타지 데이터에서 결장·부상·징계 선수만 뽑는다.
// 이 데이터는 브라우저에서 직접 받을 수 없어 서버가 대신 받는다.
import { eplCore } from './public/core.js';

const URL_ = 'https://fantasy.premierleague.com/api/bootstrap-static/';
const TTL = 240_000; // 앱의 5분 주기보다 짧게 두어 배당과 함께 새 값이 나가게 한다
const ESPN = { ARS: 359, AVL: 362, BOU: 349, BRE: 337, BHA: 331, CHE: 363, COV: 388, CRY: 384, EVE: 368, FUL: 370, HUL: 306, IPS: 373, LEE: 357, LIV: 364, MCI: 382, MUN: 360, NEW: 361, NFO: 393, TOT: 367, SUN: 366 };
const STATUS = { i: '결장', s: '징계', d: '출전 불투명', n: '출전 불가' }; // u(이적·임대·명단 제외)는 뺀다

export function readEpl(json) {
  const teams = {};
  for (const t of json.teams) if (ESPN[t.short_name]) teams[t.id] = { id: String(ESPN[t.short_name]), list: [] };
  for (const p of [...json.elements].sort((a, b) => b.minutes - a.minutes)) {
    if (!STATUS[p.status] || !teams[p.team]) continue;
    const club = json.elements.filter((x) => x.team === p.team && x.status !== 'u');
    teams[p.team].list.push({ ...eplCore(p, club, json.events ?? []), code: p.code, pos: p.element_type, name: p.web_name, status: STATUS[p.status], out: p.status !== 'd', news: p.news ?? '', chance: p.chance_of_playing_next_round, date: p.news_added });
  }
  return Object.fromEntries(Object.values(teams).map((t) => [t.id, t.list]));
}

let cache = null, busy = null;
export async function eplInjuries() {
  if (cache && Date.now() - cache.at < TTL) return cache;
  busy ??= (async () => {
    const r = await fetch(URL_, { signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error(`FPL ${r.status}`);
    return (cache = { at: Date.now(), teams: readEpl(await r.json()) });
  })().finally(() => { busy = null; });
  return busy;
}
