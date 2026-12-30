import test from 'node:test';
import assert from 'node:assert/strict';
import { decimalOdds, fair, fitGoals, handicap, impliedFromAmerican, needOdds, shiftSpread, shiftTotal, threeWay, twoWay, under } from '../public/analysis.js';
import { bestPicks, combos, drawPicks, upset, upsets } from '../public/best.js';
import { contrast, distance, paint, tone } from '../public/colors.js';
import { device, outside } from '../public/install.js';
import { clock, koName, readLive, running } from '../public/live.js';
import { fromSummary, headToHead, readBook, readForm, readScoreboard } from '../public/espn.js';
import { diffInjuries, readEplNews, readEspn } from '../public/injuries.js';
import { readEfl, readEpl } from '../epl.mjs';
import { WORLD_KO } from '../public/world.js';
import { absentees, readRegulars, readSquad } from '../public/squad.js';
import { readEflOne } from '../public/injuries.js';
import { byDay, byTeam, lastFive, readResult } from '../public/recent.js';
import { load, option, payout, readOdds, sync, toggle, totals, two } from '../public/slip.js';
import { eplCore, readNbaStats } from '../public/core.js';
import { EPL_KO, MLB_KO, NBA_KO } from '../public/players.js';
import { TABLES, absence, missing, predict, readTable } from '../public/predict.js';
import { LEAGUES, MLB, NBA, SOCCER } from '../public/teams.js';

const near = (a, b, e = 1e-3) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
const c = (odds, line) => ({ close: { odds, line }, open: { odds, line } });
const nba = { provider: { name: 'Draft Kings' }, moneyline: { home: c('+206'), away: c('-250') }, pointSpread: { home: c('-108', '+6.5'), away: c('-112', '-6.5') }, total: { under: c('-115', 'u224.5'), over: c('-105', 'o224.5') } };
const epl = { moneyline: { home: c('+120'), draw: c('+250'), away: c('+225') }, pointSpread: { home: c('+110', '-0.5'), away: c('-150', '+0.5') }, total: { under: c('-110', 'u2.5'), over: c('-115', 'o2.5') } };

