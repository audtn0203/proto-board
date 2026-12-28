// 실시간 점수와 끝난 경기 결과. 배당과 상관없이 베트맨에 나오는 리그의 경기를 모두 보여준다.
import { SPORTS, etDay, get } from './espn.js';
import { EFL_ALIAS, EFL_EN, EFL_KO } from './champ.js';
import { EPL_KO } from './players.js';
import { EPL_EN } from './scorers.js';
import { WORLD_KO } from './world.js';

const HALTED = /DELAY|SUSPENDED|ABANDONED/, OFF = { POSTPONED: '연기', CANCEL: '취소', FORFEIT: '몰수' };
// 경기 진행 상황을 한글로
export function clock(st, sport) {
  const n = st.type.name ?? '', off = Object.keys(OFF).find((k) => n.includes(k));
  if (off) return OFF[off];
  if (HALTED.test(n)) return '중단';
  if (st.type.state === 'post') return sport === 'soccer' ? (/PEN|SHOOTOUT/.test(n) ? '승부차기 끝' : /AET|EXTRA/.test(n) ? '연장 끝' : '경기 끝') : st.period > (sport === 'baseball' ? 9 : 4) ? '연장 끝' : '경기 끝';
  if (/HALFTIME/.test(n)) return /EXTRA|OVERTIME/.test(n) ? '연장 휴식' : '하프타임';
  if (sport === 'soccer') {
    if (/SHOOTOUT|PENALT/.test(n)) return '승부차기';
    if (/END_OF|END_PERIOD/.test(n)) return '휴식';
    const c = String(st.displayClock ?? '').replaceAll("'", '');
    return `${/EXTRA|OVERTIME/.test(n) ? '연장 ' : ''}${c ? `${c}분` : '진행 중'}`;
  }
  if (sport === 'baseball') {
    const half = String(st.type.shortDetail ?? '').match(/^(Top|Bot|Mid|End)/i)?.[1].toLowerCase();
    return `${st.period}회${{ top: '초', bot: '말', mid: '초 끝', end: '말 끝' }[half] ?? ''}`;
  }
  const q = st.period > 4 ? `연장${st.period > 5 ? ` ${st.period - 4}차` : ''}` : `${st.period}쿼터`;
  return /END_PERIOD/.test(n) ? `${q} 끝` : `${q} ${st.displayClock ?? ''}`.trim();
}

const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ø/gi, 'o').replace(/ł/gi, 'l').replace(/đ/gi, 'd').replace(/ß/g, 'ss').replace(/[^a-z\s]/gi, ' ').toLowerCase().split(/\s+/).filter(Boolean);
const words = (names) => [...names].map(([code, en]) => [code, new Set(plain(en))]);
const PEOPLE = { EPL: [words(EPL_EN), EPL_KO], 'EFL챔': [words(EFL_EN), EFL_KO] };
// 득점 선수의 한글 이름. 다른 리그는 ESPN 선수 번호로 찾고, EPL과 챔피언십은 영문 이름의 단어가 모두 들어 있는 선수가 한 명일 때만 바꾼다
export function koName(en, league, id) {
  const other = WORLD_KO.get(String(id)) ?? en;
  if (!PEOPLE[league]) return other;
  const [people, ko] = PEOPLE[league];
  if (league === 'EFL챔' && EFL_ALIAS.has(en)) return ko.get(EFL_ALIAS.get(en));
  const w = plain(en), hit = w.length ? people.filter(([, s]) => w.every((x) => s.has(x))) : [];
  return hit.length === 1 ? ko.get(hit[0][0]) ?? other : other;
}

export function readLive(json, sport) {
  const cfg = SPORTS[sport], out = [];
  for (const e of json.events ?? []) {
    const c = e.competitions[0], league = cfg.league(e), t = ['home', 'away'].map((w) => c.competitors.find((x) => x.homeAway === w)), st = c.status ?? e.status;
    if (!league || !t[0] || !t[1]) continue;
    const team = (x) => ({ id: x.team.id, name: cfg.team(x.team) ?? x.team.shortDisplayName ?? x.team.displayName, colors: [x.team.color, x.team.alternateColor] });
    const off = Object.keys(OFF).some((k) => st.type.name?.includes(k)), state = off ? 'post' : st.type.state, pens = t.map((x) => x.shootoutScore);
    const rows = t.map((x) => (x.linescores ?? []).map((l) => l.displayValue ?? String(l.value)));
    out.push({
      id: e.id, sport, league, start: Date.parse(e.date), state, off, clock: clock(st, sport), home: team(t[0]), away: team(t[1]),
      score: state === 'pre' || off ? null : t.map((x) => Number(x.score) || 0), pens: pens.every(Number.isFinite) ? pens : null,
      parts: sport !== 'soccer' && rows[0].length ? rows : null,
      goals: (c.details ?? []).filter((d) => (d.scoringPlay || d.redCard) && !d.shootout).map((d) => {
        const who = d.athletesInvolved?.[0];
        return { side: d.team?.id === t[0].team.id ? 0 : 1, at: String(d.clock?.displayValue ?? '').replaceAll("'", ''), name: koName(who?.displayName ?? '', league, who?.id), note: d.redCard ? '퇴장' : d.ownGoal ? '자책골' : d.penaltyKick ? '페널티킥' : '' };
      }),
    });
  }
  return out;
}

const board = (sport, day) => get(`${SPORTS[sport].path}/scoreboard?dates=${day}&limit=300`).then((j) => readLive(j, sport));
// 미국 날짜로 어제와 오늘 경기. 어제 경기가 다 끝났으면 저장해 둔 것을 쓰고 오늘 것만 다시 받는다
const done = {};
export async function loadLive(sport, now = Date.now()) {
  const [old, today] = [now - 864e5, now].map((t) => etDay(t).replaceAll('-', '')), key = `${sport}${old}`;
  const [a, b] = await Promise.all([done[key] ?? board(sport, old), board(sport, today)]);
  if (a.every((g) => g.state === 'post')) done[key] = a;
  return [...new Map([...a, ...b].map((g) => [g.id, g])).values()].sort((x, y) => x.start - y.start);
}
// 지금 자주 받아야 하는가: 경기 중이거나, 시작 시각이 됐는데 아직 시작으로 안 바뀐 경기가 있을 때
export const running = (list, now = Date.now()) => (list ?? []).some((g) => g.state === 'in' || (g.state === 'pre' && g.start < now + 6e4 && g.start > now - 144e5));
