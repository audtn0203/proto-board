import { SPORTS, etDay, hasInjuries, kst, loadDetail, loadGames, loadInjuries, loadRecent, loadTables } from './espn.js';
import { DRAW, FLOOR, bestPicks, combos, drawPicks, upsets } from './best.js';
import { paint } from './colors.js';
import { diffInjuries } from './injuries.js';
import { STEPS, device, outside } from './install.js';
import { loadLive, running } from './live.js';
import { LINEUP, WINDOW, loadSquad } from './squad.js';
import { RECORD, TABLES, predict } from './predict.js';
import { MAX, STAKE_MAX, load, option, payout, readOdds, same, save, sync, toggle, totals, two } from './slip.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const pct = (x) => `${(x * 100).toFixed(1)}%`;
const signed = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n)}`;
const BACK = '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M14 4l-7 7 7 7"/></svg>';
const NEXT = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg>';
const CLOSE = '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M5 5l12 12M17 5L5 17"/></svg>';
const RELOAD = '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M18 11a7 7 0 1 1-2.2-5.1M18 3v4h-4"/></svg>';
const SHARE = '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M11 14V3M7 6.5L11 2.5l4 4M5 10v8.5h12V10"/></svg>';
const BETMAN = 'https://www.betman.co.kr/main/mainPage/gamebuy/buyableGameList.do';

const S = { sport: 'basketball', kind: 0, sort: 'time', league: '', data: {}, detail: {}, hurt: null, best: false, group: 'basketball' }; // best: '추천' 화면, group: 추천에서 고른 종목
// 새 버전으로 바뀌며 다시 열릴 때 보던 종목과 탭을 이어서 보여준다
try { const k = JSON.parse(sessionStorage.getItem('keep')); sessionStorage.removeItem('keep'); if (k && SPORTS[k.sport]) Object.assign(S, k); } catch { /* 처음 화면으로 연다 */ }
const slip = load();
const D = (sport = S.sport) => (S.data[sport] ??= { games: null, error: false, at: 0, injuries: null, injuriesAt: 0, injuriesError: false, rated: false, recent: null, recentError: false, tables: null, squads: {}, live: null, liveAt: 0, liveError: false, liveBusy: false, busy: null, fresh: {} });

const shows = (sport) => S.best || sport === S.sport; // 지금 화면에 이 종목이 나오는가
const upcoming = () => (D().games ?? []).filter((g) => g.start > Date.now());
const when = (g) => { const t = kst(g.start); return `${t.date.replace('-', '.')} ${t.time}`; };
const day = (t) => new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric' }).format(t);
const weekday = (t) => new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', weekday: 'long' }).format(t);
// 팀 이름 옆 작은 점에 쓸 색을 화면에 넘긴다
const vars = (g) => { const { home, away } = paint(g); return `--h:${home.bg};--a:${away.bg}`; };
// 긴 이름은 뜻이 끊기는 곳에서만 줄을 바꾼다
const iga = (w) => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return `${esc(w)}${c >= 0 && c < 11172 ? (c % 28 ? '이' : '가') : '이(가)'}`; };
const long = (name) => esc(name).replace(/^(\S{3,})(시티|스테이트|글라트바흐|샌드|함프턴|시스코)$/, '$1<wbr>$2');
const lineText = (kind, line) => (line === null ? '' : kind === '핸디캡' ? `H ${signed(line)}` : `U/O ${line}`);
const top = (g) => Math.max(-1, ...(g.mk[S.kind].sides ?? []).map((s) => s.p));

// ── 배당 고르기 ──
const picked = (g, mi, line, i) => slip.items.some((x) => same(x, { sport: g.sport, id: g.id, mi, line, i }));
const pickAttr = (g, mi, line, i) => `type="button" data-pick="${esc(g.id)}|${mi}|${line ?? ''}|${i}" aria-pressed="${picked(g, mi, line, i)}"`;

const IN = '<i class="in">담음</i>';
// 경기 화면의 배당 칸
function sides(g, mi) {
  const m = g.mk[mi];
  if (!m.sides) return '<p class="s dim pad">해외 배당이 아직 없거나 잠시 중단됐습니다.</p>';
  const n = m.sides.length;
  return `<div class="cells all n${n}">${m.sides.map((s, i) => `<button ${pickAttr(g, mi, m.line, i)}><span class="s">${mi ? s.name : outcome(g, i, n)} ${pct(s.p)}</span><b class="num">${s.need.toFixed(2)}</b><span class="xs dim">${s.odds ? `해외 ${s.odds.toFixed(2)}` : '환산값'}</span>${picked(g, mi, m.line, i) ? IN : ''}</button>`).join('')}</div>`;
}
// 베트맨 기준점이 다를 때 보는 표. 기준점이 가로로 놓인다
const ladder = (g, mi, rows, names, title, m = g.mk[mi]) => (rows?.length ? `<h4>${title}</h4><table class="lad"><thead><tr><th scope="col"><span hidden>결과</span></th>${rows.map((l) => `<th scope="col" ${l.same ? 'class="same"' : ''}>${m.kind === '핸디캡' ? signed(l.line) : l.line}</th>`).join('')}</tr></thead><tbody>${names.map((name, i) => `<tr><th scope="row">${name}</th>${rows.map((l) => { const n = l.need[i], c = l.same ? 'class="same"' : ''; return n >= 100 ? `<td ${c}>–</td>` : `<td ${c}><button ${pickAttr(g, mi, l.line, i)} aria-label="${lineText(m.kind, l.line)} ${name} ${n.toFixed(2)} 이상">${n.toFixed(2)}</button></td>`; }).join('')}</tr>`).join('')}</tbody></table>` : '');

// ── 최근 5경기 ──
const NAME = { 승: 'w', 무: 'd', 패: 'l' };
const chip = (x) => `<i class="chip ${NAME[x]}">${x}</i>`;
function five(t) {
  const d = D(), l = d.recent?.[t.id];
  if (l?.length) return `<span class="five" role="img" aria-label="최근 ${l.length}경기, 최신부터 ${l.map((x) => x.r).join(' ')}">${l.map((x) => `<i class="${NAME[x.r]}"></i>`).join('')}</span>`;
  if (!d.recent && !d.recentError) return `<span class="five wait" role="img" aria-label="최근 경기 불러오는 중">${'<i class="l"></i>'.repeat(5)}</span>`;
  return '<span class="five xs">최근 기록 없음</span>';
}
// 목록의 배당 칸. 확률이 가장 높은 쪽만 굵게 쓴다
function cells(g, mi) {
  const m = g.mk[mi], who = (t, side, extra = '') => `<span class="who ${side}"><b class="${t.name.replace(/\s.*/, '').length > 6 || t.name.length > 9 ? 'nm sm' : 'nm'}">${long(t.name)}</b>${five(t)}${extra}</span>`;
  const line = m.kind === '핸디캡' && m.line !== null ? `<span class="s dim">H ${signed(m.line)}</span>` : '', most = m.sides && Math.max(...m.sides.map((s) => s.p));
  const pick = (i, head) => `<button ${pickAttr(g, mi, m.line, i)} class="${m.sides[i].p === most ? 'top' : ''}">${head}<b class="num">${whole(m.sides[i].p)}</b><span class="xs dim">${m.sides[i].need.toFixed(2)}배부터</span>${picked(g, mi, m.line, i) ? IN : ''}</button>`;
  if (m.kind === '언더오버' || !m.sides) return `<div class="teams">${who(g.home, 'fh', line)}${who(g.away, 'fa')}</div>${m.sides ? `<div class="cells">${m.sides.map((s, i) => pick(i, `<span class="s">${s.name} ${m.line}</span>`)).join('')}</div>` : '<p class="s dim pad">해외 배당이 아직 없거나 잠시 중단됐습니다.</p>'}`;
  const n = m.sides.length;
  return `<div class="cells n${n}">${pick(0, who(g.home, 'fh', line))}${n === 3 ? pick(1, '<b class="nm">무</b>') : ''}${pick(n - 1, who(g.away, 'fa'))}</div>`;
}
function fiveTable(t, side) {
  const l = D().recent?.[t.id];
  const count = ['승', '무', '패'].map((k) => [k, l?.filter((x) => x.r === k).length]).filter(([k, n]) => n || k !== '무').map(([k, n]) => `${n}${k}`).join(' ');
  return `<h3 class="tb ${side}"><b>${esc(t.name)}</b><span>${l?.length ? count : ''}</span></h3>${l?.length ? `<table class="last"><tbody>${l.map((x) => `<tr><td class="dim">${kst(x.t).date.replace('-', '.')}</td><td><span class="dim">${x.home ? '홈' : '원정'}</span> ${esc(x.opp)}</td><td>${x.me}:${x.op}${x.extra ? ' <span class="xs dim">연장</span>' : ''}</td><td>${chip(x.r)}</td></tr>`).join('')}</tbody></table>` : `<p class="s dim pad">${D().recent || D().recentError ? '최근 기록을 받지 못했습니다.' : '불러오는 중입니다.'}</p>`}`;
}

// ── 결장·부상 ──
const hurtList = (t, sport) => D(sport).injuries?.[t.id] ?? [];
// 축구는 제공처가 둘이라 받은 시각을 따로 본다
const isEfl = (g) => g.league === 'EFL챔', hurtAt = (g) => (isEfl(g) ? D().eflAt : D().injuriesAt), hurtReady = (g) => !!D().injuries && !!hurtAt(g);
// 결장 명단이 없는 리그: 선발 명단이 나오면 빠진 주전을 보여준다
function squadButton(g, page) {
  const q = D().squads[g.id]?.data;
  if (!q) return page || g.start - Date.now() < WINDOW ? `<p class="hurt wait"><b>명단</b><span>${page ? '보통 경기 1시간 전쯤 나옵니다' : '선발 명단을 기다리는 중'}</span></p>` : '';
  const n = (t) => { const l = q.teams[t.id], out = l?.filter((p) => p.out).length, sub = l?.length - out; return `${esc(t.name)} ${l ? `${out ? `<em>${out}명 빠짐</em>` : sub ? '' : '없음'}${sub ? `${out ? ', ' : ''}벤치 ${sub}` : ''}` : l === null ? '시즌 초' : '대기'}`; };
  return `<button type="button" class="hurt" data-hurt="${esc(g.id)}" aria-haspopup="dialog"><b>빠진 주전</b><span>${n(g.home)} · ${n(g.away)}</span>${NEXT}</button>`;
}
function hurtButton(g, page = false) {
  if (LINEUP[g.league]) return squadButton(g, page);
  if (!hasInjuries(g)) return '';
  const d = D(), n = (t) => { const l = hurtList(t), c = l.filter((p) => p.core).length; return `${esc(t.name)} ${l.length}명${c ? ` <em>핵심 ${c}</em>` : ''}`; };
  const text = hurtReady(g) ? `${n(g.home)} · ${n(g.away)}` : d.injuriesError || d.injuries ? '받지 못함' : '불러오는 중';
  const fresh = d.fresh[g.home.id] || d.fresh[g.away.id];
  return `<button type="button" class="hurt" data-hurt="${esc(g.id)}" aria-haspopup="dialog"><b>결장${fresh ? ' <i class="fresh">새 소식</i>' : ''}</b><span>${text}</span>${NEXT}</button>`;
}
function hurtRow(p) {
  const more = [p.reason, p.back && (p.status === '징계' ? `${p.back}까지` : p.late ? `복귀 예상일(${p.back}) 지남` : `복귀 예상 ${p.back}`), p.chance !== null && `출전 가능성 ${p.chance}%`].filter(Boolean).map(esc).join(' · ');
  const fresh = Date.now() - p.date < 864e5;
  return `<li><div class="row"><span>${p.core ? '<em>핵심</em> ' : ''}<b>${esc(p.name)}</b>${p.en !== p.name ? ` <span class="s dim">(${esc(p.en)})</span>` : ''}${p.pos ? ` <i class="pos">${p.pos}</i>` : ''}</span><span class="tag ${p.out ? 'out' : ''}">${esc(p.status)}</span></div><p class="s dim">${more || '사유 미공개'}</p>${p.stat ? `<p class="s">${esc(p.stat)}</p>` : ''}<p class="xs dim">${p.date ? `${kst(p.date).date.replace('-', '.')} 소식` : ''}${fresh ? ' <b class="new">24시간 안에 바뀜</b>' : ''}</p></li>`;
}
function drawSquad(box, g, q) {
  const team = (t, side) => { const l = q?.teams[t.id]; return `<section><h3 class="tb ${side}"><b>${esc(t.name)}</b><span>${l ? `${l.length}명` : ''}</span></h3>${l?.length ? `<ul>${l.map(hurtRow).join('')}</ul>` : `<p class="s dim pad">${l ? '주전이 모두 선발로 나옵니다.' : l === null ? '시즌 초라 아직 주전을 가릴 수 없습니다.' : '선발 명단이 아직 나오지 않았습니다.'}</p>`}</section>`; };
  box.innerHTML = `<div class="row top"><div><h2 id="hurt-title">빠진 주전</h2><p class="xs dim">${q ? `${kst(q.at).time}에 확인한 선발 명단 기준` : '선발 명단 대기 중'}</p></div><button type="button" class="icon" data-close aria-label="닫기">${CLOSE}</button></div>
    <div class="body">${team(g.home, 'fh')}${team(g.away, 'fa')}<p class="xs dim">이번 시즌 팀 경기의 60% 이상 선발로 나온 선수 가운데 오늘 선발이 아닌 선수입니다. 이유는 알 수 없습니다. 오래 다친 선수, 이적한 선수, 쉬는 선수가 섞여 있을 수 있습니다.</p></div>`;
}
function drawHurt() {
  const box = $('hurt'), g = (D().games ?? []).find((x) => x.id === S.hurt), d = D();
  if (!g) { if (box.open) box.close(); return; }
  const y = box.querySelector('.body')?.scrollTop ?? 0;
  box.style.cssText = vars(g);
  if (LINEUP[g.league]) { drawSquad(box, g, d.squads[g.id]?.data); box.querySelector('.body').scrollTop = y; return; }
  const at = hurtAt(g), stamp = (t) => `${Date.now() - t > 432e5 ? `${kst(t).date.replace('-', '.')} ` : ''}${kst(t).time}`;
  const team = (t, side) => { const l = hurtList(t); return `<section><h3 class="tb ${side}"><b>${esc(t.name)}</b><span>${l.length}명</span></h3>${d.fresh[t.id] ? `<p class="note"><b>방금 바뀜</b><br>${d.fresh[t.id].map(esc).join('<br>')}</p>` : ''}${l.length ? `<ul>${l.map(hurtRow).join('')}</ul>` : '<p class="s dim pad">알려진 결장·부상 선수가 없습니다.</p>'}</section>`; };
  box.innerHTML = `<div class="row top"><div><h2 id="hurt-title">결장·부상</h2><p class="xs dim">${at ? `${stamp(at)}에 확인${isEfl(g) && d.eflSrc ? ` · 제공처 갱신 ${kst(d.eflSrc).date.replace('-', '.')} ${kst(d.eflSrc).time}` : ''}` : '아직 확인하지 못함'}</p></div><div style="display:flex"><button type="button" class="icon" data-refresh aria-label="배당과 부상 정보 새로고침" ${D().busy ? 'disabled' : ''}>${RELOAD}</button><button type="button" class="icon" data-close aria-label="닫기">${CLOSE}</button></div></div>
    <div class="body">${d.injuriesError ? `<p class="note">${d.injuries ? '최신 정보를 받지 못해 이전 정보를 보여줍니다.' : '부상 정보를 받지 못했습니다. 잠시 뒤 새로고침해 주세요.'}</p>` : !hurtReady(g) && d.injuries ? '<p class="note">챔피언십 부상 정보를 받지 못했습니다. 잠시 뒤 새로고침해 주세요.</p>' : at && Date.now() - at > 54e5 ? '<p class="note">1시간 30분 넘게 갱신되지 않은 정보입니다. 최신 소식을 따로 확인하세요.</p>' : ''}${hurtReady(g) ? team(g.home, 'fh') + team(g.away, 'fa') : ''}<p class="xs dim">${!d.rated ? (S.sport === 'baseball' ? '' : '선수 기록을 받지 못해 핵심 선수를 표시하지 못했습니다. ') : isEfl(g) ? '핵심은 빠지기 전 팀 경기의 80% 이상 나왔거나, 절반 넘게 나오면서 골·도움이 팀 3위 안인 선수입니다. ' : S.sport === 'soccer' ? '핵심은 다치기 전까지 절반 넘게 뛴 선수 가운데 거의 전 경기에 나왔거나, 몸값이 팀 5위 안이거나, 골·도움이 팀 3위 안인 선수입니다. ' : '핵심은 평균 득점이 팀 3위 안이거나 평균 30분 이상 뛰는 선수입니다. '}선발 명단은 경기 직전에 바뀔 수 있습니다.</p></div>`;
  box.querySelector('.body').scrollTop = y;
}

// ── 상황 예측 (배당을 쓰지 않는다) ──
const whole = (x) => `${Math.round(x * 100)}%`;
function forecast(g) {
  if (!TABLES[g.league]) return { why: 'league' };
  const d = D(g.sport), t = d.tables?.[g.league];
  if (!t) return { why: d.tables ? 'failed' : 'loading' };
  const tired = [g.home, g.away].map((x, i) => { const prev = Math.max(g.prev?.[i] ?? 0, d.recent?.[x.id]?.[0]?.t ?? 0); return !!prev && Date.parse(etDay(g.start)) - Date.parse(etDay(prev)) <= 864e5; });
  return predict({ g, ...t, tired, hurt: (g.sport !== 'soccer' || g.league === 'EPL') && d.injuries ? [hurtList(g.home, g.sport), hurtList(g.away, g.sport)] : null });
}
const best = (p) => p.indexOf(Math.max(...p));
const outcome = (g, i, n) => (n === 3 && i === 1 ? '무승부' : `${esc((i ? g.away : g.home).name)} 승`);
// 목록 아래 줄: 시작 시각과 예측. 누르면 경기 화면
function strip(g) {
  const f = forecast(g), i = f.p && best(f.p), odds = g.mk[0].sides?.map((s) => s.p), t = kst(g.start);
  const say = f.p ? `<span>예측 <strong>${outcome(g, i, f.p.length)} ${whole(f.p[i])}</strong>${odds && best(odds) !== i ? ' <i class="fresh">배당과 다름</i>' : ''}</span>` : '<span>경기 분석</span>';
  return `<a class="strip" href="#g/${g.sport}/${esc(g.id)}" aria-label="${esc(g.home.name)} 대 ${esc(g.away.name)} 분석 보기"><b>${S.sort === 'p' ? `${t.date.replace('-', '.')} ` : ''}${t.time}</b><span class="lg">${esc(g.league)}</span>${say}${NEXT}</a>`;
}
// 경기 화면 맨 위. 이길 확률이 높은 쪽을 굵게 쓴다. 예측이 없으면 해외 배당으로 보여준다
function hero(g) {
  const f = forecast(g), odds = g.mk[0].sides?.map((s) => s.p), p = f.p ?? odds, n = p?.length, w = p && best(p);
  const rec = (t) => { const m = t.record.match(/^(\d+)-(\d+)(?:-(\d+))?$/); return m ? (m[3] !== undefined ? `${m[1]}승 ${m[2]}무 ${m[3]}패` : `${m[1]}승 ${m[2]}패`) : ''; };
  const block = (side, i) => { const t = g[side]; return `<div class="${side === 'home' ? 'fh' : 'fa'}${i === w ? ' big' : ''}"><h2 class="nm">${long(t.name)}</h2>${p ? `<b class="num">${whole(p[i])}</b>` : ''}<p>${g.neutral ? '중립' : side === 'home' ? '홈' : '원정'}${rec(t) ? `<br>${rec(t)}` : ''}</p></div>`; };
  const other = f.p && odds && best(odds) !== w;
  return `<section class="hero"><h1 hidden>${esc(g.home.name)} 대 ${esc(g.away.name)}</h1>${block('home', 0)}${n === 3 ? `<div${w === 1 ? ' class="big"' : ''}><h2 class="nm">무</h2><b class="num">${whole(p[1])}</b></div>` : '<span></span>'}${block('away', n - 1)}</section>
    <p class="under"><b>${f.p ? '상황 예측' : odds ? '해외 배당 확률' : '확률 없음'}</b><span>${other ? '<i class="fresh">배당과 다름</i> ' : ''}${f.p ? (odds ? `해외 배당은 ${outcome(g, best(odds), n)} ${whole(odds[best(odds)])}` : '배당을 쓰지 않은 예측') : odds ? '이 경기는 상황 예측이 없습니다' : '배당이 아직 없습니다'}</span></p>`;
}
function forecastCard(g) {
  const f = forecast(g), soccer = g.sport === 'soccer', name = [g.home, g.away].map((t) => esc(t.name));
  if (!f.p) {
    const why = { league: '이 대회는 예측하지 않습니다. 서로 다른 리그 팀이 만나거나, 지난 경기로 시험했을 때 예측이 통한다고 확인되지 않은 대회입니다.', early: '시즌 초라 경기 수가 모자라 아직 예측할 수 없습니다.', failed: '시즌 성적을 받지 못해 예측할 수 없습니다. 잠시 뒤 새로고침해 주세요.', loading: '계산하는 중입니다.' }[f.why];
    return `<section class="sec" id="forecast"><h2>상황 예측</h2><p class="s dim">${why}</p></section>`;
  }
  const n = f.p.length, i = best(f.p), odds = g.mk[0].sides?.map((s) => s.p), rec = RECORD[g.sport];
  const one = (x) => x.toFixed(1), who = (m) => m.who.slice(0, 3).map((x) => `${esc(x.name)}${x.sure ? '' : '(불확실)'}`).join(', ') + (m.who.length > 3 ? ` 외 ${m.who.length - 3}명` : '');
  const text = {
    power: ['시즌 전력', soccer ? f.power.map((v, k) => `${name[k]} 경기당 ${one(v[0])}골 넣고 ${one(v[1])}골 내줌`).join('<br>') : f.power.map((v, k) => `${name[k]} 경기당 ${signed(Number(one(v)))}점`).join('<br>')],
    home: ['홈 이점', g.neutral ? '중립 경기장이라 없음' : `${name[0]} 홈 경기`],
    form: ['최근 10경기', f.form.map(([l, w], k) => `${name[k]} ${l ? `${l[0]}승 ${l[1]}패` : '기록 없음'} <span class="dim">(시즌 승률 ${whole(w)})</span>`).join('<br>')],
    tired: ['연속 경기', f.tired[0] || f.tired[1] ? `${name.filter((_, k) => f.tired[k]).join(', ')} 이틀 연속 경기` : '두 팀 모두 하루 이상 휴식'],
    hurt: ['결장 선수', f.miss ? f.miss.map((m, k) => `${name[k]}: ${m.who.length ? who(m) : soccer ? '빠진 주전 없음' : '빠진 주요 득점원 없음'}`).join('<br>') : hasInjuries(g) && !isEfl(g) ? '결장 정보가 없어 반영하지 못함' : '이 리그는 예측에 반영하지 않음'],
  };
  const top = Math.max(0.01, ...f.parts.map((x) => x.gain));
  // 가운데 줄에서 유리한 팀 쪽으로 뻗는 막대
  const bar = (x) => {
    const none = x.key === 'hurt' && !f.miss ? '알 수 없음' : x.gain < 0.005 ? '영향 거의 없음' : '';
    if (none) return `<div class="tilt"><span></span><span class="s dim">${none}</span></div>`;
    const b = `<i style="width:${(x.gain / top * 62).toFixed(0)}%"></i><b>+${Math.max(1, Math.round(x.gain * 100))}%p</b>`;
    return `<div class="tilt">${x.side ? `<span></span><span>${b}</span>` : `<span>${b}</span><span></span>`}</div>`;
  };
  const heads = n === 3 ? [`${name[0]} 승`, '무', `${name[1]} 승`] : name.map((x) => `${x} 승`);
  return `<section class="sec" id="forecast"><h2>어느 쪽으로 기울었나</h2>
    ${n === 3 && i === 1 ? `<p><b>무승부 ${whole(f.p[1])}</b>로 가장 높습니다.</p>` : ''}
    <p class="s dim">해외 배당을 쓰지 않고 팀 상황만으로 계산했습니다. 시즌 전력에는 지난 시즌 성적도 일부 들어갑니다.${f.p[i] < (n === 3 ? 0.45 : 0.55) ? ' 두 팀이 비슷해 어느 쪽도 자신하기 어렵습니다.' : ''}</p>
    <div class="ends"><span class="fh">${name[0]} 쪽</span><span class="fa">${name[1]} 쪽</span></div>
    <ul class="why">${f.parts.map((x) => `<li><h3>${text[x.key][0]}</h3><p class="s dim">${text[x.key][1]}</p>${bar(x)}</li>`).join('')}</ul>
    <table class="odd"><thead><tr><th scope="col"><span hidden>기준</span></th>${heads.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>
      <tr><th scope="row">상황 예측</th>${f.p.map((p, k) => `<td>${k === i ? `<b>${whole(p)}</b>` : whole(p)}</td>`).join('')}</tr>
      ${odds ? `<tr><th scope="row">해외 배당</th>${odds.map((p, k) => `<td>${k === best(odds) ? `<b>${whole(p)}</b>` : whole(p)}</td>`).join('')}</tr>` : ''}</tbody></table>
    <p class="s">${rec}</p>
    <p class="xs dim">${soccer ? '전술, 일정 부담, 감독 교체는' : g.sport === 'baseball' ? '선발 투수와 부상은' : '선수끼리의 상성과 경기 중 변수는'} 계산에 없습니다. ${g.sport === 'basketball' ? '최근 5경기만의 승패와 상대전적은' : '최근 경기 흐름과 상대전적은'} 지난 경기에서 영향이 확인되지 않아 넣지 않았습니다. 경기 전에 결장 소식이 바뀌면 예측도 바뀝니다. 최소 배당은 이 예측이 아니라 해외 배당으로 계산합니다.</p></section>`;
}

// ── 배수 계산 ──
const won = (n) => `${n.toLocaleString('ko-KR')}원`;
function drawBar() {
  const t = totals(slip.items);
  $('bar').hidden = !slip.items.length;
  $('bar').innerHTML = slip.items.length ? `<button type="button" data-slip aria-haspopup="dialog"><span>${t.n}경기 담음</span><span>계산 보기</span><b class="num">${t.n ? `${two(t.mult)}배` : '–'}</b></button>` : '';
}
const verdict = (x) => (x.mine ? (x.mine >= Math.ceil(103 / x.p - 1e-9) / 100 ? '<b class="new">최소 배당 이상</b>' : '<b class="low">최소 배당보다 낮음</b>') : '');
function slipRow(x, n) {
  const gone = x.start <= Date.now(), t = kst(x.start);
  const g = S.data[x.sport]?.games?.find((y) => y.id === x.id);
  return `<li${g ? ` style="${vars(g)}"` : ''}><div class="row"><span class="duo" aria-hidden="true"></span><b>${esc(x.home)} vs ${esc(x.away)}</b><button type="button" class="icon" data-drop="${n}" aria-label="${esc(x.home)} vs ${esc(x.away)} 빼기">${CLOSE}</button></div>
    <div class="row odds"><div><p class="s"><b>${x.kind} ${lineText(x.kind, x.line)} ${x.name}</b></p><p class="xs dim">${t.date.replace('-', '.')} ${t.time}<br>${x.est ? '해외 환산' : '해외'} ${x.odds.toFixed(2)} · 최소 ${(Math.ceil(103 / x.p - 1e-9) / 100).toFixed(2)}</p></div>
    ${gone ? '' : `<label class="xs dim">베트맨 배당<input data-odds="${n}" inputmode="decimal" autocomplete="off" value="${x.mine ?? ''}" placeholder="${x.odds.toFixed(2)}"></label>`}</div>
    ${gone ? '<p class="xs low">이미 시작한 경기라 계산에서 뺐습니다.</p>' : `<p class="xs" data-verdict="${n}">${verdict(x)}</p>`}</li>`;
}
function drawTotals() {
  const t = totals(slip.items), stake = Math.min(slip.stake, STAKE_MAX);
  $('sum').innerHTML = `<div class="row"><span>합계 배수</span><b class="mult">${t.n ? `${two(t.mult)}배` : '–'}</b></div>
    <div class="row"><span>${won(stake)}을 걸어 모두 맞히면</span><b>${t.n ? won(payout(stake, t.mult)) : '–'}</b></div>
    <div class="row s dim"><span>모두 맞을 확률</span><span>${t.n ? (t.p < 0.001 ? '0.1% 미만' : pct(t.p)) : '–'}</span></div>
    <div class="row s dim"><span>살 만한 최소 배수</span><span>${t.n ? `${two(Math.ceil(t.need * 100 - 1e-9) / 100)}배` : '–'}</span></div>
    <p class="xs dim">${t.mine === t.n ? '넣으신 베트맨 배당으로 계산했습니다.' : t.mine ? '베트맨 배당을 넣지 않은 경기는 해외 배당으로 계산했습니다.' : '지금은 해외 배당 기준입니다. 베트맨 배당을 넣으면 실제 배수가 나옵니다.'} 세금 전이며, 실제 금액은 조금 다를 수 있습니다.${t.n === 1 ? ' 한 경기만 사는 것은 한경기구매 대상일 때만 됩니다.' : ''}</p>`;
}
function drawSlip() {
  const box = $('slip'), y = box.querySelector('.body')?.scrollTop ?? 0;
  if (!slip.items.length) { if (box.open) box.close(); return; }
  box.innerHTML = `<div class="row top"><div><h2 id="slip-title">배수 계산</h2><p class="xs dim">${slip.items.length}경기 · 최대 ${MAX}경기</p></div><div style="display:flex;align-items:center"><button type="button" class="link" data-clear>모두 빼기</button><button type="button" class="icon" data-close aria-label="닫기">${CLOSE}</button></div></div>
    <div class="body"><ul>${slip.items.map(slipRow).join('')}</ul>
    <div class="row odds"><label for="stake">걸 금액 <span class="xs dim">최대 10만 원</span></label><input id="stake" inputmode="numeric" autocomplete="off" value="${slip.stake.toLocaleString('ko-KR')}"></div></div>
    <div id="sum" aria-live="polite"></div>`;
  drawTotals();
  box.querySelector('.body').scrollTop = y;
}
function changeSlip(items) { slip.items = items; save(slip); drawBar(); }

// ── 앱으로 설치 ──
const DEV = device(navigator.userAgent, navigator.maxTouchPoints), standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let prompt = null, os = DEV.os === 'android' ? 'android' : 'ios'; // prompt: 안드로이드·PC 크롬이 주는 설치 창
const later = { get: () => { try { return Date.now() - localStorage.getItem('install-later') < 2592e6; } catch { return false; } }, set: () => { try { localStorage.setItem('install-later', Date.now()); } catch { /* 이번 화면에서만 닫힌다 */ } later.now = true; } };
function installCard() {
  if (standalone() || later.now || later.get() || (DEV.os === 'pc' && !prompt)) return '';
  return `<section class="install"><img src="icon-192.png" alt="" width="48" height="48"><p><b>앱으로 설치하기</b><br><span class="s">홈 화면에서 바로 열립니다</span></p><button type="button" class="go" ${prompt ? 'data-install' : 'data-guide aria-haspopup="dialog"'}>${prompt ? '설치' : '방법 보기'}</button><button type="button" class="icon" data-later aria-label="설치 안내 닫기">${CLOSE}</button></section>`;
}
function drawGuide() {
  const away = DEV.away && !standalone(), name = DEV.os === 'ios' ? 'Safari로' : 'Chrome으로';
  $('guide').innerHTML = `<div class="row top"><h2 id="guide-title">앱처럼 쓰는 방법</h2><button type="button" class="icon" data-close aria-label="닫기">${CLOSE}</button></div>
    <div class="body"><p class="pad0">스토어에서 받지 않아도 홈 화면에 추가하면 앱처럼 쓸 수 있습니다.</p>
    ${away ? `<p class="pad0"><a class="btn" href="${esc(outside(location.href, DEV))}">${name} 열기</a></p>` : ''}
    <div class="two" role="group" aria-label="휴대폰 종류">${[['ios', '아이폰'], ['android', '갤럭시']].map(([k, t]) => `<button type="button" data-os="${k}" aria-pressed="${k === os}">${t}</button>`).join('')}</div>
    <ol>${STEPS[os].map(([t, x], i) => `<li><b class="num">${i + 1}</b><div><h3>${t}</h3><p class="s dim">${x}</p></div></li>`).join('')}</ol>
    ${prompt ? '<p class="pad0"><button type="button" class="btn" data-install>앱 설치</button></p>' : ''}</div>`;
}
async function install() {
  const p = prompt;
  if (!p) return;
  prompt = null; // 설치 창은 한 번만 쓸 수 있다
  await p.prompt();
  await p.userChoice;
  if ($('guide').open) $('guide').close();
  if (!location.hash.slice(1)) render(true);
}
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); prompt = e; if ($('guide').open) drawGuide(); else if (!location.hash.slice(1)) render(true); });
addEventListener('appinstalled', () => { prompt = null; later.set(); if ($('guide').open) $('guide').close(); if (!location.hash.slice(1)) render(true); say('설치했습니다. 홈 화면의 ‘토토의 신’으로 여세요.'); });

// ── 실시간 점수 ──
const SCORE = 3; // 위쪽 '점수' 탭
const playing = () => (D().live ?? []).filter((g) => g.state === 'in').length;
function kinds() {
  const n = playing(), items = [SPORTS[S.sport].draw ? '승무패' : '승패', '핸디캡', '언더오버', `점수${n ? ` <i class="cnt" aria-label="${n}경기 진행 중">${n}</i>` : ''}`];
  return `<div class="seg" role="group" aria-label="보기">${items.map((t, i) => `<button type="button" data-kind="${i}" aria-pressed="${i === S.kind}">${t}</button>`).join('')}</div>`;
}
function scoreCard(g) {
  const side = (k, cls) => `<div class="${cls}"><b class="nm">${long(g[k].name)}</b></div>`;
  const n = g.parts ? Math.max(g.parts[0].length, g.parts[1].length, g.sport === 'baseball' ? 9 : 4) : 0, label = (i) => (g.sport === 'baseball' ? i + 1 : i < 4 ? `${i + 1}쿼터` : '연장');
  const fresh = Date.now() - (g.scored ?? 0) < 9e4;
  return `<article class="game" style="${vars(g)}"><div class="strip"><b>${g.clock}</b><span class="lg">${esc(g.league)}</span><span>${fresh ? '<i class="fresh">방금 득점</i> ' : ''}${g.pens ? `승부차기 ${g.pens[0]}:${g.pens[1]} ` : ''}${kst(g.start).time} 시작</span></div>
    <div class="score">${side('home', 'fh')}<b class="num">${g.score ? `${g.score[0]} : ${g.score[1]}` : '–'}</b>${side('away', 'fa')}</div>
    ${g.goals.length ? `<ul class="goals">${g.goals.map((x) => `<li class="${x.side ? 'a' : ''}"><b>${esc(x.at)}분</b> ${esc(x.name)}${x.note ? ` <span class="dim">${x.note}</span>` : ''}</li>`).join('')}</ul>` : ''}
    ${n ? `<div class="parts"><table><thead><tr><th scope="col"><span hidden>팀</span></th>${Array.from({ length: n }, (_, i) => `<th scope="col">${label(i)}</th>`).join('')}</tr></thead><tbody>${['home', 'away'].map((k, j) => `<tr><th scope="row">${esc(g[k].name)}</th>${Array.from({ length: n }, (_, i) => `<td>${esc(g.parts[j][i] ?? '–')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''}</article>`;
}
function viewScores() {
  const d = D(), cfg = SPORTS[S.sport], all = (d.live ?? []).filter((g) => g.state !== 'pre'), names = [...new Set(all.map((g) => g.league))];
  if (!names.includes(S.league)) S.league = '';
  frame(false);
  $('head').innerHTML = `<div class="row"><div><h1>${cfg.name} 점수</h1><p class="s dim">토토의 신 · ${d.liveAt ? `${kst(d.liveAt).time}에 확인${running(d.live) ? ', 30초마다 갱신' : ''}` : '불러오는 중'}</p></div><div class="acts"><button type="button" class="icon" data-refresh aria-label="점수 새로고침" ${d.busy ? 'disabled' : ''}>${RELOAD}</button></div></div>${kinds()}`;
  drawNav();
  const rows = S.league ? all.filter((g) => g.league === S.league) : all, now = rows.filter((g) => g.state === 'in'), past = rows.filter((g) => g.state === 'post').reverse();
  const next = (d.live ?? []).find((g) => g.state === 'pre' && g.start > Date.now()) ?? upcoming()[0];
  let html = d.liveError ? `<div class="note pad">${d.live ? '최신 점수를 받지 못해 이전 점수를 보여줍니다.' : navigator.onLine ? '점수를 받지 못했습니다. 잠시 뒤 새로고침해 주세요.' : '인터넷에 연결되어 있지 않습니다.'}</div>` : '', shown = '';
  if (names.length > 1) html += `<div class="row tools"><span></span><select id="league" aria-label="리그"><option value="">전체 리그</option>${names.map((n) => `<option ${n === S.league ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div>`;
  if (!d.live) html += d.liveError ? '' : '<p class="msg">점수를 불러오는 중입니다.</p>';
  else {
    html += now.length ? `<h2 class="day">지금 ${now.length}경기 중</h2>${now.map(scoreCard).join('')}` : `<p class="msg">지금 진행 중인 경기가 없습니다.${next ? `<br>다음 경기는 ${esc(when(next))} ${esc(next.home.name)} vs ${esc(next.away.name)}입니다.` : ''}</p>`;
    html += past.map((g) => { const x = day(g.start), head = x !== shown ? `<h2 class="day">끝난 경기 <span>${x} ${weekday(g.start)}</span></h2>` : ''; shown = x; return head + scoreCard(g); }).join('');
    if (S.sport === 'soccer' && past.length) html += '<p class="xs dim pad">연장까지 간 경기의 점수에는 연장 득점이 들어 있습니다. 베트맨 승무패는 90분 결과로 정해집니다.</p>';
  }
  $('main').innerHTML = `${html}<footer class="foot"></footer>`;
}
// 점수를 받는다. 경기 중이면 30초마다, 아니면 배당과 함께 5분마다
async function pollLive(force = false) {
  const sport = S.sport, d = D();
  if (d.liveBusy || (!force && (document.hidden || !running(d.live)))) return;
  d.liveBusy = true;
  const list = await loadLive(sport).catch(() => null);
  d.liveBusy = false;
  const before = playing();
  if (list) {
    const old = new Map((d.live ?? []).map((g) => [g.id, g]));
    for (const g of list) { const o = old.get(g.id); g.scored = sport !== 'basketball' && o?.score && g.score && g.score[0] + g.score[1] > o.score[0] + o.score[1] ? Date.now() : o?.scored; }
    Object.assign(d, { live: list, liveAt: Date.now(), liveError: false });
  } else d.liveError = true;
  if (sport !== S.sport) return;
  const game = location.hash.slice(1), choosing = document.activeElement?.id === 'league';
  if (document.querySelector('dialog[open]')) return; // 열어 둔 창을 닫으면 그때 다시 그린다
  if (game ? !upcoming().some((g) => location.hash.endsWith(`/${g.id}`)) : !S.best && !choosing && (S.kind === SCORE || playing() !== before)) {
    const on = document.activeElement?.closest('[data-kind],[data-sport]')?.dataset, key = on && (on.kind ? 'kind' : 'sport');
    render(true);
    if (key) document.querySelector(`[data-${key}="${on[key]}"]`)?.focus({ preventScroll: true });
  }
}
const drawNav = () => { $('nav').innerHTML = `<button type="button" data-best aria-pressed="${S.best}">추천</button>${Object.entries(SPORTS).map(([k, v]) => `<button type="button" data-sport="${k}" aria-pressed="${!S.best && k === S.sport}">${v.name}</button>`).join('')}`; };

// ── 추천 픽 ──
const PART = { power: '시즌 전력', home: '홈 경기', form: '최근 10경기', tired: '상대가 이틀 연속 경기', hurt: '상대 결장' }, RISK = { ...PART, home: '원정 경기', tired: '이틀 연속 경기', hurt: '결장 선수' };
const recommend = () => { const list = (D(S.group).games ?? []).map((g) => ({ g, f: forecast(g) })), now = Date.now(); return { ...bestPicks(list, now), risky: upsets(list, now), draws: drawPicks(list, now) }; };
function upsetWhy({ g, i, q, why }) {
  const me = esc((i ? g.away : g.home).name), fav = esc((i ? g.home : g.away).name);
  return why.map((k) => (k === 'tired' ? `정배 ${fav}: 이틀 연속 경기 · ${me}: 쉬고 나옴` : `상황 예측은 ${me} ${whole(q)}로 역배 쪽`)).join('<br>');
}
const drawWhy = ({ g, win }) => `이길 확률 ${esc(g.home.name)} ${whole(win[0])}, ${esc(g.away.name)} ${whole(win[1])}`;
function bestCard(x, n) {
  const { g, i } = x, m = g.mk[0], tie = !!x.win, away = i > 0, list = (l, name) => l.map((k) => name[k]).join(', ');
  return `<article class="game rec" style="${vars(g)}"><a class="strip" href="#g/${g.sport}/${esc(g.id)}" aria-label="${esc(g.home.name)} 대 ${esc(g.away.name)} 분석 보기"><b>${x.why ? '역배' : tie ? '무' : `${n + 1}위`}</b><span class="lg">${esc(when(g))} ${esc(g.league)}</span><span>분석 보기</span>${NEXT}</a>
    <div class="cells one"><button ${pickAttr(g, 0, m.line, i)} class="top"><span class="who ${tie ? '' : away ? 'fa' : 'fh'}"><b class="nm">${outcome(g, i, m.sides.length)}</b><span class="s dim">${tie ? `${esc(g.home.name)} vs ${esc(g.away.name)}` : `${away ? '원정' : '홈'} · 상대 ${esc((away ? g.home : g.away).name)}`}</span><span class="xs dim">${x.need.toFixed(2)}배부터 · 해외 ${x.odds.toFixed(2)}</span></span><b class="num">${whole(x.p)}</b>${picked(g, 0, m.line, i) ? IN : ''}</button></div>
    <p class="s dim pad why1">${x.why ? upsetWhy(x) : tie ? drawWhy(x) : `상황 예측 ${whole(x.q)}${x.good.length ? ` · 유리: ${list(x.good, PART)}` : ''}${x.bad.length ? `<br>불리: ${list(x.bad, RISK)}` : ''}`}</p></article>`;
}
const span = (h) => (h === 24 ? '24시간 안에 시작' : `${h / 24}일 안에 시작`);
// 추천은 종목마다 따로 뽑는다. 농구는 역배 후보, 축구는 무승부가 함께 나온다
const WHY = {
  basketball: () => `<section class="sec"><h2>역배는 언제 났나</h2><p class="s">배당이 남아 있는 지난 NBA 5,541경기에 30가지 상황을 대 봤습니다. 기간을 나눠 확인해도 배당 예상보다 역배가 더 나서 쓸 만했던 것은 두 가지뿐이었습니다.</p>
    <table class="odd sets when"><thead><tr><th scope="col">상황</th><th scope="col">배당 예상</th><th scope="col">실제 역배</th></tr></thead><tbody><tr><th scope="row">정배만 이틀 연속 경기</th><td>39%</td><td>41%<br><span class="xs dim">409번 중 169번</span></td></tr><tr><th scope="row">상황 예측이 역배 쪽</th><td>43%</td><td>51%<br><span class="xs dim">98번 중 50번</span></td></tr></tbody></table>
    <p class="s">차이가 크지 않아 우연일 수도 있습니다. 두 번째는 최근 두 시즌으로만 시험했고, 예측을 만들 때 쓴 경기가 섞여 있어 실제보다 좋게 나왔을 수 있습니다.</p>
    <p class="s">정배의 연패, 역배의 연승, 최근 5경기, 상대전적은 배당에 이미 들어 있어 역배를 더 잘 맞히지 못했습니다.</p></section>`,
  soccer: () => `<section class="sec"><h2>무승부는 어떻게 고르나</h2><p class="s">해외 배당의 무승부 확률이 ${whole(DRAW.floor)} 이상인 경기를 확률이 높은 순서로 ${DRAW.top}경기까지 보여줍니다. 두 팀 힘이 비슷한 경기가 주로 나옵니다.</p>
    <table class="odd sets when"><thead><tr><th scope="col">지난 축구 8개 리그</th><th scope="col">경기</th><th scope="col">무승부</th></tr></thead><tbody><tr><th scope="row">전체</th><td>19,408</td><td>25%</td></tr><tr><th scope="row">이 기준에 든 경기</th><td>4,068</td><td>30%</td></tr></tbody></table>
    <p class="s"><b>평균보다 잘 맞지만 열 번 중 일곱 번은 빗나갑니다.</b> 모두 해외 배당으로 샀다면 약 6% 손해였습니다. 최근 무승부가 많은 팀을 골라도 더 맞지는 않았습니다.</p>
    <p class="s">축구 역배는 통하는 상황을 찾지 못해 후보를 내지 않습니다.</p></section>`,
  baseball: () => '',
};
const TESTED = {
  basketball: '같은 기준을 지난 경기에 대 보니 NBA 509경기 중 388경기(76%)가 맞았습니다. 확률이 높으면 배당이 낮아서, 모두 해외 배당으로 샀다면 약 1% 손해였습니다.',
  soccer: '같은 기준을 지난 경기에 대 보니 축구 8개 리그 4,407경기 중 3,160경기(72%)가 맞았습니다. 확률이 높으면 배당이 낮아서, 모두 해외 배당으로 샀다면 약 2% 손해였습니다.',
  baseball: '야구는 지난 배당이 없어 이 기준을 시험하지 못했습니다.',
};
function viewBest() {
  const tabs = Object.keys(SPORTS).filter((k) => k !== 'baseball' || D(k).games?.length); // 야구는 경기가 있을 때만
  if (!tabs.includes(S.group)) S.group = tabs[0];
  const k = S.group, d = D(k), wait = (!d.games && !d.error) || (d.games?.length && !d.tables);
  frame(false);
  $('head').innerHTML = `<div class="row"><div><h1>추천 픽</h1><p class="s dim">토토의 신 · ${d.at ? `배당 ${kst(d.at).time} 기준` : '해외 배당 기준'}</p></div><div class="acts"><button type="button" class="icon" data-refresh aria-label="배당과 부상 정보 새로고침" ${tabs.some((x) => D(x).busy) ? 'disabled' : ''}>${RELOAD}</button></div></div>
    <div class="seg" role="group" aria-label="종목">${tabs.map((x) => `<button type="button" data-group="${x}" aria-pressed="${x === k}">${SPORTS[x].name}</button>`).join('')}</div>`;
  drawNav();
  let html = d.error ? `<div class="note pad">${navigator.onLine ? `${SPORTS[k].name} 배당을 새로 받지 못했습니다. 잠시 뒤 새로고침해 주세요.` : '인터넷에 연결되어 있지 않습니다.'}</div>` : '';
  if (wait) html += `<p class="msg">${SPORTS[k].name} 경기를 모아 계산하는 중입니다.</p>`;
  else {
    const { hours, picks, risky, draws } = recommend(), sets = combos(picks);
    const part = (name, l, when, tip, none) => `<h2 class="day">${name}${l.length ? ` ${l.length}경기 <span>${when}</span>` : ''}</h2><p class="s dim pad${l.length ? ' tip' : ''}">${l.length ? tip : none}</p>${l.map(bestCard).join('')}`;
    if (k === 'basketball') html += part('역배 후보', risky, span(24), '지난 경기에서 역배가 조금 더 나왔던 상황입니다. 그래도 빗나가는 때가 더 많습니다.', '지금은 역배가 더 나왔던 상황에 맞는 경기가 없습니다.');
    if (k === 'soccer') html += part('무승부 추천', draws.picks, span(draws.hours), '무승부가 평균보다 자주 나온 기준에 맞는 경기입니다. 그래도 열 번 중 일곱 번은 빗나갑니다.', `닷새 안에 무승부 확률이 ${whole(DRAW.floor)} 이상인 경기가 없습니다.`);
    html += part('정배 추천', picks, span(hours), `확률이 ${whole(FLOOR)} 이상이고 예측도 같은 팀을 고른 경기입니다.`, `닷새 안에 확률이 ${whole(FLOOR)} 이상이고 예측도 같은 팀을 고른 경기가 없습니다.`);
    if (sets.length) html += `<section class="sec"><h2>정배를 위에서부터 함께 고르면</h2><p class="s dim">경기를 더할수록 배수는 커지지만 모두 맞을 확률은 빠르게 떨어집니다.</p><table class="odd sets"><thead><tr><th scope="col">경기</th><th scope="col">모두 맞을 확률</th><th scope="col">해외 배수</th><th scope="col"><span hidden>담기</span></th></tr></thead><tbody>${sets.map((x) => `<tr><th scope="row">${x.n}경기</th><td>${whole(x.p)}</td><td>${two(x.mult)}배</td><td><button type="button" data-set="${x.n}" aria-label="위에서부터 ${x.n}경기 담기">담기</button></td></tr>`).join('')}</tbody></table></section>`;
  }
  html += `${WHY[k]()}<section class="sec"><h2>정배는 어떻게 고르나</h2><p class="s">해외 배당 확률이 ${whole(FLOOR)} 이상이고, 배당을 쓰지 않는 상황 예측도 같은 팀을 고른 경기만 확률이 높은 순서로 5경기까지 보여줍니다.${k === 'basketball' ? ' 역배 신호가 있는 경기는 뺍니다.' : ''}</p>
    <p class="s">${TESTED[k]}</p>
    <p class="s"><b>많이 맞는 것과 돈을 버는 것은 다릅니다.</b> 베트맨 배당이 카드에 적힌 배수보다 낮으면 사지 않는 편이 낫습니다.</p>
    <p class="xs dim">베트맨에서 팔지 않는 경기가 섞여 있을 수 있습니다. 결과를 보장하지 않습니다. 만 19세 미만은 스포츠토토를 살 수 없습니다.</p></section>`;
  $('main').innerHTML = html;
}

function viewList(games) {
  const cfg = SPORTS[S.sport], d = D(), names = [...new Set(games.map((g) => g.league))];
  if (!names.includes(S.league)) S.league = '';
  const seg = (name, items, cur, label) => `<div class="seg" role="group" aria-label="${label}">${items.map(([v, t]) => `<button type="button" data-${name}="${v}" aria-pressed="${v === cur}">${t}</button>`).join('')}</div>`;
  frame(false);
  $('head').innerHTML = `<div class="row"><div><h1>${cfg.name}${games.length ? ` ${games.length}경기` : ''}</h1><p class="s dim">토토의 신 · ${d.games ? `배당 ${kst(d.at).time} 기준` : '해외 배당 기준'}</p></div><div class="acts"><a class="link" href="${BETMAN}" target="_blank" rel="noopener">베트맨 열기</a><button type="button" class="icon" data-refresh aria-label="배당과 부상 정보 새로고침" ${D().busy ? 'disabled' : ''}>${RELOAD}</button></div></div>
    ${kinds()}`;
  drawNav();

  let rows = S.league ? games.filter((g) => g.league === S.league) : games;
  if (S.sort === 'p') rows = [...rows].sort((a, b) => top(b) - top(a));
  let html = installCard();
  if (d.error) html += `<div class="note pad">${navigator.onLine ? '해외 배당을 주는 곳에서 응답이 없습니다. 잠시 뒤 다시 시도하세요.' : '인터넷에 연결되어 있지 않습니다. 연결한 뒤 다시 시도하세요.'}</div><button type="button" class="btn" id="reload">다시 불러오기</button>`;
  else if (!d.games) html += '<p class="msg">경기를 불러오는 중입니다.</p>';
  else if (!rows.length) html += `<p class="msg">앞으로 닷새 안에 해외 배당이 나온 ${cfg.only} 경기가 없습니다.${S.sport === 'baseball' ? ' MLB 시즌이 시작되면 여기에 나옵니다.' : ''}</p>`;
  if (games.length) html += `<div class="row tools">${seg('sort', [['time', '시간순'], ['p', '확률 높은순']], S.sort, '정렬')}${names.length > 1 ? `<select id="league" aria-label="리그"><option value="">전체 리그</option>${names.map((n) => `<option ${n === S.league ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>` : ''}</div>`;
  if (rows.length) html += `<p class="s dim help">베트맨 배당이 적힌 배수 이상이면 살 만합니다. 칸을 누르면 담깁니다.${S.kind ? (S.sport === 'baseball' ? ' 베트맨 기준점이 같을 때만 비교하세요.' : ' 베트맨 기준점이 다르면 경기 분석에서 기준점별 표를 보세요.') : ''}<br><span class="five key"><i class="w"></i></span>승 ${cfg.draw ? '<span class="five key"><i class="d"></i></span>무 ' : ''}<span class="five key"><i class="l"></i></span>패, 최근 5경기이고 맨 왼쪽이 최신입니다.</p>`;
  let shown = '';
  html += rows.map((g) => {
    const today = day(g.start), head = S.sort === 'time' && today !== shown ? `<h2 class="day">${weekday(g.start)}, ${rows.filter((x) => day(x.start) === today).length}경기 <span>${today}</span></h2>` : '';
    shown = today;
    return `${head}<article class="game" style="${vars(g)}">${strip(g)}${cells(g, S.kind)}${hurtButton(g)}</article>`;
  }).join('');
  html += `<footer class="foot">${standalone() ? '' : '<button type="button" class="link" data-guide aria-haspopup="dialog">앱처럼 쓰는 방법</button>'}<p class="xs dim">베트맨과 관계없는 개인용 앱이며 결과를 보장하지 않습니다. 만 19세 미만은 스포츠토토를 살 수 없습니다.</p></footer>`;
  $('main').innerHTML = html;
}

// 폰에서는 공유 창(카카오톡 등)을 열고, 안 되는 브라우저에서는 주소를 복사한다
async function share() {
  const m = location.hash.match(/^#g\/(\w+)\/(.+)$/), g = m && (D().games ?? []).find((x) => x.id === m[2]);
  const url = location.origin + location.pathname + (g ? location.hash : ''), title = g ? `${g.home.name} vs ${g.away.name} 분석` : '토토의 신';
  if (navigator.share) { try { await navigator.share({ title, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  let text = '주소를 복사했습니다. 친구에게 붙여 넣어 보내세요.';
  try { await navigator.clipboard.writeText(url); } catch { text = `이 주소를 보내세요: ${url}`; }
  say(text);
}
function say(text) {
  $('toast').textContent = text;
  clearTimeout(say.t); say.t = setTimeout(() => { $('toast').textContent = ''; }, 6000);
}

// 상대전적과 최근 10경기는 경기 화면을 열 때 받는다
function detail(g) {
  if (S.detail[g.id]) return;
  S.detail[g.id] = { busy: true, at: Date.now() };
  loadDetail(g).then((r) => { S.detail[g.id] = { ...r, at: Date.now() }; if (location.hash.endsWith(`/${g.id}`)) render(true); });
}
function h2hCard(g) {
  const d = S.detail[g.id], l = d?.h2h, n = (k) => l.filter((x) => x.r === k).length, home = esc(g.home.name), away = esc(g.away.name);
  const date = (t) => `${String(new Date(t + 324e5).getUTCFullYear()).slice(2)}.${kst(t).date.replace('-', '.')}`;
  const body = !d || d.busy ? '<p class="s dim">불러오는 중입니다.</p>' : !l ? '<p class="s dim">상대전적을 받지 못했습니다. 잠시 뒤 새로고침해 주세요.</p>' : !l.length ? `<p class="s dim">${g.sport === 'soccer' ? '최근 맞대결 기록이 없습니다.' : '이번 시즌과 지난 시즌에 맞붙은 적이 없습니다.'}</p>`
    : `<p><b>${home} ${n('승')}승 ${g.sport === 'soccer' ? `${n('무')}무 ` : ''}${n('패')}패</b> <span class="s dim">최근 ${l.length}번${g.sport === 'soccer' ? '' : ' (이번·지난 시즌)'}</span></p>${g.start - l.at(-1).t > 3 * 3.156e10 ? '<p class="s">3년 넘은 경기가 섞여 있습니다. 그때와 선수 구성이 많이 다릅니다.</p>' : ''}
    <table class="last met"><tbody>${l.map((x) => `<tr><td class="dim">${date(x.t)}</td><td>${x.home ? home : away} <span class="dim">홈</span></td><td>${x.me}:${x.op}${x.extra && g.sport === 'soccer' ? ' <span class="xs dim">연장</span>' : ''}</td><td>${chip(x.r)}</td></tr>`).join('')}</tbody></table>
    <p class="xs dim">점수와 승패는 ${home} 기준입니다. 지난 경기로 시험해 보니 상대전적은 다음 결과를 맞히는 데 도움이 되지 않아 상황 예측에는 넣지 않았습니다.</p>`;
  return `<section class="sec" id="h2h"><h2>상대전적</h2>${body}</section>`;
}

function info(g) {
  const pair = (f) => `<td>${f(g.home)}</td><td>${f(g.away)}</td>`;
  if (g.sport === 'soccer') {
    const wdl = (t) => { const m = t.record.match(/^(\d+)-(\d+)-(\d+)$/); return m ? `${m[1]}승 ${m[2]}무 ${m[3]}패` : '–'; };
    return [['시즌 성적', pair(wdl)]];
  }
  const d = S.detail[g.id];
  const form = (f) => [d?.home, d?.away].map((x) => `<td>${!d || d.busy ? '불러오는 중' : x ? f(x) : '받지 못함'}</td>`).join('');
  return [
    ['시즌 성적', pair((t) => esc(t.record || '–'))],
    ['최근 10경기', form((f) => (f.n ? `${f.wins}승 ${f.n - f.wins}패<br><span class="dim">평균 ${signed(Number(f.diff.toFixed(1)))}점</span>` : '기록 없음'))],
    ['휴식', form((f) => (f.rest === null ? '첫 경기' : f.rest <= 0 ? '<b>이틀 연속 경기</b>' : `${f.rest}일 휴식`))],
  ];
}

// 경기 화면에서는 아래 종목 단추를 숨긴다. 조금 내리면 위쪽에 두 팀 이름이 나온다
function frame(game, style = '') { document.body.className = game ? `one${$('main').scrollTop > 90 && document.body.classList.contains('past') ? ' past' : ''}` : ''; document.body.style.cssText = style; $('nav').hidden = game; }
function viewGame(games, id) {
  const g = games.find((x) => x.id === id);
  frame(true, g ? vars(g) : '');
  $('head').innerHTML = `<a class="icon" href="#" aria-label="경기 목록으로">${BACK}</a>${g ? `<p class="names"><span>${esc(g.league)} · ${esc(when(g))}</span><b aria-hidden="true">${esc(g.home.name)} vs ${esc(g.away.name)}</b></p><button type="button" class="icon" data-share aria-label="이 경기 공유하기">${SHARE}</button>` : ''}`;
  const started = !g && D().live?.find((x) => x.id === id); // 이미 시작한 경기는 점수를 보여준다
  if (started) { $('main').innerHTML = scoreCard(started); return; }
  if (!g) { $('main').innerHTML = `<p class="msg">${D().games || D().error ? '이미 시작했거나 목록에서 빠진 경기입니다.' : '경기를 불러오는 중입니다.'}</p>`; return; }
  detail(g);
  const markets = g.mk.map((m, mi) => `<div class="mk"><h3 class="pad">${m.kind} <span class="dim">${m.line === null ? '' : m.kind === '핸디캡' ? `${esc(g.home.name)} ${signed(m.line)}` : `기준점 ${m.line}`}</span></h3>${sides(g, mi)}
    ${ladder(g, mi, m.ladder, m.names, '베트맨 기준점이 다를 때')}${ladder(g, mi, m.half, ['승', '패'], '무승부 없는 핸디캡')}</div>`).join('');
  const b = g.book, was = b.open?.ml?.p[0], now = b.ml?.p[0], diff = now - was;
  $('main').innerHTML = `${hero(g)}${hurtButton(g, true) || '<p class="s dim pad">이 리그는 결장·부상 정보를 제공하는 곳이 없습니다.</p>'}
    ${forecastCard(g)}
    <section class="wide" id="odds"><h2 class="pad">이 배당부터 살 만해요</h2><p class="s dim pad">큰 숫자가 살 만한 최소 배당입니다. 누르면 담깁니다. 베트맨은 홈팀 기준이라 ${iga(g.away.name)} 이기는 쪽은 ‘패’를 고르면 됩니다.</p>${markets}</section>
    <section class="wide"><h2 class="pad">최근 5경기</h2>${fiveTable(g.home, 'fh')}${fiveTable(g.away, 'fa')}</section>
    ${h2hCard(g)}
    <section class="sec"><h2>참고 정보</h2><table class="cmp"><thead><tr><th scope="col"><span hidden>항목</span></th><th scope="col">${esc(g.home.name)}</th><th scope="col">${esc(g.away.name)}</th></tr></thead><tbody>${info(g).map(([t, c]) => `<tr><th scope="row">${t}</th>${c}</tr>`).join('')}</tbody></table>
    ${Number.isFinite(diff) ? `<p class="s"><b>해외 배당 흐름</b><br>${esc(g.home.name)} 승리 확률이 처음 ${pct(was)}에서 지금 ${pct(now)}로 ${Math.abs(diff) < 0.005 ? '거의 그대로입니다.' : diff > 0 ? '올랐습니다.' : '내렸습니다.'}</p>` : ''}
    <p class="xs dim">확률은 ${esc(b.name)} 배당에서 수수료를 뺀 값입니다.${g.sport === 'soccer' ? ' 핸디캡은 승무패와 언더오버 배당에 맞춘 예상 득점으로 환산했습니다.' : ''} 최근 성적과 결장 정보는 이 확률에 따로 더하지 않습니다.</p></section>`;
}

function render(keep = false) {
  const main = $('main'), y = main.scrollTop, m = location.hash.match(/^#g\/(\w+)\/(.+)$/);
  if (m && SPORTS[m[1]] && m[1] !== S.sport) S.sport = m[1];
  const games = upcoming();
  if (m) viewGame(games, m[2]); else if (S.best) viewBest(); else if (S.kind === SCORE) viewScores(); else viewList(games);
  drawBar();
  if (keep) main.scrollTop = y;
}
// 새 부상 명단을 반영하고, 화면에 있는 팀에서 바뀐 점을 알린다. 달라진 게 있으면 true
function applyInjuries(sport, d, r) {
  if (r.at < d.injuriesAt || r.eflAt < d.eflAt) return false; // 늦게 도착한 옛 파일은 버린다
  const names = new Map((d.games ?? []).flatMap((g) => [g.home, g.away]).map((t) => [t.id, t.name]));
  const changes = d.injuries ? diffInjuries(d.injuries, r.teams).filter((c) => names.has(c.team) && (sport !== 'soccer' || d.injuries[c.team])) : [];
  for (const c of changes) d.fresh[c.team] = [...(d.fresh[c.team] ?? []), c.text].slice(-8);
  Object.assign(d, { injuries: r.teams, injuriesAt: r.at, eflAt: r.eflAt, eflSrc: r.eflSrc, rated: r.rated, injuriesError: false });
  if (changes.length && sport === S.sport) say(`부상 정보가 바뀌었습니다. ${names.get(changes[0].team)}: ${changes[0].text}${changes.length > 1 ? ` 외 ${changes.length - 1}건` : ''}`);
  return changes.length > 0;
}
// 시작이 가까운 경기의 선발 명단을 받는다. 아직이면 4분 뒤에, 나온 뒤에는 바뀔 수 있어 15분 뒤에 다시 본다
async function pollSquads() {
  const d = D(), now = Date.now();
  if (S.sport !== 'soccer' || document.hidden || !d.games) return;
  const due = d.games.filter((g) => LINEUP[g.league] && g.start > now && g.start - now < WINDOW && now - (d.squads[g.id]?.at ?? 0) > (d.squads[g.id]?.data ? 9e5 : 24e4));
  if (!due.length) return;
  for (const g of due) d.squads[g.id] = { ...d.squads[g.id], at: now };
  let got = false;
  const work = async () => { for (let g; (g = due.shift());) { const data = await loadSquad(g).catch(() => null); if (data) { d.squads[g.id].data = data; got = true; } } };
  await Promise.all([work(), work(), work()]);
  if (!got || S.sport !== 'soccer') return;
  if ($('hurt').open) drawHurt(); else if (!document.querySelector('dialog[open]') && document.activeElement?.id !== 'league') render(true);
}
// EPL 부상 파일은 작아서 1분마다 따로 확인한다. NBA는 자료가 커서 배당과 함께 5분마다 받는다.
async function pollInjuries() {
  const sport = S.sport, d = D();
  if (sport !== 'soccer' || document.hidden || d.busy || !d.games) return;
  const r = await loadInjuries(sport).catch(() => null);
  if (!r || d.busy) return;
  const changed = applyInjuries(sport, d, r);
  if (sport !== S.sport) return;
  if (changed) render(true);
  if ($('hurt').open) drawHurt();
}
// 배당과 부상 정보는 항상 같이 받는다. 한쪽이 실패해도 다른 쪽은 반영한다.
// 종목마다 따로 받고, 이미 받는 중이면 그 결과를 같이 기다린다.
// 추천 화면에서는 모든 종목을 받는다
const refresh = () => (S.best ? Promise.all(Object.keys(SPORTS).map(fetchSport)) : fetchSport(S.sport));
const stale = () => (S.best ? Object.keys(SPORTS) : [S.sport]).some((k) => Date.now() - D(k).at > 3e5);
function fetchSport(sport) {
  const d = D(sport);
  if (d.busy) return d.busy;
  const p = update(sport, d).finally(() => { if (d.busy === p) d.busy = null; });
  return (d.busy = p);
}
async function update(sport, d) {
  const now = Date.now();
  if (sport === S.sport) pollLive(true);
  await Promise.all([
    loadGames(sport).then((games) => Object.assign(d, { games, at: Date.now(), error: false }), () => { d.error = true; }),
    loadInjuries(sport).then((r) => r, () => null),
  ]).then(([, r]) => { if (r) applyInjuries(sport, d, r); else d.injuriesError = true; });
  for (const [id, x] of Object.entries(S.detail)) if (now - x.at > 18e5 || x.h2h === null) delete S.detail[id];
  changeSlip(sync(slip.items, (k) => S.data[k]?.games));
  if ($('slip').open) { if ($('slip').contains(document.activeElement) && document.activeElement.tagName === 'INPUT') drawTotals(); else drawSlip(); }
  d.busy = null;
  if (shows(sport)) { render(true); if ($('hurt').open) drawHurt(); }
  if (d.error && !d.games) return;
  if (sport === S.sport) pollSquads();
  // 최근 5경기는 요청이 많아 배당을 먼저 보여준 뒤 채운다
  await Promise.all([
    loadTables(d.games).then((t) => { d.tables = { ...d.tables, ...Object.fromEntries(Object.entries(t).filter(([l, v]) => v || !d.tables?.[l])) }; if (shows(sport)) render(true); }),
    loadRecent(sport, d.games).then((recent) => Object.assign(d, { recent, recentError: false }), () => { d.recentError = true; }),
  ]);
  if (shows(sport)) render(true);
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const { kind, sort, sport, hurt, pick, drop } = b.dataset;
  if (pick) {
    const [id, mi, line, i] = pick.split('|'), g = Object.values(S.data).flatMap((d) => d.games ?? []).find((x) => x.id === id), o = g && option(g, +mi, line === '' ? null : +line, +i);
    const next = o && toggle(slip.items, o);
    if (o && !next) say(`한 번에 ${MAX}경기까지 담을 수 있습니다.`);
    if (!next) return;
    changeSlip(next); render(true);
    document.querySelector(`[data-pick="${CSS.escape(pick)}"]`)?.focus({ preventScroll: true });
    return;
  }
  if (b.dataset.set) {
    let items = slip.items;
    for (const { g, i } of recommend().picks.slice(0, +b.dataset.set)) { const o = option(g, 0, g.mk[0].line, i); if (!items.some((x) => same(x, o))) items = toggle(items, o) ?? items; }
    changeSlip(items); render(true); drawSlip(); $('slip').showModal(); return;
  }
  if (b.dataset.group) { S.group = b.dataset.group; render(); $('main').scrollTop = 0; document.querySelector(`[data-group="${S.group}"]`).focus(); return; }
  if ('best' in b.dataset) { S.best = true; render(); $('main').scrollTop = 0; if (stale()) refresh(); document.querySelector('[data-best]').focus(); return; }
  if ('slip' in b.dataset) { drawSlip(); $('slip').showModal(); return; }
  if (drop) { changeSlip(slip.items.filter((_, n) => n !== +drop)); drawSlip(); $('slip').querySelector('[data-close]')?.focus(); return; }
  if ('clear' in b.dataset) { changeSlip([]); $('slip').close(); return; }
  if (hurt) { S.hurt = hurt; $('hurt').innerHTML = ''; drawHurt(); $('hurt').showModal(); return; }
  if ('guide' in b.dataset) { drawGuide(); $('guide').showModal(); return; }
  if ('install' in b.dataset) { install(); return; }
  if ('later' in b.dataset) { later.set(); render(true); $('main').focus({ preventScroll: true }); return; }
  if (b.dataset.os) { os = b.dataset.os; drawGuide(); $('guide').querySelector(`[data-os="${os}"]`).focus(); return; }
  if ('share' in b.dataset) { share(); return; }
  if ('close' in b.dataset) { b.closest('dialog').close(); return; }
  if ('refresh' in b.dataset) { const inBox = $('hurt').contains(b); b.disabled = true; refresh().then(() => (inBox ? $('hurt') : document).querySelector('[data-refresh]')?.focus()); return; }
  if (b.id === 'reload') { D().error = false; render(); refresh(); return; }
  const was = S.kind === SCORE;
  if (sport) { S.sport = sport; S.league = ''; S.best = false; } else if (kind) S.kind = +kind; else if (sort) S.sort = sort; else return;
  const turn = !!kind && (S.kind === SCORE) !== was; // 배당과 점수를 오갈 때는 맨 위부터
  render(!!kind);
  if (!kind || turn) $('main').scrollTop = 0;
  if (sport) { if (Date.now() - D().at > 3e5) refresh(); else { pollInjuries(); pollLive(Date.now() - D().liveAt > 6e4); } }
  else if (S.kind === SCORE && Date.now() - D().liveAt > 3e4) pollLive(true);
  const key = sport ? 'sport' : kind ? 'kind' : 'sort';
  document.querySelector(`[data-${key}="${b.dataset[key]}"]`).focus();
});
document.addEventListener('change', (e) => { if (e.target.id === 'league') { S.league = e.target.value; render(); $('main').scrollTop = 0; $('league').focus(); } });
for (const id of ['hurt', 'slip', 'guide']) $(id).addEventListener('click', (e) => { if (e.target === $(id)) $(id).close(); }); // 바깥을 누르면 닫기
$('slip').addEventListener('close', () => { render(true); document.querySelector('[data-slip]')?.focus({ preventScroll: true }); });
$('slip').addEventListener('input', (e) => {
  const n = e.target.dataset.odds;
  if (n !== undefined) {
    const x = slip.items[n], v = readOdds(e.target.value);
    x.mine = v;
    e.target.setAttribute('aria-invalid', String(!!e.target.value.trim() && !v));
    $('slip').querySelector(`[data-verdict="${n}"]`).innerHTML = verdict(x);
  } else if (e.target.id === 'stake') {
    const v = Number(e.target.value.replace(/\D/g, ''));
    e.target.setAttribute('aria-invalid', String(v > STAKE_MAX));
    slip.stake = Math.min(v, STAKE_MAX);
  }
  changeSlip(slip.items); drawTotals();
});
$('slip').addEventListener('change', (e) => { if (e.target.id === 'stake') { e.target.value = slip.stake.toLocaleString('ko-KR'); e.target.removeAttribute('aria-invalid'); } });
$('hurt').addEventListener('close', () => { const id = S.hurt, g = (D().games ?? []).find((x) => x.id === id); S.hurt = null; if (g && (D().fresh[g.home.id] || D().fresh[g.away.id])) { delete D().fresh[g.home.id]; delete D().fresh[g.away.id]; render(true); } document.querySelector(`[data-hurt="${CSS.escape(id ?? '')}"]`)?.focus({ preventScroll: true }); });
let lastY = 0;
$('main').addEventListener('scroll', () => { document.body.classList.toggle('past', $('main').scrollTop > 90 && !!location.hash.slice(1)); if (!location.hash.slice(1)) lastY = $('main').scrollTop; }, { passive: true });
addEventListener('hashchange', () => { for (const d of document.querySelectorAll('dialog[open]')) d.close(); const y = lastY; render(); $('main').scrollTop = location.hash.slice(1) ? 0 : y; $('main').focus({ preventScroll: true }); if (stale()) refresh(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (stale()) refresh(); else { pollInjuries(); pollLive(); pollSquads(); } });
setInterval(() => { if (!document.hidden) refresh(); }, 3e5);
setInterval(pollInjuries, 6e4);
setInterval(pollSquads, 6e4);
setInterval(pollLive, 3e4);

// 설치한 앱은 껐다 켜지 않고 계속 떠 있어서, 새 버전이 나왔는지 직접 확인하고 바꾼다
if ('serviceWorker' in navigator && window.isSecureContext) {
  const sw = navigator.serviceWorker;
  let had = !!sw.controller, ready = false, shown = Date.now();
  // 보는 도중에 화면이 바뀌지 않게, 앱을 막 열었거나 화면을 떠났을 때만 바꾼다
  const swap = () => {
    if (!ready || document.querySelector('dialog[open]') || !(document.hidden || Date.now() - shown < 15e3)) return;
    try {
      if (Date.now() - sessionStorage.getItem('swapped') < 6e4) return; // 연달아 다시 열리는 일을 막는다
      sessionStorage.setItem('swapped', Date.now());
      sessionStorage.setItem('keep', JSON.stringify({ sport: S.sport, kind: S.kind, sort: S.sort, league: S.league, best: S.best, group: S.group }));
    } catch { return; }
    location.reload();
  };
  sw.addEventListener('controllerchange', () => { if (had) { ready = true; swap(); } had = true; });
  sw.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
    const check = () => reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { shown = Date.now(); check(); } swap(); });
    setInterval(() => { if (!document.hidden) check(); }, 3e5);
  }).catch(() => {});
}
render(); refresh();