test('미국식 배당 변환', () => {
  near(impliedFromAmerican('+206'), 0.3268); near(impliedFromAmerican('-250'), 0.7143); assert.equal(impliedFromAmerican('EVEN'), 0.5);
  assert.equal(impliedFromAmerican('OFF'), null); assert.equal(impliedFromAmerican(undefined), null);
  near(decimalOdds('+206'), 3.06); near(fair(['+206', '-250'])[0], 0.3139); assert.equal(fair(['OFF', '-107']), null);
  near(fair(['+120', '+250', '+225']).reduce((a, b) => a + b), 1, 1e-9);
});
test('농구: 확률과 최소 배당', () => {
  const [ml, sp, to] = twoWay(readBook(nba), true);
  near(ml.sides[0].p, 0.3139); assert.equal(ml.sides[0].need, 3.29); assert.equal(ml.sides[1].need, 1.51); assert.equal(ml.line, null);
  assert.deepEqual(sp.ladder.map((l) => l.line), [4.5, 5.5, 6.5, 7.5, 8.5]); assert.deepEqual(sp.ladder[2].need, sp.sides.map((s) => s.need));
  assert.equal(to.sides[0].name, '언더');
  for (const m of [sp, to]) for (let i = 1; i < 5; i++) assert.ok(m.ladder[i].need[0] < m.ladder[i - 1].need[0]);
  near(shiftSpread(0.5, 0, 13.5), 0.8413); assert.ok(shiftTotal(0.5, 215.5, 217.5) > 0.5);
});
test('야구: 기준점 환산을 하지 않음', () => assert.ok(twoWay(readBook(nba), false).every((m) => m.ladder.length === 0)));
test('최소 배당은 기대값 +3%를 보장', () => { for (let p = 0.05; p < 0.96; p += 0.01) { assert.ok(p * needOdds(p) - 1 >= 0.03 - 1e-9); assert.ok(p * (needOdds(p) - 0.01) - 1 < 0.03); } });
test('배당이 중단된 유형은 비움', () => {
  const b = readBook({ ...nba, total: { under: c('-107', 'u225.5'), over: c('OFF', 'o225.5') } });
  assert.equal(twoWay(b, true)[2].sides, null); assert.ok(twoWay(null, true).every((x) => x.sides === null)); assert.ok(threeWay(null).every((x) => x.sides === null));
});
test('축구: 득점 모형이 승무패·언더오버 배당을 그대로 재현', () => {
  for (const [ml, tot] of [[[0.434, 0.273, 0.293], { p: [0.495], line: 2.5 }], [[0.82, 0.12, 0.06], { p: [0.42], line: 3.5 }], [[0.08, 0.17, 0.75], { p: [0.5], line: 2.5 }], [[0.5, 0.26, 0.24], null]]) {
    const g = fitGoals(ml, tot); assert.ok(g);
    handicap(g, 0).forEach((p, i) => near(p, ml[i], 0.005)); if (tot) near(under(g, tot.line), tot.p[0], 0.005);
  }
});
test('축구: 핸디캡', () => {
  const [wdl, hc, uo] = threeWay(readBook(epl));
  assert.equal(wdl.sides.length, 3); assert.equal(hc.line, -1); near(hc.sides.reduce((s, x) => s + x.p, 0), 1, 1e-9);
  const g = fitGoals(readBook(epl).ml.p, readBook(epl).total), at = (l) => handicap(g, l);
  near(at(-1)[0], at(-1.5)[0], 1e-12); near(at(-1)[0] + at(-1)[1], at(-0.5)[0], 1e-12); // -1 승 = 2골차 이상 승
  near(at(-0.5)[0], readBook(epl).spread.p[0], 0.03); // 해외 핸디캡 배당과도 일치
  assert.deepEqual(uo.ladder.map((l) => l.line), [1.5, 2.5, 3.5, 4.5]); assert.equal(uo.ladder[1].same, true);
});
test('축구 일정: 베트맨에 있는 리그만', () => {
  const ev = (id, l, odds) => ({ id, uid: `s:600~l:${l}~e:${id}`, date: '2026-12-26T12:30Z', status: { type: { state: 'pre' } }, competitions: [{ odds, competitors: [{ homeAway: 'home', form: 'WWDDW', team: { id: '362', displayName: 'Aston Villa' }, records: [{ summary: '6-7-3' }] }, { homeAway: 'away', team: { id: '999999', shortDisplayName: 'New FC' } }] }] });
  const r = readScoreboard({ events: [ev('1', 700, [epl]), ev('2', 3917, [epl]), ev('3', 700, undefined), ev('4', 700, [null])] }, 'soccer');
  assert.deepEqual(r.map((g) => [g.id, g.league, g.home.name, g.away.name]), [['1', 'EPL', '애스턴 빌라', 'New FC']]);
});
test('이름표', () => {
  assert.equal(Object.keys(NBA).length, 30); assert.equal(Object.keys(MLB).length, 30); assert.equal(new Set(Object.values(MLB)).size, 30);
  assert.equal(Object.keys(SOCCER).length, 20 + 24 + 20 + 18 + 20 + 18 + 18 + 12 + 20 + 30); assert.equal(LEAGUES[3914], 'EFL챔');
  for (const [k, v] of Object.entries({ ...SOCCER, ...LEAGUES, ...MLB })) assert.ok(/^\d+$/.test(k) && v, k);
});
test('최근 경기와 휴식일', () => {
  const ev = (date, me, op, completed = true) => ({ date, competitions: [{ status: { type: { completed } }, competitors: [{ team: { id: '1' }, score: { value: me } }, { team: { id: '2' }, score: { value: op } }] }] });
  const f = readForm({ events: [ev('2026-12-22T00:00Z', 100, 90), ev('2026-12-23T00:30Z', 90, 95), ev('2026-12-24T00:30Z', 0, 0, false)] }, '1', Date.parse('2026-12-24T00:30Z'));
  assert.deepEqual(f, { n: 2, wins: 1, diff: 2.5, rest: 0 });
});
test('부상: ESPN', () => {
  const inj = (name, status, date, details) => ({ status, date, athlete: { displayName: name }, details });
  const l = readEspn({ injuries: [{ id: '1', injuries: [inj('A', 'Day-To-Day', '2026-12-23T00:00Z', { type: 'Ankle', side: 'Left', detail: 'Sprain' }), inj('B', 'Out', '2026-12-19T21:43Z', { type: 'Achilles', side: 'Not Specified', detail: 'Not Specified', returnDate: '2027-01-04' }), inj('C', '15-Day-IL', '2026-12-20T00:00Z')] }] })['1'];
  assert.deepEqual(l.map((x) => [x.name, x.status, x.out, x.reason, x.back]), [['C', '15일 부상자 명단', true, '', ''], ['B', '결장', true, '아킬레스건', '01.04'], ['A', '당일 결정', false, '왼쪽 발목 염좌', '']]);
  assert.deepEqual(readEspn({}), {});
});
test('부상: EPL', () => {
  const p = (web_name, team, status, news, chance = 0, minutes = 0) => ({ web_name, team, status, news, chance_of_playing_next_round: chance, minutes, news_added: '2026-12-20T00:00:00Z' });
  const r = readEpl({ teams: [{ id: 2, short_name: 'AVL' }], elements: [p('Lindelöf', 2, 'i', 'Hamstring injury - Expected back 2 Jan'), p('Ampadu', 2, 's', 'Suspended until 29 Dec', 0, 900), p('Davis', 2, 'd', 'Illness - 75% chance of playing', 75), p('Gone', 2, 'u', 'Has joined Genoa permanently'), p('Fit', 2, 'a', '')] });
  assert.deepEqual(Object.keys(r), ['362']);
  assert.deepEqual(r['362'].map(readEplNews).map((x) => [x.name, x.status, x.reason, x.back, x.chance]), [['Ampadu', '징계', '', '12.29', null], ['Lindelöf', '결장', '햄스트링', '01.02', null], ['Davis', '출전 불투명', '질병', '', 75]]);
});

