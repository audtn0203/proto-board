// 결장 명단을 주는 곳이 없는 리그: 경기 직전에 나오는 선발·교체 명단과 시즌 선발 횟수를 견줘 빠진 주전을 찾는다.
import { get } from './espn.js';
import { WORLD_KO } from './world.js';

export const LINEUP = { 라리가: 'esp.1', 세리에A: 'ita.1', 분데스리가: 'ger.1', '프랑스 리그1': 'fra.1', 에레디비시: 'ned.1', J1리그: 'jpn.1', A리그: 'aus.1', MLS: 'usa.1' };
const POS = { G: '골키퍼', D: '수비수', M: '미드필더', F: '공격수' };
const REGULAR = 0.6, MIN = 5; // 팀 경기의 60% 이상 선발이면 주전. 5경기 전에는 가리지 않는다
export const WINDOW = 54e5; // 시작 1시간 30분 전부터 명단이 나왔는지 본다

// 경기 요약에서 팀별 명단을 { 팀번호: Map(선수번호 → 선발인지) } 로. 선발 11명이 다 나온 팀만 넣는다
export function readSquad(json) {
  const out = {};
  for (const r of json.rosters ?? []) {
    const l = r.roster ?? [];
    if (l.filter((p) => p.starter).length === 11) out[r.team.id] = new Map(l.map((p) => [String(p.athlete.id), !!p.starter]));
  }
  return out;
}
// 이번 시즌 주전: [{ id, name, pos, starts, games, goals, assists }]. 시즌 초라 가릴 수 없으면 null
export function readRegulars(json) {
  const all = (json.athletes ?? []).map((a) => {
    const s = Object.fromEntries((a.statistics?.splits?.categories ?? []).flatMap((c) => c.stats).map((x) => [x.name, x.value])), apps = s.appearances ?? 0;
    return { id: String(a.id), name: a.displayName, pos: POS[a.position?.abbreviation] ?? '', apps, starts: apps - (s.subIns ?? 0), goals: s.totalGoals ?? 0, assists: s.goalAssists ?? 0 };
  });
  const games = Math.max(0, ...all.map((p) => p.apps)); // 가장 많이 나온 선수의 경기 수를 팀 경기 수로 본다
  return games < MIN ? null : all.filter((p) => p.starts >= games * REGULAR).map(({ apps, ...p }) => ({ ...p, games })).sort((a, b) => b.starts - a.starts);
}
// 주전 가운데 선발이 아닌 선수. 결장 명단과 같은 모양으로 돌려준다
export const absentees = (regulars, squad) => regulars.filter((p) => squad.get(p.id) !== true).map((p) => {
  const bench = squad.has(p.id);
  return { name: WORLD_KO.get(p.id) ?? p.name, en: p.name, pos: p.pos, core: false, out: !bench, status: bench ? '벤치' : '명단 제외', reason: bench ? '교체 명단에 있음' : '', back: '', chance: null, date: 0, stat: [`이번 시즌 ${p.games}경기 중 ${p.starts}경기 선발`, p.goals && `${p.goals}골`, p.assists && `${p.assists}도움`].filter(Boolean).join(' · ') };
}).sort((a, b) => b.out - a.out);

// 시즌 기록은 경기 날에나 바뀌므로 6시간 동안 다시 쓴다
const memo = {};
async function regulars(slug, id) {
  const m = memo[id];
  if (m && Date.now() - m.at < 216e5) return m.list;
  const list = readRegulars(await get(`soccer/${slug}/teams/${id}/roster`));
  memo[id] = { at: Date.now(), list };
  return list;
}
// { at, teams: { 팀번호: 빠진 주전 | null(시즌 초) } }. 명단이 아직이면 null. 명단이 안 나온 팀은 넣지 않는다
export async function loadSquad(g) {
  const squad = readSquad(await get(`soccer/all/summary?event=${g.id}`)), ids = Object.keys(squad);
  if (!ids.length) return null;
  const lists = await Promise.all(ids.map((id) => regulars(LINEUP[g.league], id)));
  return { at: Date.now(), teams: Object.fromEntries(ids.map((id, i) => [id, lists[i] && absentees(lists[i], squad[id])])) };
}
