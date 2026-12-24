import { SPORTS, etDay, hasInjuries, kst, loadDetail, loadGames, loadInjuries, loadRecent, loadTables } from './espn.js';
import { diffInjuries } from './injuries.js';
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

const S = { sport: 'basketball', kind: 0, sort: 'time', league: '', data: {}, detail: {}, hurt: null };
const slip = load();
const D = () => (S.data[S.sport] ??= { games: null, error: false, at: 0, injuries: null, injuriesAt: 0, injuriesError: false, rated: false, recent: null, recentError: false, tables: null, busy: null, fresh: {} });

const upcoming = () => (D().games ?? []).filter((g) => g.start > Date.now());
const when = (g) => { const t = kst(g.start); return `${t.date.replace('-', '.')} ${t.time}`; };
const lineText = (kind, line) => (line === null ? '' : kind === '핸디캡' ? `H ${signed(line)}` : `U/O ${line}`);
const top = (g) => Math.max(-1, ...(g.mk[S.kind].sides ?? []).map((s) => s.p));

// ── 배당 고르기 ──
const picked = (g, mi, line, i) => slip.items.some((x) => same(x, { sport: g.sport, id: g.id, mi, line, i }));
const pickAttr = (g, mi, line, i) => `type="button" data-pick="${esc(g.id)}|${mi}|${line ?? ''}|${i}" aria-pressed="${picked(g, mi, line, i)}"`;

function sides(g, mi) {
  const m = g.mk[mi];
  if (!m.sides) return '<p class="s dim">해외 배당이 아직 없거나 잠시 중단됐습니다.</p>';
  const best = Math.max(...m.sides.map((s) => s.p));
  return `<div class="sides n${m.sides.length}">${m.sides.map((s, i) => `<button ${pickAttr(g, mi, m.line, i)} class="side ${s.p === best ? 'fav' : ''}"><small>${s.name} ${pct(s.p)}</small><b>${s.need.toFixed(2)} 이상</b><small>${s.odds ? `해외 배당 ${s.odds.toFixed(2)}` : '환산값'}</small></button>`).join('')}</div>`;
}
const ladder = (g, mi, rows, names, title, m = g.mk[mi]) => (rows?.length ? `<table class="lad"><thead><tr><th scope="col">${title}</th>${names.map((n) => `<th scope="col">${n}</th>`).join('')}</tr></thead><tbody>${rows.map((l) => `<tr ${l.same ? 'class="same"' : ''}><th scope="row">${lineText(m.kind, l.line)}</th>${l.need.map((n, i) => (n >= 100 ? '<td>–</td>' : `<td class="cell"><button ${pickAttr(g, mi, l.line, i)} aria-label="${lineText(m.kind, l.line)} ${names[i]} ${n.toFixed(2)} 이상">${n.toFixed(2)}</button></td>`)).join('')}</tr>`).join('')}</tbody></table>` : '');

// ── 최근 5경기 ──
const NAME = { 승: 'w', 무: 'd', 패: 'l' };
const chip = (x) => `<i class="chip ${NAME[x]}">${x}</i>`;
function five(t) {
  const d = D(), l = d.recent?.[t.id];
  if (l?.length) return `<span class="five" role="img" aria-label="최근 ${l.length}경기, 최신부터 ${l.map((x) => x.r).join(' ')}">${l.map((x) => chip(x.r)).join('')}</span>`;
  if (!d.recent && !d.recentError) return `<span class="five" role="img" aria-label="최근 경기 불러오는 중">${'<i class="chip"></i>'.repeat(5)}</span>`;
  return '<span class="five xs dim">최근 기록 없음</span>';
}
const versus = (g) => `<span class="team">${five(g.home)}<b>${esc(g.home.name)}</b></span><span class="vs">vs</span><span class="team">${five(g.away)}<b>${esc(g.away.name)}</b></span>`;
function fiveTable(t) {
  const l = D().recent?.[t.id];
  const count = ['승', '무', '패'].map((k) => [k, l?.filter((x) => x.r === k).length]).filter(([k, n]) => n || k !== '무').map(([k, n]) => `${n}${k}`).join(' ');
  return `<h3>${esc(t.name)} <span class="dim s" style="font-weight:400">${l?.length ? count : ''}</span></h3>${l?.length ? `<table class="last"><tbody>${l.map((x) => `<tr><td class="dim">${kst(x.t).date.replace('-', '.')}</td><td><span class="dim">${x.home ? '홈' : '원정'}</span> ${esc(x.opp)}</td><td>${x.me}:${x.op}${x.extra ? ' <span class="xs dim">연장</span>' : ''}</td><td>${chip(x.r)}</td></tr>`).join('')}</tbody></table>` : `<p class="s dim">${D().recent || D().recentError ? '최근 기록을 받지 못했습니다.' : '불러오는 중입니다.'}</p>`}`;
}

