import { el, showErrors, copy, store } from '../shared/shell/calculator.js';
import { reader } from '../shared/calc/core.js';
import nhis, { checked } from '../shared/rates/nhis.js';
import labor from '../shared/rates/labor.js';
import income from '../shared/rates/income.js';
import { DEFAULTS, LIMITS, SPANS, check, convert, health, dependent, fixes, deadline, severance, takeHome } from './calc.js';

const $ = id => document.getElementById(id), nf = n => (Math.round(n) || 0).toLocaleString('ko-KR'), won = n => nf(n) + '원', pct = (x, d = 1) => +(x * 100).toFixed(d) + '%';
const sess = { get(k) { try { return sessionStorage.getItem(k); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, v); } catch {} } };
/** 1억 5,000만 원처럼 읽기 쉽게 적는다 */
const read = n => { n = Math.round(n) || 0; const s = n < 0 ? '−' : ''; n = Math.abs(n); const a = Math.floor(n / 1e8), b = Math.floor(n % 1e8 / 1e4), c = n % 1e4, p = [a && nf(a) + '억', b && nf(b) + '만', c && nf(c)].filter(Boolean); return p.length ? s + p.join(' ') + (c ? '원' : ' 원') : '0원'; };
const about = n => Math.abs(n) >= 1e4 ? read(Math.round(n / 1e4) * 1e4) : won(n), signed = n => Math.round(n) ? (n > 0 ? '+' : '−') + nf(Math.abs(n)) : '같음', minus = n => Math.round(n) ? '−' + won(n) : '0원';
/** 끝말에 맞는 조사를 붙인다 */
const eul = s => s + (/[원]$/.test(s) ? '을' : '를');

/* ---------- 칸 ---------- */
const PRIVATE = [['now', '넣지 않음', '지금 기준'], ['irp', '넣어 봄', '기준이 바뀐다면']];
const F = {
  't1.prev': { l: '퇴직 전 한 달 월급', u: 1e4, s: 10, w: '세금을 떼기 전, 상여를 포함한 최근 12개월 평균입니다. 없으면 0으로 두세요.' },
  't1.penM': { l: '국민연금 한 달 금액', u: 1e4, s: 5, w: '세금을 떼기 전 금액입니다. 아직 받지 않으면 0으로 두세요.' },
  't1.fin': { l: '한 해 이자와 배당', u: 1e4, s: 50, w: v => v['t1.fin'] > 1e7 ? '한 해 1,000만 원을 넘어 전액을 소득으로 봅니다.' : '한 해 1,000만 원 이하이면 건강보험 소득에서 뺍니다.' },
  't1.home': { l: '내 집이 있나요?', o: [['own', '있습니다'], ['none', '없습니다', '전월세 등']] },
  't1.propMode': { l: '집값을 무엇으로 적을까요?', o: [['price', '시세'], ['official', '공시가격'], ['taxbase', '과세표준']] },
  't1.propAmt': { l: v => ({ price: '집 시세', official: '집 공시가격', taxbase: '재산세 과세표준' })[v['t1.propMode']], u: 1e4, s: 1000, w: v => ({ price: '실제 팔리는 가격입니다. 공시가격은 어림해서 계산합니다.', official: '「부동산공시가격 알리미」에서 볼 수 있습니다.', taxbase: '재산세 고지서에 적힌 금액입니다. 토지와 상가가 있으면 모두 더해 적으세요. 가장 정확합니다.' })[v['t1.propMode']] },
  't1.houseKind': { l: '집의 종류', o: [['apt', '공동주택', '아파트·빌라'], ['house', '단독주택', '다가구 포함']] },
  't1.oneHome': { l: '우리 집은 1세대 1주택입니다', t: 1 },
  't1.deposit': { l: '전월세 보증금', u: 1e4, s: 500, w: '계약을 다시 하면서 보증금이 10% 넘게 올랐다면, 넘는 부분은 빼고 적으세요.' },
  't1.rent': { l: '한 달 월세', u: 1e4, s: 5, w: '전세이면 0으로 두세요.' },
  't1.due': { l: '첫 지역보험료 납부기한', d: 1, w: '고지서에 적힌 날짜입니다. 적으면 임의계속가입 신청 마감일을 알려 드립니다.' },
  't2.sev': { l: '퇴직금 전체 금액', u: 1e4, s: 500, w: '세금을 떼기 전 금액입니다.' },
  't2.years': { l: '회사에 다닌 햇수', u: 1, n: '년', s: 1, w: '1년이 안 되는 기간은 1년으로 셉니다. 15년 3개월이면 16으로 적으세요.' },
  't2.span': { l: '몇 년에 나눠 받을까요?', o: SPANS.map(n => [String(n), n + '년']) },
  't3.salary': { l: '연봉', u: 1e4, s: 100, w: '세금을 떼기 전, 식대를 포함한 금액입니다.' },
  't3.meal': { l: '한 달 식대', u: 1e4, s: 1, w: '20만 원까지 세금이 없습니다. 회사에서 식사를 받으면 0으로 두세요.' },
  't3.deps': { l: '공제받는 가족 수', u: 1, n: '명', s: 1, w: '나를 포함한 수입니다. 한 해 소득금액이 100만 원 이하인 가족을 셉니다. 2027년에는 300만 원 이하로 넓어집니다.' },
  't3.age': { l: '만 나이', o: [['under60', '60세 미만'], ['over60', '60세 이상', '국민연금 없음']] },
  't3.new65': { l: '만 65세가 지난 뒤 이 회사에 들어갔습니다', t: 1 },
  't3.saving': { l: '한 해 연금저축', u: 1e4, s: 50, w: '한 해 600만 원까지 세금을 줄여 줍니다.' },
  't3.irp': { l: '한 해 IRP·퇴직연금', u: 1e4, s: 50, w: '회사가 넣은 돈은 빼고 내가 더 넣은 돈만 적으세요. 연금저축과 합쳐 900만 원까지입니다.' },
  't4.irp': { l: '한 해 사적연금', u: 1e4, s: 50, w: '연금저축과 IRP에서 한 해 동안 찾는 돈입니다.' },
  't4.mode': { l: '사적연금을 소득에 넣을까요?', o: PRIVATE },
  't4.biz': { l: '한 해 사업소득', u: 1e4, s: 50, w: '필요경비를 뺀 금액입니다. 주택임대소득도 여기에 더해 적으세요.' },
  't4.bizreg': { l: '사업자등록', o: [['0', '없음'], ['1', '있음'], ['2', '주택임대', '소득이 있음']] },
  't4.disabled': { l: '등록장애인이거나 상이 국가유공자·보훈보상대상자입니다', t: 1 },
  't4.wage': { l: '한 해 근로소득', u: 1e4, s: 50, w: '세금을 떼기 전 급여입니다. 비과세 급여는 빼세요. 지역보험료에는 절반만 들어갑니다.' },
  't4.etc': { l: '한 해 기타소득', u: 1e4, s: 50, w: () => movedEtc ? '예전 화면의 「근로·기타소득」에 적은 금액입니다. 근로소득이면 위 칸으로 옮겨 적으세요. 보험료가 줄어듭니다.' : '강연료, 원고료 등에서 필요경비를 뺀 금액입니다.' },
};
const HOUSE = [['t1.home'], ['own', 't1.propMode', 't1.propAmt'], ['price', 't1.houseKind'], ['official', 't1.oneHome'], ['none', 't1.deposit', 't1.rent']];
const WHEN = { own: v => v['t1.home'] === 'own', price: v => v['t1.home'] === 'own' && v['t1.propMode'] === 'price', official: v => v['t1.home'] === 'own' && v['t1.propMode'] !== 'taxbase', none: v => v['t1.home'] === 'none', over60: v => v['t3.age'] === 'over60' };
let S = {}, tab = 0, YEAR = new Date().getFullYear() >= 2027 ? 2027 : 2026, plain = '', movedEtc = false;

