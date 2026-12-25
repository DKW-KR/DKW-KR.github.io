import { el, showErrors, copy, store } from '../shared/shell/calculator.js';
import { KEY, KEY_MORE, PRIVATE, SAMPLE, RANGE, WEEKS, lawYear, defaults, MORE, parse, check, withoutPrivate, privateIn, rules, cost, showEq, risk, subsidy, todo, freelance, accidentRate } from './calc.js';
import { build, plain, review, mark } from './contract.js';
import { checked } from '../shared/rates/labor.js';

const $ = id => document.getElementById(id), app = $('app'), NOW = new Date(), YEAR_NOW = NOW.getFullYear(), pad = n => String(n).padStart(2, '0'), TODAY = `${YEAR_NOW}-${pad(NOW.getMonth() + 1)}-${pad(NOW.getDate())}`, dot = s => s.split('-').map(Number).join('. ') + '.';
const N = n => (Math.round(n) || 0).toLocaleString('ko-KR'), won = n => N(n) + '원', less = n => Math.round(n) ? '−' + won(n) : won(0), P = n => +(n * 100).toFixed(4) + '%', hrs = n => +n.toFixed(1) + '시간';
const TABS = ['cost', 'risk', 'doc', 'help', 'sheet'], URL_ = 'https://dkw-kr.github.io/preview/employer-labor-cost-2026/';
/** 1234567 → 123만 4,567원 */
const korean = n => { n = Math.round(n); const a = Math.floor(n / 1e8), b = Math.floor(n % 1e8 / 1e4), c = n % 1e4; return [a && N(a) + '억', b && N(b) + '만', c && N(c)].filter(Boolean).join(' ') + (c ? '원' : ' 원'); };
const json = s => { try { return JSON.parse(s); } catch { return null; } };

/* ---------- 읽기와 저장 ---------- */
const base = () => defaults(lawYear('auto', YEAR_NOW)), raw = json(store.get(KEY)), firstLoad = parse(raw, base()), moreLoad = parse(json(store.get(KEY_MORE)), MORE, true);
let S = firstLoad.state, X = moreLoad.state, V, W, old = {}, tab = 'cost', now = null;
{ // 예전 화면은 처음 열 때 예시 이름을 저장했다. 예시만 있으면 빈칸으로 열고, 이용자가 적은 값이 있으면 그대로 연다.
  const mine = privateIn(raw); if (!mine.length) for (const k of PRIVATE) S[k] = '';
  if (mine.length && X.keep !== true) { X.keep = null; for (const k of PRIVATE) if (typeof raw[k] === 'string') old[k] = raw[k]; }
}
/** 저장하지 않기로 했거나 아직 고르지 않았으면 이름·주소·연락처를 빼고 저장한다. 예전에 저장된 값은 이용자가 고를 때까지 그대로 둔다. */
function save() {
  const o = X.keep === true ? S : { ...withoutPrivate(S), ...(X.keep === null ? old : {}) };
  store.set(KEY, JSON.stringify(Object.fromEntries(Object.keys(S).filter(k => k in o).map(k => [k, o[k]])))); store.set(KEY_MORE, JSON.stringify(X));
}
function choose(keep) { X.keep = keep; old = {}; $('old').hidden = true; put('keep', String(keep)); save(); tools(); }

const cells = k => app.querySelectorAll(`[data-k="${k}"]`);
function put(k, v) { for (const n of cells(k)) if (n.type === 'radio') n.checked = n.value === String(v); else if (n.type === 'checkbox') n.checked = v === true; else if (n !== document.activeElement || String(v) !== n.value) n.value = v ?? ''; }
function fill() {
  V = structuredClone(S); W = structuredClone(X); for (const k in S) if (k !== 'days') put(k, S[k]); for (const k in X) if (k !== 'starts') put(k, X[k]);
  S.days.forEach((v, i) => put('d' + i, v)); X.starts.forEach((v, i) => put('t' + i, v)); $('industry').value = '';
  if (X.ot || X.night || X.holDays) $('more-ot').open = true; if (X.freePay) $('more-free').open = true; if (X.starts.some(Boolean)) $('more-time').open = true;
}
function read(n) {
  const k = n.dataset.k; let v = n.type === 'checkbox' ? n.checked : n.value; if (k === 'keep') return choose(v === 'true');
  if (n.type === 'number') { const s = n.value.trim(); v = s === '' || !Number.isFinite(+s) ? null : +s; } else if (k === 'eiStab') v = +v;
  const day = /^([dt])(\d)$/.exec(k); if (day) (day[1] === 'd' ? V.days : W.starts)[+day[2]] = v; else if (k in V) V[k] = v; else W[k] = v;
  if (n.type === 'radio') for (const m of cells(k)) m.checked = m.value === v;
}
/** 맞게 적은 칸만 저장할 값으로 옮긴다 */
function accept(errors) {
  for (const k in V) if (k === 'days') V.days.forEach((v, i) => { if (!errors['d' + i]) S.days[i] = v; }); else if (!errors[k] && V[k] !== null && !(k in RANGE && (V[k] < RANGE[k][0] || V[k] > RANGE[k][1]))) S[k] = V[k];
  for (const k in W) if (k === 'starts') X.starts = [...W.starts]; else if (k !== 'keep' && !errors[k] && W[k] !== null) X[k] = W[k];
}
function why(k, e, n) {
  const day = n.dataset.name ? n.dataset.name + ' 칸은 ' : ''; if (e === 'empty') return day ? day + '비워 두지 말고 쉬는 날이면 0을 적어 주세요.' : '숫자를 적어 주세요. 없으면 0을 적으세요.';
  if (e === 'low') return `${day}${(+n.min).toLocaleString('ko-KR')} 이상으로 적어 주세요.`; if (e === 'high') return `${day}${(+n.max).toLocaleString('ko-KR')} 이하로 적어 주세요.`; if (e === 'whole') return '소수점 없이 적어 주세요.'; return '시작하는 날보다 늦은 날로 적어 주세요.';
}

