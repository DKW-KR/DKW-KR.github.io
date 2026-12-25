import { el, man, eok, store, showErrors, copy, peek } from '../shared/shell/calculator.js';
import { PREFIX, NEW_KEYS, MAX, PEOPLE_MAX, SAMPLES, fromSample, fromStored, toStored, firstMonth, check, compute, csv } from './calc.js';
import { industriesFor, INCOME_YEAR } from './industries.js';
import { checked } from '../shared/rates/biz.js';

const $ = id => document.getElementById(id), form = $('in'), now = new Date(), pad = n => String(n).padStart(2, '0'), today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const YEAR = today > '2027-05-31' ? 2027 : 2026;                      // 처음에 보여 줄 해. 신고가 끝나는 5월 말까지는 지난해 소득을 먼저 보여 준다
const won = n => (Math.round(Math.abs(n)) || 0).toLocaleString('ko-KR') + '원', minus = n => Math.round(n) ? '−' + won(n) : won(0), pct = (n, d = 1) => (n * 100).toFixed(d) + '%';
/** 금액을 억, 만, 원으로 읽어 준다 */
const say = n => { n = Math.round(Math.abs(n)); const a = Math.floor(n / 1e8), b = Math.floor(n % 1e8 / 1e4), c = n % 1e4, f = x => x.toLocaleString('ko-KR'); return [a && f(a) + '억', b && f(b) + '만', (c || n === 0) && f(c)].filter(Boolean).join(' ') + (c || n === 0 ? '원' : ' 원'); };
const day = d => `${+d.slice(0, 4)}년 ${+d.slice(5, 7)}월 ${+d.slice(8)}일`, week = d => '일월화수목금토'[new Date(d + 'T00:00:00Z').getUTCDay()], toMan = w => String(+(w / 1e4).toFixed(4));
const TYPE = { free: '프리랜서', simple: '간이과세자', general: '일반과세자' }, MODE = { simple: '단순경비율', standard: '기준경비율', book: '장부' }, MONEY = ['prior', 'extra', 'other', 'svc', 'nps', 'yellow', 'pensionSav', 'irp', 'recover', 'agri1', 'agri2', 'balance'];
const MODE_WHY = { simple: '매출에 정해진 비율을 곱해 경비로 봅니다. 증빙이 없어도 되지만, 작년 매출이 업종 기준보다 적거나 새로 시작한 사업일 때만 쓸 수 있습니다.', standard: '물건 매입, 임차료, 인건비는 증빙이 있는 만큼 경비로 봅니다. 통신비, 보험료, 수수료 같은 나머지는 쓴 금액과 관계없이 정해진 낮은 비율만 인정합니다.', book: '실제로 쓴 사업 경비를 장부에 적어 그대로 인정받습니다. 장부를 쓰면 무기장 가산세가 없습니다.' };

/* ---------- 상태 ---------- */
let sample = null, st, entry, kept = null, last = null;                // kept: 「비슷합니다」로 바꾸기 전에 달마다 적어 둔 금액
const raw = {};                                                        // 고칠 값이 든 칸은 저장하지 않고 여기에 이유를 남긴다
const start = () => st.newBiz ? st.openMonth : 1;
const uniform = () => { const a = start() - 1, m = st.months; return m.slice(0, a).every(x => !x.s && !x.p) && m.slice(a).every(x => x.s === m[a].s && x.p === m[a].p); };
function load() { const get = k => store.get(PREFIX + k), saved = fromStored(get, YEAR); st = saved ?? fromSample('s1', YEAR); sample = saved ? SAMPLES.find(s => s.id === get('sample'))?.id ?? null : 's1'; begin(); }
function begin() { st.irp = st.pension - st.pensionSav; for (const k in raw) delete raw[k]; kept = null; entry = uniform() ? 'same' : 'each'; }
function save() { const o = toStored(st); for (const k in o) store.set(PREFIX + k, o[k]); sample ? store.set(PREFIX + 'sample', sample) : store.del(PREFIX + 'sample'); }

/* ---------- 입력 칸 ---------- */
const nodes = k => form.querySelectorAll(`[data-k="${k}"]`);
function show() {                                                      // 상태를 칸에 옮긴다
  for (const k of ['year', 'type', 'mode']) for (const n of nodes(k)) n.checked = n.value === String(st[k]);
  for (const n of nodes('entry')) n.checked = n.value === entry;
  $('ind').replaceChildren(...industriesFor(st.type).map(x => el('option', { value: x.code, textContent: x.name }))); $('ind').value = st.ind;
  for (const k of MONEY) $(k).value = toMan(st[k]); $('people').value = st.people; $('cardRatio').value = st.cardRatio; $('newBiz').checked = st.newBiz; $('openMonth').value = st.openMonth; showMonths();
}
function showMonths() { const a = st.months[start() - 1]; $('ms').value = toMan(a.s); $('mp').value = toMan(a.p); st.months.forEach((m, i) => { $('s' + (i + 1)).value = m.s ? toMan(m.s) : ''; $('p' + (i + 1)).value = m.p ? toMan(m.p) : ''; }); }
const spread = (s, p) => { st.months = st.months.map((_, i) => i + 1 < start() ? { s: 0, p: 0 } : { s, p }); };
/** 칸에 적힌 값. 비어 있으면 0, 숫자가 아니면 NaN */
const read = (n, money) => n.validity.badInput ? NaN : n.value.trim() === '' ? 0 : money ? Math.round(+n.value * 1e4) : +n.value;
const tell = v => Number.isNaN(v) ? 'bad' : v < 0 ? 'low' : v > MAX ? 'high' : null;
function put(k, v, apply) { const e = tell(v); if (e) raw[k] = e; else { delete raw[k]; apply(v); } }