// ── 결장·부상 ──
const hurtList = (t) => D().injuries?.[t.id] ?? [];
function hurtButton(g) {
  if (!hasInjuries(g)) return '';
  const d = D(), n = (t) => { const l = hurtList(t), c = l.filter((p) => p.core).length; return `${esc(t.name)} ${l.length}명${c ? ` <em>핵심 ${c}</em>` : ''}`; };
  const text = d.injuries ? `${n(g.home)} · ${n(g.away)}` : d.injuriesError ? '받지 못함' : '불러오는 중';
  const fresh = d.fresh[g.home.id] || d.fresh[g.away.id];
  return `<button type="button" class="hurt" data-hurt="${esc(g.id)}" aria-haspopup="dialog"><b>결장·부상${fresh ? '<br><i class="fresh">새 소식</i>' : ''}</b><span>${text}</span></button>`;
}
function hurtRow(p) {
  const more = [p.reason, p.back && (p.status === '징계' ? `${p.back}까지` : p.late ? `복귀 예상일(${p.back}) 지남` : `복귀 예상 ${p.back}`), p.chance !== null && `출전 가능성 ${p.chance}%`].filter(Boolean).map(esc).join(' · ');
  const fresh = Date.now() - p.date < 864e5;
  return `<li><div class="row"><span>${p.core ? '<em>핵심</em> ' : ''}<b>${esc(p.name)}</b>${p.en !== p.name ? ` <span class="xs dim">${esc(p.en)}</span>` : ''}</span><span class="tag ${p.out ? 'out' : ''}">${esc(p.status)}</span></div><p class="s dim">${more || '사유 미공개'}</p>${p.stat ? `<p class="s">${esc(p.stat)}</p>` : ''}<p class="xs dim">${p.date ? `${kst(p.date).date.replace('-', '.')} 소식` : ''}${fresh ? ' <b class="new">24시간 안에 바뀜</b>' : ''}</p></li>`;
}
function drawHurt() {
  const box = $('hurt'), g = (D().games ?? []).find((x) => x.id === S.hurt), d = D();
  if (!g) { if (box.open) box.close(); return; }
  const y = box.querySelector('.body')?.scrollTop ?? 0;
  const team = (t) => { const l = hurtList(t); return `<section><h3>${esc(t.name)} <span class="dim s" style="font-weight:400">${l.length}명</span></h3>${d.fresh[t.id] ? `<p class="note"><b>방금 바뀜</b><br>${d.fresh[t.id].map(esc).join('<br>')}</p>` : ''}${l.length ? `<ul>${l.map(hurtRow).join('')}</ul>` : '<p class="s dim">알려진 결장·부상 선수가 없습니다.</p>'}</section>`; };
  box.innerHTML = `<div class="row top"><div><h2 id="hurt-title">결장·부상</h2><p class="xs dim">${d.injuriesAt ? `${Date.now() - d.injuriesAt > 432e5 ? `${kst(d.injuriesAt).date.replace('-', '.')} ` : ''}${kst(d.injuriesAt).time}에 확인` : '아직 확인하지 못함'}</p></div><div style="display:flex"><button type="button" class="icon" data-refresh aria-label="배당과 부상 정보 새로고침" ${D().busy ? 'disabled' : ''}>${RELOAD}</button><button type="button" class="icon" data-close aria-label="닫기">${CLOSE}</button></div></div>
    <div class="body">${d.injuriesError ? `<p class="note">${d.injuries ? '최신 정보를 받지 못해 이전 정보를 보여줍니다.' : '부상 정보를 받지 못했습니다. 잠시 뒤 새로고침해 주세요.'}</p>` : d.injuriesAt && Date.now() - d.injuriesAt > 54e5 ? '<p class="note">1시간 30분 넘게 갱신되지 않은 정보입니다. 최신 소식을 따로 확인하세요.</p>' : ''}${d.injuries ? team(g.home) + team(g.away) : ''}<p class="xs dim">${!d.rated ? (S.sport === 'baseball' ? '' : '선수 기록을 받지 못해 핵심 선수를 표시하지 못했습니다. ') : S.sport === 'soccer' ? '핵심은 다치기 전까지 절반 넘게 뛴 선수 가운데 거의 전 경기에 나왔거나, 몸값이 팀 5위 안이거나, 골·도움이 팀 3위 안인 선수입니다. ' : '핵심은 평균 득점이 팀 3위 안이거나 평균 30분 이상 뛰는 선수입니다. '}선발 명단은 경기 직전에 바뀔 수 있습니다.</p></div>`;
  box.querySelector('.body').scrollTop = y;
}