const game = (date, h, hs, a, as, o = {}) => ({ date, league: { slug: o.slug ?? 'eng.1' }, season: { type: o.type ?? 2 }, status: { type: { state: 'post' } }, competitions: [{ status: { type: { completed: o.done ?? true, name: o.name ?? 'STATUS_FULL_TIME' } }, competitors: [{ homeAway: 'away', team: { id: a, shortDisplayName: 'T' + a }, score: { value: as } }, { homeAway: 'home', team: { id: h, shortDisplayName: 'T' + h }, score: String(hs) }] }] });
test('최근 5경기: 점수로 승무패 계산, 최신이 먼저', () => {
  const ev = [game('2026-12-01T00:00Z', '1', 2, '2', 1), game('2026-12-20T00:00Z', '3', 2, '1', 1), game('2026-12-10T00:00Z', '1', 0, '4', 0), game('2026-12-15T00:00Z', '1', 2, '5', 1, { name: 'STATUS_FINAL_AET' }), game('2026-12-22T00:00Z', '1', 9, '6', 0, { slug: 'club.friendly' }), game('2026-12-23T00:00Z', '1', 1, '6', 0, { done: false }), game('2026-10-01T00:00Z', '1', 5, '6', 0, { type: 1 })];
  const l = lastFive(ev.map((e) => readResult(e)).filter(Boolean), '1');
  assert.deepEqual(l.map((x) => [x.r, x.home, x.opp, x.me, x.op]), [['패', false, 'T3', 1, 2], ['무', true, 'T5', 2, 1], ['무', true, 'T4', 0, 0], ['승', true, 'T2', 2, 1]]);
});
test('최근 5경기: 5경기가 찰 때까지만 거슬러 감', async () => {
  let n = 0; const now = Date.parse('2026-12-23T12:00Z'), dayOf = (t) => new Date(t).toISOString().slice(0, 10);
  const o = { key: 'x', ids: ['1', '2'], dayOf, now, fetchDay: async (d) => { n++; return { events: +d.slice(-2) % 2 ? [game(`${d}T00:00Z`, '1', 1, '2', 0)] : [] }; } };
  const r = await byDay(o); assert.equal(n, 14); assert.equal(r['1'].length, 5); assert.equal(r['2'][0].r, '패');
  await assert.rejects(byDay({ ...o, fetchDay: async () => { throw new Error('x'); } }));
  assert.deepEqual(await byTeam({ key: 'y', ids: ['1'], fetchTeam: async () => { throw new Error('x'); } }), { 1: null });
});
test('선수 한글 이름', () => {
  assert.equal(NBA_KO.get('LeBron James'), '르브론 제임스'); assert.equal(NBA_KO.size, 530);
  for (const m of [NBA_KO, MLB_KO, EPL_KO]) for (const [k, v] of m) assert.ok(k && /[가-힣]/.test(v), `${k}:${v}`);
  const r = readEspn({ injuries: [{ id: '1', injuries: [{ status: 'Out', athlete: { displayName: 'Stephen Curry' } }, { status: 'Out', athlete: { displayName: 'New Player' } }] }] }, NBA_KO)['1'];
  assert.deepEqual(r.map((x) => [x.name, x.en]), [['스테판 커리', 'Stephen Curry'], ['New Player', 'New Player']]);
});

test('배수 계산', () => {
  const mk = (id, sport, b, f) => ({ id, sport, start: 2e12, home: { name: 'H' + id }, away: { name: 'A' + id }, book: b, mk: f(b) });
  const a = mk('1', 'soccer', readBook(epl), threeWay), b = mk('2', 'basketball', readBook(nba), (x) => twoWay(x, true));
  const w = option(a, 0, null, 0), h = option(b, 1, 6.5, 1), est = option(a, 1, -1, 2), half = option(a, 1, -1.5, 1), lad = option(b, 1, 4.5, 0);
  near(w.odds, 2.2); assert.equal(w.est, false); assert.equal(h.odds, 1.89); assert.equal(h.name, '패');
  assert.equal(est.est, true); assert.ok(est.odds < 1 / est.p && est.odds > 0.9 / est.p); assert.equal(half.name, '패'); assert.equal(lad.line, 4.5);
  assert.equal(option(a, 1, -9, 0), null); assert.equal(option(a, 9, null, 0), null);
  let s = toggle(toggle([], w), h); assert.equal(s.length, 2);
  const t = totals(s, 0); near(t.mult, 2.2 * h.odds); near(t.p, w.p * h.p); near(t.need, 1.03 / t.p);
  s = toggle(s, option(a, 0, null, 1)); assert.deepEqual(s.map((x) => x.name), ['무', '패']); // 같은 경기는 하나만
  assert.equal(toggle(s, option(a, 0, null, 1)).length, 1);
  s[0].mine = 3.8; near(totals(s, 0).mult, 3.8 * h.odds); assert.equal(totals(s, 0).mine, 1);
  s = sync(s, (k) => (k === 'soccer' ? [a] : undefined)); assert.equal(s[0].mine, 3.8); assert.equal(s.length, 2);
  assert.deepEqual([totals(s, 3e12).n, totals(s, 3e12).gone, totals(s, 3e12).mult], [0, 2, 0]);
  const full = Array.from({ length: 10 }, (_, n) => ({ ...w, id: 'x' + n })); assert.equal(toggle(full, w), null);
  assert.equal(two(1.1 * 1.1 * 1000), '1,210.00'); assert.equal(two(4.149999), '4.14'); assert.equal(payout(10000, 2.2 * 1.5), 33000);
  assert.deepEqual(['1.85', '1,85', '', 'abc', '1', '0.5'].map(readOdds), [1.85, 1.85, null, null, null, null]);
  assert.deepEqual(load().items, []);
});