function changed(n) {
  const k = n.dataset.k, m = n.dataset.m; if (sample) sample = null;
  if (m) { put(m, read(n, true), v => { st.months[m.slice(1) - 1][m[0]] = v; }); kept = null; }
  else if (k === 'ms' || k === 'mp') { put(k, read(n, true), v => { const a = st.months[start() - 1]; spread(k === 'ms' ? v : a.s, k === 'mp' ? v : a.p); }); kept = null; }
  else if (MONEY.includes(k)) { put(k, read(n, true), v => { st[k] = v; }); st.pension = st.pensionSav + st.irp; }
  else if (k === 'people' || k === 'cardRatio') { const v = read(n), hi = k === 'people' ? PEOPLE_MAX : 100, lo = k === 'people' ? 1 : 0, e = Number.isNaN(v) || (k === 'people' && !Number.isInteger(v)) ? 'bad' : v < lo ? 'low' : v > hi ? 'high' : null; if (e) raw[k] = e; else { delete raw[k]; st[k] = v; } }
  else if (k === 'newBiz' || k === 'openMonth') {
    const same = entry === 'same', a = st.months[start() - 1];
    if (k === 'newBiz') { st.newBiz = n.checked; if (st.newBiz) st.openMonth = firstMonth(st.months); } else st.openMonth = +n.value;
    if (same) spread(a.s, a.p); $('openMonth').value = st.openMonth; showMonths();
  }
  else if (k === 'year') st.year = +n.value; else if (k === 'mode') { st.mode = n.value; if (st.mode === 'standard') $('m-cost').open = true; }
  else if (k === 'type') { st.type = n.value; if (!industriesFor(st.type).some(x => x.code === st.ind)) st.ind = industriesFor(st.type)[0].code; show(); }
  else if (k === 'entry') {
    entry = n.value; for (const x of Object.keys(raw)) if (/^([sp]\d+|ms|mp)$/.test(x)) delete raw[x];
    if (entry === 'same' && !uniform()) { const from = st.months.slice(start() - 1), avg = q => Math.round(from.reduce((t, x) => t + x[q], 0) / from.length / 1e4) * 1e4, old = st.months; spread(avg('s'), avg('p')); kept = old; } else if (entry === 'each' && kept) { st.months = kept; kept = null; }
    showMonths();
  }
  save(); render();
}
form.addEventListener('input', e => { const n = e.target; if (n.type === 'number' && (n.dataset.k || n.dataset.m)) changed(n); });
form.addEventListener('change', e => { const n = e.target; if (n.id === 'ind') { sample = null; st.ind = n.value; save(); render(); } else if (n.type !== 'number' && n.dataset.k) changed(n); });
form.addEventListener('focusin', e => { if (e.target.type === 'number') e.target.select(); });
form.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.target.type !== 'number') return; e.preventDefault(); const all = [...form.querySelectorAll('input[type="number"]')].filter(x => x.offsetParent), k = all.indexOf(e.target); (all[k + 1] ?? e.target).focus(); });
form.addEventListener('submit', e => e.preventDefault());
form.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.step) { const n = b.parentNode.querySelector('input'), s = +n.step, d = +b.dataset.step, v = Number.isFinite(+n.value) ? +n.value : 0; n.value = Math.min(+n.max, Math.max(+n.min, d > 0 ? Math.floor(v / s + 1e-9) * s + s : Math.ceil(v / s - 1e-9) * s - s)); changed(n); }
  if (b.dataset.sample) { st = fromSample(b.dataset.sample, st.year); sample = b.dataset.sample; begin(); save(); show(); render(); }
});
$('dofill').onclick = () => {
  const a = +$('from').value, b = +$('to').value, vals = [['s', $('fs')], ['p', $('fp')]].filter(([, n]) => n.value !== '' || n.validity.badInput).map(([q, n]) => [q, read(n, true)]), box = $('fill').querySelector('.fillbox');
  box.querySelector('.bad')?.remove(); const bad = a > b ? '시작하는 달이 끝나는 달보다 늦습니다.' : !vals.length ? '매출이나 매입 금액을 적어 주세요.' : vals.some(([, v]) => tell(v)) ? '0 이상인 숫자로 적어 주세요.' : null;
  if (bad) { box.append(el('p', { className: 'bad', role: 'alert', textContent: bad })); return; }
  for (let i = a; i <= b; i++) for (const [q, v] of vals) { st.months[i - 1][q] = v; delete raw[q + i]; }
  sample = null; kept = null; save(); showMonths(); render(); $('say').textContent = `${a}월부터 ${b}월까지 채웠습니다.`;
};