/** 저장된 값을 읽는다. 예전 화면의 이름과 형식을 그대로 쓴다: 금액은 원, 1세대 1주택과 점검표는 1과 0 */
function load() {
  const num = k => { const s = store.get(k); return s !== null && s.trim() !== '' && Number.isFinite(+s) ? +s : null; };
  for (const k in F) { const f = F[k], s = store.get(k); S[k] = DEFAULTS[k]; if (s === null) continue; if (f.o) { if (f.o.some(o => o[0] === s)) S[k] = s; } else if (f.t) S[k] = k === 't1.oneHome' ? s !== '0' : s === '1'; else if (f.d) S[k] = s; else if (num(k) !== null) S[k] = num(k); }
  // 더 오래된 화면은 국민연금을 연액(t1.pension), 집을 과세표준(t1.property)으로 저장했다
  if (num('t1.penM') === null && num('t1.pension') !== null) S['t1.penM'] = Math.round(num('t1.pension') / 12e4) * 1e4;
  if (num('t1.propAmt') === null && num('t1.property') !== null) S['t1.propAmt'] = convert({ ...S, 't1.propMode': 'taxbase', 't1.propAmt': num('t1.property') }, S['t1.propMode']);
  if (num('t2.span') !== null && !SPANS.includes(num('t2.span'))) S['t2.span'] = String(SPANS.reduce((a, b) => Math.abs(b - num('t2.span')) < Math.abs(a - num('t2.span')) ? b : a));
  if (store.get('t1.home') === null && S['t1.propAmt'] === 0) S['t1.home'] = 'none';   // 예전 화면에서는 전월세면 0을 적었다
  movedEtc = S['t4.etc'] > 0 && store.get('t4.wage') === null;
}
const save = k => store.set(k, F[k].t ? (S[k] ? '1' : '0') : S[k]);
const show = (k, v) => v === null || v === undefined ? '' : String(+(v / F[k].u).toFixed(4));

function build(k, t) {
  const f = F[k], id = `f${t}-${k.replace('.', '-')}`, label = typeof f.l === 'function' ? f.l(S) : f.l;
  if (f.o) { const lb = `lb-${id}`; return el('div', { className: 'pick', role: 'radiogroup', 'aria-labelledby': lb }, el('span', { className: 'lb', id: lb, textContent: label }), el('div', {}, f.o.map(([v, x, small]) => { const n = el('input', { type: 'radio', name: id, value: v }); n.dataset.k = k; return el('label', {}, n, el('span', { textContent: x }), small && el('small', { textContent: small })); }))); }
  if (f.t) { const n = el('input', { type: 'checkbox', id }); n.dataset.k = k; return el('label', { className: 'tick' }, n, el('span', { textContent: label })); }
  if (f.d) { const n = el('input', { type: 'date', id }); n.dataset.k = k; return el('div', { className: 'f' }, el('label', { htmlFor: id, textContent: label }), n, el('p', { className: 'why', textContent: f.w })); }
  const [lo, hi] = LIMITS[k], n = el('input', { id, type: 'number', inputMode: 'decimal', min: lo / f.u, max: hi / f.u, step: f.s }), b = (d, x, a) => { const y = el('button', { type: 'button', textContent: x, tabIndex: -1, ariaLabel: `${label} ${a}` }); y.dataset.step = d; return y; }; n.dataset.k = k;
  const w = el('p', { className: 'why' }, el('span', { className: 'read' }), el('span')); w.dataset.why = k;
  return el('div', { className: 'f' }, el('label', { htmlFor: id, textContent: label }), el('span', { className: 'num' }, b(-1, '−', '줄이기'), n, el('span', { textContent: f.n ?? '만 원' }), b(1, '+', '늘리기')), w);
}
/** 화면의 칸을 S 와 맞춘다. 지금 적고 있는 칸은 건드리지 않는다 */
function sync(except) {
  for (const n of document.querySelectorAll('[data-k]')) { const k = n.dataset.k; if (n === except) continue; if (n.type === 'radio') n.checked = n.value === String(S[k]); else if (n.type === 'checkbox') n.checked = !!S[k]; else n.value = F[k].d ? S[k] : show(k, S[k]); }
  for (const w of document.querySelectorAll('[data-why]')) { const k = w.dataset.why, f = F[k], v = S[k]; w.children[0].textContent = f.u === 1e4 && v >= 1e8 ? read(v) + '입니다.' : ''; w.children[1].textContent = typeof f.w === 'function' ? f.w(S) : f.w ?? ''; if (typeof f.l === 'function') w.closest('.f').querySelector('label').textContent = f.l(S); }
  for (const n of document.querySelectorAll('[data-when]')) n.hidden = !WHEN[n.dataset.when](S);
}
function change(k, v, from) {
  if (k === 't1.propMode' && v !== S[k] && S['t1.propAmt'] !== null) { S['t1.propAmt'] = convert(S, v, YEAR); save('t1.propAmt'); }   // 같은 집이 되도록 금액도 함께 바꾼다
  S[k] = v; if (k === 't4.wage') movedEtc = false; if (v !== null && v !== undefined) save(k); sync(from); render();
}
const parse = n => { const k = n.dataset.k, f = F[k]; if (n.type === 'radio') return n.value; if (n.type === 'checkbox') return n.checked; if (f.d) return n.value; const s = n.value.trim(); return s === '' || !Number.isFinite(+s) ? null : Math.round(+s * f.u); };

/* ---------- 결과 조각 ---------- */
const row = (t, x, sub, cls = '') => el('tr', { className: cls }, el('th', { scope: 'row' }, t, sub && el('small', { textContent: sub })), el('td', { textContent: x }));
const ledger = (...rows) => el('table', { className: 'ledger' }, el('tbody', {}, rows.flat().filter(Boolean)));
const part = (title, ...c) => el('section', {}, el('h2', { textContent: title }), ...c);
const paint = (n, w, c) => { n.style.setProperty('--w', w); n.style.setProperty('--c', c); return n; };
const bars = list => { const top = Math.max(1, ...list.map(x => x[1])); return el('ul', { className: 'bars', role: 'list' }, list.map(([t, v, c, text]) => el('li', {}, el('span', { textContent: t }), paint(el('i', { ariaHidden: 'true' }), v / top * 100 + '%', `var(${c})`), el('b', { textContent: text ?? won(v) })))); };
const note = (cls, b, t) => el('li', { className: cls }, el('b', { textContent: b }), t), notes = list => part('살펴볼 점', el('ul', { className: 'notes', role: 'list' }, list.filter(Boolean)));
const NAME = { '장기요양_건강보험료대비비율': '장기요양보험료 비율', '지역_월상한': '건강보험료 상한', '직장_보수월액보험료_상한_노사합계': '건강보험료 상한', '지역_월하한': '건강보험료 하한', '직장_보수월액보험료_하한_노사합계': '건강보험료 하한', '공정시장가액비율_1세대1주택': '1세대 1주택의 과세표준 비율', '시세반영률_공동주택': '공동주택의 시세 대비 공시가격 비율', 'employment_insurance.unemployment_employee': '고용보험료율', 'local_tax_credit_ratio': '지방소득세의 세액공제 비율' };
const later = prov => [...new Set(prov.map(k => NAME[k] ?? k))].join(', ');
const houseHow = p => p.lease ? `(보증금 + 월세 × 40) × 30%` : S['t1.home'] === 'none' ? '집과 전월세 보증금 없음' : p.fair ? (p.share ? `시세 ${read(S['t1.propAmt'])} × ${pct(p.share)} × ${pct(p.fair)}` : `공시가격 ${read(S['t1.propAmt'])} × ${pct(p.fair)}`) : '직접 적은 과세표준';
const rate = () => reader(nhis, YEAR);