test('핵심 선수: NBA', () => {
  const pl = (id, g, min, pts, teamId = '1') => ({ athlete: { id, teamId }, categories: [{ name: 'general', values: [g, min] }, { name: 'offensive', values: [pts] }] });
  const st = readNbaStats({ categories: [{ name: 'general', names: ['gamesPlayed', 'avgMinutes'] }, { name: 'offensive', names: ['avgPoints'] }], athletes: [pl('a', 20, 34, 27.14), pl('b', 20, 31, 20), pl('c', 20, 25, 15), pl('d', 20, 32, 9), pl('e', 20, 20, 8), pl('f', 2, 30, 40), pl('g', 20, 22, 7, '2')] });
  assert.deepEqual(Object.entries(st).map(([k, v]) => k + +v.core).join(' '), 'a1 b1 c1 d1 e0 g1'); assert.equal(st.a.stat, '평균 27.1점 · 34분 · 팀 득점 1위');
  const inj = (id, status) => ({ status, athlete: { displayName: id, links: [{ href: `https://www.espn.com/nba/player/_/id/${id}/x` }] } });
  const l = readEspn({ injuries: [{ id: '1', injuries: [inj('9', 'Out'), inj('8', 'Day-To-Day')] }] }, new Map(), { 8: { core: true, stat: 'x' } })['1'];
  assert.deepEqual(l.map((x) => [x.name, x.core]), [['8', true], ['9', false]]);
});
test('핵심 선수: EPL', () => {
  const ev = Array.from({ length: 10 }, (_, i) => ({ finished: i < 9, deadline_time: `2026-09-${String(i + 1).padStart(2, '0')}` }));
  const p = (minutes, now_cost = 40, goals_scored = 0, assists = 0, news_added = '2026-12-01') => ({ minutes, now_cost, goals_scored, assists, news_added });
  const club = Array.from({ length: 10 }, (_, i) => p(500, 60 + i, 5 + i, 0)), c = (x) => eplCore(x, [...club, x], ev);
  assert.equal(c(p(810)).core, true); assert.equal(c(p(500)).core, false); assert.equal(c(p(500, 99)).core, true); assert.equal(c(p(500, 40, 20)).core, true); assert.equal(c(p(200, 99, 20)).core, false);
  assert.equal(c(p(0)).stat, '올 시즌 출전 없음'); assert.equal(c(p(360, 40, 1, 2, '2026-09-05')).stat, '출전 시간 100% · 1골 · 2도움');
});

test('휴식일: 그 사이에 잡힌 경기와 연기된 경기', () => {
  const ev = (date, completed, name) => ({ date, competitions: [{ status: { type: { completed, name } }, competitors: [{ team: { id: '1' }, score: { value: 9 } }, { team: { id: '2' }, score: { value: 8 } }] }] });
  const list = [ev('2026-12-22T00:30Z', true, 'STATUS_FINAL'), ev('2026-12-26T00:30Z', false, 'STATUS_SCHEDULED')], at = Date.parse('2026-12-27T00:30Z');
  assert.equal(readForm({ events: list }, '1', at).rest, 0); assert.equal(readForm({ events: list }, '1', at).n, 1);
  assert.equal(readForm({ events: [list[0], ev('2026-12-26T00:30Z', false, 'STATUS_POSTPONED')] }, '1', at).rest, 4);
});

test('부상 명단이 바뀐 점 찾기', () => {
  const p = (en, status, o = {}) => ({ en, name: en, status, reason: '무릎', back: '', chance: null, ...o });
  const a = { 1: [p('A', '결장'), p('B', '출전 불투명', { chance: 50 }), p('C', '결장', { back: '01.02' }), p('D', '징계')] };
  assert.deepEqual(diffInjuries(a, a), []);
  const b = { 1: [p('A', '출전 불투명'), p('B', '출전 불투명', { chance: 75 }), p('C', '결장', { back: '01.10' })], 2: [p('E', '결장')] };
  assert.deepEqual(diffInjuries(a, b).map((x) => x.team + x.text), ['1A 결장 → 출전 불투명', '1B 출전 가능성 75%로 변경', '1C 복귀 예상 01.10로 변경', '1D 명단에서 빠짐', '2E 결장 추가']);
  assert.deepEqual(diffInjuries(a, { 1: [] }), []);
});

