// 결장·부상 정보를 종목과 상관없이 같은 모양으로 만든다: { name, en, pos, status, out, reason, back, chance, date }
import { EFL_KO } from './champ.js';
import { EPL_KO } from './players.js';

const PART = { Achilles: '아킬레스건', Foot: '발', Calf: '종아리', Ankle: '발목', Toe: '발가락', Knee: '무릎', Hip: '고관절', Hamstring: '햄스트링', Concussion: '뇌진탕', Hand: '손', Back: '허리', Heel: '발뒤꿈치', Finger: '손가락', Thumb: '엄지', Abdomen: '복부', Elbow: '팔꿈치', Illness: '질병', Groin: '사타구니', Shoulder: '어깨', Face: '얼굴', Neck: '목', Wrist: '손목', Leg: '다리', Pectoral: '가슴', Personal: '개인 사정', Nose: '코', Thigh: '허벅지', 'Lower Leg': '정강이', Oblique: '옆구리', Forearm: '팔뚝', Biceps: '이두근', Orbital: '눈 주위', Lat: '등', Quadriceps: '허벅지 앞쪽', Rib: '갈비뼈', Ribs: '갈비뼈', Eye: '눈', Head: '머리', Suspension: '징계', Rest: '휴식', Undisclosed: '비공개', Muscle: '근육', Muscular: '근육', Shin: '정강이', Arm: '팔', Jaw: '턱', Adductor: '내전근', Fitness: '컨디션', Knock: '타박', Unspecified: '부위 미공개', 'Lack of match fitness': '경기 감각 부족' };
const DETAIL = { Tendinitis: '건염', Fracture: '골절', Strain: '근육 손상', Sprain: '염좌', Bruise: '타박', Soreness: '통증', Inflammation: '염증', Surgery: '수술', Spasms: '경련', 'Plantar Fasciitis': '족저근막염', Ruptured: '파열', 'Pinched Nerve': '신경 압박', Tear: '파열', Dislocation: '탈구' };
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// 포지션. 축구는 판타지 데이터의 번호, 농구·야구는 ESPN 약자
const EPL_POS = { 1: '골키퍼', 2: '수비수', 3: '미드필더', 4: '공격수' };
const POS = { G: '가드', PG: '가드', SG: '가드', F: '포워드', SF: '포워드', PF: '포워드', SP: '선발 투수', RP: '구원 투수', CP: '마무리 투수', P: '투수', '1B': '1루수', '2B': '2루수', '3B': '3루수', SS: '유격수', LF: '좌익수', CF: '중견수', RF: '우익수', OF: '외야수', IF: '내야수', DH: '지명타자' };
const espnPos = (q) => (q?.abbreviation === 'C' ? (/catcher/i.test(q.displayName ?? q.name) ? '포수' : '센터') : POS[q?.abbreviation] ?? '');
const known = (x) => (x && x !== 'Not Specified' ? x : '');

export function readEspn(json, names = new Map(), stats = {}) {
  const status = (s) => ({ Out: '결장', 'Day-To-Day': '당일 결정', Questionable: '출전 불투명', Doubtful: '출전 불투명', Suspension: '징계' })[s] ?? (/^(\d+)-Day-IL$/.test(s) ? `${s.match(/\d+/)[0]}일 부상자 명단` : s);
  return Object.fromEntries((json.injuries ?? []).map((t) => [t.id, (t.injuries ?? []).map((x) => {
    const d = x.details ?? {}, part = known(d.type), side = { Left: '왼쪽 ', Right: '오른쪽 ' }[d.side] ?? '', detail = known(d.detail);
    const back = d.returnDate?.match(/^\d{4}-(\d\d)-(\d\d)/);
    const en = x.athlete?.displayName ?? '';
    const own = stats[x.athlete?.id ?? x.athlete?.links?.[0]?.href.match(/\/id\/(\d+)/)?.[1]];
    return {
      core: !!own?.core, stat: own?.stat ?? '', pts: own?.pts ?? 0, g: own?.g ?? 0, until: Date.parse(d.returnDate) || 0,
      name: names.get(en) ?? en, en, pos: espnPos(x.athlete?.position), status: status(x.status), out: !/Day-To-Day|Questionable|Doubtful/.test(x.status),
      reason: part ? `${side}${PART[part] ?? part}${detail && detail !== part ? ` ${DETAIL[detail] ?? detail}` : ''}` : '',
      back: back ? `${back[1]}.${back[2]}` : '', late: !!back && Date.parse(d.returnDate) < Date.now() - 864e5, chance: null, date: Date.parse(x.date) || 0,
    };
  }).sort((a, b) => b.core - a.core || b.out - a.out || b.date - a.date)]));
}

