// 결장·부상 선수 가운데 핵심 선수를 가린다. 앱(NBA)과 epl.mjs(EPL, 챔피언십)가 같이 쓴다.

// NBA: 팀 득점 3위 안이거나 평균 30분 이상 뛰는 선수. 3경기 미만은 판단하지 않는다.
export function readNbaStats(json) {
  const at = (cat, name) => { const c = json.categories.findIndex((x) => x.name === cat), n = json.categories[c].names.indexOf(name); return (a) => a.categories.find((x) => x.name === cat).values[n]; };
  const games = at('general', 'gamesPlayed'), min = at('general', 'avgMinutes'), pts = at('offensive', 'avgPoints');
  const rows = json.athletes.map((a) => ({ id: String(a.athlete.id), team: String(a.athlete.teamId ?? ''), g: games(a), min: min(a), pts: pts(a) })).filter((x) => x.g >= 3 && x.pts >= 0).sort((a, b) => b.pts - a.pts);
  const rank = {}, out = {};
  for (const x of rows) {
    const r = (rank[x.team] = (rank[x.team] ?? 0) + 1);
    out[x.id] = { pts: x.pts, g: x.g, core: r <= 3 || x.min >= 30, stat: `평균 ${x.pts.toFixed(1)}점 · ${Math.round(x.min)}분${r <= 3 ? ` · 팀 득점 ${r}위` : ''}` };
  }
  return out;
}

// EPL: 다치기 전까지 절반 넘게 뛰었고, 거의 전 경기 출전(85%)이거나 팀 내 몸값 5위 안이거나 골·도움 3위 안인 선수
export function eplCore(p, club, events) {
  const rounds = events.filter((e) => e.finished && (!p.news_added || e.deadline_time < p.news_added)).length;
  if (!p.minutes || rounds < 3) return { core: false, stat: p.minutes ? '' : '올 시즌 출전 없음' };
  const share = Math.min(1, p.minutes / (rounds * 90)), season = Math.min(1, p.minutes / (events.filter((e) => e.finished).length * 90)), points = (x) => x.goals_scored + x.assists;
  const above = (f) => club.filter((x) => f(x) > f(p)).length;
  const core = share >= 0.5 && (share >= 0.85 || above((x) => x.now_cost) < 5 || (points(p) > 0 && above(points) < 3));
  return { core, share: Math.round(season * 100) / 100, stat: [`출전 시간 ${Math.round(share * 100)}%`, p.goals_scored && `${p.goals_scored}골`, p.assists && `${p.assists}도움`].filter(Boolean).join(' · ') };
}

// 챔피언십: 출전 시간 자료가 없어 경기 수로 본다. 다치기 전 팀 경기의 80% 이상 나왔거나, 절반 넘게 나오며 골·도움 팀 3위 안인 선수
export function eflCore(p, club, games) {
  const apps = p.appearances ?? 0, points = (x) => (x.goalsScored ?? 0) + (x.assists ?? 0);
  if (!apps) return { core: false, stat: '올 시즌 출전 없음' };
  const n = Math.max(games, apps), share = apps / n, above = club.filter((x) => points(x) > points(p)).length;
  return { core: n >= 5 && (share >= 0.8 || (share >= 0.5 && points(p) > 0 && above < 3)), stat: [`빠지기 전 ${n}경기 중 ${apps}경기 출전`, p.goalsScored && `${p.goalsScored}골`, p.assists && `${p.assists}도움`].filter(Boolean).join(' · ') };
}