test('상황 예측: 순위표 읽기', () => {
  const e = (id, o) => ({ team: { id }, stats: Object.entries(o).map(([name, value]) => ({ name, value })) });
  const t = readTable({ children: [{ standings: { season: 2027, entries: [e('1', { wins: 6, losses: 4, pointsFor: 1100, pointsAgainst: 1000 })] } }, { standings: { season: 2027, entries: [e('2', { gamesPlayed: 0, pointsFor: 0, pointsAgainst: 0 })] } }] });
  assert.deepEqual(t, { season: 2027, teams: { 1: { n: 10, f: 110, a: 100, w: 0.6, l10: null } } });
  assert.ok(Object.keys(TABLES).every((l) => ['NBA', 'MLB', ...LEAGUES.values?.() ?? Object.values(LEAGUES)].includes(l)));
});
test('상황 예측: 확률과 이유', () => {
  const start = Date.parse('2026-12-27T00:00Z'), team = (f, a, n = 30) => ({ n, f, a }), g = (sport, o = {}) => ({ sport, start, home: { id: '1' }, away: { id: '2' }, ...o });
  const p = (o) => ({ name: 'x', status: '결장', out: true, chance: null, until: 0, ...o }), even = { teams: { 1: team(110, 110), 2: team(110, 110) } };
  const nba = predict({ g: g('basketball'), now: even, last: even, hurt: [[p({ pts: 28, g: 30 })], []] });
  near(nba.p[0] + nba.p[1], 1, 1e-9); assert.ok(nba.p[1] > nba.p[0]); assert.equal(nba.parts.at(-1).side, 1);
  near(predict({ g: g('basketball', { neutral: true }), now: even, last: even }).p[0], 0.5);
  assert.ok(predict({ g: g('basketball'), now: even, last: even, tired: [true, false] }).p[0] < 0.5);
  const s = { teams: { 1: team(2, 1, 16), 2: team(1, 2, 16) } }, epl = predict({ g: g('soccer'), now: s, last: { teams: {} }, hurt: [[], [p({ share: 0.9 }), p({ share: 0.2 })]] });
  near(epl.p.reduce((a, b) => a + b), 1, 1e-9); assert.ok(epl.p[0] > 0.5); assert.equal(epl.miss[1].who.length, 1);
  assert.equal(predict({ g: g('soccer'), now: { teams: { 1: team(2, 1, 2), 2: team(1, 2, 2) } }, last: null }).why, 'early');
});
test('상황 예측: 결장 가능성', () => {
  const at = Date.parse('2026-12-27'), p = (o) => ({ name: 'x', status: '결장', out: true, chance: null, until: 0, ...o });
  assert.equal(absence(p({}), at), 1); assert.equal(absence(p({ until: at - 1 }), at), 0.5); assert.equal(absence(p({ until: at - 1, late: true }), at), 1);
  assert.equal(absence(p({ status: '징계', until: at }), at), 0); assert.equal(absence(p({ status: '징계', until: at + 1 }), at), 1);
  assert.equal(absence(p({ out: false, chance: 75 }), at), 0.25);
  const t = (l10) => ({ n: 20, f: 110, a: 110, w: 0.5, l10 }), hot = predict({ g: { sport: 'basketball', start: at, neutral: true, home: { id: '1' }, away: { id: '2' } }, now: { teams: { 1: t([8, 2]), 2: t([5, 5]) } }, last: null });
  assert.ok(hot.p[0] > 0.52 && hot.p[0] < 0.56); assert.equal(hot.parts.find((x) => x.key === 'form').side, 0);
  near(missing([p({ pts: 20, g: 10 }), p({ pts: 6, g: 20 })], 'basketball', 20, at).total, 6);
  assert.equal(readEplNews({ news: 'Knee injury - Expected back 02 Jan', status: '결장', out: true, name: 'a', code: 1, date: '2026-12-14T00:00Z' }).until, Date.parse('2027-01-02'));
});