/* ---------- 화면 ---------- */
const mk = (cls, t) => el('span', { className: 'mark ' + cls, textContent: t }), q = t => el('p', { className: 'q', textContent: t }), fig = t => el('span', { className: 'fig', textContent: t }), p = t => el('p', { textContent: t });
const row = (cells, cls = '', sub) => el('tr', { className: cls }, el('th', { scope: 'row' }, cells[0], sub && el('small', { textContent: sub })), cells.slice(1).map(t => el('td', { textContent: t })));
const table = (head, rows, cls = '') => el('table', { className: 'ledger ' + cls }, head && el('thead', {}, el('tr', {}, head.map(t => el('th', { scope: 'col', textContent: t })))), el('tbody', {}, rows));
const note = (cls, b, t, ...x) => el('li', { className: cls }, el('b', { textContent: b }), t, ...x);
const go = (t, id, focus) => el('button', { type: 'button', className: 'btn', textContent: t, onclick: () => { show(id); focus?.focus(); } });

function render() {
  const month = V.payType === 'monthly', box = (id, on) => { $(id).hidden = !on; };
  box('box-hourly', !month); box('box-monthly', month); box('box-hol', W.holDays > 0); box('box-inc', month); box('box-prob', V.r_probation === 'yes'); box('box-five', V.r_fivePlus === 'yes'); { const few = V.days.reduce((a, d) => a + (d > 0 ? d : 0), 0) < 15; box('box-leave', !few); box('why-noleave', few); } box('box-end', V.c_empType !== 'regular');
  const errors = check(V, W); showErrors(app, errors, why); accept(errors); save(); tools();
  const auto = lawYear('auto', YEAR_NOW), year = lawYear(X.year, YEAR_NOW); $('year-auto').textContent = `${auto}년 제도`; for (const y of [2026, 2027]) $('year-' + y).textContent = `최저임금 ${N(rules(y).min)}원`;
  for (const n of app.querySelectorAll('[data-read]')) { const v = { ...V, ...W }[n.dataset.read]; n.textContent = v >= 1e4 && !errors[n.dataset.read] ? korean(v) + '입니다. ' : ''; }
  const names = Object.keys(errors);
  for (const n of app.querySelectorAll('.out > :not(.answer)')) n.hidden = names.length > 0;
  if (names.length) {
    now = null; const first = app.querySelector(`[data-k="${names[0]}"]`), home = first.closest('[role="tabpanel"]').id.slice(2);
    for (const a of app.querySelectorAll('.answer')) { const here = a.closest('[role="tabpanel"]').id.slice(2) === home; a.replaceChildren(q(here ? '붉게 표시된 칸을 고치면 결과가 나옵니다.' : `「${$('tab-' + home).textContent}」에 고칠 칸이 있습니다.`), here ? '' : go('고치러 가기', home, first)); }
    $('sheet').hidden = false; $('sheet').replaceChildren(q(`「${$('tab-' + home).textContent}」에 고칠 칸이 있습니다.`), go('고치러 가기', home, first)); return peek();
  }
  const c = cost(S, X, year), r = risk(S, c), d = subsidy(S, c), doc = build(S, X, c, TODAY); now = { c, r, d, doc, year, todo: todo(S, c, r, d) };
  drawCost(now); drawRisk(now); drawDoc(now); drawHelp(now); drawSheet(now); basis(now); peek();
}

const mix = c => [['월급과 주휴수당', c.monthlyWage + c.extra, '#2A5CA0'], ['식대와 수당', S.meal + S.allowance, '#B97A14'], ['4대보험과 부담금', c.insTotal, '#178A74'], ['퇴직금', c.sev, '#B0452C']].filter(m => m[1] > 0);
const ledgerRows = c => [
  ['기본급', c.basePay, S.payType === 'monthly' ? '월급에서 주휴수당을 뺀 금액입니다' : `시급 ${N(S.hourly)}원, 주 ${c.weekly}시간`], ['주휴수당', c.holidayPay, c.holidayHours ? `1주에 ${hrs(c.holidayHours)}치, ${won(c.holidayPay / WEEKS)}` : '주 15시간 미만이면 없습니다'],
  c.extra > 0 && ['연장·야간·휴일수당', c.extra, extraText(c)], S.meal > 0 && ['식대', S.meal], S.allowance > 0 && ['수당', S.allowance], ['4대보험과 부담금', c.insTotal, '사업주가 내는 몫입니다'], ['퇴직금 몫', c.sev, c.sev ? '한 달 임금의 12분의 1로 어림한 값입니다' : !S.insSev ? '넣지 않기로 고르셨습니다' : c.weekly < 15 ? '주 15시간 미만이면 없습니다' : '1년 미만이면 없습니다']].filter(Boolean);
const extraText = c => [c.parts.sched && `약속한 시간 가운데 연장 가산 ${won(c.parts.sched)}`, c.parts.ot && `추가 근무 ${won(c.parts.ot)}`, c.parts.night && `야간 가산 ${won(c.parts.night)}`, c.parts.hol && `휴일근로 ${won(c.parts.hol)}`].filter(Boolean).join(', ');

