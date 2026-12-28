// ESPN 공개 데이터: 일정, 해외 배당(DraftKings), 최근 경기, 부상자
import { decimalOdds, fair, threeWay, twoWay } from './analysis.js';
import { readNbaStats } from './core.js';
import { readEflAll, readEplAll, readEspn } from './injuries.js';
import { MLB_KO, NBA_KO } from './players.js';
import { TABLES, readTable } from './predict.js';
import { byDay, byTeam, lastFive, readResult } from './recent.js';
import { LEAGUES, MLB, NBA, SOCCER } from './teams.js';
const BASE = 'https://site.api.espn.com/apis/site/v2/sports';
const DAYS = 5;

export const SPORTS = {
  basketball: { name: '농구', path: 'basketball/nba', league: () => 'NBA', team: (t) => NBA[t.abbreviation]?.[1], full: (t) => NBA[t.abbreviation]?.[0], markets: (b) => twoWay(b, true), only: 'NBA', players: NBA_KO },
  soccer: { name: '축구', path: 'soccer/all', league: (e) => LEAGUES[e.uid?.match(/~l:(\d+)/)?.[1]], team: (t) => SOCCER[t.id], markets: threeWay, draw: true, only: '해외 리그' },
  baseball: { name: '야구', path: 'baseball/mlb', league: () => 'MLB', team: (t) => MLB[t.id], markets: (b) => twoWay(b, false), only: 'MLB', players: MLB_KO },
};