test('상대전적: 두 팀의 경기만, 홈팀 기준, 최신부터', () => {
  const g = { start: Date.parse('2026-12-26T00:00Z'), home: { id: '1' }, away: { id: '2' } };
  const ev = (id, date, h, a, hs, as, o = {}) => ({ id, date, ...o, competitions: [{ status: { type: { completed: true, name: o.name ?? 'STATUS_FINAL' } }, competitors: [{ homeAway: 'home', team: { id: h }, score: { value: hs } }, { homeAway: 'away', team: { id: a }, score: { value: as } }] }] });
  const l = [ev('a', '2026-01-01T00:00Z', '1', '2', 100, 90), ev('b', '2026-11-01T00:00Z', '2', '1', 100, 90), ev('b', '2026-11-01T00:00Z', '2', '1', 100, 90), ev('c', '2026-11-05T00:00Z', '1', '3', 100, 90), ev('d', '2026-10-05T00:00Z', '1', '2', 99, 90, { seasonType: { type: 1 } }), ev('e', '2027-01-05T00:00Z', '1', '2', 99, 90)];
  assert.deepEqual(headToHead(l, g).map((x) => [x.home, x.me, x.op, x.r]), [[false, 90, 100, '패'], [true, 100, 90, '승']]);
  const s = fromSummary({ seasonseries: [{ type: 'head-to-head', events: [{ id: '8', uid: 's:600~l:19834~e:8', date: '2026-07-01T15:00:00Z', statusType: { completed: true }, competitors: [{ homeAway: 'home', team: { id: '1' }, score: '3' }, { homeAway: 'away', team: { id: '2' }, score: '0' }] }, { id: '9', uid: 's:600~l:700~e:9', date: '2026-02-01T15:00:00Z', statusType: { completed: true, name: 'STATUS_FINAL_PEN' }, competitors: [{ homeAway: 'home', team: { id: '2' }, score: '1' }, { homeAway: 'away', team: { id: '1' }, score: '1' }] }] }] });
  assert.deepEqual(headToHead(s, g).map((x) => [x.home, x.me, x.op, x.r, x.extra]), [[false, 1, 1, '무', true]]); assert.deepEqual(fromSummary({}), []);
});
test('팀 색: 두 팀이 나뉘어 보이고 글자가 읽힘', () => {
  const raw = ['0606fa', '0000fa', 'f42727', 'ffff00', 'ffffff', '000000', '00ffff', '048a28', 'fe2a9b', '87cced', 'c8102e', '7c2c3b', undefined];
  for (const sport of ['basketball', 'soccer', 'baseball']) for (const [i, a] of raw.entries()) for (const [j, b] of raw.entries()) {
    const { home, away } = paint({ sport, home: { id: String(i + 1), colors: [a, 'ffffff'] }, away: { id: String(j + 1), colors: [b, a] } });
    for (const x of [home, away]) assert.ok(contrast(x.bg, x.ink) >= 4.5, `${sport} ${i} ${j} 글자`);
    assert.ok(distance(home.bg, away.bg) >= 0.16, `${sport} ${i} ${j} 색 차이`);
  }
  assert.equal(tone('ffffff'), null); assert.equal(tone('x'), null); assert.equal(paint({ sport: 'basketball', home: { id: '18' }, away: { id: '24' } }).home.bg, '#F47B30');
});
test('최근 10경기: NBA컵 결승은 공식 순위처럼 뺌', () => {
  const ev = (d, me, op, headline) => ({ date: `2026-12-${d}T01:00Z`, competitions: [{ status: { type: { completed: true } }, notes: headline ? [{ headline }] : [], competitors: [{ team: { id: '24' }, score: { value: me } }, { team: { id: '2' }, score: { value: op } }] }] });
  const f = readForm({ events: [ev('09', 100, 90, 'NBA Cup - Semifinals'), ev('12', 80, 90, 'NBA Cup Championship'), ev('14', 100, 95)] }, '24', Date.parse('2026-12-15T01:00Z'));
  assert.deepEqual([f.n, f.wins], [2, 2]); assert.equal(f.rest, 0);
});
test('결장 명단: 포지션', () => {
  const one = (q) => readEspn({ injuries: [{ id: '1', injuries: [{ status: 'Out', athlete: { displayName: 'A', position: q } }] }] })['1'][0].pos;
  assert.deepEqual([one({ abbreviation: 'G' }), one({ abbreviation: 'C', displayName: 'Center' }), one({ abbreviation: 'C', displayName: 'Catcher' }), one({ abbreviation: 'SP' }), one(undefined)], ['가드', '센터', '포수', '선발 투수', '']);
  const epl = (element_type) => readEplNews(readEpl({ teams: [{ id: 2, short_name: 'AVL' }], elements: [{ team: 2, status: 'i', minutes: 0, element_type, web_name: 'a', news: '' }] })['362'][0]).pos;
  assert.deepEqual([1, 2, 3, 4, 9].map(epl), ['골키퍼', '수비수', '미드필더', '공격수', '']);
});
test('설치 안내: 기기와 브라우저로 여는 주소', () => {
  const url = 'https://a.b/c/#g/soccer/1', ios = device('Mozilla (iPhone; CPU iPhone OS 18_0) Safari'), kakao = device('Mozilla (Linux; Android 15) KAKAOTALK 11'), sam = device('Mozilla (Linux; Android 15) SamsungBrowser/27'), chrome = device('Mozilla (Linux; Android 15) Chrome/140');
  assert.deepEqual([ios, kakao, sam, chrome, device('Macintosh', 5), device('Windows NT 10.0')].map((d) => [d.os, d.away]), [['ios', false], ['android', true], ['android', true], ['android', false], ['ios', false], ['pc', false]]);
  assert.equal(outside(url, kakao), `kakaotalk://web/openExternal?url=${encodeURIComponent(url)}`); assert.equal(outside(url, ios), `x-safari-${url}`);
  assert.match(outside(url, sam), /^intent:\/\/a\.b\/c\/#Intent;scheme=https;package=com\.android\.chrome;.*;end$/); assert.equal(outside(url, device('Windows')), url);
});

test('실시간 점수: 진행 상황, 득점, 연기된 경기', () => {
  const st = (name, state, period, displayClock, shortDetail) => ({ period, displayClock, type: { name: `STATUS_${name}`, state, shortDetail } });
  assert.equal(clock(st('SECOND_HALF', 'in', 2, "90'+4'"), 'soccer'), '90+4분');
  assert.equal(clock(st('HALFTIME', 'in', 1, "45'"), 'soccer'), '하프타임');
  assert.equal(clock(st('FULL_TIME', 'post', 2, "90'"), 'soccer'), '경기 끝');
  assert.equal(clock(st('FINAL_PEN', 'post', 5, "120'"), 'soccer'), '승부차기 끝');
  assert.equal(clock(st('IN_PROGRESS', 'in', 3, '4:12'), 'basketball'), '3쿼터 4:12');
  assert.equal(clock(st('END_PERIOD', 'in', 1, '0.0'), 'basketball'), '1쿼터 끝');
  assert.equal(clock(st('IN_PROGRESS', 'in', 6, '3:00'), 'basketball'), '연장 2차 3:00');
  assert.equal(clock(st('FINAL', 'post', 5, '0.0'), 'basketball'), '연장 끝');
  assert.equal(clock(st('IN_PROGRESS', 'in', 7, '0:00', 'Bot 7th'), 'baseball'), '7회말');
  assert.equal(clock(st('POSTPONED', 'post', 0, "0'"), 'soccer'), '연기');
  assert.equal(koName('Nicolas Jackson', 'EPL'), '니콜라 잭슨'); assert.equal(koName('Nobody Here', 'EPL'), 'Nobody Here');
  assert.equal(koName('Samuel Iling-Junior', 'EFL챔'), '새뮤얼 일링 주니어'); assert.equal(koName('Nicolas Jackson', '라리가'), 'Nicolas Jackson');
  assert.equal(koName('Jan Oblak', '라리가', '149622'), '얀 오블라크'); assert.equal(koName('New Guy', 'MLS', '1'), 'New Guy');
  const ev = (name, state) => ({ id: '1', uid: 's:600~l:700~e:1', date: '2026-12-26T12:30Z', status: st(name, state, 2, "72'"), competitions: [{ competitors: [{ homeAway: 'away', score: '0', team: { id: '357' } }, { homeAway: 'home', score: '1', team: { id: '362' } }], details: [{ scoringPlay: true, ownGoal: true, team: { id: '362' }, clock: { displayValue: "28'" }, athletesInvolved: [{ displayName: 'Nobody Here' }] }, { yellowCard: true, team: { id: '357' } }] }] });
  const [g] = readLive({ events: [ev('SECOND_HALF', 'in')] }, 'soccer');
  assert.deepEqual([g.league, g.score, g.goals], ['EPL', [1, 0], [{ side: 0, at: '28', name: 'Nobody Here', note: '자책골' }]]);
  assert.equal(readLive({ events: [ev('POSTPONED', 'post')] }, 'soccer')[0].score, null);
  assert.equal(running([g]), true); assert.equal(running([{ state: 'pre', start: Date.now() + 36e5 }, { state: 'post' }]), false);
  assert.equal(running([{ state: 'pre', start: Date.now() - 6e4 }]), true);
});

test('챔피언십 결장: 부상, 징계, 출전 불투명', () => {
  const p = (o) => ({ squadId: 5, competitionId: 10, firstName: 'A', lastName: 'B', position: 'DEF', status: 'playing', appearances: 0, goalsScored: 0, assists: 0, ...o });
  const rounds = [{ games: Array.from({ length: 10 }, (_, i) => ({ competitionId: 10, status: 'completed', homeId: 5, awayId: 20, date: `2026-09-${10 + i}T15:00:00+01:00` })) }];
  const l = readEfl([
    p({ lastName: 'Knee', status: 'injured', appearances: 5, injuryDetails: { type: 'ACL Knee Injury', startDate: '2026-09-15', expectedEndDate: '2027-05-02', status: '2 | Out (0%)' } }),
    p({ lastName: 'Ban', status: 'suspended', appearances: 2, suspensionDetails: { type: 'matches', startDate: '2026-09-19', endDate: '2026-12-30' } }),
    p({ lastName: 'Maybe', status: 'injured', injuryDetails: { type: 'Broken Foot', startDate: '2026-09-15', status: '1 | Questionable (50%)' } }),
    p({ status: 'eliminated' }), p({ competitionId: 11, status: 'injured' }), p({}),
  ], rounds);
  assert.equal(Object.keys(l).length, 24); assert.deepEqual(l['376'], []);
  const [knee, ban, maybe] = l['365'].map(readEflOne);
  assert.deepEqual([knee.name, knee.core, knee.pos, knee.reason, knee.back, knee.stat], ['A Knee', true, '수비수', '무릎 십자인대 부상', '05.02', '빠지기 전 6경기 중 5경기 출전']);
  assert.deepEqual([readEflOne({ ...l['365'][0], code: 432735, name: 'Adam Idah' })].map((x) => [x.name, x.en]), [['애덤 아이다', 'Adam Idah']]);
  assert.deepEqual([ban.status, ban.core, ban.reason, ban.back], ['징계', false, '', '12.30']);
  assert.deepEqual([maybe.status, maybe.out, maybe.chance, maybe.reason], ['출전 불투명', false, 50, '발 골절']);
});
test('선발 명단에서 빠진 주전', () => {
  const man = (id, apps, subIns) => ({ id, displayName: `p${id}`, position: { abbreviation: 'D' }, statistics: { splits: { categories: [{ stats: [{ name: 'appearances', value: apps }, { name: 'subIns', value: subIns }] }] } } });
  const reg = readRegulars({ athletes: [man('1', 10, 0), man('2', 9, 1), man('3', 10, 6), man('4', 6, 0), { id: '5', displayName: 'new' }] });
  assert.deepEqual(reg.map((p) => [p.id, p.starts, p.games]), [['1', 10, 10], ['2', 8, 10], ['4', 6, 10]]);
  assert.equal(readRegulars({ athletes: [man('1', 4, 0)] }), null);
  const list = (n, extra = []) => ({ team: { id: String(n) }, roster: [...Array.from({ length: 11 }, (_, i) => ({ starter: true, athlete: { id: i ? `x${i}` : '1' } })), ...extra] });
  const squad = readSquad({ rosters: [list(7, [{ starter: false, athlete: { id: '4' } }]), { team: { id: '8' }, roster: [] }] });
  assert.deepEqual(Object.keys(squad), ['7']);
  assert.deepEqual(absentees(reg, squad['7']).map((p) => [p.name, p.status, p.out]), [['p2', '명단 제외', true], ['p4', '벤치', false]]);
  const [row] = absentees([{ id: '149622', name: 'Jan Oblak', pos: '골키퍼', starts: 9, games: 10, goals: 0, assists: 0 }], new Map());
  assert.deepEqual([row.name, row.en], ['얀 오블라크', 'Jan Oblak']);
  assert.ok(WORLD_KO.size > 2700 && [...WORLD_KO].every(([id, ko]) => /^\d+$/.test(id) && /[가-힣]/.test(ko)));
});
test('추천 픽: 확률 60% 이상이고 예측도 같은 쪽인 경기만', () => {
  const now = 1e12, game = (id, hours, p, f, parts = []) => ({ g: { id, start: now + hours * 36e5, mk: [{ sides: p?.map((x) => ({ p: x, odds: 0.95 / x, need: needOdds(x) })) ?? null }] }, f: f ? { p: f, parts } : { why: 'early' } });
  const list = [
    game('a', 5, [0.7, 0.3], [0.65, 0.35], [{ key: 'power', side: 0, gain: 0.1 }, { key: 'hurt', side: 1, gain: 0.03 }, { key: 'form', side: 0, gain: 0.001 }]),
    game('b', 6, [0.1, 0.15, 0.75], [0.2, 0.2, 0.6], [{ key: 'home', side: 0, gain: 0.05 }]),
    game('다른 의견', 6, [0.7, 0.3], [0.4, 0.6]), game('낮은 확률', 6, [0.55, 0.45], [0.6, 0.4]), game('예측 없음', 6, [0.9, 0.1], null), game('배당 없음', 6, null, [0.6, 0.4]),
    game('시작함', -1, [0.9, 0.1], [0.9, 0.1]), game('먼 경기', 30, [0.95, 0.05], [0.9, 0.1]),
  ];
  const { hours, picks } = bestPicks(list, now);
  assert.equal(hours, 24); assert.deepEqual(picks.map((x) => [x.g.id, x.i, x.good, x.bad]), [['b', 2, [], ['home']], ['a', 0, ['power'], ['hurt']]]);
  const [two2] = combos(picks); assert.equal(combos(picks).length, 1); assert.ok(Math.abs(two2.p - 0.525) < 1e-9); assert.ok(Math.abs(two2.mult - 1.27 * 1.36) < 1e-9);
  assert.equal(bestPicks(list.slice(1), now).hours, 48); assert.deepEqual(bestPicks([], now).picks, []); assert.deepEqual(combos([]), []);
  assert.equal(bestPicks(Array.from({ length: 9 }, (_, k) => game(String(k), 3, [0.61 + k / 100, 0.39 - k / 100], [0.7, 0.3])), now).picks.length, 5);
});
test('역배 후보: 정배만 이틀 연속이거나 결장까지 넣은 예측이 역배 쪽인 NBA 경기', () => {
  const now = 1e12, game = (id, p, f, o = {}) => ({ g: { id, league: 'NBA', start: now + 36e5, mk: [{ sides: p.map((x) => ({ p: x, odds: 0.95 / x, need: needOdds(x) })) }], ...o }, f: { parts: [], tired: [false, false], miss: [], ...f } });
  const tired = game('피로', [0.65, 0.35], { p: [0.6, 0.4], tired: [true, false] }), view = game('예측', [0.42, 0.58], { p: [0.55, 0.45] });
  assert.deepEqual([upset(tired).i, upset(tired).why, upset(view).i, upset(view).why], [1, ['tired'], 0, ['view']]);
  for (const x of [game('둘 다 연속', [0.65, 0.35], { p: [0.6, 0.4], tired: [true, true] }), game('역배만 연속', [0.65, 0.35], { p: [0.6, 0.4], tired: [false, true] }), game('확률 낮음', [0.8, 0.2], { p: [0.7, 0.3], tired: [true, false] }),
    game('결장 모름', [0.42, 0.58], { p: [0.55, 0.45], miss: null }), game('축구', [0.42, 0.58], { p: [0.55, 0.45] }, { league: 'EPL' }), game('예측 없음', [0.6, 0.4], { p: undefined, tired: [true, false] })]) assert.equal(upset(x), null, x.g.id);
  assert.deepEqual(upsets([tired, view, game('내일 이후', [0.42, 0.58], { p: [0.55, 0.45] }, { start: now + 30 * 36e5 }), game('시작함', [0.42, 0.58], { p: [0.55, 0.45] }, { start: now - 1 })], now).map((x) => x.g.id), ['예측', '피로']);
  assert.deepEqual(bestPicks([tired, game('정배', [0.65, 0.35], { p: [0.6, 0.4] })], now).picks.map((x) => x.g.id), ['정배']);
});
test('무승부 추천: 무승부 확률 29% 이상인 축구만 확률 순으로 3개까지', () => {
  const now = 1e12, game = (id, p, hours = 5, f = { p: [0.4, 0.3, 0.3] }) => ({ g: { id, start: now + hours * 36e5, mk: [{ sides: p?.map((x) => ({ p: x, odds: 0.95 / x, need: needOdds(x) })) ?? null }] }, f });
  const list = [game('a', [0.36, 0.3, 0.34]), game('b', [0.34, 0.33, 0.33]), game('낮음', [0.5, 0.26, 0.24]), game('농구', [0.6, 0.4]), game('시작함', [0.34, 0.33, 0.33], -1), game('시험 안 한 리그', [0.34, 0.33, 0.33], 5, { why: 'league' }), game('배당 없음', null), game('먼 경기', [0.34, 0.33, 0.33], 40)];
  const { hours, picks } = drawPicks(list, now);
  assert.equal(hours, 24); assert.deepEqual(picks.map((x) => [x.g.id, x.i, x.win]), [['b', 1, [0.34, 0.33]], ['a', 1, [0.36, 0.34]]]);
  assert.deepEqual([drawPicks(list.slice(2), now).hours, drawPicks(list.slice(2), now).picks.length], [48, 1]); assert.deepEqual(drawPicks([], now).picks, []);
  assert.equal(drawPicks(Array.from({ length: 6 }, (_, k) => game(String(k), [0.36, 0.3, 0.34])), now).picks.length, 3);
});