/* ---------- 건강보험료 비교 ---------- */
function incomeRows(s, r) { const half = pct(r('연금소득_반영률')), fin = s.financial > r('금융소득_합산기준'); return [s.publicPension > 0 && row('국민연금', won(s.publicPension), `한 달 ${read(s.publicPension / 12)} × 12, ${half} 반영`), s.financial > 0 && row('이자와 배당', won(s.financial), fin ? '1,000만 원을 넘어 전액 반영' : '1,000만 원 이하라 넣지 않음'), s.business > 0 && row('사업소득', won(s.business), '전액 반영'), s.wage > 0 && row('근로소득', won(s.wage), `${half} 반영`), s.other > 0 && row('기타소득', won(s.other), '전액 반영'), s.privatePension > 0 && row('사적연금', won(s.privatePension), `넣어 본 값, ${half} 반영`)]; }
function localLedger(h, r) {
  const l = h.local, p = h.property, health = r('건강보험료율');
  return ledger(incomeRows(h.src, r), row('한 달로 나눈 소득', won(h.incomeMonth)), row('소득 보험료', won(l.incomePart), h.incomeMonth <= r('하한적용_소득월액') ? '소득이 적어 가장 낮은 보험료 적용' : `× ${pct(health, 2)}`),
    row(p.lease ? '전월세 평가액' : '재산세 과세표준', won(p.base), houseHow(p)), row('재산 보험료', won(l.propertyPart), l.score ? `1억 원을 뺀 ${read(p.base - r('재산_기본공제'))}, ${nf(l.score)}점 × ${r('재산점수당금액')}원` : '1억 원 이하라 없음'),
    row('건강보험료', won(l.health), l.health >= r('지역_월상한') ? '가장 높은 보험료 적용' : '10원 미만은 버림'), row('장기요양보험료', won(l.care), `건강보험료의 ${pct(r('장기요양_건강보험료대비비율'), 2)}`), row('한 달 합계', won(l.total), '', 'sum'));
}
function tab1() {
  const h = health(S, YEAR), r = rate(), d = dependent(S, YEAR), c = h.cont, L = h.local.total, months = r('임의계속_최대기간'), abs = Math.abs(h.diff ?? 0), better = h.diff > 0 ? '임의계속가입' : '지역가입';
  const due = deadline(S['t1.due'], today()), answer = !c ? [q('지역가입자로 내는 한 달 보험료는'), fig(won(L)), el('p', { textContent: '퇴직 전 월급을 적으면 임의계속가입과 비교해 드립니다.' })]
    : !abs ? [q('두 방법의 한 달 보험료가 같습니다'), fig(won(L))] : [q(h.diff > 0 ? '임의계속가입을 신청하면 한 달에 덜 내는 돈은' : '지역가입자로 내면 한 달에 덜 내는 돈은'), fig(won(abs)), el('p', {}, mark('ok', `${better}이 유리합니다`), ` 지역가입 ${won(L)}, 임의계속가입 ${won(c.total)}`), el('p', { textContent: `지금 조건이 그대로라면 1년에 ${about(abs * 12)}, ${months}개월 동안 ${about(abs * months)} 차이가 납니다.` })];
  const body = [part('한 달 보험료 비교', bars([['지역가입자', L, '--c1'], c && ['임의계속가입자', c.total, '--c2'], ['가족의 피부양자', 0, '--c3', d.ok ? '0원' : '조건을 넘음']].filter(Boolean))), part('지역가입자로 낼 때', localLedger(h, r)),
    c && part('임의계속가입을 할 때', ledger(row('퇴직 전 한 달 월급', won(S['t1.prev'])), row('월급에 매기는 건강보험료', won(c.main), `× ${pct(r('건강보험료율'), 2)}, 그중 절반만 부담`), row('월급 외 소득의 건강보험료', won(c.add), c.add ? '한 해 소득이 2,000만 원을 넘는 부분' : '한 해 소득이 2,000만 원 이하라 없음'), row('장기요양보험료', won(c.total - c.health)), row('한 달 합계', won(c.total), '', 'sum'))),
    notes([due && (due.left >= 0 ? note('no', `임의계속가입 신청 마감일은 ${kdate(due.date)}입니다`, due.left ? `오늘부터 ${nf(due.left)}일 남았습니다. 마감일이 지나면 신청할 수 없습니다.` : '오늘이 마감일입니다.') : note('no', `임의계속가입 신청 마감일이 ${nf(-due.left)}일 지났습니다`, `마감일은 ${kdate(due.date)}이었습니다. 고지서의 납부기한을 다시 확인하고 공단(1577-1000)에 문의하세요.`)),
      c && note('', '임의계속가입은 조건이 있습니다', `퇴직 전 ${r('임의계속_자격확인기간')}개월 가운데 직장가입 기간이 모두 1년 이상이어야 합니다. 첫 지역보험료 납부기한에서 ${r('임의계속_신청기한')}개월이 지나기 전에 신청해야 하고, 퇴직한 다음 날부터 최대 ${months}개월 동안 쓸 수 있습니다.`),
      d.ok ? note('ok', '가족의 피부양자가 되면 보험료가 없습니다', '적은 소득과 재산은 피부양자 조건 안에 있습니다. 직장에 다니는 배우자나 자녀가 있으면 「피부양자 판정」에서 함께 확인하세요.') : note('no', '피부양자 조건은 넘습니다', '무엇이 조건을 넘는지 「피부양자 판정」에서 볼 수 있습니다.'),
      S['t4.irp'] > 0 && S['t4.mode'] === 'now' && note('', '사적연금은 넣지 않고 계산했습니다', '법 조문은 연금소득 전체를 말하지만, 연금저축과 IRP에 보험료를 매기는지는 공단에 확인해야 합니다.'),
      S['t1.home'] === 'own' && S['t1.oneHome'] && note('', '집을 살 때 받은 대출이 있으면 보험료가 줄 수 있습니다', '1세대 1주택이고 집을 산 날 앞뒤 3개월 안에 받은 주택담보대출 등이 대상입니다. 집값 조건이 있고 공단에 알려야 합니다. 이 계산에는 넣지 않았습니다.'),
      note('', '소득과 재산이 적으면 보험료를 더 줄여 주는 제도가 있습니다', '65세 이상 어르신이 있는 세대, 55세 이상 여성이 혼자 사는 세대 등이 대상입니다. 이 계산에는 넣지 않았으니 공단(1577-1000)에 확인하세요.')])];
  return { answer, body, prov: h.provisional, peek: [!c ? '지역가입자 보험료' : !abs ? '두 방법이 같습니다' : `${better}이 유리합니다`, !c || !abs ? '월 ' + won(L) : `월 ${won(abs)} 덜 냄`],
    text: ['[퇴직 후 건강보험료] ' + YEAR + '년 기준', `지역가입자: 월 ${won(L)}`, c ? `임의계속가입자: 월 ${won(c.total)}` : null, c && abs ? `${better}이 월 ${won(abs)} 유리합니다.` : null, `피부양자 조건: ${d.ok ? '맞음' : '넘음'}`] };
}
/* ---------- 퇴직금 ---------- */
function tab2() {
  const s = severance(S, YEAR), p = s.pension, less = p.saved, range = g => g.to ? `${g.from}년 차부터 ${g.to}년 차` : `${g.from}년 차부터`;
  const answer = !s.pay ? [q('퇴직금을 적으면 세금을 계산합니다'), fig('0원')] : !s.total ? [q('이 퇴직금에는 세금이 없습니다'), fig('0원'), el('p', { textContent: '공제액이 퇴직금보다 커서 한 번에 받아도, 나눠 받아도 세금을 내지 않습니다.' })]
    : [q(`${p.span}년 동안 연금으로 받으면 줄어드는 세금은`), fig(won(less)), el('p', {}, mark('ok', `세금이 ${(less / s.total * 100).toFixed(1)}% 줄어듭니다`), ` 한 번에 받으면 ${won(s.total)}, 나눠 받으면 ${won(p.total)}`), el('p', { textContent: `해마다 ${read(p.per)}씩 받습니다. 한 달로 나누면 ${about(p.per / 12)}입니다.` })];
  const body = [part('받는 방법에 따른 세금', bars([['한 번에 받기', s.total, '--c1'], [`${p.span}년 나눠 받기`, p.total, '--c2']])),
    part('한 번에 받을 때', ledger(row('퇴직금', won(s.pay)), row('근속연수공제', minus(s.service), `${s.years}년 근무`), row('1년치로 바꾼 급여', won(s.converted), '공제한 금액 ÷ 근속연수 × 12'), row('환산급여공제', minus(s.convertedDeduction)), row('세금을 매기는 금액', won(s.base)), row('퇴직소득세', won(s.tax), '기본세율로 구한 세금 ÷ 12 × 근속연수'), row('지방소득세', won(s.local), '퇴직소득세의 10%'), row('세금 합계', won(s.total), `퇴직금의 ${(s.pay ? s.total / s.pay * 100 : 0).toFixed(2)}%`, 'sum'))),
    part('연금으로 나눠 받을 때', ledger(row('해마다 받는 돈', won(p.per)), p.groups.map(g => g.years > 0 && row(range(g), won(g.tax), `${g.years}년 동안, 원래 세금의 ${pct(g.keep)}`)), row('세금 합계', won(p.total), '지방소득세 포함', 'sum'), row('줄어드는 세금', won(less)))),
    part('받는 기간 비교', el('div', { className: 'scroll' }, el('table', { className: 'ledger wide' }, el('thead', {}, el('tr', {}, ['단위: 원', '해마다 받는 돈', '세금', '줄어드는 세금'].map(t => el('th', { scope: 'col', textContent: t })))), el('tbody', {}, s.spans.map(x => el('tr', {}, el('th', { scope: 'row', textContent: x.span + '년', className: x.span === p.span ? 'cur' : '' }), [nf(x.per), nf(x.total), nf(x.saved)].map(t => el('td', { textContent: t, className: x.span === p.span ? 'cur' : '' })))))))),
    notes([note('', '해마다 찾을 수 있는 한도가 있습니다', `첫해 한도는 계좌에 있는 돈의 12%입니다.${s.pay ? ` 이 계산에서는 ${read(s.pay * .12)}이고, 해마다 ${read(p.per)}을 받아 한도 안에 있습니다.` : ''} 한도를 넘겨 찾은 돈은 세금이 줄지 않습니다.`), note('', '연금으로 받으려면 55세가 지나야 합니다', '퇴직금을 IRP 같은 연금계좌에 넣고 연금으로 받겠다고 신청해야 합니다.'), note('', '이미 통장으로 받았어도 60일 안에는 되돌릴 수 있습니다', '받은 날부터 60일 안에 IRP에 넣으면 회사가 뗀 퇴직소득세를 돌려받을 수 있습니다.')])];
  return { answer, body, prov: [], peek: [s.total ? `${p.span}년 나눠 받으면` : '퇴직금 세금', s.total ? won(less) + ' 줄어듦' : '0원'], text: [`[퇴직금 세금] ${YEAR}년 기준`, `퇴직금 ${read(s.pay)}, 근속 ${s.years}년`, `한 번에 받을 때 세금: ${won(s.total)}`, `${p.span}년 연금으로 받을 때 세금: ${won(p.total)}`, `줄어드는 세금: ${won(less)}`] };
}
/* ---------- 연봉 실수령액 ---------- */
function tab3() {
  const a = takeHome(S, 2026), b = takeHome(S, 2027), x = YEAR === 2027 ? b : a, d = b.net - a.net, half = Math.round(d), L = y => reader(labor, y)('national_pension.employee_rate'), cur = y => y === YEAR ? 'cur' : '';
  const line = (t, k, sum) => { const v = b[k] - a[k], good = k === 'net' ? v > 0 : v < 0; return el('tr', { className: sum ? 'sum' : '' }, el('th', { scope: 'row', textContent: t }), el('td', { className: cur(2026), textContent: nf(a[k]) }), el('td', { className: cur(2027), textContent: nf(b[k]) }), el('td', { className: !Math.round(v) ? '' : good ? 'more' : 'less', textContent: signed(v) })); };
  const answer = !x.salary ? [q('연봉을 적으면 한 달에 받는 돈을 계산합니다'), fig('0원')] : [q(`${YEAR}년에 한 달에 받는 돈은`), fig(won(x.net)), el('p', {}, half ? mark(half < 0 ? 'no' : 'ok', `2027년에는 2026년보다 매달 ${won(Math.abs(d))} ${half < 0 ? '적습니다' : '많습니다'}`) : mark('ok', '2026년과 2027년이 같습니다')), el('p', { textContent: `세전 월급 ${won(x.month)}에서 보험료와 세금 ${won(x.sum)}을 뺀 금액입니다. 2027년과의 차이를 한 해로 더하면 ${about(Math.abs(d) * 12)}입니다.` })];
  const parts = [['4대보험료', x.insurance, '--c1'], ['소득세와 지방소득세', x.tax, '--c2'], ['받는 돈', x.net, '--c3']], c = x.settle;
  const body = [x.salary > 0 && part('월급은 이렇게 나뉩니다', el('div', { className: 'stack', ariaHidden: 'true' }, parts.map(([, v, k]) => paint(el('i'), Math.max(0, v), `var(${k})`))), el('ul', { className: 'keys', role: 'list' }, parts.map(([t, v, k]) => paint(el('li', {}, el('span', { textContent: t }), el('b', { textContent: `${won(v)} (${(v / x.month * 100).toFixed(1)}%)` })), 0, `var(${k})`)))),
    part('한 달에 빠지는 돈', el('div', { className: 'scroll' }, el('table', { className: 'ledger wide' }, el('thead', {}, el('tr', {}, el('th', { scope: 'col', textContent: '단위: 원' }), el('th', { scope: 'col', className: cur(2026) }, '2026년', el('small', { textContent: '7~12월' })), el('th', { scope: 'col', className: cur(2027) }, '2027년', el('small', { textContent: '1~6월' })), el('th', { scope: 'col', textContent: '차이' }))), el('tbody', {}, line('국민연금', 'np'), line('건강보험', 'hi'), line('장기요양', 'ltc'), line('고용보험', 'ei'), line('소득세', 'it'), line('지방소득세', 'lt'), line('빠지는 돈', 'sum', 1), line('받는 돈', 'net', 1))))),
    part(`${YEAR}년 소득세는 이렇게 구했습니다`, ledger(row('세금을 매기는 급여', won(x.gross), '연봉에서 비과세 식대를 뺀 금액'), row('공제한 뒤 금액', won(c.base), c.extra ? '근로소득공제, 가족 공제, 국민연금과 보험료를 뺌' : '근로소득공제, 가족 공제, 국민연금을 뺌'), row('산출세액', won(c.tax)), row('근로소득 세액공제', minus(Math.min(c.tax, c.credit))), c.standard > 0 && row('표준세액공제', minus(c.standard), '남은 세금까지만 공제'), x.savingCounted > 0 && row('연금저축·IRP 세액공제', minus(c.pensionCredit), `${read(x.savingCounted)} × ${pct(x.creditRate)}, 남은 세금까지만 공제`), row('한 해 소득세', won(c.due), '지방소득세는 이 금액의 10%', 'sum'))),
    notes([note('', '회사 급여명세서와 다를 수 있습니다', '연말정산까지 마친 한 해 세금을 12로 나눈 값입니다. 의료비, 교육비, 보험료, 신용카드 공제와 자녀 세액공제는 넣지 않아 실제 세금은 더 적을 수 있습니다.'),
      S['t3.age'] === 'over60' ? note('ok', '60세부터는 월급에서 국민연금을 떼지 않습니다', S['t3.new65'] ? '65세가 지나 새로 들어간 회사에서는 고용보험의 실업급여 보험료도 내지 않습니다.' : '고용보험료는 65세가 되기 전부터 다녔다면 계속 냅니다.') : note('', '2027년에는 국민연금 보험료가 오릅니다', `내가 내는 비율이 월급의 ${pct(L(2026), 2)}에서 ${pct(L(2027), 2)}로 바뀝니다. 건강보험료율은 그대로입니다.`),
      a.npBefore !== a.np && note('', `2026년 6월까지는 국민연금이 한 달 ${won(a.npBefore)}이었습니다`, `국민연금을 매기는 월급의 상한과 하한은 해마다 7월에 바뀝니다. 2026년 1~6월은 40만 원부터 637만 원, 7월부터 2027년 6월까지는 41만 원부터 659만 원입니다. 위 표는 7월부터의 금액 ${won(a.np)}으로 계산했습니다.`),
      x.savingOver > 0 && note('no', `${eul(read(x.savingOver))} 넘게 넣었습니다`, '연금저축은 한 해 600만 원, IRP와 합쳐 900만 원까지만 세금을 줄여 줍니다. 넘는 금액은 계산에서 뺐습니다.'), x.savingCounted > 0 && note('', '연금저축과 IRP에 넣은 돈은 받는 돈에서 빼지 않았습니다', '줄어드는 세금만 넣었습니다. 보통 다음 해 연말정산 때 한꺼번에 돌려받습니다.'),
      note('', '2027년 금액은 어림값입니다', `${later(b.provisional)}은 2027년 값이 확인되지 않아 2026년 값을 썼습니다. 국민연금을 매기는 월급의 상한도 2027년 7월에 다시 바뀝니다.`)])];
  return { answer, body, prov: x.provisional, peek: [`${YEAR}년 한 달에 받는 돈`, won(x.net)], text: ['[연봉 실수령액]', `연봉 ${read(x.salary)}, 공제받는 가족 ${S['t3.deps']}명`, `2026년: 월 ${won(a.net)}`, `2027년: 월 ${won(b.net)}`, `${YEAR}년 한 달에 빠지는 돈: 4대보험료 ${won(x.insurance)}, 세금 ${won(x.tax)}`] };
}
/* ---------- 피부양자 ---------- */
const FIX = {
  property: (f, d) => ['재산세 과세표준이 9억 원을 넘습니다', `지금 ${read(d.property.owned)}으로 ${read(f.gain)} 많습니다. 소득을 줄여도 피부양자가 될 수 없으니 1세대 1주택에 해당하는지, 재산세 고지서의 과세표준이 얼마인지 먼저 확인하세요.`],
  incomeAfter: f => ['재산이 줄어든 뒤에는 소득도 봅니다', `과세표준이 5억 4천만 원 이하이면 소득 한도는 한 해 ${read(f.limit)}입니다. 지금 소득 ${read(f.after)}은 ${f.after <= f.limit ? '이 한도 안입니다.' : '이 한도도 넘습니다.'}`],
  fin: (f, d) => ['이자와 배당을 한 해 1,000만 원 이하로 줄이면', `지금 ${eul(read(d.src.financial))} 모두 소득으로 봅니다. 1,000만 원 이하가 되면 전액이 빠집니다. 예금 만기를 여러 해로 나누는 방법이 있습니다. ${after(f, d)}`],
  finKeep: f => ['이자와 배당은 1,000만 원을 넘지 않게 살펴보세요', `앞으로 ${read(f.left)}까지는 소득에 들어가지 않습니다. 조금이라도 넘으면 전액이 들어갑니다.`],
  private: (f, d) => ['사적연금을 두 배 긴 기간에 나눠 받으면', `한 해에 받는 돈이 절반으로 줄어듭니다. ${after(f, d)}`],
  privateOut: (f, d) => ['사적연금은 지금 넣지 않았습니다', `한 해 ${read(d.irp)}을 소득에 넣으면 소득 합계가 ${read(f.after)}이 됩니다. 결정된 내용은 아닙니다.`],
  pension: (f, d) => [d.gap < 0 ? '국민연금이 이 금액 이하이면 소득 조건에 맞습니다' : '국민연금이 늘어날 때 살펴볼 금액이 있습니다', `다른 소득이 그대로라면 국민연금이 한 달 ${read(f.monthly)} 이하여야 합니다. 일찍 받으면 연금이 평생 줄어드니, 건강보험료만 보고 정하지는 마세요.`],
  others: (f, d) => ['국민연금을 빼도 소득 한도에 닿습니다', `국민연금이 아닌 소득만 ${read(f.others)}입니다. 한도 ${read(d.limit)}과 비교해 다른 소득부터 살펴보세요.`],
  business: (f, d) => ['사업소득을 정리하면', `${d.disabled ? '등록장애인 등은 사업소득이 한 해 500만 원 이하여야 합니다.' : d.rent ? '주택임대소득은 사업자등록이 없어도 소득금액이 있으면 조건에 맞지 않습니다.' : d.registered ? '사업자등록이 있으면 사업소득이 조금만 있어도 조건에 맞지 않습니다.' : '사업자등록이 없으면 한 해 500만 원까지 괜찮습니다.'} 등록과 소득 신고는 세무서나 세무사와 확인하세요. ${after(f, d, true)}`],
};
const after = (f, d, biz) => `소득 합계는 ${read(f.after)}이 되어 ${f.ok ? '조건에 맞습니다.' : !biz && d.bizFail ? '줄지만, 사업소득 때문에 여전히 조건에 맞지 않습니다.' : `아직 한도를 ${read(f.after - d.limit)} 넘습니다.`}`;
function tab4() {
  const d = dependent(S, YEAR), alt = dependent(S, YEAR, !d.withPrivate), r = rate(), L = d.health.local.total, c = d.health.cont, s = d.src, top = Math.max(d.total, d.limit) * 1.12;
  const reason = d.band === 'over' ? '재산세 과세표준이 9억 원을 넘습니다' : d.gap < 0 ? `소득이 한도보다 ${read(-d.gap)} 많습니다` : d.rent ? '주택임대소득이 있습니다' : d.registered && !d.disabled ? '사업자등록이 있고 사업소득이 있습니다' : '사업소득이 한 해 500만 원을 넘습니다';
  const answer = d.ok ? [q('피부양자 조건에 맞습니다. 소득 한도까지 남은 금액은'), fig(read(d.gap)), el('p', {}, mark('ok', '소득과 재산이 조건 안에 있습니다'), ` 한 해 소득 ${read(d.total)}, 한도 ${read(d.limit)}`), el('p', { textContent: '피부양자로 있는 동안 내 건강보험료는 0원입니다.' })]
    : [q('피부양자 조건을 넘습니다. 지역가입자가 되면 한 달 보험료는'), fig(won(L)), el('p', {}, mark('no', reason)), d.gap >= 0 && d.band !== 'over' ? el('p', { textContent: `소득 합계 ${read(d.total)}은 한도 안이지만, 사업소득 조건에 맞지 않습니다.` }) : null];
  const g = el('div', { className: 'gauge', ariaHidden: 'true' }, paint(el('i'), d.total / top * 100 + '%', d.gap < 0 ? 'var(--c4)' : 'var(--c1)'), el('span', { textContent: `한도 ${read(d.limit)}` })); g.style.setProperty('--x', d.limit / top * 100 + '%');
  const list = fixes(d, YEAR);
  const body = [part('한 해 소득과 한도', g, el('p', { textContent: `한 해 소득은 ${read(d.total)}이고 한도는 ${read(d.limit)}입니다.${d.band === 'middle' ? ' 재산세 과세표준이 5억 4천만 원을 넘어 한도가 1,000만 원으로 낮아졌습니다.' : ''}` })),
    part('피부양자 조건 장부', ledger(row('국민연금', won(s.publicPension), s.publicPension ? `한 달 ${read(s.publicPension / 12)} × 12, 전액 반영` : '없음'), row('이자와 배당', won(d.finIn), s.financial ? `받은 돈 ${read(s.financial)}, ${d.finIn ? '1,000만 원을 넘어 전액 반영' : '1,000만 원 이하라 넣지 않음'}` : '없음'), row('사적연금', won(s.privatePension), d.irp ? `받은 돈 ${read(d.irp)}, ${d.withPrivate ? '소득에 넣어 봄' : '지금 기준으로 넣지 않음'}` : '없음'), row('사업소득', won(s.business), d.rent ? '주택임대소득 있음' : d.registered ? '사업자등록 있음' : '사업자등록 없음'), row('근로소득', won(s.wage), s.wage ? '전액 반영' : '없음'), row('기타소득', won(s.other), s.other ? '전액 반영' : '없음'), row('소득 합계', won(d.total), '', 'sum'),
      row('소득 한도', won(d.limit)), row(d.gap < 0 ? '한도를 넘은 금액' : '한도까지 남은 금액', won(Math.abs(d.gap)), '', d.gap < 0 ? 'out' : ''), row('재산세 과세표준', won(d.property.owned), S['t1.home'] === 'none' ? '전월세 보증금은 이 조건에 넣지 않음' : houseHow(d.property)), row('재산 구간', { over: '9억 원 초과', middle: '5억 4천만 원 초과', low: '5억 4천만 원 이하' }[d.band], { over: '소득과 관계없이 맞지 않음', middle: '소득 한도 1,000만 원', low: '소득 한도 2,000만 원' }[d.band], d.band === 'over' ? 'out' : ''))),
    part(d.ok ? '만약 지역가입자가 된다면' : '지역가입자가 되면 내는 돈', localLedger(d.health, r)),
    list.length > 0 && part(d.ok ? '조건을 지키려면' : '조건에 맞추려면', el('ul', { className: 'notes', role: 'list' }, list.map(f => { const [b, t] = FIX[f.id](f, d); return note(f.ok ? 'ok' : 'no', b, t); }))),
    notes([!d.ok && c && note(c.total < L ? 'ok' : '', c.total < L ? `임의계속가입이 한 달에 ${won(L - c.total)} 적습니다` : c.total > L ? `임의계속가입은 한 달에 ${won(c.total - L)} 많습니다` : '임의계속가입 보험료도 같습니다', `「건강보험료 비교」에 적은 퇴직 전 월급 ${read(S['t1.prev'])}으로 계산하면 임의계속가입은 월 ${won(c.total)}, 지역가입은 월 ${won(L)}입니다.`),
      d.irp > 0 && note(alt.ok === d.ok ? '' : 'no', d.withPrivate ? `사적연금을 빼면 ${alt.ok ? '조건에 맞습니다' : '그래도 조건을 넘습니다'}` : `사적연금을 넣으면 ${alt.ok ? '그래도 조건에 맞습니다' : '조건을 넘습니다'}`, `그때의 소득 합계는 ${read(alt.total)}입니다. 보건복지부는 2026년 11월 4일에 사적연금에 보험료를 매기는 일은 결정된 것이 없다고 밝혔습니다.`),
      note('', '배우자의 소득도 조건에 맞아야 합니다', '결혼했다면 부부가 모두 소득 조건에 맞아야 합니다. 재산은 각자 따로 봅니다. 배우자 소득은 이 계산에 넣지 않았습니다.'), note('', '가족의 직장 건강보험이 있어야 합니다', '직장에 다니는 배우자, 자녀, 부모 등이 피부양자로 올려야 합니다. 형제자매는 조건이 더 까다로워 여기서는 판정하지 않습니다.'), note('', '실제 판정은 공단이 합니다', '공단은 국세청 소득 자료와 지방자치단체의 재산세 과세표준으로 판정합니다. 신고하기 전에 공단(1577-1000)에 확인하세요.')])];
  return { answer, body, prov: d.provisional, peek: [d.ok ? '피부양자 조건에 맞음' : '피부양자 조건을 넘음', d.ok ? `여유 ${read(d.gap)}` : `월 ${won(L)}`], text: [`[피부양자 판정] ${YEAR}년 기준`, d.ok ? '피부양자 조건에 맞습니다.' : `피부양자 조건을 넘습니다. ${reason}.`, `한 해 소득 ${read(d.total)}, 한도 ${read(d.limit)}`, `재산세 과세표준 ${read(d.property.owned)}`, `지역가입자 보험료: 월 ${won(L)}`] };
}
const q = t => el('p', { className: 'q', textContent: t }), fig = t => el('span', { className: 'fig', textContent: t }), mark = (c, t) => el('span', { className: 'mark ' + c, textContent: t });
const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); }, kdate = s => s.split('-').map(Number).map((n, i) => n + '년월일'[i]).join(' ');