// ── 상황 예측 (배당을 쓰지 않는다) ──
const whole = (x) => `${Math.round(x * 100)}%`;
function forecast(g) {
  if (!TABLES[g.league]) return { why: 'league' };
  const d = D(), t = d.tables?.[g.league];
  if (!t) return { why: d.tables ? 'failed' : 'loading' };
  const tired = [g.home, g.away].map((x, i) => { const prev = Math.max(g.prev?.[i] ?? 0, d.recent?.[x.id]?.[0]?.t ?? 0); return !!prev && Date.parse(etDay(g.start)) - Date.parse(etDay(prev)) <= 864e5; });
  return predict({ g, ...t, tired, hurt: hasInjuries(g) && d.injuries ? [hurtList(g.home), hurtList(g.away)] : null });
}
const best = (p) => p.indexOf(Math.max(...p));
const outcome = (g, i, n) => (n === 3 && i === 1 ? '무승부' : `${esc((i ? g.away : g.home).name)} 승`);
function forecastButton(g) {
  const f = forecast(g);
  if (!f.p) return '';
  const i = best(f.p), odds = g.mk[0].sides?.map((s) => s.p), other = odds && best(odds) !== i;
  return `<a class="hurt" href="#g/${g.sport}/${esc(g.id)}"><b>상황 예측</b><span><strong>${outcome(g, i, f.p.length)} ${whole(f.p[i])}</strong>${other ? ' <i class="fresh">배당과 다름</i>' : ''}</span></a>`;
}
function forecastCard(g) {
  const f = forecast(g), soccer = g.sport === 'soccer', name = [g.home, g.away].map((t) => esc(t.name));
  if (!f.p) {
    const why = { league: '이 대회는 예측하지 않습니다. 서로 다른 리그 팀이 만나거나, 지난 경기로 시험했을 때 예측이 통한다고 확인되지 않은 대회입니다.', early: '시즌 초라 경기 수가 모자라 아직 예측할 수 없습니다.', failed: '시즌 성적을 받지 못해 예측할 수 없습니다. 잠시 뒤 새로고침해 주세요.', loading: '계산하는 중입니다.' }[f.why];
    return `<section class="card" id="forecast"><h2>상황 예측</h2><p class="s dim">${why}</p></section>`;
  }
  const n = f.p.length, i = best(f.p), odds = g.mk[0].sides?.map((s) => s.p), other = odds && best(odds) !== i, rec = RECORD[g.sport];
  const one = (x) => x.toFixed(1), who = (m) => m.who.slice(0, 3).map((x) => `${esc(x.name)}${x.sure ? '' : '(불확실)'}`).join(', ') + (m.who.length > 3 ? ` 외 ${m.who.length - 3}명` : '');
  const text = {
    power: ['시즌 전력', soccer ? f.power.map((v, k) => `${name[k]} 경기당 ${one(v[0])}골 넣고 ${one(v[1])}골 내줌`).join('<br>') : f.power.map((v, k) => `${name[k]} 경기당 ${signed(Number(one(v)))}점`).join('<br>')],
    home: ['홈 이점', g.neutral ? '중립 경기장이라 없음' : `${name[0]} 홈 경기`],
    form: ['최근 10경기', f.form.map(([l, w], k) => `${name[k]} ${l ? `${l[0]}승 ${l[1]}패` : '기록 없음'} <span class="dim">(시즌 승률 ${whole(w)})</span>`).join('<br>')],
    tired: ['연속 경기', f.tired[0] || f.tired[1] ? `${name.filter((_, k) => f.tired[k]).join(', ')} 이틀 연속 경기` : '두 팀 모두 하루 이상 휴식'],
    hurt: ['결장 선수', f.miss ? f.miss.map((m, k) => `${name[k]}: ${m.who.length ? who(m) : soccer ? '빠진 주전 없음' : '빠진 주요 득점원 없음'}`).join('<br>') : '결장 정보가 없어 반영하지 못함'],
  };
  const lean = (x) => (x.key === 'hurt' && !f.miss ? '<span class="dim">알 수 없음</span>' : x.gain < 0.005 ? '<span class="dim">영향 거의 없음</span>' : `${name[x.side]}<br><b>+${Math.max(1, Math.round(x.gain * 100))}%p</b>`);
  const heads = n === 3 ? [`${name[0]} 승`, '무', `${name[1]} 승`] : name.map((x) => `${x} 승`);
  return `<section class="card" id="forecast"><h2>상황 예측</h2>
    <p class="lead"><b>${outcome(g, i, n)} ${whole(f.p[i])}</b>${other ? ' <i class="fresh">배당과 다름</i>' : ''}</p>
    <p class="s dim">해외 배당을 쓰지 않고 팀 상황만으로 계산했습니다. 시즌 전력에는 지난 시즌 성적도 일부 들어갑니다.${f.p[i] < (n === 3 ? 0.45 : 0.55) ? ' 두 팀이 비슷해 어느 쪽도 자신하기 어렵습니다.' : ''}</p>
    <table class="odd"><thead><tr><th scope="col"><span hidden>기준</span></th>${heads.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>
      <tr><th scope="row">상황 예측</th>${f.p.map((p, k) => `<td>${k === i ? `<b>${whole(p)}</b>` : whole(p)}</td>`).join('')}</tr>
      ${odds ? `<tr><th scope="row">해외 배당</th>${odds.map((p, k) => `<td>${k === best(odds) ? `<b>${whole(p)}</b>` : whole(p)}</td>`).join('')}</tr>` : ''}</tbody></table>
    <h3>이렇게 본 이유</h3>
    <table class="cmp why"><thead><tr><th scope="col">상황</th><th scope="col">내용</th><th scope="col">유리한 팀</th></tr></thead><tbody>${f.parts.map((x) => `<tr><th scope="row">${text[x.key][0]}</th><td>${text[x.key][1]}</td><td>${lean(x)}</td></tr>`).join('')}</tbody></table>
    <p class="s">${rec}</p>
    <p class="xs dim">${soccer ? '전술, 일정 부담, 감독 교체는' : g.sport === 'baseball' ? '선발 투수와 부상은' : '선수끼리의 상성과 경기 중 변수는'} 계산에 없습니다. ${g.sport === 'basketball' ? '최근 5경기만의 승패와 상대전적은' : '최근 경기 흐름과 상대전적은'} 지난 경기에서 영향이 확인되지 않아 넣지 않았습니다. 경기 전에 결장 소식이 바뀌면 예측도 바뀝니다. 최소 배당은 이 예측이 아니라 해외 배당으로 계산합니다.</p></section>`;
}

