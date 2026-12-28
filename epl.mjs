// 프리미어리그와 챔피언십의 공식 판타지 데이터에서 결장·부상·징계 선수만 뽑는다.
// 이 데이터는 브라우저에서 직접 받을 수 없어 서버가 대신 받는다.
import { eflCore, eplCore } from './public/core.js';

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

// 챔피언십(competitionId 10). 팀 번호를 ESPN 번호로 바꾼다
const EFL_URL = 'https://fantasy.efl.com/json/fantasy/';
const EFL = { 5: 365, 20: 376, 21: 371, 24: 374, 25: 369, 30: 358, 33: 372, 35: 383, 39: 380, 41: 392, 45: 381, 47: 385, 49: 398, 52: 334, 57: 395, 80: 318, 83: 314, 90: 379, 97: 347, 103: 391, 107: 394, 109: 352, 110: 336, 113: 333 };
export function readEfl(players, rounds) {
  const teams = Object.fromEntries(Object.values(EFL).map((id) => [id, []]));
  const games = rounds.flatMap((r) => r.games ?? []).filter((g) => g.competitionId === 10 && g.status === 'completed');
  const clubs = {};
  for (const p of players) if (p.competitionId === 10 && EFL[p.squadId] && p.status !== 'eliminated') (clubs[p.squadId] ??= []).push(p);
  for (const [squad, club] of Object.entries(clubs)) for (const p of club) {
    if (p.status !== 'injured' && p.status !== 'suspended') continue;
    const x = (p.status === 'suspended' ? p.suspensionDetails : p.injuryDetails) ?? {}, doubt = /Questionable|Doubtful/.test(x.status ?? '');
    const before = games.filter((g) => (g.homeId === +squad || g.awayId === +squad) && (!x.startDate || g.date.slice(0, 10) <= x.startDate)).length;
    teams[EFL[squad]].push({ ...eflCore(p, club, before), code: p.id, name: [p.firstName, p.lastName].filter(Boolean).join(' '), pos: p.position, status: p.status === 'suspended' ? '징계' : doubt ? '출전 불투명' : '결장', out: !doubt, type: p.status === 'suspended' ? '' : x.type ?? '', back: (p.status === 'suspended' ? x.endDate : x.expectedEndDate) ?? '', chance: doubt ? Number(x.status.match(/(\d+)%/)?.[1] ?? NaN) || null : null, date: x.startDate ?? '' });
  }
  return teams;
}
const load = async (url, name) => { const r = await fetch(url, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`${name} ${r.status}`); return r; };
const loadEpl = async () => ({ at: Date.now(), teams: readEpl(await (await load(URL_, 'FPL')).json()) });
async function loadEfl() {
  const [p, r] = await Promise.all([load(`${EFL_URL}players.json`, 'EFL'), load(`${EFL_URL}rounds.json`, 'EFL 일정')]);
  const teams = readEfl(await p.json(), await r.json());
  if (!Object.values(teams).some((l) => l.length)) throw new Error('EFL 명단이 비어 있음'); // 자료 모양이 바뀐 것으로 본다
  return { at: Date.now(), src: Date.parse(p.headers.get('last-modified')) || 0, teams };
}

let cache = null, busy = null;
// { at, teams, efl: { at, src, teams } }. 한쪽을 못 받으면 before()가 주는 이전 파일의 것을 쓴다. 받은 시각이 들어 있어 앱이 오래된 정보라고 알린다
export async function injuries(before = async () => cache) {
  if (cache && Date.now() - cache.at < TTL) return cache;
  busy ??= (async () => {
    const fail = (e) => { console.warn('결장 정보를 받지 못함:', e.message); return null; };
    let [epl, efl] = await Promise.all([loadEpl().catch(fail), loadEfl().catch(fail)]);
    if (!epl || !efl) { const old = await before().catch(() => null); epl ??= old && { at: old.at, teams: old.teams }; efl ??= old?.efl ?? null; }
    if (!epl) throw new Error('EPL 결장 정보 없음');
    return (cache = { ...epl, efl });
  })().finally(() => { busy = null; });
  return busy;
}