/* ---------- 계산 기준 ---------- */
const HOUSE_BASIS = '집 시세만 알면 공시가격을 어림합니다. 공동주택은 시세의 69%, 단독주택은 53.6%입니다(국토교통부 발표 평균). 과세표준은 공시가격에 1세대 1주택이면 43~45%, 그 밖에는 60%를 곱합니다. (지방세법 시행령 제109조)', LATER = '2027년 장기요양보험료율과 건강보험료 상·하한은 확인되지 않아, 2027년을 골라도 2026년 값을 씁니다. 장기요양보험료율을 소득의 0.9994%로 올리는 안이 예고됐지만 공포된 것을 확인하지 못했습니다. 그대로 시행되면 보험료가 조금 오릅니다.';
const BASIS = {
  1: [['지역가입자 보험료는 소득에 7.19%를 곱하고, 재산 점수에 211.5원을 곱해 더합니다. 연금과 근로소득은 절반, 사업·기타소득은 전액을 봅니다. 이자와 배당은 한 해 1,000만 원을 넘을 때만 전액을 넣습니다. (국민건강보험법 시행령 제44조, 시행규칙 제44조)', '재산은 과세표준에서 1억 원을 뺀 뒤 60개 등급으로 점수를 매깁니다. 집이 없으면 (보증금 + 월세 × 40)의 30%를 재산으로 봅니다. (시행령 별표 4, 시행규칙 별표 8)', '한 달 소득이 28만 원 이하이면 소득 보험료는 20,160원입니다. 건강보험료는 한 달 4,591,740원을 넘지 않습니다. (월별 건강보험료액의 상한과 하한에 관한 고시)', '임의계속가입 보험료는 퇴직 전 12개월 평균 월급에 7.19%를 곱해 절반을 줄인 금액입니다. 월급 외 소득이 한 해 2,000만 원을 넘으면 넘는 부분의 보험료를 더합니다. (국민건강보험법 제71조·제110조, 보험료 경감고시 제9조)', '장기요양보험료는 건강보험료의 13.14%입니다. (노인장기요양보험법 제9조)', HOUSE_BASIS, '국민건강보험공단 모의계산 결과와 비교해 확인했습니다. 공단 모의계산은 연금 절반에 만 원 미만이 있으면 올려서 계산해 몇십 원 다를 수 있습니다.', LATER],
    ['주택대출 공제. 대출을 받은 날짜, 집값, 신고 여부에 따라 달라집니다.', '65세 이상 세대, 농어촌, 장애인 세대 등의 보험료 경감.', '가족의 소득과 재산. 지역보험료는 세대 전체를 더해 매기므로 함께 사는 지역가입자가 있으면 실제 금액이 더 많습니다.', '집이 없고 토지나 상가가 있는 경우의 전월세 합산. 이때는 「내 집이 있습니다」와 「과세표준」을 골라 재산세 과세표준만 적을 수 있습니다.', '과세표준이 갑자기 오르지 않게 하는 상한. 공시가격이 많이 오른 집은 실제 보험료가 더 적을 수 있습니다.']],
  2: [['퇴직금에서 근속연수공제와 환산급여공제를 뺀 뒤 기본세율 6~45%로 세금을 구합니다. (소득세법 제48조, 제55조)', '연금으로 받으면 실제로 받은 10년 차까지 원래 세금의 70%, 20년 차까지 60%, 그다음부터 50%만 냅니다. (소득세법 제129조)', '지방소득세 10%를 더했습니다. (지방세법 제103조의13)', '해마다 같은 금액을 받고, 계좌의 돈이 불어나지 않는다고 보았습니다.', '2027년에도 퇴직금 세금 기준은 2026년과 같습니다.'], ['계좌에서 불어난 돈의 세금. 나이에 따라 3.3~5.5%가 붙습니다.', '한 해 중간에 받는 방법을 바꾸는 경우와 한도를 넘겨 찾는 경우.', '2013년 3월 전에 가입한 연금계좌의 한도 특례. 햇수를 6년 차부터 셉니다.', '임원 퇴직금 한도와 중간정산.']],
  3: [['국민연금은 월급에서 1,000원 미만을 버린 금액에 2026년 4.75%, 2027년 5%를 곱합니다. 월급이 41만 원보다 적으면 41만 원, 659만 원보다 많으면 659만 원으로 봅니다. 2026년 7월부터 2027년 6월까지의 기준이며, 2026년 6월까지는 40만 원과 637만 원이었습니다. 한 해 소득세도 이 금액을 열두 달 낸 것으로 계산합니다. 60세부터는 떼지 않습니다. (국민연금법 제8조, 시행령 제5조)', '건강보험은 월급의 3.595%, 장기요양은 건강보험료의 13.14%, 고용보험은 월급의 0.9%입니다. 65세가 지나 새로 취업하면 고용보험의 실업급여 보험료를 내지 않습니다. (고용산재보험료징수법 제13조)', '소득세는 근로소득공제, 가족 한 명에 150만 원 공제, 국민연금 공제를 뺀 뒤 기본세율로 구합니다. 표준세액공제 13만 원과 보험료 소득공제 가운데 세금이 적은 쪽을 씁니다. (소득세법 제47조, 제50조부터 제52조, 제55조, 제59조, 제59조의4)', '연금저축은 한 해 600만 원, IRP와 합쳐 900만 원까지 공제합니다. 총급여 5,500만 원 이하이면 15%, 넘으면 12%이고 지방소득세도 그만큼 줄어듭니다. (소득세법 제59조의3)', '2027년에는 공제받는 가족의 소득 기준이 100만 원에서 300만 원으로, 급여만 있으면 500만 원에서 750만 원으로 넓어집니다. (소득세법 제50조)', '2027년 장기요양보험료율, 고용보험료율, 건강보험료 상·하한은 확인되지 않아 2026년 값을 썼습니다. 장기요양보험료율을 올리는 안이 예고돼, 그대로 시행되면 받는 돈이 조금 줄어듭니다.'], ['신용카드, 의료비, 교육비, 보장성보험, 월세, 기부금 공제와 자녀 세액공제.', '70세 이상 가족과 장애인 추가 공제.', '한 달 60시간 미만으로 일하는 사람의 보험 제외.', '월급 외 소득이 한 해 2,000만 원을 넘을 때 더 내는 건강보험료.', '2027년 청년 퇴직연금 추가 공제. 청년의 범위를 정한 시행령을 확인하지 못했습니다.']],
  4: [['이자, 배당, 사업, 근로, 연금, 기타소득을 더해 한 해 2,000만 원 이하여야 합니다. 국민연금은 받은 금액 전액을 봅니다. (국민건강보험법 시행규칙 제44조, 별표 1의2)', '이자와 배당은 합계가 1,000만 원 이하이면 넣지 않고, 넘으면 전액을 넣습니다. (시행규칙 제44조)', '사업소득은 없어야 합니다. 사업자등록이 없거나 등록장애인, 상이 국가유공자 등이면 한 해 500만 원까지 없는 것으로 봅니다. 주택임대소득은 사업자등록이 없어도 이 예외에 들지 않습니다. (별표 1의2 제1호)', '재산세 과세표준이 5억 4천만 원 이하여야 합니다. 9억 원까지는 소득이 한 해 1,000만 원 이하이면 됩니다. (별표 1의2 제2호)', '지역보험료는 「건강보험료 비교」와 같은 방법으로 계산합니다.', HOUSE_BASIS, LATER], ['배우자의 소득, 함께 사는지, 가족 관계 조건.', '형제자매의 재산 조건(과세표준 1억 8천만 원 이하).', '사적연금에 보험료를 매기는 실제 처리. 시행령 제41조는 연금소득 전체를 말하지만 공단의 공식 문서로 확인하지 못해, 처음에는 넣지 않습니다.', '재건축으로 생긴 사업소득의 예외.']],
};
const PRESETS = {
  1: [['전월세, 연금 월 100만 원', { 't1.home': 'none', 't1.deposit': 0, 't1.rent': 0, 't1.penM': 1e6, 't1.fin': 0, 't1.prev': 3e6 }], ['집 5억 원, 연금 월 150만 원', { price: 5e8, 't1.penM': 15e5, 't1.fin': 3e6, 't1.prev': 4e6 }], ['집 10억 원, 이자·배당 있음', { price: 1e9, 't1.penM': 2e6, 't1.fin': 2e7, 't1.prev': 5e6 }]],
  2: [['1억 원, 10년 근무', { 't2.sev': 1e8, 't2.years': 10, 't2.span': '10' }], ['1억 5천만 원, 15년 근무', { 't2.sev': 15e7, 't2.years': 15, 't2.span': '15' }], ['3억 원, 25년 근무', { 't2.sev': 3e8, 't2.years': 25, 't2.span': '25' }]],
  3: [['연봉 4천만 원', { 't3.salary': 4e7 }], ['연봉 6천만 원', { 't3.salary': 6e7 }], ['연봉 1억 원', { 't3.salary': 1e8 }]],
  4: [['소득 1,800만 원', { price: 6e8, 't1.penM': 1e6, 't1.fin': 6e6, 't4.irp': 6e6, 't4.biz': 0, 't4.bizreg': '0', 't4.wage': 0, 't4.etc': 6e6 }], ['이자·배당이 많을 때', { price: 5e8, 't1.penM': 1e6, 't1.fin': 11e6, 't4.irp': 0, 't4.biz': 0, 't4.bizreg': '0', 't4.wage': 0, 't4.etc': 0 }], ['재산이 많을 때', { price: 23e8, 't1.oneHome': false, 't1.penM': 8e5, 't1.fin': 3e6, 't4.irp': 12e6, 't4.biz': 0, 't4.bizreg': '0', 't4.wage': 0, 't4.etc': 0 }]],
};