// ── 배수 계산 ──
const won = (n) => `${n.toLocaleString('ko-KR')}원`;
function drawBar() {
  const t = totals(slip.items);
  $('bar').hidden = !slip.items.length;
  $('bar').innerHTML = slip.items.length ? `<button type="button" data-slip aria-haspopup="dialog"><span>${t.n}경기 선택</span><b>${t.n ? `${two(t.mult)}배` : '–'}</b><span>계산 보기</span></button>` : '';
}
const verdict = (x) => (x.mine ? (x.mine >= Math.ceil(103 / x.p - 1e-9) / 100 ? '<b class="new">최소 배당 이상</b>' : '<b class="low">최소 배당보다 낮음</b>') : '');
function slipRow(x, n) {
  const gone = x.start <= Date.now(), t = kst(x.start);
  return `<li><div class="row"><b>${esc(x.home)} vs ${esc(x.away)}</b><button type="button" class="icon" data-drop="${n}" aria-label="${esc(x.home)} vs ${esc(x.away)} 빼기">${CLOSE}</button></div>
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

function viewList(games) {
  const cfg = SPORTS[S.sport], d = D(), names = [...new Set(games.map((g) => g.league))];
  if (!names.includes(S.league)) S.league = '';
  const seg = (name, items, cur, label) => `<div class="seg" role="group" aria-label="${label}">${items.map(([v, t]) => `<button type="button" data-${name}="${v}" aria-pressed="${v === cur}">${t}</button>`).join('')}</div>`;
  $('head').innerHTML = `<div class="row"><div><h1>프로토 분석판</h1><p class="s dim">${d.games ? `${cfg.name} ${games.length}경기 · 배당 ${kst(d.at).time} 기준` : '해외 배당 기준'}</p></div><div style="display:flex;gap:2px"><button type="button" class="icon" data-refresh aria-label="배당과 부상 정보 새로고침" ${D().busy ? 'disabled' : ''}>${RELOAD}</button><a class="btn sub small" href="${BETMAN}" target="_blank" rel="noopener">베트맨 열기</a></div></div>
    <nav class="tabs" aria-label="종목">${Object.entries(SPORTS).map(([k, v]) => `<button type="button" data-sport="${k}" aria-pressed="${k === S.sport}">${v.name}</button>`).join('')}</nav>
    ${seg('kind', [cfg.draw ? '승무패' : '승패', '핸디캡', '언더오버'].map((t, i) => [i, t]), S.kind, '게임 유형')}
    <div class="row">${seg('sort', [['time', '시간순'], ['p', '확률 높은순']], S.sort, '정렬')}${names.length > 1 ? `<select id="league" aria-label="리그"><option value="">전체 리그</option>${names.map((n) => `<option ${n === S.league ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>` : ''}</div>`;

  let rows = S.league ? games.filter((g) => g.league === S.league) : games;
  if (S.sort === 'p') rows = [...rows].sort((a, b) => top(b) - top(a));
  let html = '';
  if (d.error) html += `<div class="note">${navigator.onLine ? '해외 배당을 주는 곳에서 응답이 없습니다. 잠시 뒤 다시 시도하세요.' : '인터넷에 연결되어 있지 않습니다. 연결한 뒤 다시 시도하세요.'}</div><button type="button" class="btn sub" id="reload">다시 불러오기</button>`;
  else if (!d.games) html += '<p class="msg">경기를 불러오는 중입니다.</p>';
  else if (!rows.length) html += `<p class="msg">앞으로 닷새 안에 해외 배당이 나온 ${cfg.only} 경기가 없습니다.${S.sport === 'baseball' ? ' MLB 시즌이 시작되면 여기에 나옵니다.' : ''}</p>`;
  if (rows.length) html += `<div class="note">베트맨 배당이 <b>굵은 숫자 이상</b>이면 살 만한 게임입니다.${S.kind ? (S.sport === 'baseball' ? ' 베트맨 기준점이 같을 때만 비교하세요.' : ' 베트맨 기준점이 다르면 경기를 눌러 기준점별 표를 보세요.') : ''}</div><p class="xs dim">팀 이름 위는 최근 5경기 결과입니다. 맨 왼쪽이 가장 최근입니다. 배당 칸을 누르면 담겨서 합계 배수를 볼 수 있습니다.</p>`;
  html += rows.map((g) => {
    const m = g.mk[S.kind];
    return `<article class="card"><div class="row xs dim"><span>${esc(when(g))} · ${esc(g.league)}</span><span>${lineText(m.kind, m.line)}</span></div>
      <a class="match" href="#g/${g.sport}/${esc(g.id)}">${versus(g)}${NEXT}</a>${sides(g, S.kind)}${forecastButton(g)}${hurtButton(g)}</article>`;
  }).join('');
  const iphone = /iPhone|iPad/.test(navigator.userAgent), installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  html += `<footer class="foot">${installed ? '' : `<p class="s dim">폰 홈 화면에 추가하면 앱처럼 열립니다. ${/KAKAOTALK/i.test(navigator.userAgent) ? `먼저 카카오톡 메뉴에서 ${iphone ? '‘Safari로 열기’' : '‘다른 브라우저로 열기’'}를 누르세요.` : iphone ? 'Safari에서 공유 버튼을 누르고 ‘홈 화면에 추가’를 고르세요.' : '브라우저 메뉴에서 ‘홈 화면에 추가’를 고르세요.'}</p>`}<p class="xs dim">베트맨과 관계없는 개인용 앱이며 결과를 보장하지 않습니다. 만 19세 미만은 스포츠토토를 살 수 없습니다.</p></footer>`;
  $('main').innerHTML = html;
}

// 폰에서는 공유 창(카카오톡 등)을 열고, 안 되는 브라우저에서는 주소를 복사한다
async function share() {
  const m = location.hash.match(/^#g\/(\w+)\/(.+)$/), g = m && (D().games ?? []).find((x) => x.id === m[2]);
  const url = location.origin + location.pathname + (g ? location.hash : ''), title = g ? `${g.home.name} vs ${g.away.name} 분석` : '프로토 분석판';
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
  const day = (t) => `${String(new Date(t + 324e5).getUTCFullYear()).slice(2)}.${kst(t).date.replace('-', '.')}`;
  const body = !d || d.busy ? '<p class="s dim">불러오는 중입니다.</p>' : !l ? '<p class="s dim">상대전적을 받지 못했습니다. 잠시 뒤 새로고침해 주세요.</p>' : !l.length ? `<p class="s dim">${g.sport === 'soccer' ? '최근 맞대결 기록이 없습니다.' : '이번 시즌과 지난 시즌에 맞붙은 적이 없습니다.'}</p>`
    : `<p><b>${home} ${n('승')}승 ${g.sport === 'soccer' ? `${n('무')}무 ` : ''}${n('패')}패</b> <span class="s dim">최근 ${l.length}번${g.sport === 'soccer' ? '' : ' (이번·지난 시즌)'}</span></p>${g.start - l.at(-1).t > 3 * 3.156e10 ? '<p class="s">3년 넘은 경기가 섞여 있습니다. 그때와 선수 구성이 많이 다릅니다.</p>' : ''}
    <table class="last met"><tbody>${l.map((x) => `<tr><td class="dim">${day(x.t)}</td><td>${x.home ? home : away} <span class="dim">홈</span></td><td>${x.me}:${x.op}${x.extra && g.sport === 'soccer' ? ' <span class="xs dim">연장</span>' : ''}</td><td>${chip(x.r)}</td></tr>`).join('')}</tbody></table>
    <p class="xs dim">점수와 승패는 ${home} 기준입니다. 지난 경기로 시험해 보니 상대전적은 다음 결과를 맞히는 데 도움이 되지 않아 상황 예측에는 넣지 않았습니다.</p>`;
  return `<section class="card" id="h2h"><h2>상대전적</h2>${body}</section>`;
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

function viewGame(games, id) {
  $('head').innerHTML = `<div class="row" style="margin:0 -12px"><div class="row" style="gap:4px"><a class="icon" href="#" aria-label="경기 목록으로">${BACK}</a><h1 style="font-size:19px">경기 분석</h1></div><button type="button" class="icon" data-share aria-label="이 경기 공유하기">${SHARE}</button></div>`;
  const g = games.find((x) => x.id === id);
  if (!g) { $('main').innerHTML = `<p class="msg">${D().games || D().error ? '이미 시작했거나 목록에서 빠진 경기입니다.' : '경기를 불러오는 중입니다.'}</p>`; return; }
  detail(g);
  const markets = g.mk.map((m, mi) => `<div class="mk"><h3>${m.kind} <span class="dim s" style="font-weight:400">${lineText(m.kind, m.line)}</span></h3>${sides(g, mi)}
    ${ladder(g, mi, m.ladder, m.names, '베트맨 기준점')}${ladder(g, mi, m.half, ['승', '패'], '무승부 없는 핸디캡')}</div>`).join('');
  const b = g.book, was = b.open?.ml?.p[0], now = b.ml?.p[0], diff = now - was;
  $('main').innerHTML = `<section class="card"><h2 class="match big">${versus(g)}</h2><p class="s dim">${esc(when(g))} 시작 · ${esc(g.league)} · 왼쪽이 홈팀</p>${g.sport === 'baseball' ? '' : '<p class="s dim">표의 숫자는 살 만한 최소 배당입니다. 누르면 담깁니다.</p>'}${hurtButton(g) || '<p class="s dim">이 리그는 결장·부상 정보를 제공하는 곳이 없습니다.</p>'}${markets}</section>
    ${forecastCard(g)}
    <section class="card"><h2>최근 5경기</h2>${fiveTable(g.home)}${fiveTable(g.away)}</section>
    ${h2hCard(g)}
    <section class="card"><h2>참고 정보</h2><table class="cmp"><thead><tr><th scope="col"><span hidden>항목</span></th><th scope="col">${esc(g.home.name)}</th><th scope="col">${esc(g.away.name)}</th></tr></thead><tbody>${info(g).map(([t, c]) => `<tr><th scope="row">${t}</th>${c}</tr>`).join('')}</tbody></table>
    ${Number.isFinite(diff) ? `<p class="s"><b>해외 배당 흐름</b><br>${esc(g.home.name)} 승리 확률이 처음 ${pct(was)}에서 지금 ${pct(now)}로 ${Math.abs(diff) < 0.005 ? '거의 그대로입니다.' : diff > 0 ? '올랐습니다.' : '내렸습니다.'}</p>` : ''}
    <p class="xs dim">확률은 ${esc(b.name)} 배당에서 수수료를 뺀 값입니다.${g.sport === 'soccer' ? ' 핸디캡은 승무패와 언더오버 배당에 맞춘 예상 득점으로 환산했습니다.' : ''} 최근 성적과 결장 정보는 이 확률에 따로 더하지 않습니다.</p></section>`;
}

function render(keep = false) {
  const main = $('main'), y = main.scrollTop, m = location.hash.match(/^#g\/(\w+)\/(.+)$/);
  if (m && SPORTS[m[1]] && m[1] !== S.sport) S.sport = m[1];
  const games = upcoming();
  if (m) viewGame(games, m[2]); else viewList(games);
  drawBar();
  if (keep) main.scrollTop = y;
}
// 새 부상 명단을 반영하고, 화면에 있는 팀에서 바뀐 점을 알린다. 달라진 게 있으면 true
function applyInjuries(sport, d, r) {
  if (r.at < d.injuriesAt) return false; // 늦게 도착한 옛 파일은 버린다
  const names = new Map((d.games ?? []).flatMap((g) => [g.home, g.away]).map((t) => [t.id, t.name]));
  const changes = d.injuries ? diffInjuries(d.injuries, r.teams).filter((c) => names.has(c.team)) : [];
  for (const c of changes) d.fresh[c.team] = [...(d.fresh[c.team] ?? []), c.text].slice(-8);
  Object.assign(d, { injuries: r.teams, injuriesAt: r.at, rated: r.rated, injuriesError: false });
  if (changes.length && sport === S.sport) say(`부상 정보가 바뀌었습니다. ${names.get(changes[0].team)}: ${changes[0].text}${changes.length > 1 ? ` 외 ${changes.length - 1}건` : ''}`);
  return changes.length > 0;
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
function refresh() {
  const d = D();
  if (d.busy) return d.busy;
  const p = update(S.sport, d).finally(() => { if (d.busy === p) d.busy = null; });
  return (d.busy = p);
}
async function update(sport, d) {
  const now = Date.now();
  await Promise.all([
    loadGames(sport).then((games) => Object.assign(d, { games, at: Date.now(), error: false }), () => { d.error = true; }),
    loadInjuries(sport).then((r) => r, () => null),
  ]).then(([, r]) => { if (r) applyInjuries(sport, d, r); else d.injuriesError = true; });
  for (const [id, x] of Object.entries(S.detail)) if (now - x.at > 18e5 || x.h2h === null) delete S.detail[id];
  changeSlip(sync(slip.items, (k) => S.data[k]?.games));
  if ($('slip').open) { if ($('slip').contains(document.activeElement) && document.activeElement.tagName === 'INPUT') drawTotals(); else drawSlip(); }
  d.busy = null;
  if (sport === S.sport) { render(true); if ($('hurt').open) drawHurt(); }
  if (d.error && !d.games) return;
  // 최근 5경기는 요청이 많아 배당을 먼저 보여준 뒤 채운다
  await Promise.all([
    loadTables(d.games).then((t) => { d.tables = { ...d.tables, ...Object.fromEntries(Object.entries(t).filter(([l, v]) => v || !d.tables?.[l])) }; if (sport === S.sport) render(true); }),
    loadRecent(sport, d.games).then((recent) => Object.assign(d, { recent, recentError: false }), () => { d.recentError = true; }),
  ]);
  if (sport === S.sport) render(true);
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const { kind, sort, sport, hurt, pick, drop } = b.dataset;
  if (pick) {
    const [id, mi, line, i] = pick.split('|'), g = (D().games ?? []).find((x) => x.id === id), o = g && option(g, +mi, line === '' ? null : +line, +i);
    const next = o && toggle(slip.items, o);
    if (o && !next) say(`한 번에 ${MAX}경기까지 담을 수 있습니다.`);
    if (!next) return;
    changeSlip(next); render(true);
    document.querySelector(`[data-pick="${CSS.escape(pick)}"]`)?.focus({ preventScroll: true });
    return;
  }
  if ('slip' in b.dataset) { drawSlip(); $('slip').showModal(); return; }
  if (drop) { changeSlip(slip.items.filter((_, n) => n !== +drop)); drawSlip(); $('slip').querySelector('[data-close]')?.focus(); return; }
  if ('clear' in b.dataset) { changeSlip([]); $('slip').close(); return; }
  if (hurt) { S.hurt = hurt; $('hurt').innerHTML = ''; drawHurt(); $('hurt').showModal(); return; }
  if ('share' in b.dataset) { share(); return; }
  if ('close' in b.dataset) { b.closest('dialog').close(); return; }
  if ('refresh' in b.dataset) { const inBox = $('hurt').contains(b); b.disabled = true; refresh().then(() => (inBox ? $('hurt') : document).querySelector('[data-refresh]')?.focus()); return; }
  if (b.id === 'reload') { D().error = false; render(); refresh(); return; }
  if (sport) { S.sport = sport; S.league = ''; } else if (kind) S.kind = +kind; else if (sort) S.sort = sort; else return;
  render(!!kind);
  if (!kind) $('main').scrollTop = 0;
  if (sport) { if (Date.now() - D().at > 3e5) refresh(); else pollInjuries(); }
  const key = sport ? 'sport' : kind ? 'kind' : 'sort';
  document.querySelector(`[data-${key}="${b.dataset[key]}"]`).focus();
});
document.addEventListener('change', (e) => { if (e.target.id === 'league') { S.league = e.target.value; render(); $('main').scrollTop = 0; $('league').focus(); } });
for (const id of ['hurt', 'slip']) $(id).addEventListener('click', (e) => { if (e.target === $(id)) $(id).close(); }); // 바깥을 누르면 닫기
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
$('main').addEventListener('scroll', () => { if (!location.hash.slice(1)) lastY = $('main').scrollTop; }, { passive: true });
addEventListener('hashchange', () => { for (const d of document.querySelectorAll('dialog[open]')) d.close(); const y = lastY; render(); $('main').scrollTop = location.hash.slice(1) ? 0 : y; $('main').focus({ preventScroll: true }); if (Date.now() - D().at > 3e5) refresh(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (Date.now() - D().at > 3e5) refresh(); else pollInjuries(); });
setInterval(() => { if (!document.hidden) refresh(); }, 3e5);
setInterval(pollInjuries, 6e4);

if ('serviceWorker' in navigator && window.isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
render(); refresh();