function drawCost({ c, r, year }) {
  $('why-hourly').textContent = `${year}년 최저임금은 ${N(c.rules.min)}원입니다.`; $('t-min').textContent = `${year}년 최저임금은 주 40시간에 월 ${N(c.rules.minMonth)}원입니다.`;
  $('why-days').textContent = c.weekly ? `쉬는 시간은 빼고 적으세요. 일주일에 ${c.weekly}시간이고, ${c.holidayHours ? `주휴시간 ${hrs(c.holidayHours)}을 더해 ` : ''}한 달에 ${hrs(c.monthlyHours)}치 임금을 줍니다.` : '쉬는 시간은 빼고 적으세요. 쉬는 날은 0으로 두세요.';
  $('cost-a').replaceChildren(q('직원 한 명에게 한 달에 드는 돈'), fig(won(c.total)), el('p', {}, c.monthlyWage > 0 && c.weekly > 0 && mk(r.min.ok ? 'ok' : 'no', r.min.ok ? `최저임금 충족, 시급으로 ${N(showEq(c))}원` : `최저임금보다 매달 ${won(c.minShort)} 부족`)),
    p(c.monthlyWage > 0 ? `월급 ${won(c.monthlyWage)}보다 ${c.extraPct.toFixed(1)}% 더 들고, 1년이면 ${won(c.annual)}입니다.` : '시급과 일하는 시간을 적으면 전체 비용이 나옵니다.'), p(`직원은 소득세를 떼기 전에 한 달 ${won(c.net)}을 받습니다. ${year}년 제도로 계산했습니다.`));
  const m = mix(c); $('mix').replaceChildren(el('div', { className: 'strip', ariaHidden: 'true' }, m.map(([, v, col]) => { const i = el('i'); i.style.flexGrow = v; i.style.background = col; return i; })), el('ul', { className: 'key', role: 'list' }, m.map(([t, v, col]) => { const n = el('li', {}, el('span', { textContent: t }), el('b', { textContent: won(v) }), el('span', { textContent: (v / c.total * 100).toFixed(1) + '%' })); n.style.setProperty('--c', col); return n; })));
  $('book').replaceChildren(table(['항목', '한 달', '1년'], [...ledgerRows(c).map(([t, v, s]) => row([t, won(v), won(v * 12)], '', s)), row(['모두 더하면', won(c.total), won(c.annual)], 'sum')]), el('p', { className: 'hint', textContent: `일주일로 나누면 ${won(c.total / WEEKS)}입니다.` }));
  $('take').replaceChildren(table(['항목', '사업주', '직원'], [...c.ins.map(i => row([i.k, won(i.v), i.w ? won(i.w) : i.id === 'wc' || i.id === 'fund' ? '없음' : won(0)], '', [`사업주 ${i.rate}`, i.note].filter(Boolean).join(', '))), !c.ins.length && row(['넣은 보험이 없습니다', won(0), won(0)]), row(['보험료 합계', won(c.insTotal), won(c.deduct)], 'sum')]),
    table(null, [row(['월급과 수당', won(c.paid)], '', c.extra > 0 ? '식대와 연장·야간·휴일수당을 더했습니다' : '식대를 더했습니다'), row(['직원이 내는 보험료', less(c.deduct)], c.deduct ? 'out' : ''), row(['직원이 받는 돈', won(c.net)], 'sum', '소득세와 지방소득세를 떼기 전입니다')], 'gap'));
  $('s-free').hidden = !(X.freePay > 0); if (X.freePay > 0) { const f = freelance(X.freePay, X.freeKind, year); $('free').replaceChildren(table(null, [row(['주기로 한 대금', won(X.freePay)]), row(['소득세', less(f.tax)], 'out', P(f.rate)), row(['지방소득세', less(f.local)], 'out', '소득세의 10%'), row(['프리랜서에게 줄 돈', won(f.net)], 'sum')]),
    el('p', { className: 'hint', textContent: `${year}년에 주는 돈은 ${P(f.all)}를 떼고, 뗀 ${won(f.held)}은 사장님이 세무서와 지방자치단체에 냅니다. ${X.freeKind === 'general' ? '2027년 1월 1일부터 주는 돈은 3.3%가 아니라 2.2%를 뗍니다.' : '이 업종은 2027년에도 3.3%를 뗍니다.'} 정해진 시간에 나와 지시를 받으며 일하면 계약서 이름과 관계없이 직원으로 볼 수 있으니 고용노동부에 확인하세요.` })); }
  $('cnote').replaceChildren(...costNotes({ c, r, year }));
  const bars = [['지금 직원의 월급', c.monthlyWage], ['지금 직원의 총비용', c.total], ['최저임금 전일제의 총비용', c.ftTotal]], top = Math.max(1, ...bars.map(b => b[1]));
  $('cmp').replaceChildren(el('ul', { className: 'bars', role: 'list' }, bars.map(([t, v], i) => { const n = el('li', {}, el('span', { textContent: t }), el('b', { textContent: won(v) }), el('i')); n.style.setProperty('--w', v / top * 100 + '%'); n.style.setProperty('--c', ['#B97A14', '#2A5CA0', '#178A74'][i]); return n; })), el('p', { className: 'hint', textContent: `최저임금 전일제는 주 40시간, 월급 ${won(c.ftWage)}인 직원입니다. 4대보험 ${won(c.ftIns)}과 퇴직금 몫 ${won(c.ftSev)}을 더했습니다.` }));
}
function costNotes({ c, r, year }) {
  const out = [], add = (...a) => out.push(note(...a)), next = rules(2027), T = c.target;
  if (!c.weekly) add('no', '일하는 시간이 없습니다', '왼쪽에서 요일마다 일하는 시간을 적으세요.');
  if (!r.min.ok) add('no', '최저임금보다 적습니다', `시급으로 바꾸면 ${won(showEq(c))}이고 ${year}년 기준은 ${won(c.required)}입니다. 매달 현금으로 주는 식대와 수당까지 더해 비교했습니다. `, S.payType === 'hourly' && !S.meal && !S.allowance ? el('button', { type: 'button', className: 'btn small', textContent: `시급을 ${N(c.required)}원으로 바꾸기`, onclick: () => { V.hourly = c.required; put('hourly', c.required); render(); } }) : '');
  if (r.min.ok && S.payType === 'hourly' && c.weekly && S.hourly < c.required) add('', '식대나 수당을 더해야 최저임금을 넘습니다', `약속한 시급 ${won(S.hourly)}만 보면 ${won(c.required)}보다 적습니다. 식사를 돈이 아니라 음식으로 주면 최저임금에 더할 수 없습니다.`);
  if (year === 2026) add('', `2027년 1월 1일부터 최저임금은 시급 ${N(next.min)}원입니다`, `주 40시간이면 월 ${won(next.minMonth)}입니다. 국민연금 사업주 부담도 ${P(c.rules.np)}에서 ${P(next.np)}로 오릅니다. `, el('button', { type: 'button', className: 'btn small', textContent: '2027년 제도로 계산하기', onclick: () => { W.year = '2027'; put('year', '2027'); render(); } }));
  else add('', '2027년 값이 정해지지 않은 항목이 있습니다', '장기요양, 고용보험, 산재보험 요율과 월 60시간 미만 직원의 국민연금 소득 기준은 2027년 값이 공포되거나 고시된 것을 확인하지 못해 2026년 값을 썼습니다. 국민연금 상한과 하한은 2027년 6월까지의 값입니다.');
  if (T.under60 && c.weekly) { const pay = won(c.rules.npShortPay), by = T.npByPay && X.age === 'under60' && S.insNp;
    add('', by ? '국민연금은 넣고 건강보험은 뺐습니다' : '국민연금과 건강보험을 뺐습니다', by ? `한 달에 약속한 시간이 60시간보다 짧으면 건강보험은 가입 대상이 아닙니다. 국민연금은 한 달 넘게 일하고 월 소득이 ${pay} 이상이면 시간이 짧아도 가입해야 합니다.` : `한 달에 약속한 시간이 60시간보다 짧기 때문입니다. 한 달 넘게 일하면서 월 소득이 ${pay} 이상이면 국민연금은 가입해야 합니다. 3개월 이상 일하면서 가입에 동의하는 경우처럼 다른 예외도 있으니 공단에 확인하세요.`); }
  if (S.insEi && !T.ei) add('', '고용보험을 뺐습니다', '3개월 미만으로 짧게 일하기 때문입니다. 하루 단위로 고용하는 일용근로자는 가입해야 합니다.'); if (year === 2027 && S.insEi && T.under60) add('', '2027년부터 고용보험은 시간 대신 보수로 판단합니다', '기준 금액이 공포된 것을 확인하지 못해 2026년 기준으로 계산했습니다.');
  if (X.age !== 'under60' && S.insNp && !T.under60) add('', '60세 이상이라 국민연금을 뺐습니다', '60세가 되면 사업장가입자에서 빠집니다. 직원이 원해서 계속 가입하는 경우는 공단에 확인하세요.');
  if (!T.jobless && T.ei) add('', '65세 뒤에 고용해 실업급여 보험료를 뺐습니다', '고용안정·직업능력개발 보험료는 사업주가 냅니다. 65세 전부터 계속 일한 직원이면 「60세 이상」을 고르세요.');
  if (c.five && c.extraAll > 0) add('', c.inside ? `월급 안에 연장·야간·휴일수당 ${won(c.extraAll)}이 들어 있다고 보았습니다` : `연장·야간·휴일수당 ${won(c.extra)}을 더했습니다`, `통상시급을 ${won(c.wage)}으로 보고 계산했습니다. ${S.meal || S.allowance ? '매달 똑같이 주는 식대와 수당이 통상임금에 들어가면 수당이 더 커집니다. ' : ''}${c.parts.sched ? `하루 8시간이나 주 40시간을 넘는 시간은 1주에 ${hrs(c.overWeek)}입니다.` : ''}`);
  else if (!c.five && (c.overWeek > 0 || c.extraAll > 0 || X.night > 0)) add('', '50%를 더 주는 수당은 넣지 않았습니다', '직원이 5명 미만이면 연장·야간·휴일 가산수당 의무가 없습니다. 그래도 일한 시간만큼의 임금은 주어야 하므로 그 금액은 넣었습니다.');
  if (c.longWeek) add('no', `1주 평균 ${hrs(c.weekAll)}으로 주 52시간을 넘습니다`, '5명 이상 사업장은 연장근로를 더해도 1주 52시간까지만 일하게 할 수 있습니다. 근무시간을 줄이세요.');
  const off = [['insNp', '국민연금'], ['insHi', '건강보험'], ['insLtc', '장기요양보험'], ['insEi', '고용보험'], ['insWc', '산재보험'], ['insFund', '임금채권부담금'], ['insSev', '퇴직금']].filter(([k]) => !S[k]).map(a => a[1]); if (off.length) add('', '넣지 않기로 고른 항목이 있습니다', off.join(', ') + '입니다. 실제로 내야 하는 돈이면 총비용이 더 커집니다.');
  return out;
}