/* ---------- 그리기 ---------- */
const VIEW = { 1: tab1, 2: tab2, 3: tab3, 4: tab4 };
const message = (k, why) => { const f = F[k], n = v => f.u === 1e4 ? read(v) : v + f.n; return { empty: '숫자를 적어 주세요.', low: `${n(LIMITS[k][0])} 이상으로 적어 주세요.`, high: `${n(LIMITS[k][1])} 이하로 적어 주세요.`, over: '식대가 월급보다 많습니다. 다시 확인해 주세요.' }[why]; };
function render() {
  if (!tab) return; const p = $('p' + tab), box = p.querySelector('.result'), e = check(S, tab), bad = Object.keys(e).length > 0; showErrors(p.querySelector('form'), e, message);
  for (const n of box.children) if (n.dataset.r !== 'answer') n.hidden = bad; if (bad) { box.querySelector('[data-r="answer"]').replaceChildren(q('붉게 표시된 칸을 고치면 결과가 나옵니다.')); $('peek-t').textContent = '고칠 칸이 있습니다'; $('peek-a').textContent = '고칠 칸 보기'; $('peek-a').href = '#' + p.querySelector('[aria-invalid="true"]').id; $('year-note').textContent = ''; return; }
  $('peek-a').textContent = '결과 보기'; $('peek-a').href = '#r' + tab; const v = VIEW[tab](); box.querySelector('[data-r="answer"]').replaceChildren(...v.answer.filter(Boolean)); box.querySelector('[data-r="body"]').replaceChildren(...v.body.filter(Boolean)); $('peek-t').replaceChildren(v.peek[0], el('b', { textContent: v.peek[1] }));
  $('year-note').textContent = YEAR === 2026 ? '' : v.prov.length ? `2027년 값이 확인되지 않은 항목은 2026년 값으로 계산했습니다: ${later(v.prov)}.` : '퇴직금 세금 기준은 2026년과 같습니다.';
  plain = [...v.text.filter(Boolean), '', '연금계산소 https://dkw-kr.github.io/preview/tax-nhis-calculator/'].join('\n'); p.querySelector('.say').textContent = ''; p.querySelector('.plain').hidden = true;
}
let watch;
function open(n, move) {
  tab = n; document.body.classList.add('open'); $('yearbar').hidden = $('peek').hidden = false; sess.set('tab', String(n));
  for (const b of document.querySelectorAll('.tabs button')) { const on = +b.dataset.tab === n; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }
  for (let k = 1; k <= 4; k++) { $('p' + k).hidden = k !== n; if (k !== n) showErrors($('p' + k).querySelector('form'), {}, message); }
  for (const d of $('p' + n).querySelectorAll('[data-more]')) if ([...d.querySelectorAll('[data-k]')].some(x => S[x.dataset.k] !== DEFAULTS[x.dataset.k])) d.open = true;
  watch?.disconnect(); watch = new IntersectionObserver(([e]) => $('peek').classList.toggle('away', e.isIntersecting), { threshold: 0.02 }); watch.observe($('r' + n)); render(); if (move) $('ask').scrollIntoView({ block: 'start' });
}
const countTodos = () => { for (const t of document.querySelectorAll('.todo')) { const a = [...t.querySelectorAll('[data-todo]')]; t.querySelector('[data-count]').textContent = `${a.length}개 가운데 ${a.filter(x => x.checked).length}개 확인`; } };

