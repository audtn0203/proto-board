// 상황 예측: 배당을 전혀 쓰지 않고 지난 경기에서 승패에 영향이 확인된 항목으로만 승패 확률을 낸다.
// 농구: 시즌 전력, 홈, 연속 경기, 결장, 최근 10경기. 축구: 시즌 전력, 홈, (EPL만) 결장. 야구: 시즌 전력, 홈.
// 항목별 영향력과 빼기로 한 항목은 README의 '상황 예측'에 있다.
import { cdf, grid, handicap } from './analysis.js';

// 순위표 주소. 지난 시즌으로 시험해 통한 리그만 넣는다(A리그는 통하지 않았고 MLS는 시험할 경기가 모자랐다).
export const TABLES = { NBA: 'basketball/nba', MLB: 'baseball/mlb', EPL: 'soccer/eng.1', 'EFL챔': 'soccer/eng.2', 라리가: 'soccer/esp.1', 세리에A: 'soccer/ita.1', 분데스리가: 'soccer/ger.1', '프랑스 리그1': 'soccer/fra.1', 에레디비시: 'soccer/ned.1', J1리그: 'soccer/jpn.1' };

// prior: 지난 시즌 성적을 몇 경기만큼 쳐 줄지, carry: 지난 시즌 전력이 이어지는 정도, min: 예측에 필요한 최소 경기 수
const NBA = { prior: 10, carry: 0.6, min: 5, home: 1.8, rate: 0.93, form: 5, tired: 2, hurt: 0.27, sd: 14.2 };
const MLB = { prior: 80, carry: 0.5, min: 10, home: 0.3, rate: 0.85, tired: 0, hurt: 0, sd: 4.7 };
const SOCCER = { prior: 16, carry: 0.8, min: 4, home: 1.12, rate: 0.9, hurt: 0.02, rho: -0.06 };
const STAR = 8; // NBA: 평균 득점에서 이만큼을 뺀 나머지만 빠진 전력으로 본다(그 정도는 대신 뛰는 선수가 넣는다)
const REGULAR = 0.6; // EPL: 시즌 출전 시간이 이 비율 이상인 선수만 주전으로 센다

// ESPN 순위표 → { season, teams: { 팀번호: { n 경기 수, f 경기당 득점, a 경기당 실점, w 승률, l10 최근 10경기 [승, 패] } } }
export function readTable(json) {
  const walk = (x) => (x.standings?.entries ? [x.standings] : (x.children ?? []).flatMap(walk)), groups = walk(json), teams = {};
  for (const e of groups.flatMap((s) => s.entries)) {
    const v = (name) => e.stats.find((s) => s.name === name)?.value, n = v('gamesPlayed') ?? v('wins') + v('losses') + (v('ties') ?? 0);
    if (n > 0 && Number.isFinite(v('pointsFor') + v('pointsAgainst'))) teams[e.team.id] = { n, f: v('pointsFor') / n, a: v('pointsAgainst') / n, w: v('wins') / n, l10: e.stats.find((s) => s.type === 'lasttengames')?.summary?.split('-').map(Number) ?? null };
  }
  return { season: groups[0]?.season ?? null, teams };
}

// 그 경기에 빠질 가능성 0~1
export function absence(p, start) {
  const back = p.until && p.until <= start;
  if (p.status === '징계') return back ? 0 : 1;
  if (p.out) return back && !p.late ? 0.5 : 1;
  return p.chance === null ? 0.5 : 1 - p.chance / 100;
}
// 결장으로 빠진 전력. 오래 빠진 선수는 시즌 성적에 이미 반영되어 있으므로 뛴 비율만큼만 센다.
export function missing(list, sport, played, start) {
  const who = [];
  for (const p of list ?? []) {
    const value = sport === 'soccer' ? (p.share >= REGULAR ? p.share : 0) : Math.max(0, (p.pts ?? 0) - STAR) * Math.min(1, (p.g ?? 0) / played);
    const loss = value * absence(p, start);
    if (loss > 0) who.push({ name: p.name, loss, sure: absence(p, start) === 1 });
  }
  return { total: who.reduce((s, x) => s + x.loss, 0), who: who.sort((a, b) => b.loss - a.loss) };
}

const goals = (lh, la) => handicap(grid(lh, la, SOCCER.rho), 0);
const twoSided = (margin, sd) => { const p = cdf(margin / sd); return [p, 1 - p]; };