/* ---------- 화면 ---------- */
const WHY = { bad: '숫자로 적어 주세요.', low: '0 이상으로 적어 주세요.', high: '999억 9,999만 원 이하로 적어 주세요.', over: '한 해 매입보다 많습니다. 매입 칸에 넣은 금액 가운데 해당하는 것만 적어 주세요.' };
const message = (k, why) => k === 'people' ? `1명부터 ${PEOPLE_MAX}명 사이로 적어 주세요.` : k === 'cardRatio' ? '0에서 100 사이로 적어 주세요.' : WHY[why];
/** 접어 둔 칸에 지금 들어 있는 값을 제목 아래에 적는다. 보이지 않는 값이 결과를 바꾸는 일이 없게 한다 */
function folded() {
  const list = a => a.filter(([, v]) => v).map(([t, v]) => `${t} ${say(v).trim()}`).join(', ');
  $('sum-cost').textContent = list([['그 밖의 경비', st.other], ['매입 가운데', st.svc]]) || '지금은 0원으로 계산합니다'; $('sum-save').textContent = [`인적공제 ${st.people}명`, list([['국민연금', st.nps], ['노란우산', st.yellow], ['연금저축', st.pensionSav], ['IRP', st.irp], ['더 챙길 증빙', st.recover]])].filter(Boolean).join(', ');
}
function render() {
  folded();
  $('say').textContent = ''; labels();
  const e = { ...check(st), ...raw }, hide = [...(entry === 'same' ? [] : ['ms', 'mp'])]; for (const k of hide) delete e[k];
  showErrors(form, e, message);
  for (const n of form.querySelectorAll('.gr .bad')) n.remove(); let bad = false;
  for (const n of form.querySelectorAll('[data-m]')) { const w = e[n.dataset.m]; if (!w) { n.removeAttribute('aria-invalid'); n.removeAttribute('aria-describedby'); continue; } const id = 'bad-' + n.dataset.m; n.setAttribute('aria-invalid', 'true'); n.setAttribute('aria-describedby', id); n.parentNode.append(el('p', { className: 'bad', id, textContent: `${n.dataset.m[0] === 's' ? '매출' : '매입'}: ${WHY[w]}` })); }
  $('bad-openMonth')?.remove(); $('openMonth').toggleAttribute('aria-invalid', false); if (e.openMonth) { bad = true; $('openMonth').setAttribute('aria-invalid', 'true'); $('openMonth').setAttribute('aria-describedby', 'bad-openMonth'); $('openbox').append(el('p', { className: 'bad', id: 'bad-openMonth', textContent: `${firstMonth(st.months)}월에 적은 매출이 있습니다. 시작한 달이나 달별 매출을 고쳐 주세요.` })); }
  bad ||= Object.keys(e).length > 0;
  if (bad || (!st.months.some(m => m.s || m.p))) {
    last = null; $('answer').replaceChildren(el('p', { className: 'q', textContent: bad ? '붉게 표시된 칸을 고치면 결과가 나옵니다.' : '매출을 적으면 매달 모을 돈이 나옵니다.' })); $('peek-t').textContent = bad ? '고칠 칸이 있습니다' : '매출을 적어 주세요';
    for (const n of document.querySelectorAll('#result > :not(#answer)')) n.hidden = true; return;
  }
  for (const n of document.querySelectorAll('#result > :not(#answer, #plain)')) n.hidden = false;
  const r = last = compute(st, today); hints(r); answer(r); due(r); given(r); vat(r); inc(r); flow(r); cmp(r); sav(r); notes(r); basis(r);
}
/** 고른 유형에 맞춰 칸 이름을 바꾸고 필요 없는 칸을 숨긴다 */
function labels() {
  const { type } = st, r = compute({ ...st, balance: 0 }, today), i = r.ind, food = type === 'general' && i.food, tax = type === 'general' ? ' (부가세 뺀 금액)' : type === 'simple' ? ' (부가세 포함)' : '';
  for (const b of form.querySelectorAll('[data-sample]')) b.setAttribute('aria-pressed', String(b.dataset.sample === sample));
  $('type-free').textContent = `${pct(r.prepaidRate || (st.year === 2027 ? .022 : .033))}를 떼고 받습니다`;
  $('why-ind').textContent = `업종코드 ${i.code}. 단순경비율 ${i.simple[0]}%${i.simple[1] ? ` (4,000만 원을 넘는 매출은 ${i.simple[1]}%)` : ''}, 기준경비율 ${i.base}%${type === 'simple' && r.vat.pct ? `, 간이과세 부가가치율 ${r.vat.pct * 100}%` : ''}. ${INCOME_YEAR}년 귀속 값입니다.`;
  $('tax-in').textContent = { free: '세금을 떼기 전 금액으로 적으세요. 통장에 들어온 돈이 아니라 지급명세서에 나오는 지급 총액입니다.', simple: '부가세를 포함해 손님에게 받은 금액으로 적으세요.', general: i.vatFree ? '학원 수강료처럼 부가세가 없는 매출을 그대로 적으세요.' : '부가세를 뺀 금액(공급가액)으로 적으세요. 매입은 세금계산서나 카드 전표를 받은 것만 넣습니다.' }[type];
  $('same').hidden = entry !== 'same'; $('each').hidden = entry === 'same'; $('openbox').hidden = !st.newBiz; $('priorbox').hidden = st.newBiz; $('vatset').hidden = type === 'free' || r.vatFree; $('agribox').hidden = !food; $('svcbox').hidden = !(r.buys > 0);
  $('why-mp').textContent = (type === 'free' ? '재료나 외주처럼 일하려고 산 것이 있으면 적으세요. 없으면 0으로 두세요.' : `물건과 재료를 산 금액입니다${tax}.`) + (st.newBiz && st.openMonth > 1 ? ` ${st.openMonth}월부터 12월까지 같은 금액으로 넣습니다.` : '') + (kept ? ' 달마다 적어 둔 금액의 평균으로 바꿨습니다. 「달마다 다릅니다」를 다시 누르면 되돌아갑니다.' : '');
  $('lb-new').textContent = `${st.year}년에 새로 시작한 사업입니다`; $('why-open').textContent = '한 달이 안 되는 기간도 한 달로 셉니다.'; form.querySelector('label[for="prior"]').textContent = `작년(${st.year - 1}년) 한 해 매출`;
  $('mode-simple').textContent = r.simpleOk ? '쓸 수 있습니다' : '지금 조건으로는 쓸 수 없습니다'; $('mode-standard').textContent = r.bookish ? '비율을 절반만 인정합니다' : '쓸 수 있습니다'; $('mode-book').textContent = r.bookish ? '복식부기로 써야 합니다' : '간편장부로 쓸 수 있습니다'; $('why-mode').textContent = MODE_WHY[st.mode];
  const h = (a, b) => st.months.slice(a, b).reduce((t, m) => [t[0] + m.s, t[1] + m.p], [0, 0]), row = (t, [s, p], c = '') => el('tr', { className: c }, el('th', { scope: 'row', textContent: t }), el('td', { textContent: eok(s / 1e4) }), el('td', { textContent: eok(p / 1e4) }));
  $('total').replaceChildren(el('table', { className: 'ledger' }, el('caption', { className: 'vh', textContent: '한 해 매출과 매입 합계' }), el('thead', {}, el('tr', {}, el('th', { scope: 'col', textContent: '합계' }), el('th', { scope: 'col', textContent: '매출' }), el('th', { scope: 'col', textContent: '매입' }))), el('tbody', {}, entry === 'each' && row('1~6월', h(0, 6)), entry === 'each' && row('7~12월', h(6, 12)), row('한 해', h(0, 12)))));
}
/** 결과를 알아야 쓸 수 있는 칸 설명 */
function hints(r) {
  const m = r.main, over = st.yellow > m.yLimit, s = r.saving, cut = (n, t = '') => `이 항목으로 줄어드는 세금은 한 해 ${say(n)}입니다.${t}`;
  $('why-prior').textContent = `이 업종은 작년 매출이 ${eok(r.simpleLimit / 1e4)}보다 적으면 단순경비율을 쓸 수 있고, ${eok(r.bookLimit / 1e4)} 이상이면 복식부기 장부를 써야 합니다.`;
  $('why-yellow').textContent = st.yellow ? cut(s.yellow, over ? ` 소득에서 빼 주는 한도 ${eok(m.yLimit / 1e4)}을 넘은 금액은 넣지 않았습니다.` : '') : `지금 소득이면 ${eok(m.yLimit / 1e4)}까지 소득에서 빼 줍니다.`;
  $('why-pensionSav').textContent = `연금저축은 600만 원까지, IRP와 합쳐 900만 원까지 ${pct(m.pRate * 1.1)}를 세금에서 빼 줍니다.` + (m.sav > m.savLimit ? ` 600만 원을 넘은 ${say(m.sav - m.savLimit)}은 넣지 않았습니다.` : ''); $('why-irp').textContent = st.pension ? '연금저축과 IRP를 합쳐 ' + cut(s.pension) : 'IRP만 넣어도 900만 원까지 공제를 받습니다.';
  $('why-recover').textContent = '빠뜨렸지만 지금이라도 세금계산서나 카드 전표를 받을 수 있는 한 해 금액입니다.' + (st.recover ? ' ' + (st.mode === 'standard' ? '기준경비율로 신고하면 물건을 산 금액만 적으세요. ' : '') + (st.mode === 'simple' && !s.recoverVat ? '단순경비율에서는 증빙이 늘어도 세금이 줄지 않습니다.' : cut(s.recover)) : '');
}
const dues = r => r.pays.filter(p => p.amount), left = p => p.left < 0 ? '지난 날짜입니다' : p.left === 0 ? '오늘입니다' : `${p.left}일 남았습니다`;
function answer(r) {
  const free = st.type === 'free', who = st.newBiz && r.months < 12 ? `${st.openMonth}월부터 매달` : '매달', refund = free && r.settle < 0, n = r.next, parts = [];
  parts.push(el('p', { className: 'q', textContent: refund ? '따로 모을 돈이 없습니다. 5월에 돌려받을 돈은' : `${who} 따로 모을 돈` }), el('span', { className: 'fig', textContent: refund ? man(-r.settle / 1e4) : man(r.monthly / 1e4) }));
  if (sample) parts.push(el('p', {}, el('span', { className: 'mark', style: 'background:var(--geum-wash)', textContent: '예시 금액입니다. 내 금액으로 바꿔 적어 보세요' })));
  if (!r.modeOk) parts.push(el('p', {}, el('span', { className: 'mark no', textContent: '단순경비율을 쓸 수 없는 조건이라 참고만 하세요' })));
  parts.push(el('p', { className: 'next', textContent: refund ? `받을 때 미리 뗀 세금 ${say(r.prepaid)}이 실제 세금 ${say(r.main.total)}보다 많습니다.` : r.reserve > 0 ? `돈이 들어올 때마다 ${pct(r.rate)}씩 떼어 옮기면 한 해 세금 ${say(r.reserve)}을 모읍니다.` : r.vat.refund > 0 ? `돌려받을 부가가치세가 ${say(r.vat.refund)} 있습니다.` : '이 금액으로는 낼 세금이 없습니다.' }));
  if (n) parts.push(el('p', {}, '다음에 낼 돈은 ', el('b', { textContent: `${day(n.date)} ${n.title} ${say(n.amount)}` }), `입니다. ${left(n)}.`));
  $('answer').replaceChildren(...parts); $('peek-t').replaceChildren(refund ? '5월에 돌려받을 돈' : `${who} 따로 모을 돈`, el('b', { textContent: refund ? man(-r.settle / 1e4) : '월 ' + man(r.monthly / 1e4) }));
}
const table = (cls, ...rows) => el('table', { className: 'ledger ' + cls }, el('tbody', {}, rows)), row = (t, x, cls = '', sub) => el('tr', { className: cls }, el('th', { scope: 'row' }, t, sub && el('small', { textContent: sub })), el('td', { textContent: x }));
function due(r) {
  const line = p => { const back = p.amount < 0, past = p.left < 0; return el('tr', { className: (past ? 'past ' : '') + (back ? 'back' : '') }, el('th', { scope: 'row' }, `${day(p.date)} (${week(p.date)})`, el('small', { textContent: `${p.title}. ${left(p)}` }), p.note && el('small', { textContent: p.note })), el('td', {}, el('b', { textContent: (back ? '환급 ' : '') + won(p.amount) }), !past && p.amount > 0 && st.balance > 0 && el('small', { textContent: (p === r.next ? '모아 둔 돈으로 ' : '앞의 세금을 내고 남은 돈으로 ') + (p.lack ? `${Math.floor(p.cover * 100)}%, ${say(p.lack)} 부족` : '낼 수 있습니다') }))); };
  const out = [el('table', { className: 'ledger due' }, el('tbody', {}, r.pays.map(line)))];
  if (st.balance > 0 && r.ahead.length > 1) out.push(el('p', { textContent: r.aheadLack ? `앞으로 낼 돈은 모두 ${say(r.aheadSum)}입니다. 모아 둔 돈 ${say(st.balance)}을 빼면 ${say(r.aheadLack)}이 더 필요합니다.` : `앞으로 낼 돈 ${say(r.aheadSum)}을 모두 모아 두었습니다.` }));
  if (st.type === 'free') out.push(el('p', { className: 'hint', textContent: '3.3%를 떼고 받는 프리랜서는 부가가치세를 신고하지 않습니다.'.replace('3.3%', pct(r.prepaidRate)) })); if (r.vatFree) out.push(el('p', { className: 'hint', textContent: '등록하거나 신고한 학원의 수강료에는 부가가치세가 없습니다.' }));
  $('due').replaceChildren(...out);
}
function vat(r) {
  const v = r.vat, h = el('h2', { textContent: '부가가치세 장부' }); $('vat').hidden = v.kind === 'none'; if (v.kind === 'none') return;
  if (v.kind === 'simple') { $('vat').replaceChildren(h, table('', row('매출', won(r.sales), '', '부가세를 포함한 금액입니다'), row('매출에 붙는 세금', won(v.base), '', `매출 × 부가가치율 ${Math.round(v.pct * 100)}% × 10%`), row('매입에서 빼는 세금', minus(v.buyCredit), '', `매입 × 0.5%${st.recover ? ', 더 챙긴 증빙 포함' : ''}`), row('카드 매출 공제', minus(v.cardCredit), '', `카드·현금영수증 매출 ${say(v.cardBase)} × 1.3%`), row('낼 부가가치세', won(v.due), 'sum', v.exempt ? `매출이 4,800만 원보다 적어 내지 않습니다` : ''))); return; }
  const [a, b] = v.periods, cols = (t, f, cls = '', sub) => el('tr', { className: cls }, el('th', { scope: 'row' }, t, sub && el('small', { textContent: sub })), el('td', { textContent: f(a, 0) }), el('td', { textContent: f(b, 1) })), n = x => Math.round(x).toLocaleString('ko-KR'), neg = x => (Math.round(x) ? '−' : '') + n(x);
  $('vat').replaceChildren(h, el('table', { className: 'ledger wide' }, el('thead', {}, el('tr', {}, el('th', { scope: 'col', textContent: '단위: 원' }), el('th', { scope: 'col', textContent: '1~6월' }), el('th', { scope: 'col', textContent: '7~12월' }))), el('tbody', {}, cols('매출세액', x => n(x.out), '', '매출 × 10%'), cols('매입세액', x => neg(x.inp), '', `매입 × 10%${st.recover ? ', 더 챙긴 증빙은 7~12월에 넣음' : ''}`), r.ind.food && cols('면세 식재료 공제', x => neg(x.deemed.credit), '', `식재료 값의 ${[...new Set([a, b].map(x => x.deemed.rate))].join(', ')}`), cols('카드 매출 공제', x => neg(x.card), '', '한 해 1,000만 원까지 1.3%'), cols('낼 부가가치세', x => n(x.due), 'sum'), v.refund > 0 && cols('돌려받을 부가가치세', x => n(x.refund)))),
    el('p', { textContent: `한 해에 낼 부가가치세는 모두 ${say(v.due)}입니다.` + (v.refund ? ` 돌려받을 ${say(v.refund)}은 다른 기간의 세금에서 빼지 않고, 신고 기한이 지난 뒤 30일 안에 따로 받습니다.` : '') }));
}
function inc(r) {
  const m = r.main, free = st.type === 'free', ded = [`인적공제 ${say(m.baseDed)}`, m.npsDed && `국민연금 ${say(m.npsDed)}`, m.yDed && `노란우산 ${say(m.yDed)}`].filter(Boolean).join(', '), cr = [`표준 ${say(m.stdCredit)}`, m.pCredit && `연금계좌 ${say(m.pCredit)}`].filter(Boolean).join(', ');
  $('inc').replaceChildren(el('h2', { textContent: '종합소득세 장부' }), table('', row('한 해 매출', won(r.sales), '', st.type === 'simple' ? '간이과세자는 부가세를 포함한 금액으로 계산합니다' : ''), row('경비', minus(r.expense), '', MODE[st.mode] + (st.mode === 'standard' && r.capped ? `, 단순경비율 소득의 ${r.capMul}배를 넘지 않게 계산` : '')), row('사업소득', won(m.income)), row('소득에서 빼는 금액', minus(m.ded), '', ded), row('세금을 매기는 소득', won(m.taxable), '', '과세표준'), row('계산한 세금', won(m.calc), '', `가장 높은 구간의 세율 ${Math.round(m.rate * 100)}%`), row('세액공제', minus(m.credit), '', cr), m.penalty > 0 && row('가산세', won(m.penalty), 'out', '장부를 쓰지 않으면 붙습니다'), row('지방소득세', won(m.local), '', '소득세와 가산세의 10%'), row('한 해 소득 세금', won(m.total), free ? '' : 'sum', `매출의 ${r.sales ? pct(m.total / r.sales) : '0.0%'}`), free && row('미리 뗀 세금', minus(r.prepaid), '', `받을 때마다 뗀 ${pct(r.prepaidRate)}`), free && row(r.settle < 0 ? '5월에 돌려받을 돈' : '5월에 더 낼 돈', won(r.settle), 'sum')));
}
function flow(r) {
  const f = r.flow, top = Math.max(1, ...f.map(x => x.end + x.pay)) * 1.14, h = x => Math.max(0, x) / top * 100 + '%', name = m => m > 12 ? `${st.year + 1}년 ${m - 12}월` : `${m}월`, peak = f.reduce((a, x) => x.end > a.end ? x : a), none = r.reserve <= 0;
  for (const id of ['chart', 'legend', 'read', 'plan']) $(id).hidden = none; $('flow-hint').textContent = none ? '따로 모을 돈이 없어 그래프를 그리지 않았습니다.' : '들어온 돈에 맞춰 달마다 모으고, 낼 날에 꺼내 썼을 때 월말에 남는 돈입니다. 숫자의 단위는 만 원입니다.'; $('read').textContent = ''; if (none) return;
  const tell = x => `${name(x.month)}: ${x.add ? `${say(x.add)}을 모으고 ` : ''}${x.pay ? `세금 ${say(x.pay)}을 내고 ` : ''}${say(Math.max(0, x.end))}이 남습니다.`;
  const plot = el('div', { className: 'plot', role: 'img' }); plot.setAttribute('aria-label', `세금통장 잔액. 가장 많을 때는 ${name(peak.month)} ${say(peak.end)}입니다. ` + f.filter(x => x.pay).map(x => `${name(x.month)}에 ${say(x.pay)}을 냅니다.`).join(' '));
  for (const x of f) { const b = el('div', { className: 'bar' }), i = el('i'); i.style.setProperty('--h', h(x.end)); if (x.end > 0) b.append(i); if (x.pay > 0) { const p = el('i', { className: 'paid' }); p.style.setProperty('--h', h(Math.min(x.pay, x.pay + x.end))); b.append(p); } if (x.pay > 0) { b.append(el('b', { textContent: '−' + Math.round(x.pay / 1e4).toLocaleString('ko-KR') })); b.style.setProperty('--top', h(Math.max(x.pay, x.end + x.pay))); } b.onpointerenter = () => { $('read').textContent = tell(x); }; plot.append(b); }
  $('chart').replaceChildren(plot, el('div', { className: 'ticks', ariaHidden: 'true' }, f.map(x => el('span', { textContent: (x.month - 1) % 12 + 1 + (x.month % 12 === 1 ? '월' : '') }))), el('div', { className: 'years', ariaHidden: 'true' }, el('span', { textContent: st.year + '년' }), el('span', { textContent: st.year + 1 + '년' })));
  $('legend').replaceChildren(el('span', { textContent: '통장에 남는 돈' }), el('span', { className: 'paid', textContent: '그달에 낸 세금' }));
  const n = x => Math.round(x).toLocaleString('ko-KR'); $('plan-t').replaceChildren(el('table', { className: 'ledger wide' }, el('thead', {}, el('tr', {}, ['단위: 원', '들어올 돈', '모을 돈', '모은 합계'].map(t => el('th', { scope: 'col', textContent: t })))), el('tbody', {}, r.plan.map(p => el('tr', {}, el('th', { scope: 'row', textContent: p.month + '월' }), el('td', { textContent: n(p.sale) }), el('td', { textContent: n(p.put) }), el('td', { textContent: n(p.acc) }))), el('tr', { className: 'sum' }, el('th', { scope: 'row', textContent: '합계' }), el('td', { textContent: n(r.cash) }), el('td', { textContent: n(r.reserve) }), el('td', { textContent: n(r.reserve) })))));
}
function cmp(r) {
  const now = r.rows.find(x => x.mode === st.mode), b = now.ok && now.total <= r.best.total ? now : r.best, tie = r.rows.filter(x => x.ok).every(x => x.total === b.total);   // 세금이 같으면 바꾸라고 권하지 않는다
  const label = x => x.mode === 'book' && r.bookish ? '복식부기 장부' : x.mode === 'book' ? '간편장부' : MODE[x.mode];
  const t = el('table', { className: 'ledger wide' }, el('thead', {}, el('tr', {}, ['신고 방법', '사업소득', '한 해 세금'].map(x => el('th', { scope: 'col', textContent: x })))), el('tbody', {}, r.rows.map(x => el('tr', { className: (x.ok ? '' : 'off ') + (x.mode === st.mode ? 'cur' : '') }, el('th', { scope: 'row' }, label(x) + (x.mode === st.mode ? ' (지금 고른 방법)' : ''), el('small', { textContent: !x.ok ? '지금 조건으로는 쓸 수 없어 참고만 하세요' : (x === b && !tie ? '세금이 가장 적습니다. ' : '') + `경비 ${say(x.expense)}` + (x.penalty ? `, 가산세 ${say(x.penalty)} 포함` : '') })), el('td', { textContent: won(x.income) }), el('td', { textContent: won(x.total) })))));
  const out = [t]; if (b.mode !== st.mode) { const d = r.main.total - b.total; out.push(el('p', { textContent: r.modeOk && d > 0 ? `${label(b)}로 신고하면 한 해 세금이 ${say(d)} 적습니다.` : `쓸 수 있는 방법 중에서는 ${label(b)}의 세금이 가장 적습니다.` }), el('button', { type: 'button', className: 'btn', id: 'use', textContent: `${label(b)}로 바꿔 계산하기`, onclick: () => { st.mode = b.mode; sample = null; save(); show(); render(); $('h-cmp').scrollIntoView({ block: 'nearest' }); } })); }
  $('cmp').replaceChildren(...out);
}
function sav(r) {
  const s = r.saving, m = r.main, any = st.yellow || st.pension || st.recover, x = n => n > 0 ? '−' + won(n) : won(0);
  $('sav').replaceChildren(any ? table('', row('노란우산공제', x(s.yellow), '', `낸 돈 ${say(st.yellow)}, 소득에서 빼는 금액 ${say(m.yDed)}`), row('연금저축과 IRP', x(s.pension), '', `넣은 돈 ${say(st.pension)}, 공제를 받는 금액 ${say(m.pBase)}`), row('더 챙긴 증빙', x(s.recover), '', `소득 세금 ${say(Math.max(0, s.recoverIncome))}, 부가가치세 ${say(Math.max(0, s.recoverVat))}`), row('모두 함께 넣으면', x(s.all), 'sum')) : el('p', { textContent: `아직 넣은 항목이 없습니다. 「공제와 절세」에 금액을 적으면 줄어드는 세금을 보여 줍니다. 연금저축과 IRP는 900만 원까지 ${pct(m.pRate * 1.1)}, 노란우산공제는 ${eok(m.yLimit / 1e4)}까지 소득에서 빼 줍니다.` }), any ? el('p', { className: 'hint', textContent: '항목마다 그것만 넣었을 때 줄어드는 세금입니다. 함께 넣으면 세율 구간이 달라져 합계와 다를 수 있습니다.' }) : '');
}
function notes(r) {
  const out = [], add = (c, b, t) => out.push(el('li', { className: c }, el('b', { textContent: b }), t)), v = r.vat, m = r.main, y = st.year, passed = (+today.slice(0, 4) - y) * 12 + +today.slice(5, 7), short = r.flow.find(x => x.short > 0 && x.month >= passed);
  if (!r.modeOk) add('no', '단순경비율을 쓸 수 없는 조건입니다', st.newBiz || st.prior < r.simpleLimit ? `올해 매출이 ${eok(r.bookLimit / 1e4)} 이상이면 단순경비율을 쓰지 못합니다. 다른 신고 방법을 골라 주세요.` : `작년 매출 ${say(st.prior)}이 업종 기준 ${eok(r.simpleLimit / 1e4)} 이상입니다. 다른 신고 방법을 골라 주세요.`);
  if (m.penalty > 0) add('no', `장부를 쓰지 않아 가산세 ${say(m.penalty)}이 붙습니다`, r.bookish ? '복식부기 장부를 써야 하는 분이 경비율로 신고하면 계산한 세금의 20%와 매출의 0.07% 중 큰 금액을 더 냅니다.' : '작년 매출이 4,800만 원 이상인데 경비율로 신고하면 계산한 세금의 20%를 더 냅니다. 간편장부를 쓰면 붙지 않습니다.');
  if (st.mode === 'standard' && !st.other && !st.svc && (st.extra || r.buys)) add('', '통신비, 수수료, 광고비가 섞여 있지 않은지 확인하세요', '기준경비율에서는 이런 비용을 따로 빼지 못합니다. 매입이나 임차료 칸에 넣으셨다면 「그 밖의 사업 경비」와 「매입 가운데 통신비·수수료·광고비」에 나누어 적으세요. 그대로 두면 세금이 실제보다 적게 나옵니다.');
  if (short) add('no', `${short.month > 12 ? `${y + 1}년 ${short.month - 12}` : short.month}월에 낼 돈이 ${say(short.short)} 모자랄 수 있습니다`, '들어오는 돈의 같은 비율로만 모으면 그때까지 쌓인 돈이 부족합니다. 앞쪽 달에 더 많이 모아 두세요.');
  if (v.kind === 'simple') {
    const conv = st.newBiz && r.months < 12 ? `${r.months}개월 매출을 12개월로 바꾸면 ${say(v.judged)}입니다. ` : '';
    if (v.exempt) add('ok', '올해 부가가치세를 내지 않아도 됩니다', `${conv}한 해 매출이 4,800만 원보다 적은 간이과세자는 부가가치세를 내지 않습니다. 그래도 1월 25일까지 신고는 해야 합니다.`); else if (conv && r.sales < 48e6) add('no', '새로 시작한 해에는 매출을 12개월로 바꾸어 판단합니다', `${conv}4,800만 원 이상이므로 부가가치세를 냅니다.`);
    if (v.overLimit) add('no', '내년에 일반과세자로 바뀔 수 있습니다', `${conv}한 해 매출이 1억 400만 원 이상이면 ${y + 1}년 7월 1일부터 일반과세자가 됩니다.`);
    if (!st.newBiz && st.prior >= 104e6) add('no', '작년 매출이 간이과세 기준을 넘습니다', `작년 매출이 1억 400만 원 이상이면 ${y}년 7월 1일부터 일반과세자입니다. 「일반과세자」로 바꿔 계산해 보세요. 매출과 매입은 부가세를 뺀 금액으로 다시 적어야 합니다.`);
    if (r.ind.expert) add('no', '이 업종은 간이과세를 적용받지 못할 수 있습니다', `전문·과학·기술서비스업은 원칙적으로 간이과세에서 빠집니다. 사업자등록증에 적힌 과세 유형을 확인하고, 일반과세자라면 유형을 바꿔 계산해 주세요.`);
    if (r.ind.food) add('', '면세 식재료 공제는 일반과세자만 받습니다', '간이과세자는 쌀이나 채소 같은 면세 식재료를 사도 이 공제를 받지 못합니다.');
    if (!st.newBiz) add('', '7월에 부가가치세를 미리 낼 수 있습니다', '작년에 낸 부가가치세의 절반이 50만 원 이상이면 7월에 고지서가 나옵니다. 작년 금액을 알아야 해서 넣지 않았습니다. 미리 낸 돈은 1월에 뺍니다.');
  }
  if (v.kind === 'general') {
    if (v.notice) add('', `10월에 ${say(v.notice)}을 미리 냅니다`, '1~6월분 부가가치세의 절반이 50만 원 이상이면 세무서에서 고지서를 보냅니다. 1월에는 이 돈을 빼고 냅니다. 고지서를 받지 않았다면 1월에 모두 냅니다.');
    if (!st.newBiz) add('', '4월에도 고지서가 나올 수 있습니다', `${y - 1}년 7~12월분 부가가치세의 절반이 50만 원 이상이면 4월에 미리 냅니다. 작년 금액을 알아야 해서 넣지 않았습니다. 4월에 낸 돈은 7월에 뺍니다.`);
    if (v.cardOff) add('no', '카드 매출 공제를 넣지 않았습니다', '작년 매출이 10억 원을 넘는 사업장은 이 공제를 받지 못합니다.');
    if (r.ind.food) { const cut = v.periods.some(p => p.deemed.agri > p.deemed.cap); if (!st.agri1 && !st.agri2) add('', '면세 식재료를 산 금액이 있으면 적어 보세요', '음식점은 쌀, 채소, 고기, 생선처럼 부가세 없이 산 재료 값의 일부를 부가가치세에서 뺍니다.'); else { add('ok', `면세 식재료 공제로 부가가치세가 ${say(v.deemed)} 줄어듭니다`, '공제받은 금액은 재료비에서 빼므로 소득세 경비는 그만큼 줄어듭니다. 계산서나 카드 전표가 있어야 합니다.' + (cut ? ' 식재료 값이 한도를 넘어 매출의 일정 비율까지만 계산했습니다.' : '')); } }
  }
  if (r.vatFree) add('', '학원은 부가가치세 대신 사업장 현황신고를 합니다', '다음 해 2월 10일까지 매출을 신고합니다. 교재를 따로 파는 것처럼 수업이 아닌 매출에는 부가가치세가 붙을 수 있습니다.');
  if (st.type === 'free') { if (r.settle >= 0) add('', `받을 때 이미 ${pct(r.prepaidRate)}를 냈습니다`, `한 해에 미리 뗀 세금은 ${say(r.prepaid)}입니다. 통장에는 5월에 더 낼 돈만 모으면 됩니다.`); if (y === 2027) add('', '2027년에 받는 돈부터 떼는 세금이 3.3%에서 2.2%로 줄어듭니다', '미리 떼는 돈이 줄어 5월에 더 낼 돈은 늘어납니다.'); }
  if (st.ind === '743002') add('', '영상 제작은 업종코드가 다릅니다', '이 경비율은 광고대행(743002)에만 맞습니다. 영상 제작을 하신다면 홈택스에서 업종코드와 경비율을 확인해 주세요.');
  if (st.ind === '921505') add('', '이 업종의 매출 기준은 확인이 필요합니다', '정보통신업으로 분류되면 단순경비율 기준이 2,400만 원이 아니라 3,600만 원일 수 있습니다. 홈택스에서 확인해 주세요.');
  if (!st.newBiz && (r.reserve > 0 || r.settle > 0)) add('', '11월에 소득세를 미리 낼 수 있습니다', '작년에 종합소득세를 냈다면 11월에 중간예납 고지서가 나올 수 있습니다. 작년 세금을 알아야 해서 넣지 않았습니다. 미리 낸 돈은 5월에 뺍니다.');
  add('', `${y}년 경비율은 아직 나오지 않았습니다`, `국세청이 고시한 ${INCOME_YEAR}년 귀속 경비율로 어림한 금액입니다. ${y}년 귀속 경비율은 확인되지 않았으므로 신고하기 전에 홈택스에서 확인해 주세요.`);
  $('notes').replaceChildren(...out);
}
/** 인쇄할 때만 보이는 입력값 */
function given(r) {
  const S = st.type === 'general' && !r.vatFree ? ' (부가세 뺀 금액)' : st.type === 'simple' ? ' (부가세 포함)' : '';
  $('given').replaceChildren(table('', row('만든 날', day(today)), row('소득이 생긴 해', st.year + '년'), row('과세 유형', TYPE[st.type]), row('업종', `${r.ind.name} (${r.ind.code})`), row('한 해 매출' + S, won(r.sales)), row('한 해 매입' + S, won(r.buys)), st.newBiz ? row('새로 시작한 달', st.openMonth + '월') : row(`${st.year - 1}년 매출`, won(st.prior)), row('신고 방법', MODE[st.mode]), row('장부 의무', r.bookish ? '복식부기' : '간편장부'), row('임차료와 직원 급여', won(st.extra)), row('그 밖의 사업 경비', won(st.other)), r.buys > 0 && row('매입 가운데 통신비·수수료·광고비', won(st.svc)), r.vat.kind !== 'none' && row('카드·현금영수증 매출 비율', st.cardRatio + '%'), r.vat.kind === 'general' && r.ind.food && row('면세 식재료 구입액', won(st.agri1 + st.agri2)), row('인적공제', st.people + '명'), row('국민연금', won(st.nps)), row('노란우산공제', won(st.yellow)), row('연금저축', won(st.pensionSav)), row('IRP', won(st.irp)), row('더 챙길 증빙', won(st.recover)), row('지금 모아 둔 돈', won(st.balance))));
}
function basis(r) {
  const li = t => el('li', { textContent: t }), y = st.year, d = checked.replaceAll('-', '. ') + '.';
  $('basis').replaceChildren(el('h3', { textContent: `적용한 기준 (${y}년 제도, ${d} 법령 원문 확인)` }), el('ul', {}, [
    '일반과세자는 매출의 10%에서 매입의 10%를 뺀 금액을 1~6월과 7~12월로 나누어 계산합니다. 한쪽의 환급을 다른 쪽 세금에서 빼지 않습니다. (부가가치세법 제30조, 제37조, 제49조, 제59조)',
    '10월 예정고지는 1~6월분 세금의 50%이고 1천 원 미만은 버립니다. 50만 원보다 적으면 나오지 않습니다. (부가가치세법 제48조제3항, 제49조제2항)',
    '간이과세자는 부가세를 포함한 매출에 업종별 부가가치율(15~40%)과 10%를 곱하고, 매입의 0.5%와 카드 매출 공제를 뺍니다. 매출이 4,800만 원보다 적으면 내지 않으며, 새로 시작한 해에는 12개월로 바꾼 금액으로 판단합니다. (부가가치세법 제61조, 제63조, 제69조, 시행령 제109조, 제111조)',
    '카드와 현금영수증 매출 공제는 1.3%, 한 해 1,000만 원까지이며 2027년 말까지 적용합니다. 일반과세자는 소비자를 상대하는 업종이고 작년 매출이 10억 원 이하일 때 받습니다. (부가가치세법 제46조, 시행령 제88조)',
    '음식점의 면세 식재료 공제는 6개월 매출이 2억 원 이하이면 109분의 9, 넘으면 108분의 8입니다. 식재료 값은 매출이 1억 원 이하이면 75%, 2억 원 이하이면 70%, 넘으면 60%까지만 셉니다. 공제받은 금액은 재료비에서 뺍니다. (부가가치세법 제42조, 시행령 제84조, 소득세법 시행령 제89조제4항)',
    '학원의 교육용역은 부가가치세가 없습니다. 무도학원과 자동차운전학원은 해당하지 않습니다. (부가가치세법 제26조제1항제6호, 시행령 제36조)',
    `경비율은 국세청고시 제2026-14호 「${INCOME_YEAR}년 귀속 경비율 고시」의 값입니다. 업종코드가 940으로 시작하는 인적용역은 4,000만 원까지 기본율, 넘는 매출은 초과율을 씁니다.`,
    '단순경비율은 새로 시작했거나 작년 매출이 업종 기준(6,000만, 3,600만, 2,400만 원)보다 적고, 올해 매출이 복식부기 기준(3억, 1억 5,000만, 7,500만 원)보다 적을 때 씁니다. (소득세법 시행령 제143조, 제208조)',
    '기준경비율 소득은 매출에서 주요경비와 기준경비율만큼을 뺀 금액입니다. 주요경비는 물건과 재료 매입, 외주가공비, 임차료, 급여와 퇴직급여이고, 통신비·보험료·수수료·광고비·수선비 같은 용역은 들어가지 않습니다. (소득세법 시행령 제143조제3항, 국세청고시 제2024-31호 제2조, 제3조)',
    '기준경비율 소득은 단순경비율 소득의 2.8배(복식부기 의무자는 3.4배)를 넘지 않게 합니다. 복식부기 의무자는 기준경비율의 절반만 인정합니다. (소득세법 시행령 제143조제3항, 시행규칙 제67조)',
    '장부를 쓰지 않으면 계산한 세금의 20%를 가산세로 더합니다. 새로 시작한 해이거나 작년 매출이 4,800만 원보다 적으면 붙지 않습니다. (소득세법 제81조의5, 시행령 제132조)',
    '소득세는 6%에서 45%까지 8단계입니다. 인적공제는 한 사람에 150만 원, 표준세액공제는 7만 원입니다. 지방소득세는 소득세와 가산세의 10%입니다. (소득세법 제50조, 제55조, 제59조의4, 지방세법 제92조, 제99조)',
    '노란우산공제는 사업소득 4,000만 원 이하 600만 원, 6,000만 원 이하 500만 원, 1억 원 이하 400만 원, 넘으면 200만 원까지 뺍니다. (조세특례제한법 제86조의3)',
    '연금저축은 600만 원까지, IRP와 합쳐 900만 원까지 15%(소득 4,500만 원 초과는 12%)를 세금에서 뺍니다. 지방소득세까지 합하면 16.5%와 13.2%입니다. (소득세법 제59조의3)',
    `프리랜서는 받을 때 ${pct(r.prepaidRate || (y === 2027 ? .022 : .033))}를 미리 냅니다. 2026년까지 받는 돈은 3.3%, 2027년부터는 2.2%입니다. 보험모집인과 방문판매원 등은 2027년에도 3.3%입니다. (소득세법 제129조)`,
    '낼 날짜가 토요일이나 일요일이면 다음 평일로 옮겼습니다. (국세기본법 제5조)'].map(li)),
    el('h3', { textContent: '넣지 않은 것' }), el('ul', {}, [`${y}년 귀속 경비율. 아직 고시되지 않아 ${INCOME_YEAR}년 귀속 값을 썼습니다.`,
      '4월 예정고지, 간이과세자의 7월 예정부과, 11월 소득세 중간예납. 작년 세금을 알아야 계산할 수 있습니다. 올해 새로 일반과세자가 되었다면 10월 고지서가 나오지 않을 수 있습니다.',
      '간이과세자가 낸 부가가치세를 장부의 경비로 넣는 것. 넣으면 소득세가 조금 줄어듭니다. 경비율로 신고할 때 카드 매출 공제액을 수입에 더하는 것도 넣지 않았습니다.',
      '제조업의 면세 원재료 공제, 전자세금계산서 발급 공제, 정부 보조금, 세액감면, 공동사업장, 간이과세를 적용받지 못하는 지역과 매장 기준.',
      '간편장부 대상자가 복식부기로 신고할 때 받는 기장세액공제(계산한 세금의 20%, 최대 100만 원), 성실사업자의 표준세액공제 12만 원, 자녀세액공제와 기부금.',
      '근로소득, 이자, 배당, 연금처럼 사업이 아닌 소득. 부동산임대업의 노란우산공제 줄임.', '신고를 하지 않거나 늦게 냈을 때의 가산세. 건강보험료와 국민연금 보험료.',
      '노란우산공제는 소기업과 소상공인이 가입합니다. 프리랜서가 가입할 수 있는지는 중소기업중앙회(1666-9988)에서 확인하세요.',
      r.provisional.includes('local_tax_credit_ratio') ? '지방소득세에서 빼는 세액공제 비율은 2027년 법이 확인되지 않아 2026년 값(10%)을 썼습니다.' : null, y === 2027 ? '2027년에 바뀔 시행령 가운데 아직 공포되지 않은 내용. 확인된 값이 없는 항목은 지금 시행하는 값을 썼습니다.' : null].filter(Boolean).map(li)));
}
function text(r) {
  const refund = st.type === 'free' && r.settle < 0;
  return ['[사업자 세금통장] 연금계산소', `${st.year}년 ${TYPE[st.type]}, ${r.ind.name}, 한 해 매출 ${say(r.sales)}`, '', refund ? `따로 모을 돈이 없습니다. 5월에 ${say(r.settle)}을 돌려받습니다.` : `${st.newBiz && r.months < 12 ? st.openMonth + '월부터 ' : ''}매달 모을 돈: ${say(r.monthly)} (들어오는 돈의 ${pct(r.rate)})`, '', ...dues(r).map(p => `${day(p.date)} ${p.title}: ${p.amount < 0 ? '환급 ' : ''}${say(p.amount)}`), '', `신고 방법: ${MODE[st.mode]}${r.main.penalty ? ` (가산세 ${say(r.main.penalty)} 포함)` : ''}`, `${INCOME_YEAR}년 귀속 경비율로 어림한 금액입니다.`, 'https://dkw-kr.github.io/preview/biz-tax-jar/'].join('\n');
}

