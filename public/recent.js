// 팀별 최근 5경기 승무패. 실제 경기 점수로 계산한다.
// (ESPN 일정에 붙어 오는 form 값은 최신 경기를 '무'로 잘못 적는 경우가 있어 쓰지 않는다.)
const N = 5, DAY = 864e5;
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)) ?? {}; } catch { return {}; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* 저장 공간이 없으면 매번 새로 받는다 */ } },
};
const score = (c) => Number(c.score?.value ?? c.score);

// 경기 하나를 { t, sides:[{id,name,score}](홈,원정), extra } 로. 끝나지 않았거나 시범·친선 클럽 경기는 null
export function readResult(e, short = (t) => t.shortDisplayName ?? t.displayName) {
  const c = e.competitions[0], st = c.status?.type ?? e.status?.type;
  if (!st?.completed || e.season?.type === 1 || e.league?.slug === 'club.friendly') return null;
  const sides = ['home', 'away'].map((w) => c.competitors.find((x) => x.homeAway === w)).map((x) => x && { id: x.team.id, name: short(x.team), score: score(x) });
  if (sides.some((x) => !x || !Number.isFinite(x.score))) return null;
  return { t: Date.parse(e.date), sides, extra: /AET|PEN|EXTRA|SHOOTOUT/i.test(st.name ?? '') };
}
export function lastFive(results, id) {
  return results.filter((r) => r.sides.some((s) => s.id === id)).sort((a, b) => b.t - a.t).slice(0, N).map((r) => {
    const home = r.sides[0].id === id, me = r.sides[home ? 0 : 1], op = r.sides[home ? 1 : 0];
    // 축구 승무패는 90분 기준이라 연장·승부차기까지 간 경기는 무승부로 센다
    return { t: r.t, home, opp: op.name, me: me.score, op: op.score, extra: r.extra, r: r.extra || me.score === op.score ? '무' : me.score > op.score ? '승' : '패' };
  });
}

// 농구·야구: 하루치 결과를 지난날로 거슬러 가며 받는다. 다 끝난 날은 저장해 두고 다시 받지 않는다.
export async function byDay({ key, ids, dayOf, fetchDay, short, now = Date.now(), max = 28 }) {
  const saved = store.get(key), days = {};
  const have = () => { const all = Object.values(days).flat(); return ids.every((id) => all.filter((r) => r.sides.some((s) => s.id === id)).length >= N); };
  for (let n = 0; n < max && !have(); n += 7) {
    await Promise.all(Array.from({ length: 7 }, (_, i) => dayOf(now - (n + i) * DAY)).map(async (d) => {
      if (saved[d]) { days[d] = saved[d]; return; }
      const events = (await fetchDay(d)).events ?? [];
      days[d] = events.map((e) => readResult(e, short)).filter(Boolean);
      if (d !== dayOf(now) && events.every((e) => e.status.type.state === 'post')) saved[d] = days[d];
    }));
  }
  const old = dayOf(now - (max + 2) * DAY);
  store.set(key, Object.fromEntries(Object.entries(saved).filter(([d]) => d > old)));
  const all = Object.values(days).flat();
  return Object.fromEntries(ids.map((id) => [id, lastFive(all, id)]));
}

// 축구: 대회가 여러 개라 팀별 경기 기록을 받는다. 30분 안에 받은 팀은 다시 받지 않는다. 못 받은 팀은 null
export async function byTeam({ key, ids, fetchTeam, short, now = Date.now() }) {
  const saved = store.get(key), out = {}, queue = [...ids];
  const work = async () => {
    for (let id; (id = queue.shift());) {
      if (saved[id] && now - saved[id].at < 18e5) { out[id] = saved[id].list; continue; }
      try {
        out[id] = lastFive(((await fetchTeam(id)).events ?? []).map((e) => readResult(e, short)).filter(Boolean), id);
        saved[id] = { at: now, list: out[id] };
      } catch { out[id] = saved[id]?.list ?? null; }
    }
  };
  await Promise.all(Array.from({ length: 6 }, work));
  store.set(key, Object.fromEntries(Object.entries(saved).filter(([, v]) => now - v.at < 2 * DAY)));
  return out;
}