export async function get(path) {
  const r = await fetch(`${BASE}/${path}`, { signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`ESPN ${r.status}`);
  return r.json();
}
// NBA 일정은 미국 동부 날짜 기준
export const etDay = (t) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(t);
export const kst = (t) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(t).map((x) => [x.type, x.value]));
  return { date: `${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
};

const num = (s) => { const n = parseFloat(String(s ?? '').replace(/^[ou]/i, '')); return Number.isFinite(n) ? n : null; };

export function readBook(o) {
  if (!o) return null;
  const ref = (list, line) => { // 첫 번째 = 홈 또는 언더
    const odds = list.map((x) => x?.odds), p = fair(odds);
    return p && line !== null ? { p, line, odds: odds.map(decimalOdds) } : null;
  };
  const at = (when) => {
    const ml = o.moneyline, sp = o.pointSpread, to = o.total;
    return {
      ml: ref([ml?.home, ...(ml?.draw ? [ml.draw] : []), ml?.away].map((x) => x?.[when]), 0),
      spread: ref([sp?.home?.[when], sp?.away?.[when]], num(sp?.home?.[when]?.line)),
      total: ref([to?.under?.[when], to?.over?.[when]], num(to?.under?.[when]?.line)),
    };
  };
  return { ...at('close'), open: at('open'), name: o.provider?.name ?? '해외' };
}

export function readScoreboard(json, sport) {
  const cfg = SPORTS[sport], out = [];
  for (const e of json.events ?? []) {
    const c = e.competitions[0], league = cfg.league(e), pick = (w) => c.competitors.find((t) => t.homeAway === w);
    const book = readBook(c.odds?.find(Boolean));
    if (cfg.draw && book?.ml?.p.length !== 3) { if (book) book.ml = null; }
    if (!league || !pick('home') || !pick('away') || !(book?.ml || book?.spread || book?.total)) continue;
    const team = (t) => {
      const name = cfg.team(t.team) ?? t.team.shortDisplayName ?? t.team.displayName;
      return { id: t.team.id, name, full: cfg.full?.(t.team) ?? name, record: t.records?.[0]?.summary ?? '', colors: [t.team.color, t.team.alternateColor] };
    };
    out.push({ id: e.id, sport, league, start: Date.parse(e.date), neutral: !!c.neutralSite, state: e.status.type.state, home: team(pick('home')), away: team(pick('away')), book, mk: cfg.markets(book) });
  }
  return out;
}
export async function loadGames(sport, now = Date.now()) {
  // 날짜 범위 조회는 거절되므로 하루씩 받는다
  const days = [...new Set(Array.from({ length: DAYS }, (_, n) => etDay(now + n * 864e5).replaceAll('-', '')))];
  const boards = await Promise.all(days.map((d) => get(`${SPORTS[sport].path}/scoreboard?dates=${d}&limit=300`))), all = boards.flatMap((j) => readScoreboard(j, sport));
  const games = [...new Map(all.map((g) => [g.id, g])).values()].filter((g) => g.state === 'pre' && g.start > now).sort((a, b) => a.start - b.start);
  // 배당이 아직 없는 경기까지 봐서 바로 앞 경기 시각을 찾는다(연속 경기 확인용)
  const times = {};
  for (const e of boards.flatMap((j) => j.events ?? [])) if (!/POSTPONED|CANCELED/.test(e.status.type.name ?? '')) for (const t of e.competitions[0].competitors) (times[t.team.id] ??= []).push(Date.parse(e.date));
  for (const g of games) g.prev = [g.home, g.away].map((t) => Math.max(0, ...(times[t.id] ?? []).filter((x) => x < g.start)));
  return games;
}

export function readForm(json, teamId, start) {
  const done = (json.events ?? []).filter((e) => e.competitions[0].status.type.completed && Date.parse(e.date) < start)
    .sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
  // NBA컵 결승은 공식 순위에 들지 않는다. 상황 예측이 쓰는 순위표와 최근 10경기를 맞춘다
  const last = done.filter((e) => !e.competitions[0].notes?.some((n) => /NBA Cup.*Championship/i.test(n.headline))).slice(-10).map((e) => {
    const t = e.competitions[0].competitors, me = t.find((x) => x.team.id === teamId), op = t.find((x) => x.team.id !== teamId);
    return me.score.value - op.score.value;
  });
  // 그 사이에 잡힌 경기가 있으면 그 경기부터 쉰 날을 센다
  const prev = (json.events ?? []).filter((e) => Date.parse(e.date) < start && !/POSTPONED|CANCELED/.test(e.competitions[0].status.type.name ?? '')).sort((a, b) => Date.parse(a.date) - Date.parse(b.date)).at(-1);
  const rest = prev ? Math.round((Date.parse(etDay(start)) - Date.parse(etDay(Date.parse(prev.date)))) / 864e5) - 1 : null;
  return { n: last.length, wins: last.filter((d) => d > 0).length, diff: last.length ? last.reduce((a, b) => a + b, 0) / last.length : null, rest };
}
// 팀별 최근 5경기: { 팀번호: [{t, home, opp, me, op, r}] (최신이 먼저) 또는 null }
export async function loadRecent(sport, games) {
  const { path, team } = SPORTS[sport], ids = [...new Set(games.flatMap((g) => [g.home.id, g.away.id]))];
  const short = (t) => team(t) ?? t.shortDisplayName ?? t.displayName, key = `recent-${sport}`;
  if (!ids.length) return {};
  if (sport === 'soccer') return byTeam({ key, ids, short, fetchTeam: (id) => get(`${path}/teams/${id}/schedule`) });
  return byDay({ key, ids, short, dayOf: (t) => etDay(t).replaceAll('-', ''), fetchDay: (d) => get(`${path}/scoreboard?dates=${d}&limit=300`) });
}

// 상황 예측에 쓰는 이번·지난 시즌 순위표. 이번 시즌은 30분, 지난 시즌은 30일 동안 저장해 둔다.
export async function loadTables(games, now = Date.now()) {
  const out = {};
  try { for (const k of Object.keys(localStorage)) if (k.startsWith('table-')) localStorage.removeItem(k); } catch { /* 저장 공간을 못 쓰는 브라우저 */ }
  const table = async (path, season, ttl) => {
    const key = `table2-${path}-${season ?? 'now'}`; // 순위표 모양을 바꾸면 숫자를 올린다
    try { const s = JSON.parse(localStorage.getItem(key)); if (now - s.at < ttl) return s.table; } catch { /* 새로 받는다 */ }
    const r = await fetch(`https://site.api.espn.com/apis/v2/sports/${path}/standings${season ? `?season=${season}` : ''}`, { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(`순위표 ${r.status}`);
    const t = readTable(await r.json());
    try { localStorage.setItem(key, JSON.stringify({ at: now, table: t })); } catch { /* 저장이 안 되면 매번 받는다 */ }
    return t;
  };
  await Promise.all([...new Set(games.map((g) => g.league))].filter((l) => TABLES[l]).map(async (l) => {
    try { const cur = await table(TABLES[l], null, 18e5); out[l] = { now: cur, last: await table(TABLES[l], cur.season - 1, 2592e6) }; } catch { out[l] = null; }
  }));
  return out;
}
// 선수 기록은 하루에 한 번만 바뀌므로 6시간 동안 저장해 둔다
async function nbaStats() {
  try { const s = JSON.parse(localStorage.getItem('nba-stats-2')); if (Date.now() - s.at < 216e5) return s.stats; } catch { /* 새로 받는다 */ }
  const r = await fetch('https://site.web.api.espn.com/apis/common/v3/sports/basketball/nba/statistics/byathlete?region=us&lang=en&contentorigin=espn&isqualified=false&page=1&limit=250&sort=offensive.avgPoints%3Adesc', { signal: AbortSignal.timeout(15000) });
  if (!r.ok) throw new Error(`기록 ${r.status}`);
  const stats = readNbaStats(await r.json());
  try { localStorage.removeItem('nba-stats'); localStorage.setItem('nba-stats-2', JSON.stringify({ at: Date.now(), stats })); } catch { /* 저장이 안 되면 매번 받는다 */ }
  return stats;
}