/* ---------- 단추 ---------- */
$('reset').onclick = e => { const b = e.currentTarget, back = () => { delete b.dataset.sure; b.textContent = '처음 값으로 되돌리기'; }; if (b.dataset.sure) { back(); st = fromSample('s1', YEAR); sample = 's1'; begin(); for (const k of NEW_KEYS) store.del(PREFIX + k); save(); show(); render(); $('say').textContent = '처음 값으로 되돌렸습니다.'; } else { b.dataset.sure = 1; b.textContent = '적은 값을 모두 지웁니다. 한 번 더 누르세요'; setTimeout(back, 5000); } };
$('copy').onclick = () => { const t = text(last); copy(t, (m, manual) => { $('say').textContent = m; $('plain').hidden = !manual; if (manual) { $('plain').value = t; $('plain').select(); } }); };
$('csv').onclick = () => { const url = URL.createObjectURL(new Blob(['\uFEFF' + csv(last)], { type: 'text/csv;charset=utf-8' })), a = el('a', { href: url, download: `세금통장_이체플랜_${st.year}.csv` }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1500); $('say').textContent = '달마다 모을 금액을 파일로 저장했습니다.'; };
$('print').onclick = () => window.print();
let wasOpen = false; addEventListener('beforeprint', () => { wasOpen = $('plan').open; $('plan').open = true; }); addEventListener('afterprint', () => { $('plan').open = wasOpen; });
load(); show(); render(); peek($('peek'), $('result'));
