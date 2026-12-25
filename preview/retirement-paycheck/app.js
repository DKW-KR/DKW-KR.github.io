import { el, man, manShort, eok, form, showErrors, copy, peek, store } from '../shared/shell/calculator.js';
import { DEFAULTS, PRIVATE_FROM, check, compute, compareStart } from './calc.js';
import { checked } from '../shared/rates/income.js';

const $ = id => document.getElementById(id), now = new Date().getFullYear(), YEAR = now >= 2027 ? 2027 : 2026;
const keys = { birth: 'rp2_birth', ret: 'rp2_ret', target: 'rp2_target', nps: 'rp2_nps', npsMode: 'rp2_nps_mode', irp: 'rp2_irp', irpSev: 'rp2_irpsev', sevPay: 'rp2_sevpay', sevYears: 'rp2_sevyears', priv: 'rp2_priv', div: 'rp2_div', privEnd: 'rp2_privend', nhis: 'rp2_nhis', house: 'rp2_house', oneHome: 'rp2_onehome', deposit: 'rp2_deposit', taxable: 'rp2_taxable', rate: 'rp2_rate' };
// 예전 화면에서 저장한 나이(rp2_now)가 있으면 태어난 해로 바꿔 이어서 쓴다
const oldAge = +store.get('rp2_now'), defaults = { ...DEFAULTS, birth: oldAge >= 20 && oldAge <= 75 ? now - oldAge : now - 58 };
const KIND = [['pub', '국민연금', '--c-pub'], ['pen', '연금저축·IRP 납입금', '--c-pen'], ['sev', '퇴직금', '--c-sev'], ['div', '배당과 이자', '--c-div']];
const span = s => s.to - s.from === 1 ? `${s.from}세` : `${s.from}~${s.to - 1}세`;
let picked = null, last;