function drawRisk({ c, r }) {
  const n = r.list.length; $('t-weekly').textContent = `주 15시간 이상 일하기로 한 직원에게 줍니다. 지금은 주 ${c.weekly}시간입니다.`;
  $('risk-a').replaceChildren(q(n ? '지금 답으로 고칠 것' : '지금 답으로는'), fig(n ? n + '건' : '고칠 것이 없습니다'), n ? p(`벌금과 과태료의 법정 상한을 단순히 더하면 ${won(r.exposure)}입니다. 실제 처분은 사정과 시정 여부에 따라 달라지며 이 금액을 모두 내는 것은 아닙니다.`) : p('계약서와 임금명세서를 보관하고 해마다 최저임금과 보험료율을 확인하세요.'));
  $('s-found').hidden = !n; $('found').replaceChildren(...r.list.map(f => note(f.sev === 'bad' ? 'no' : 'geum', f.title, '', el('p', { textContent: f.fix }), el('p', { textContent: f.more }), el('p', { className: 'law', textContent: f.law }))));
  $('minw').replaceChildren(table(null, [row(['지금 임금을 시급으로 바꾸면', won(showEq(c))], '', '매달 현금으로 주는 식대와 수당을 더했습니다'), row(['지켜야 할 시급', won(c.required)], '', r.min.probation ? '수습 감액 조건에 맞아 90%로 봅니다' : `${c.year}년 최저임금입니다`), row(['한 달에 모자라는 돈', won(c.minShort)], c.minShort ? 'out' : '')]));
  $('scope-now').textContent = c.five ? '지금은 5명 이상으로 고르셨으므로 두 줄이 모두 해당합니다.' : '지금은 5명 미만으로 고르셨으므로 첫째 줄만 해당합니다.' + (S.s_staff >= 5 ? ` 다만 「지원금」에는 직원 수를 ${N(S.s_staff)}명으로 적으셨으니 확인하세요.` : '');
}