// 결장·부상. 축구는 EPL과 챔피언십만 미리 받을 수 있다(다른 리그는 squad.js). 결과: { at: 받은 시각, teams: { 팀번호: [선수...] } }, 목록에 없는 팀은 부상자 없음
export const hasInjuries = (g) => g.sport !== 'soccer' || g.league === 'EPL' || g.league === 'EFL챔';
export async function loadInjuries(sport) {
  if (sport !== 'soccer') {
    // 기록을 못 받아도 부상 명단은 보여준다
    const [list, stats] = await Promise.all([get(`${SPORTS[sport].path}/injuries`), sport === 'basketball' ? nbaStats().catch(() => null) : null]);
    return { at: Date.now(), teams: readEspn(list, SPORTS[sport].players, stats ?? {}), rated: !!stats };
  }
  const r = await fetch('api/epl-injuries.json', { cache: 'no-cache', signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`EPL ${r.status}`);
  const j = await r.json();
  return { at: j.at, teams: { ...readEplAll(j.teams), ...readEflAll(j.efl?.teams ?? {}) }, eflAt: j.efl?.at ?? 0, eflSrc: j.efl?.src ?? 0, rated: true };
}
// 상대전적(최신이 먼저, 최대 5경기, 홈팀 기준). events: 두 팀이 섞여 있어도 되는 경기 목록
export function headToHead(events, g) {
  const both = new Map(events.filter((e) => (e.seasonType?.type ?? 2) !== 1 && Date.parse(e.date) < g.start).map((e) => [e.id, readResult(e)]));
  return lastFive([...both.values()].filter((r) => r && r.sides.every((s) => s.id === g.home.id || s.id === g.away.id)), g.home.id);
}
// 축구는 경기 요약에 최근 맞대결이 들어 있다. 클럽 친선(l:19834)은 뺀다.
export const fromSummary = (json) => (json.seasonseries?.find((x) => x.type === 'head-to-head')?.events ?? []).filter((e) => !/~l:19834~/.test(e.uid)).map((e) => ({ id: e.id, date: e.date, competitions: [{ status: { type: e.statusType }, competitors: e.competitors }] }));

// 경기 화면을 열 때만 받는 자료. 못 받은 항목은 null
export async function loadDetail(g) {
  const path = SPORTS[g.sport].path;
  if (g.sport === 'soccer') return { h2h: await get(`${path}/summary?event=${g.id}`).then((j) => headToHead(fromSummary(j), g), () => null) };
  const plan = (t, q = '') => get(`${path}/teams/${t.id}/schedule${q}`), now = [plan(g.home), plan(g.away)];
  const one = (i, t) => now[i].then((j) => readForm(j, t.id, g.start), () => null);
  // 농구·야구는 홈팀의 이번 시즌과 지난 시즌 일정에서 상대 팀과 한 경기를 고른다
  const h2h = now[0].then(async (j) => {
    const e = j.events ?? [], year = Math.max(...e.map((x) => x.season?.year ?? 0));
    if (!(year > 0)) return null;
    const more = [plan(g.home, `?season=${year - 1}&seasontype=2`), plan(g.home, `?season=${year - 1}&seasontype=3`)];
    if (e.some((x) => x.seasonType?.type === 3)) more.push(plan(g.home, `?season=${year}&seasontype=2`));
    return headToHead([...e, ...(await Promise.all(more)).flatMap((x) => x.events ?? [])], g);
  }).catch(() => null);
  const [home, away, met] = await Promise.all([one(0, g.home), one(1, g.away), h2h]);
  return { home, away, h2h: met };
}