// g: 경기, now·last: 이번·지난 시즌 순위표, tired: [홈, 원정] 이틀 연속 경기인지, hurt: [홈, 원정] 부상 명단(모르면 null)
// 결과: { p, parts: [{ key, side(0 홈 유리, 1 원정 유리), gain(유리한 팀 승률이 오른 폭) }], miss, power, goals } 또는 { why }
export function predict({ g, now, last, tired = [false, false], hurt = null }) {
  const cfg = g.sport === 'soccer' ? SOCCER : g.sport === 'baseball' ? MLB : NBA;
  const mine = [g.home, g.away].map((t) => now?.teams[t.id]), old = [g.home, g.away].map((t) => last?.teams[t.id]);
  if (mine.some((t) => !t || t.n < cfg.min)) return { why: 'early' };
  const miss = hurt && cfg.hurt ? hurt.map((l, i) => missing(l, g.sport, mine[i].n, g.start)) : null, lost = miss ? miss.map((m) => m.total) : [0, 0];
  const steps = []; // 요소를 하나씩 더해 가며 확률이 얼마나 움직이는지 본다
  let expect = null, power;
  if (g.sport === 'soccer') {
    const all = Object.values(last?.teams ?? {}), lg = all.length ? all.reduce((s, t) => s + t.f * t.n, 0) / all.reduce((s, t) => s + t.n, 0) : 1.35;
    // 지난 시즌에 이 리그에 없던 팀은 평균보다 조금 약한 팀으로 놓고 시작한다
    const rate = (i, k) => { const o = old[i]?.n > 9 ? lg + cfg.carry * (old[i][k] - lg) : lg * (k === 'f' ? 0.85 : 1.15); return 1 + cfg.rate * ((cfg.prior * o + mine[i].n * mine[i][k]) / (cfg.prior + mine[i].n) / lg - 1); };
    const h = lg * rate(0, 'f') * rate(1, 'a'), a = lg * rate(1, 'f') * rate(0, 'a'), hm = g.neutral ? 1 : cfg.home, d = Math.exp(cfg.hurt * (lost[1] - lost[0]));
    power = mine.map((t) => [t.f, t.a]);
    expect = [h * hm * d, a / hm / d];
    steps.push(['base', goals(lg, lg)], ['power', goals(h, a)], ['home', goals(h * hm, a / hm)], ['hurt', goals(...expect)]);
  } else {
    power = mine.map((t, i) => (t.n * (t.f - t.a) + cfg.prior * cfg.carry * (old[i] ? old[i].f - old[i].a : 0)) / (t.n + cfg.prior));
    let m = 0;
    steps.push(['base', twoSided(0, cfg.sd)]);
    const add = (key, x) => { m += x; steps.push([key, twoSided(m, cfg.sd)]); };
    add('power', cfg.rate * (power[0] - power[1]));
    add('home', g.neutral ? 0 : cfg.home);
    if (cfg.form) { const up = mine.map((t) => (t.l10?.[0] + t.l10?.[1] > 0 ? t.l10[0] / (t.l10[0] + t.l10[1]) - t.w : 0)); add('form', cfg.form * (up[0] - up[1])); } // 자기 시즌 승률보다 요즘 나은가
    if (cfg.tired) add('tired', cfg.tired * (tired[1] - tired[0]));
    if (cfg.hurt) add('hurt', cfg.hurt * (lost[1] - lost[0]));
    power = mine.map((t) => t.f - t.a);
  }
  const parts = steps.slice(1).map(([key, p], i) => {
    const q = steps[i][1], dh = p[0] - q[0], da = p.at(-1) - q.at(-1), side = dh >= da ? 0 : 1;
    return { key, side, gain: Math.max(0, side ? da : dh) };
  });
  return { p: steps.at(-1)[1], parts, miss, form: mine.map((t) => [t.l10, t.w]), power, tired, goals: expect };
}

// 화면에 보여주는 시험 성적(2026-12-25에 지난 경기로 계산). 계수를 바꾸면 다시 계산해서 고친다.
export const RECORD = {
  basketball: '지난 NBA 795경기로 시험하면 이 예측과 해외 배당이 똑같이 68%를 맞혔습니다. 둘이 다른 팀을 고른 100경기에서는 50번씩 맞았습니다.',
  soccer: '지난 8개 리그 5,701경기로 시험하면 이 예측은 승무패를 52% 맞혔습니다. 무조건 홈 승을 고르면 44%입니다. EPL 454경기에서는 예측이 48%, 해외 배당이 49%였습니다.',
  baseball: '지난 MLB 4,233경기로 시험하면 이 예측은 55%를 맞혔습니다. 무조건 홈 승을 고르면 53%라 큰 차이가 없으니 가볍게 참고만 하세요.',
};