const drawList = a => a.items.length === 1 ? el('p', { textContent: a.items[0] }) : el('ol', { role: 'list' }, a.items.map((t, i) => el('li', {}, el('span', { textContent: mark(i) }), el('span', { textContent: t }))));
const people = (t, rows) => el('table', { className: 'who' }, el('caption', { textContent: t }), el('tbody', {}, rows.map(([k, v]) => el('tr', {}, el('th', { scope: 'row', textContent: k }), el('td', { textContent: v })))));
const signs = d => el('div', { className: 'signs' }, d.signs.map(([k, v]) => el('p', {}, el('span', { textContent: k }), el('b', { textContent: v }), el('span', { textContent: '(서명 또는 날인)' }))));
function drawDoc({ c, doc: d }) {
  const a = review(S, X, c), blank = d.owner.concat(d.worker).filter(x => !String(x[1]).trim()).length;
  $('doc-a').replaceChildren(q('근로계약서와 교부확인서가 준비되었습니다'), p(`두 부를 인쇄해 서명한 뒤 한 부를 직원에게 주세요. ${blank ? `이름, 주소, 연락처 가운데 ${blank}칸이 비어 있습니다. 인쇄한 뒤 손으로 적어도 됩니다.` : ''}`));
  $('s-dnote').hidden = !a.length; $('dnote').replaceChildren(...a.map(x => note(['time', 'end', 'near'].includes(x.id) ? '' : 'no', x.b, x.t, ['min', 'near'].includes(x.id) && S.payType === 'hourly' ? el('button', { type: 'button', className: 'btn small', textContent: `시급을 ${N(x.min)}원으로 바꾸기`, onclick: () => { V.hourly = x.min; put('hourly', x.min); render(); } }) : '')));
  const parts = d.articles.map((x, i) => el('section', {}, el('h3', { textContent: `제${i + 1}조 (${x.title})` }), drawList(x))), last = parts.pop(); // 마지막 조와 서명란은 같은 쪽에 남긴다
  $('paper').replaceChildren(el('h2', {}, d.title, el('small', { textContent: `${d.kind}용` })), el('div', { className: 'both' }, people('사업주', d.owner), people('근로자', d.worker)), p(d.intro), ...parts, el('div', { className: 'foot-sign' }, last, el('p', { className: 'day', textContent: d.date }), signs(d)));
  $('receipt').replaceChildren(el('h2', { textContent: d.receipt.title }), people('', d.receipt.rows), p(d.receipt.body), el('p', { className: 'day', textContent: d.receipt.date }), signs(d));
}

function drawHelp({ c, d }) {
  $('s-pay').textContent = won(c.taxable);
  $('help-a').replaceChildren(...(d.eligible ? [q('두루누리로 받을 수 있는 돈은 한 달에'), fig(won(d.monthly)), el('p', {}, mk('ok', '조건에 맞습니다'), ` ${d.months}개월을 모두 받으면 ${won(d.total)}입니다.`), p(`사업주 몫 ${won(d.owner)}, 직원 몫 ${won(d.worker)}입니다. 실제 지원 여부와 금액은 공단이 정합니다.`)]
    : [q('지금 적은 값으로는'), fig('지원 대상이 아닙니다'), p(d.meets ? '조건에는 맞지만 이 직원은 지원하는 보험료를 내지 않아 받을 돈이 없습니다.' : '아래에서 맞지 않는 조건을 확인하세요.')]));
  const ok = (b, t, s) => { const n = row([t, b ? '맞음' : '맞지 않음'], b ? 'good' : 'out', s); return n; };
  $('cond').replaceChildren(table(null, [ok(d.staffOk, '직원 10명 미만', `지금 ${N(S.s_staff)}명`), ok(d.payOk, '한 달 보수 270만 원 미만', `지금 ${won(c.taxable)}`), ok(d.newOk, '새로 가입하고 지난 1년 가입 이력 없음'), ok(d.etcOk, '재산 과세표준 6억 원, 종합소득 4,300만 원 미만')]));
  const v = n => won(d.meets ? n : 0); $('aid').replaceChildren(table(['항목', '사업주', '직원'], [row(['국민연금 80%', v(d.np), v(d.np)]), row(['고용보험 80%', v(d.eiOwner), v(d.eiWorker)]), row(['합계', v(d.owner), v(d.worker)], 'sum')]));
  $('hnote').replaceChildren(...[d.oldYear && note('no', '2026년 기준으로 계산했습니다', '2027년 두루누리 공고를 확인하지 못했습니다. 새 공고가 나오면 금액이 달라질 수 있습니다.'), note('', '신청한 달부터 받습니다', '지난달 보험료는 돌려받지 못합니다. 사업주가 근로복지공단이나 국민연금공단에 신청하고, 예산 안에서 지원합니다.'), note('', '보험료를 먼저 다 내야 합니다', '그달 보험료를 기한까지 모두 내면 다음 달 고지서에서 지원금을 뺍니다.'),
    d.capped && note('', '보수 230만 원까지만 계산합니다', '230만 원이 넘으면 지원액이 더 늘지 않습니다. 국민연금은 각자 월 87,400원, 고용보험은 직원 16,560원, 사업주 21,160원이 상한입니다.'), !c.target.jobless && note('', '65세 뒤에 고용한 직원', '고용안정·직업능력개발 보험료만 따로 지원하는지는 확인하지 못해 0원으로 두었습니다.'), note('', '예전에 받은 기간을 더해 셉니다', `2018년 1월부터 받은 기간을 모두 합쳐 ${d.months}개월까지입니다. 건강보험과 산재보험은 지원하지 않고, 공공기관 직원은 대상이 아닙니다.`)].filter(Boolean));
}