load();
for (const i of document.querySelectorAll('i[data-f]')) { const t = i.closest('[role="tabpanel"]').id.slice(1), k = i.dataset.f; if (k !== 'house') { i.replaceWith(build(k, t)); continue; } i.replaceWith(...HOUSE.map(([w, ...ks]) => { if (!WHEN[w]) return build(w, t); const d = el('div', {}, ks.map(x => build(x, t))); d.dataset.when = w; return d; })); }
for (const n in BASIS) { const li = t => el('li', { textContent: t }), d = checked.replaceAll('-', '. ') + '.'; $('p' + n).querySelector('[data-basis]').replaceChildren(el('h3', { textContent: `적용한 기준 (${d} 법령 원문 확인)` }), el('ul', {}, BASIS[n][0].map(li)), el('h3', { textContent: '넣지 않은 것' }), el('ul', {}, BASIS[n][1].map(li))); }
for (const box of document.querySelectorAll('[data-presets]')) box.append(el('p', { className: 'hint', textContent: '예시를 누르면 아래에 적은 값이 바뀝니다.' }), el('div', {}, PRESETS[box.dataset.presets].map(([t, v]) => { const b = el('button', { type: 'button', className: 'btn', textContent: t }); b.onclick = () => { const { price, ...rest } = v; if (price) Object.assign(rest, { 't1.home': 'own', 't1.propMode': 'price', 't1.houseKind': 'apt', 't1.propAmt': price, 't1.oneHome': v['t1.oneHome'] ?? true }); Object.assign(S, rest); movedEtc = false; for (const k in rest) save(k); sync(); render(); }; return b; })));
for (const end of document.querySelectorAll('[data-end]')) {
  const c = el('button', { type: 'button', className: 'btn btn--main', textContent: '결과 복사하기' }), pr = el('button', { type: 'button', className: 'btn', textContent: '인쇄하기' }), say = el('p', { className: 'say', role: 'status' }), box = el('textarea', { className: 'plain', readOnly: true, hidden: true, rows: 8, ariaLabel: '복사할 결과' });
  c.onclick = () => copy(plain, (m, manual) => { say.textContent = m; box.hidden = !manual; if (manual) { box.value = plain; box.select(); } }); pr.onclick = () => window.print(); end.append(el('div', { className: 'acts' }, c, pr), say, box, el('p', { className: 'end', textContent: '오늘의 계산 끝!' }));
}
for (const n of document.querySelectorAll('[data-todo]')) { const k = 'todo.' + n.dataset.todo; n.checked = store.get(k) === '1'; n.onchange = () => { store.set(k, n.checked ? '1' : '0'); countTodos(); }; } countTodos();
sync();
document.addEventListener('input', e => { const n = e.target; if (n.dataset?.k) change(n.dataset.k, parse(n), n); else if (n.name === 'year') { YEAR = +n.value; sess.set('tax.year', n.value); render(); } });
document.addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (!b) return; const n = b.parentNode.querySelector('input'), s = +n.step || 1, d = +b.dataset.step, v = Number.isFinite(+n.value) ? +n.value : 0; n.value = +Math.min(+n.max, Math.max(+n.min, d > 0 ? Math.floor(v / s + 1e-9) * s + s : Math.ceil(v / s - 1e-9) * s - s)).toFixed(4); change(n.dataset.k, parse(n), n); });
for (const f of document.querySelectorAll('form')) f.addEventListener('submit', e => e.preventDefault());
const tabs = [...document.querySelectorAll('.tabs button')];
for (const b of tabs) { b.onclick = () => open(+b.dataset.tab, true); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], i = tabs.indexOf(b), to = d ? (i + d + 4) % 4 : e.key === 'Home' ? 0 : e.key === 'End' ? 3 : -1; if (to < 0) return; e.preventDefault(); if (tab) open(to + 1); else for (const x of tabs) x.tabIndex = x === tabs[to] ? 0 : -1; tabs[to].focus(); }; }
for (const b of document.querySelectorAll('[data-reset]')) { const label = b.textContent, back = () => { delete b.dataset.sure; b.textContent = label; }; b.onclick = () => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '네 가지 계산에 적은 값을 모두 지웁니다. 한 번 더 누르세요'; setTimeout(back, 5000); return; } back(); for (const k of [...Object.keys(F), 't1.pension', 't1.property']) store.del(k); S = {}; load(); sync(); render(); }; }
$('toDepend').onclick = () => { S['t4.irp'] = Math.round(severance(S, YEAR).pension.per / 1e4) * 1e4; save('t4.irp'); sync(); open(4, true); $('p4').querySelector('.say').textContent = `「한 해 사적연금」에 ${eul(read(S['t4.irp']))} 넣었습니다.`; };
function theme(dark) { if (dark) document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme; $('theme').textContent = dark ? '밝게 보기' : '어둡게 보기'; }
theme(sess.get('theme') === 'dark'); $('theme').onclick = () => { const d = document.documentElement.dataset.theme !== 'dark'; sess.set('theme', d ? 'dark' : 'light'); theme(d); };
if (['2026', '2027'].includes(sess.get('tax.year'))) YEAR = +sess.get('tax.year'); document.querySelector(`[name="year"][value="${YEAR}"]`).checked = true;
if (/^[1-4]$/.test(sess.get('tab') ?? '')) open(+sess.get('tab'));