function render(v) {
  $('sevbox').hidden = !(v.irp > 0); $('sevmore').hidden = !(v.irpSev > 0); $('divbox').hidden = !(v.priv > 0); $('onebox').hidden = !(v.house > 0); $('depbox').hidden = v.house > 0;
  if (Number.isFinite(v.birth)) store.set('rp2_now', now - v.birth);
  const e = check(v, now); showErrors($('in'), e, message);
  if (Object.keys(e).length) { $('answer').replaceChildren(el('p', { className: 'q', textContent: '붉게 표시된 칸을 고치면 결과가 나옵니다.' })); $('peek-t').textContent = '고칠 칸이 있습니다'; for (const n of document.querySelectorAll('#result > :not(#answer)')) n.hidden = true; return; }
  for (const n of document.querySelectorAll('#result > :not(#answer, #plain)')) n.hidden = false;
  const r = last = compute(v, YEAR); r.input = v;
  $('npsMode-normal').textContent = `${r.ages.normal}세부터`; $('npsMode-early').textContent = `${r.ages.early}세부터 30% 감액`; $('npsMode-delay').textContent = `${r.ages.late}세부터 36% 증액`;
  if (!r.stages.some(s => s.from === picked)) picked = r.low.from;
  answer(r, v); chart(r, v); ledger(r, v); notes(r, v); compare(r, v); basis(r);
}
function message(k, why, n) {
  if (why === 'empty') return '숫자를 적어 주세요.'; if (why === 'low') return `${n.id === 'birth' ? now - 90 : n.min} 이상으로 적어 주세요.`; if (why === 'high') return `${n.id === 'birth' ? now - 19 : (+n.max).toLocaleString('ko-KR')} 이하로 적어 주세요.`;
  if (why === 'over') return k === 'div' ? '위에 적은 금액보다 클 수 없습니다.' : '퇴직연금·IRP 금액보다 클 수 없습니다.'; return '은퇴할 나이와 55세보다 늦은 나이로 적어 주세요.';
}
function answer(r, v) {
  const s = r.low, same = r.stages.length === 1, short = s.gap < -.05;
  const best = r.stages.reduce((a, x) => x.net > a.net ? x : a);
  $('answer').replaceChildren(...[
    el('p', { className: 'q', textContent: same ? '은퇴한 뒤 매달 쓸 수 있는 돈' : `가장 빠듯한 때는 ${span(s)}입니다. 이때 한 달에 쓸 수 있는 돈은` }),
    el('span', { className: 'fig', textContent: man(s.net) }),
    el('p', {}, el('span', { className: 'mark ' + (short ? 'no' : 'ok'), textContent: short ? `생활비보다 매달 ${man(-s.gap)} 부족` : `생활비보다 매달 ${man(Math.max(0, s.gap))} 여유` }), ` 노후 준비 ${r.grade}등급 (생활비의 ${Math.floor(r.ratio * 100 + 1e-9)}%)`),
    r.npsMonthly > 0 ? r.main !== s && el('p', { textContent: `국민연금을 받는 ${r.main.from}세부터는 한 달에 ${man(r.main.net)}입니다.` }) : best !== s && el('p', { textContent: `가장 넉넉한 때는 ${span(best)}이고 한 달에 ${man(best.net)}입니다.` })].filter(Boolean));
  $('peek-t').replaceChildren(same ? '한 달에 쓸 수 있는 돈' : `${span(s)}, 가장 빠듯한 때`, el('b', { textContent: '월 ' + man(s.net) }));
}
function chart(r, v) {
  const top = Math.max(v.target, ...r.stages.map(s => s.gross)) * 1.16, keep = s => Math.min(s.gross, Math.max(0, s.net)), pct = x => x / top * 100 + '%';
  const plot = el('div', { className: 'plot', role: 'group' }); plot.setAttribute('aria-label', '나이 구간');
  for (const s of r.stages) {
    const b = el('button', { type: 'button', className: 'bar', ariaPressed: String(s.from === picked), ariaLabel: `${span(s)}, 들어오는 돈 ${man(s.gross)}, 쓸 수 있는 돈 ${man(s.net)}` }, KIND.filter(([k]) => s[k] > 0).map(([k, , c]) => { const i = el('i'); i.style.setProperty('--h', pct(s[k])); i.style.background = `var(${c})`; return i; }), s.gross - keep(s) > .05 && el('span', { className: 'cut' }), el('b', { textContent: manShort(s.net) }));
    b.style.setProperty('--y', s.to - s.from); b.style.setProperty('--top', pct(s.gross)); b.style.setProperty('--net', pct(keep(s))); b.onclick = () => { picked = s.from; for (const x of plot.querySelectorAll('.bar')) x.ariaPressed = String(x === b); ledger(last, last.input); }; plot.append(b);
  }
  const g = el('div', { className: 'goal' }, el('span', { textContent: `생활비 ${manShort(v.target)}만 원` })); g.style.setProperty('--b', pct(v.target)); plot.append(g);
  $('chart').replaceChildren(plot, el('div', { className: 'ages', ariaHidden: 'true' }, r.stages.map(s => { const n = el('span', { textContent: s.from + '세' }); n.style.setProperty('--y', s.to - s.from); return n; })));
  $('legend').replaceChildren(...KIND.filter(([k]) => r.stages.some(s => s[k] > 0)).map(([, t, c]) => { const n = el('span', { textContent: t }); n.style.setProperty('--c', `var(${c})`); return n; }), ...(r.stages.some(s => s.gross - keep(s) > .05) ? [el('span', { className: 'cut', textContent: '세금과 건강보험료' })] : []));
}
const minus = n => Math.round(n * 10) ? '−' + man(n) : man(0), out = n => Math.round(n * 10) ? 'out' : '';
const row = (t, x, cls = '', sub) => el('tr', { className: cls }, el('th', { scope: 'row' }, t, sub && el('small', { textContent: sub })), el('td', { textContent: x }));
function ledger(r, v) {
  const s = r.stages.find(x => x.from === picked) ?? r.stages[0], p = s.taxParts, why = { separate: `연금저축·IRP는 ${(s.taxInfo.separateRate * 100).toFixed(1)}%를 따로 내는 편이 유리합니다`, combined: '연금을 모두 합쳐 신고하는 편이 유리합니다', public: '국민연금에 매기는 세금입니다' }[s.taxInfo.method];
  $('book').replaceChildren(el('h2', { textContent: `${span(s)}의 한 달 장부` }), el('table', { className: 'ledger' }, el('tbody', {},
    KIND.filter(([k]) => s[k] > 0).map(([k, t]) => row(t, man(s[k]))), !s.gross && row('들어오는 돈', man(0)),
    row('연금 세금', minus(p.pension), out(p.pension), p.pension > 0 ? why : '공제액보다 적어 세금이 없습니다'), s.sev > 0 && row('퇴직금 세금', minus(p.sev), out(p.sev)), s.div > 0 && row('배당·이자 세금', minus(p.div), out(p.div), '15.4%를 미리 뗍니다'),
    row('건강보험료', minus(s.premium), out(s.premium), s.pays ? (v.nhis === 'dep' ? '피부양자 조건을 넘어 지역가입자로 계산했습니다' : '장기요양보험료를 더한 금액입니다') : '가족의 피부양자로 계산했습니다'),
    row('쓸 수 있는 돈', man(s.net), 'sum'), row('생활비와 비교', (s.gap < 0 ? '−' : '+') + man(Math.abs(s.gap)), s.gap < 0 ? 'out' : ''))));
}
function notes(r, v) {
  const out = [], add = (c, b, t) => out.push(el('li', { className: c }, el('b', { textContent: b }), t)), gap = r.stages.find(s => s.from < r.npsFrom && s.to <= r.npsFrom), over = r.stages.find(s => s.taxInfo.overThreshold), lost = v.nhis === 'dep' && r.stages.find(s => !s.dependent.ok);
  if (r.capital > 0) add('no', `은퇴할 때까지 ${eok(r.capital)}이 더 필요합니다`, r.save === null ? `모자란 달의 금액을 ${r.end}세까지 모두 더한 값입니다. 물가를 뺀 수익률 연 ${v.rate}%로 계산했습니다.` : `모자란 달의 금액을 ${r.end}세까지 모두 더한 값입니다. 은퇴까지 ${r.months / 12}년 동안 매달 ${man(r.save)}을 모으면 채울 수 있습니다. 물가를 뺀 수익률 연 ${v.rate}%로 계산했습니다.`);
  else add('ok', '모든 시기에 생활비를 채웁니다', `${r.end}세까지 계산한 결과입니다.`);
  if (gap && r.npsMonthly > 0 && r.start < r.npsFrom) add(gap.gap < 0 ? 'no' : '', `${r.start}세부터 ${r.npsFrom - 1}세까지는 국민연금이 없습니다`, `${v.birth}년생은 ${r.ages.normal}세부터 국민연금을 제때 받습니다. 그 전에 쓸 돈을 따로 준비해야 합니다.`);
  if (r.start < PRIVATE_FROM && v.irp + v.priv - v.div > 0) add('no', '연금저축과 IRP는 55세부터 연금으로 받을 수 있습니다', '55세 전에는 이 금액을 넣지 않고 계산했습니다.');
  if (over) add('no', '연금저축·IRP에서 받는 돈이 연 1,500만 원을 넘습니다', `넘으면 받은 금액 전체에 16.5%를 내거나, 다른 소득과 합쳐 신고하는 방법 중에서 고릅니다. 여기서는 세금이 적은 쪽인 ${over.taxInfo.method === 'separate' ? '16.5%를 따로 내는 방법' : '합쳐 신고하는 방법'}으로 계산했습니다.`);
  if (lost) add('no', `${lost.from}세부터 피부양자 조건을 넘습니다`, `${{ income: '한 해 소득이 2,000만 원을 넘기 때문입니다.', property: '집의 재산세 과세표준이 9억 원을 넘기 때문입니다.', both: '집의 재산세 과세표준이 5억 4천만 원을 넘고 한 해 소득이 1,000만 원을 넘기 때문입니다.' }[lost.dependent.why[0]] ?? ''} 이 시기에는 지역가입자 보험료 월 ${man(lost.local)}을 넣었습니다.`);
  else if (v.nhis === 'dep') add('', '피부양자가 되려면 가족의 직장 건강보험이 있어야 합니다', '배우자의 한 해 소득이 2,000만 원을 넘으면 나도 피부양자가 될 수 없습니다. 배우자 소득은 이 계산에 넣지 않았습니다.');
  if (r.financialOver) add('no', '배당과 이자가 한 해 2,000만 원을 넘습니다', '넘는 금액은 다른 소득과 합쳐 세금을 매기므로 실제 세금이 더 많을 수 있습니다. 이 계산에는 넣지 않았습니다.');
  if (v.npsMode === 'early' && r.age > r.ages.early) add('', '이미 받고 있을 때만 「일찍」을 고르세요', `${r.ages.early}세를 넘겨 새로 신청하면 30%보다 적게 줄어듭니다.`);
  $('notes').replaceChildren(...out);
}
function compare(r, v) {
  const c = compareStart(v, YEAR), name = { early: '일찍', normal: '제때', delay: '늦게' }, line = (t, f) => el('tr', {}, el('th', { scope: 'row', textContent: t }), c.map(x => el('td', { className: x.npsMode === v.npsMode ? 'cur' : '', textContent: f(x) })));
  if (!(v.nps > 0)) return $('cmp').replaceChildren(el('p', { textContent: '국민연금을 0원으로 적어 비교할 금액이 없습니다.' }));
  $('cmp').replaceChildren(el('table', { className: 'ledger wide' }, el('thead', {}, el('tr', {}, el('th', { scope: 'col', textContent: '단위: 만 원' }), c.map(x => el('th', { scope: 'col', className: x.npsMode === v.npsMode ? 'cur' : '' }, name[x.npsMode], el('small', { textContent: x.from + '세' }))))), el('tbody', {}, line('국민연금 (세전)', x => manShort(x.monthly)), line('가장 빠듯한 때', x => manShort(x.low)), line('국민연금을 받은 뒤', x => manShort(x.main)), line('더 필요한 돈', x => x.capital ? manShort(x.capital) : '없음'))));
}
function basis(r) {
  const li = t => el('li', { textContent: t }), d = checked.replaceAll('-', '. ') + '.';
  $('basis').replaceChildren(el('h3', { textContent: `적용한 기준 (${YEAR}년 제도, ${d} 법령 원문 확인)` }), el('ul', {}, ['국민연금은 1969년 이후 출생이면 65세부터 받고, 먼저 태어난 해에 따라 60세에서 64세 사이에 받습니다. 5년 일찍 받으면 30%가 줄고 5년 늦추면 36%가 늘어납니다. (국민연금법 제61조부터 제63조, 부칙 제8조)', '연금 세금은 연금소득공제, 본인공제 150만 원, 70세부터 경로우대공제 100만 원, 표준세액공제 7만 원을 뺀 뒤 기본세율로 계산하고 지방소득세 10%를 더합니다. (소득세법 제47조의2, 제50조, 제51조, 제55조, 제59조의4)', '연금저축과 IRP는 한 해 1,500만 원까지 5.5%(70세부터 4.4%, 80세부터 3.3%)를 뗍니다. 합쳐 신고하는 편이 유리하면 그 금액을 씁니다. (소득세법 제64조의4, 제129조)', '퇴직금은 퇴직소득세를 구한 뒤 연금으로 받는 10년 차까지 70%, 20년 차까지 60%, 그다음부터 50%만 냅니다. (소득세법 제129조)', '지역가입자 보험료는 국민연금의 절반과 한 해 1,000만 원을 넘는 금융소득, 재산을 기준으로 계산합니다. 국민건강보험공단 모의계산 결과와 비교해 확인했습니다. (국민건강보험법 시행령 제44조, 별표 4)', '노후 준비 등급은 가장 빠듯한 시기의 금액을 생활비와 비교합니다. S는 110%, A는 95%, B는 75%, C는 55% 이상이고 그 아래는 D입니다. 연금계산소가 정한 기준입니다.'].map(li)),
    el('h3', { textContent: '넣지 않은 것' }), el('ul', {}, ['앞으로 바뀔 제도와 세율. 모든 나이에 올해 제도를 그대로 썼습니다.', '물가 상승. 모든 금액은 지금 물가 기준입니다. 국민연금은 물가를 따라 오르지만 퇴직연금과 개인연금은 그렇지 않아 실제 가치가 줄 수 있습니다.', '배우자와 가족의 소득, 부양가족 공제, 기초연금, 연금을 받으면서 일해서 번 소득.', '연금저축·IRP의 한 해 수령한도. 한도를 넘겨 찾으면 세금이 더 많습니다.', '건강보험에서 연금저축·IRP를 소득으로 보는지는 공단에 확인이 필요합니다. 여기서는 넣지 않았습니다.', r.provisional.length ? `${YEAR}년 값이 아직 고시되지 않은 항목(${r.provisional.join(', ')})은 2026년 값을 썼습니다.` : null].filter(Boolean).map(li)));
}
function text(r, v) {
  return [`[은퇴 후 내 월급] 연금계산소`, `${v.birth}년생, ${v.ret}세 은퇴, 생활비 월 ${man(v.target)}`, '', ...r.stages.map(s => `${span(s)}: 월 ${man(s.net)} (들어오는 돈 ${man(s.gross)}, 세금 ${man(s.tax)}, 건강보험료 ${man(s.premium)})`), '', r.capital ? `은퇴할 때까지 더 필요한 돈: ${eok(r.capital)}` + (r.save ? `, 매달 ${man(r.save)}` : '') : '모든 시기에 생활비를 채웁니다.', `노후 준비 ${r.grade}등급`, 'https://dkw-kr.github.io/preview/retirement-paycheck/'].join('\n');
}
const f = form($('in'), { keys, defaults, onChange: v => { $('say').textContent = ''; render(v); } });
$('in').addEventListener('submit', e => e.preventDefault());
$('reset').onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { delete b.dataset.sure; b.textContent = '처음 값으로 되돌리기'; store.del('rp2_now'); defaults.birth = now - 58; f.reset(); } else { b.dataset.sure = 1; b.textContent = '적은 값을 모두 지웁니다. 한 번 더 누르세요'; setTimeout(() => { delete b.dataset.sure; b.textContent = '처음 값으로 되돌리기'; }, 5000); } };
$('copy').onclick = () => { const t = text(last, last.input); copy(t, (m, manual) => { $('say').textContent = m; $('plain').hidden = !manual; if (manual) { $('plain').value = t; $('plain').select(); } }); };
$('print').onclick = () => print();
peek($('peek'), $('result')); render(f.values());