function drawSheet({ c, r, d, year, todo: list }) {
  $('sheet').replaceChildren(el('h2', { textContent: `${S.c_bizName || '우리 가게'} 인건비와 노동법 점검 요약` }), el('p', { className: 'hint', textContent: `${dot(TODAY)} 작성, ${year}년 최저임금 ${N(c.rules.min)}원과 국민연금 사업주 ${P(c.rules.np)}로 계산` }), el('p', { className: 'lead' }, '직원 한 명의 한 달 총비용은 ', el('b', { textContent: won(c.total) }), '입니다.'),
    el('h3', { textContent: `총비용 (${S.payType === 'monthly' ? '월급제' : '시급제'}, 주 ${c.weekly}시간)` }), table(['항목', '한 달', '1년'], [row(['월급과 주휴수당', won(c.monthlyWage), won(c.monthlyWage * 12)]), c.extra > 0 && row(['연장·야간·휴일수당', won(c.extra), won(c.extra * 12)]), row(['식대와 수당', won(S.meal + S.allowance), won((S.meal + S.allowance) * 12)]), row(['4대보험과 부담금', won(c.insTotal), won(c.insTotal * 12)]), row(['퇴직금 몫', won(c.sev), won(c.sev * 12)]), row(['모두 더하면', won(c.total), won(c.annual)], 'sum')]),
    p(`월급보다 ${c.extraPct.toFixed(1)}% 더 듭니다. 직원은 소득세를 떼기 전에 ${won(c.net)}을 받습니다.`),
    el('h3', { textContent: '노동법 점검' }), r.list.length ? el('ul', { className: 'notes' }, r.list.map(f => note(f.sev === 'bad' ? 'no' : 'geum', f.title, f.law))) : p('지금 답으로는 고칠 항목이 없습니다.'), p(`시급으로 바꾼 임금은 ${won(showEq(c))}이고 지켜야 할 시급은 ${won(c.required)}입니다.${r.exposure ? ` 벌금과 과태료의 법정 상한을 단순히 더하면 ${won(r.exposure)}입니다.` : ''}`),
    el('h3', { textContent: '두루누리 지원' }), p(d.eligible ? `한 달에 ${won(d.monthly)}, ${d.months}개월 동안 ${won(d.total)}까지 받을 수 있습니다. 공단 확인이 필요합니다.${d.oldYear ? ' 2026년 기준입니다.' : ''}` : '지금 적은 값으로는 지원 대상이 아닙니다.'),
    el('h3', { textContent: '지금 할 일' }), el('ol', { className: 'todo' }, list.map(t => el('li', { textContent: t }))),
    el('p', { className: 'hint', textContent: `근거: 최저임금 고시, 국민연금법 부칙, 국민건강보험법 시행령, 노인장기요양보험법 시행령, 고용산재보험료징수법 시행령, 두루누리 누리집(법령 확인일 ${dot(checked)}). 참고용이며 노무·세무 상담을 대신하지 않습니다.` }));
}
function basis({ c, year }) {
  const li = t => el('li', { textContent: t }), R = c.rules, over = R.premium;
  $('basis').replaceChildren(el('h3', { textContent: `적용한 기준 (${year}년 제도, ${dot(checked)} 법령 원문 확인)` }), el('ul', {}, [
    `최저임금은 시급 ${N(R.min)}원, 주 40시간이면 월 ${N(R.minMonth)}원입니다. 매달 현금으로 주는 식대와 수당을 더해 비교하고, 월급제이면서 주 40시간이면 월급을 209시간으로 나눕니다. (최저임금법 제5조, 제6조, ${year}년 최저임금 고시)`,
    '주휴수당은 주 15시간 이상 일할 때 주 40시간이면 8시간, 짧으면 비례해서 넣습니다. 한 달은 4.345주입니다. (근로기준법 제18조, 제55조)',
    `연장·야간근로는 통상임금의 ${P(over.over)}, 휴일근로는 8시간까지 ${P(over.hol)}, 넘는 시간은 ${P(over.holOver)}를 더합니다. 5명 이상 사업장에만 적용합니다. (근로기준법 제56조, 시행령 별표 1)`,
    `국민연금은 노사가 각각 ${P(R.np)}를 냅니다. 보수가 ${N(R.npLow)}원보다 적거나 ${N(R.npHigh)}원보다 많으면 그 금액으로 계산합니다. 60세부터는 사업장가입자가 아닙니다. 한 달에 약속한 시간이 60시간보다 짧으면 빼지만, 한 달 넘게 일하고 월 소득이 ${N(R.npShortPay)}원 이상이면 넣습니다. (국민연금법 제8조, 부칙, 시행령 제2조제4호)`,
    `건강보험은 각각 ${P(R.hi)}, 장기요양보험은 각각 ${P(R.ltc)}입니다. 한 달에 약속한 시간이 60시간보다 짧으면 뺍니다. (국민건강보험법 시행령 제9조, 제44조, 노인장기요양보험법 시행령 제4조)`,
    `고용보험 실업급여는 각각 ${P(R.ei)}이고, 사업주는 고용안정·직업능력개발 보험료를 더 냅니다. 65세 뒤에 새로 고용하면 실업급여 보험료를 내지 않습니다. (고용산재보험료징수법 제13조, 시행령 제12조)`,
    `산재보험은 업종 요율에 출퇴근재해 0.06%를 더하고, 임금채권부담금은 ${P(R.fund)}입니다. (2026년 산재보험료율 고시, 임금채권보장법 제9조)`,
    '퇴직금은 1년 이상, 주 15시간 이상 일할 때 한 달 임금의 12분의 1을 넣습니다. 5명 미만 사업장에도 적용됩니다. (근로자퇴직급여 보장법 제4조, 제8조)',
    '두루누리는 2026년 누리집 안내를 따랐습니다. 노사가 각각 내는 국민연금 4.75%와 고용보험의 80%를 36개월까지 지원합니다.',
    '프리랜서에게 줄 때는 2026년까지 소득세 3%, 2027년부터 2%를 떼고 지방소득세 10%를 더합니다. 의료보건용역, 보험모집인, 방문판매원, 음료품배달원은 2027년에도 3%입니다. (소득세법 제129조, 부칙 제16조)'].map(li)),
    el('h3', { textContent: '넣지 않은 것' }), el('ul', {}, [
    year === 2027 ? '2027년 장기요양·고용보험·산재보험 요율, 고용보험의 새 보수 기준, 짧게 일하는 직원의 국민연금 소득 기준, 두루누리 기준은 확정된 것을 확인하지 못해 2026년 값을 썼습니다.' : '2026년 상반기의 국민연금 상한과 하한은 넣지 않았습니다. 7월부터 쓰는 값입니다.', '직원의 소득세와 지방소득세. 부양가족에 따라 달라 실수령액에서 빼지 않았습니다.', '식대와 수당을 통상임금에 넣었을 때 늘어나는 연장·야간·휴일수당, 연차수당, 공휴일에 쉬는 직원에게 주는 임금.', '국민연금을 매길 때 보수의 1,000원 미만을 버리는 계산. 실제 고지액과 몇십 원 차이가 날 수 있습니다.', '18세 미만 직원의 국민연금, 외국인 직원의 보험, 여러 곳에서 일하는 직원의 합산 시간.', '외국인 직업운동가의 원천징수율과 세금이 아주 적을 때의 처리.', '연차휴가 일수와 초과근로 한도의 세부 규정, 업종별 특례.'].map(li)));
}