export function readEplNews(p) {
  const until = p.news.match(/(?:Expected back|until) (\d{1,2}) ([A-Z][a-z]{2})/), m = until ? MONTH.indexOf(until[2]) + 1 : 0;
  const what = p.news.split(' - ')[0].trim(), part = what.match(/^(.+?) (?:injury|problem|issue)$/i)?.[1] ?? what;
  const word = part && part[0].toUpperCase() + part.slice(1).toLowerCase();
  // 소식에는 연도가 없으므로 소식이 나온 때 뒤로 가장 가까운 해로 본다
  const base = Date.parse(p.date) || Date.now(), day = (y) => Date.UTC(y, m - 1, +until[1]), y = new Date(base).getUTCFullYear();
  return {
    core: !!p.core, stat: p.stat ?? '', share: p.share ?? 0, until: m ? (day(y) < base - 30 * 864e5 ? day(y + 1) : day(y)) : 0,
    name: EPL_KO.get(String(p.code)) ?? p.name, en: p.name, pos: EPL_POS[p.pos] ?? '', status: p.status, out: p.out, reason: /^Suspended/.test(what) ? '' : PART[word] ?? PART[part] ?? what,
    back: m ? `${String(m).padStart(2, '0')}.${until[1].padStart(2, '0')}` : '', chance: p.out ? null : p.chance, date: Date.parse(p.date) || 0,
  };
}
export const readEplAll = (teams) => Object.fromEntries(Object.entries(teams).map(([id, l]) => [id, l.map(readEplNews).sort((a, b) => b.core - a.core || b.out - a.out)]));

// 챔피언십: 'Knee Injury', 'Broken Foot' 같은 짧은 종류만 온다
const EFL_POS = { GK: '골키퍼', DEF: '수비수', MID: '미드필더', FWD: '공격수' };
const EFL_TYPE = { 'ACL Knee Injury': '무릎 십자인대 부상', 'MCL Knee Injury': '무릎 안쪽 인대 부상', 'Achilles Tendon Rupture': '아킬레스건 파열', 'Broken Collarbone': '쇄골 골절', Unknown: '' };
export function readEflOne(p) {
  const broken = p.type.match(/^Broken (.+)$/)?.[1], part = (broken ?? p.type).replace(/ Injury$/, ''), back = p.back.match(/^\d{4}-(\d\d)-(\d\d)/), until = Date.parse(p.back) || 0;
  return {
    core: p.core, stat: p.stat, until, name: EFL_KO.get(String(p.code)) ?? p.name, en: p.name, pos: EFL_POS[p.pos] ?? '', status: p.status, out: p.out,
    reason: EFL_TYPE[p.type] ?? (part ? `${PART[part] ?? part}${broken ? ' 골절' : ''}` : ''),
    back: back ? `${back[1]}.${back[2]}` : '', late: !!until && until < Date.now() - 864e5, chance: p.chance, date: Date.parse(p.date) || 0,
  };
}
export const readEflAll = (teams) => Object.fromEntries(Object.entries(teams).map(([id, l]) => [id, l.map(readEflOne).sort((a, b) => b.core - a.core || b.out - a.out || b.date - a.date)]));

// 이전 명단과 새 명단을 비교해 바뀐 점을 { team, text } 로 돌려준다
export function diffInjuries(before, after) {
  const out = [], total = Object.values(after).reduce((n, l) => n + l.length, 0);
  if (!total) return out; // 명단이 통째로 비면 제공처 오류로 보고 알리지 않는다
  const detail = (p) => [p.reason, p.back, p.chance].join('|');
  for (const team of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const old = new Map((before[team] ?? []).map((p) => [p.en, p])), now = new Map((after[team] ?? []).map((p) => [p.en, p]));
    for (const [en, p] of now) {
      const o = old.get(en);
      if (!o) out.push({ team, text: `${p.name} ${p.status} 추가` });
      else if (o.status !== p.status) out.push({ team, text: `${p.name} ${o.status} → ${p.status}` });
      else if (detail(o) !== detail(p)) out.push({ team, text: `${p.name} ${p.back && p.back !== o.back ? `복귀 예상 ${p.back}로 변경` : p.chance !== o.chance && p.chance !== null ? `출전 가능성 ${p.chance}%로 변경` : '내용 변경'}` });
    }
    for (const [en, p] of old) if (!now.has(en)) out.push({ team, text: `${p.name} 명단에서 빠짐` });
  }
  return out;
}