/* ---------- 탭과 아래쪽 줄 ---------- */
let seen; function watch() { seen?.disconnect(); const out = $('r-' + tab); seen = new IntersectionObserver(([e]) => $('peek').classList.toggle('away', e.isIntersecting), { threshold: .02 }); seen.observe(out); $('skip').href = $('peek-a').href = '#r-' + tab; }
function peek() {
  const b = t => el('b', { textContent: t }), t = $('peek-t'); if (!now) return t.replaceChildren('고칠 칸이 있습니다'); const { c, r, d } = now;
  t.replaceChildren(...({ cost: ['한 달 총비용', b(won(c.total))], risk: ['고칠 것', b(r.list.length ? r.list.length + '건' : '없음')], doc: ['근로계약서', b('미리보기')], help: ['두루누리 지원', b(d.eligible ? '월 ' + won(d.monthly) : '대상 아님')], sheet: ['', ''] })[tab]);
}
function show(id, focus) {
  tab = id; for (const t of TABS) { const on = t === id, b = $('tab-' + t); b.ariaSelected = String(on); b.tabIndex = on ? 0 : -1; $('p-' + t).hidden = !on; } if (focus) $('tab-' + id).focus({ preventScroll: true });
  watch(); peek(); const top = document.querySelector('.tabs').getBoundingClientRect().top; if (top < 0) scrollBy({ top: top - 8, behavior: 'instant' });
}
document.querySelector('.tabs').addEventListener('click', e => { const b = e.target.closest('[role="tab"]'); if (b) show(b.id.slice(4)); });
document.querySelector('.tabs').addEventListener('keydown', e => { const i = TABS.indexOf(tab), to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TABS.length - 1 }[e.key]; if (to === undefined) return; e.preventDefault(); show(TABS[(to + TABS.length) % TABS.length], true); });

/* ---------- 복사, 내보내기, 불러오기 ---------- */
let sayT; function say(t) { $('say').textContent = t; clearTimeout(sayT); if (t) sayT = setTimeout(() => { $('say').textContent = ''; }, 7000); }
function copyOut(btn, t) { $('plain').hidden = true; copy(t, (m, manual) => { say(m); if (manual) { btn.closest('.acts').after($('plain')); $('plain').hidden = false; $('plain').value = t; $('plain').select(); } }); }
function download(name, text, type) { const a = el('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
const csv = rows => '\ufeff' + rows.map(r => r.map(v => { v = String(v ?? ''); return /[",\n\r]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v; }).join(',')).join('\r\n');
const on = (id, f) => $(id).addEventListener('click', e => f(e.currentTarget)), head = t => `[${t}] 연금계산소 직원 총인건비 계산기`;
on('copy-cost', b => { const { c, year } = now; copyOut(b, [head('직원 한 명의 총비용'), `한 달 ${won(c.total)}, 1년 ${won(c.annual)} (${year}년 제도)`, '', ...ledgerRows(c).map(([t, v]) => `${t}: ${won(v)}`), '', `직원이 받는 돈(소득세 떼기 전): ${won(c.net)}`, c.minShort ? `최저임금보다 매달 ${won(c.minShort)} 부족` : `시급으로 바꾸면 ${won(c.hourlyEq)}`, URL_].join('\n')); });
on('copy-risk', b => { const { r } = now; copyOut(b, [head('노동법 점검'), `고칠 것 ${r.list.length}건`, '', ...r.list.map((f, i) => `${i + 1}. ${f.title}\n   ${f.fix}\n   ${f.law}`), URL_].join('\n')); });
on('copy-help', b => { const { d } = now; copyOut(b, [head('두루누리 지원'), d.eligible ? `한 달 ${won(d.monthly)} (사업주 ${won(d.owner)}, 직원 ${won(d.worker)}), ${d.months}개월 ${won(d.total)}` : '지금 적은 값으로는 지원 대상이 아닙니다.', d.oldYear ? '2026년 기준입니다.' : '', URL_].filter(Boolean).join('\n')); });
on('copy-doc', b => copyOut(b, plain(now.doc).contract)); on('copy-rec', b => copyOut(b, plain(now.doc).receipt));
on('csv-cost', () => { const { c } = now, r = Math.round; download(`총인건비_명세_${TODAY}.csv`, csv([['항목', '월 금액(원)', '연간(원)'], ['기본급', r(c.basePay), r(c.basePay * 12)], ['주휴수당', r(c.holidayPay), r(c.holidayPay * 12)], ...(c.extra ? [['연장·야간·휴일수당', r(c.extra), r(c.extra * 12)]] : []), ['식대·수당', r(S.meal + S.allowance), r((S.meal + S.allowance) * 12)], ...c.ins.map(i => [i.k, i.v, i.v * 12]), ['퇴직금 충당', c.sev, c.sev * 12], ['월 총원가', r(c.total), r(c.annual)]]), 'text/csv;charset=utf-8'); say('명세 파일을 저장했습니다.'); });
on('csv-sheet', () => { const { c, r, d } = now, n = Math.round; download(`인건비_요약_${TODAY}.csv`, csv([['구분', '항목', '값'], ['총원가', '월급(주휴 포함)', n(c.monthlyWage)], ...(c.extra ? [['총원가', '연장·야간·휴일수당', n(c.extra)]] : []), ['총원가', '사업주 4대보험·부담금', c.insTotal], ['총원가', '퇴직금 충당', c.sev], ['총원가', '월 총원가', n(c.total)], ['총원가', '연간 총원가', n(c.annual)], ['최저임금', '시급 환산', n(c.hourlyEq)], ['최저임금', '법정 최저시급', c.rules.min], ['점검', '위반 위험 건수', r.list.length], ['점검', '제재 상한 합계', r.exposure], ...r.list.map(f => ['위반', f.title, f.law]), ['두루누리', '월 지원액', d.monthly], ['두루누리', '36개월 합계', d.total]]), 'text/csv;charset=utf-8'); say('요약 파일을 저장했습니다.'); });
function tools() { $('tools-t').textContent = X.keep === true ? '금액과 답은 물론 이름, 주소, 연락처도 이 기기에 저장합니다. 파일로 내보내면 다른 기기에서도 열 수 있습니다.' : '금액과 답만 이 기기에 저장하고 이름, 주소, 연락처는 저장하지 않습니다. 내보내는 파일에도 넣지 않습니다.'; }
on('export', () => { const full = X.keep === true, { keep, ...rest } = X; download(`직원_인건비_${TODAY}.json`, JSON.stringify({ ...(full ? S : withoutPrivate(S)), more: rest }, null, 2), 'application/json'); say(full ? '이름과 연락처까지 넣어 파일로 저장했습니다. 남에게 보낼 때 주의하세요.' : '이름, 주소, 연락처를 빼고 파일로 저장했습니다.'); });
on('import', () => $('file').click());
$('file').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size > 200000) return say('파일이 너무 큽니다. 이 계산기에서 내보낸 파일을 골라 주세요.');
  const o = json(await f.text()), a = parse(o, base()), b = parse(o?.more, MORE, true); if (a.known < 3) return say('이 계산기에서 내보낸 파일이 아닙니다. 지금 값은 그대로 두었습니다.');
  S = a.state; X = { ...b.state, keep: X.keep }; fill(); render(); const bad = a.dropped.length + b.dropped.length, hasName = PRIVATE.some(k => S[k]);
  say([`파일을 불러왔습니다.`, bad ? `${bad}칸은 값이 맞지 않아 처음 값으로 두었습니다.` : '', hasName && X.keep !== true ? '이름, 주소, 연락처는 화면에만 넣고 이 기기에 저장하지 않았습니다.' : ''].filter(Boolean).join(' '));
});
on('reset', b => { const back = () => { delete b.dataset.sure; b.textContent = '처음 값으로 되돌리기'; }; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '적은 값을 모두 지웁니다. 한 번 더 누르세요'; setTimeout(back, 5000); return; } back(); S = base(); X = structuredClone(MORE); X.keep = false; old = {}; $('old').hidden = true; $('news').textContent = ''; fill(); store.del(KEY); store.del(KEY_MORE); render(); say('처음 값으로 되돌리고 저장된 값을 지웠습니다.'); });
on('sample', () => { for (const k of PRIVATE) if (!V[k]) { V[k] = SAMPLE[k]; put(k, SAMPLE[k]); } render(); say('빈칸에 예시를 넣었습니다. 실제 계약서에는 진짜 이름과 주소를 적으세요.'); });
on('old-keep', () => { choose(true); say('이름, 주소, 연락처를 계속 저장합니다.'); }); on('old-drop', () => { choose(false); say('이 기기에서 지웠습니다. 화면에 보이는 값은 창을 닫으면 사라집니다.'); });

/* ---------- 이벤트 ---------- */
const typed = e => { if (!e.target.dataset?.k) return; read(e.target); if (e.target.dataset.k !== 'keep') render(); };
app.addEventListener('input', typed); app.addEventListener('submit', e => e.preventDefault());
app.addEventListener('click', e => {
  const s = e.target.closest('[data-step]'), g = e.target.closest('[data-go]'), pr = e.target.closest('[data-print]'); if (g) show(g.dataset.go, true); if (pr) print();
  if (s) { const n = s.parentNode.querySelector('input'), st = +n.step || 1, d = +s.dataset.step, v = Number.isFinite(+n.value) ? +n.value : 0, x = d > 0 ? Math.floor(v / st + 1e-9) * st + st : Math.ceil(v / st - 1e-9) * st - st; n.value = +Math.min(+n.max, Math.max(+n.min, x)).toFixed(4); read(n); render(); }
});
$('industry').addEventListener('change', e => { const v = accidentRate(e.target.value, lawYear(X.year, YEAR_NOW)); if (v !== null) { V.wcRate = v; put('wcRate', v); render(); } });

fill(); if (X.keep !== null) put('keep', String(X.keep)); else if (Object.keys(old).length) { $('old').hidden = false; $('old-t').textContent = `${privateIn(old).length}칸에 적은 값이 이 기기에 남아 있습니다. 계속 저장할지, 지울지 골라 주세요. 고르기 전에는 지우지 않습니다.`; } else { X.keep = null; put('keep', 'false'); }
{ const n = firstLoad.dropped.length + moreLoad.dropped.length; if (n) $('news').textContent = `저장된 값 가운데 ${n}칸은 쓸 수 있는 범위를 벗어나 처음 값으로 바꾸어 보여 드립니다.`; }
$('stamp').textContent = `연금계산소 직원 총인건비 계산기, ${dot(TODAY)}`; render(); watch();
