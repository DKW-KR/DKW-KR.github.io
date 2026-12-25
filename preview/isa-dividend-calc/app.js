import { el, man, eok, form, showErrors, copy, peek, store } from '../shared/shell/calculator.js';
import { DEFAULTS, check, compute } from './calc.js';
import { checked } from '../shared/rates/biz.js';

const $ = id => document.getElementById(id), now = new Date().getFullYear(), YEAR = now >= 2027 ? 2027 : 2026;
const keys = Object.fromEntries(Object.keys(DEFAULTS).map(k => [k, 'isa.' + k]));
const won = n => Math.abs(n) >= 1e4 ? (n < 0 ? '−' : '') + eok(Math.abs(n)) : man(n), whole = n => Math.abs(n) >= 1e4 ? won(n) : Math.round(n).toLocaleString('ko-KR') + '만 원', pct = x => +(x * 100).toFixed(2) + '%';
const minus = n => Math.round(n * 10) ? '−' + won(n) : man(0), r1 = n => Math.round(n * 10) / 10;
/** 좁은 화면에서는 끝의 '원'을 숨긴다 */
const cell = t => el('td', {}, t.replace(/ ?원$/, ''), el('span', { className: 'won', textContent: ' 원' }));
let last, year = null, view = 'diff', geo;

function message(k, why, n) {
  if (why === 'empty') return '숫자를 적어 주세요.'; if (why === 'none') return '처음에 넣을 돈이나 매달 더 넣을 돈 가운데 하나는 적어 주세요.'; if (why === 'whole') return '1년 단위로 적어 주세요.';
  return why === 'low' ? `${n.min} 이상으로 적어 주세요.` : `${(+n.max).toLocaleString('ko-KR')} 이하로 적어 주세요.`;
}
function render(v) {
  $('partbox').hidden = v.asset !== 'overseas';
  $('why-asset').textContent = v.asset === 'overseas' ? '일반계좌에서는 배당뿐 아니라 가격이 오른 만큼에도 팔 때 15.4%를 냅니다. 세금을 매기는 금액은 아래에서 바꿀 수 있습니다.' : '가격이 오른 만큼에는 세금이 없고 배당에만 세금이 있습니다. (대주주는 제외)';
  const e = check(v); showErrors($('in'), e, message);
  if (Object.keys(e).length) { $('answer').replaceChildren(el('p', { className: 'q', textContent: '붉게 표시된 칸을 고치면 결과가 나옵니다.' })); $('peek-t').textContent = '고칠 칸이 있습니다'; for (const n of document.querySelectorAll('#result > :not(#answer)')) n.hidden = true; return; }
  for (const n of document.querySelectorAll('#result > :not(#answer, #plain)')) n.hidden = false;
  if (!last || last.input.years !== v.years) year = v.years;
  const r = last = compute(v, YEAR); r.input = v;
  answer(r, v); ledger(r, v); draw(); table(r); notes(r, v); basis(r);
}
function answer(r, v) {
  const none = r.benefit < .05, why = [], wait = won(r.benefit).includes('억') ? r.deferral : r1(r.benefit) - r1(r.taxSaved);   // 보이는 숫자의 합이 맞게 한다
  if (!none) why.push(r.taxSaved > .05 ? `세금이 ${won(r.taxSaved)} 줄고` : null, wait > .05 ? `${r.taxSaved > .05 ? '' : '세금은 줄지 않지만 '}세금을 나중에 내는 동안 배당이 더 불어나 ${won(wait)}이 늘어난 결과입니다.` : '늘어난 결과입니다.');
  $('answer').replaceChildren(...[el('p', { className: 'q', textContent: none ? `${v.years}년 뒤 두 계좌에 남는 돈은 같습니다` : `${v.years}년 뒤 ISA에 넣은 쪽에 더 남는 돈` }), el('span', { className: 'fig', textContent: none ? won(r.isa.net) : won(r.benefit) }),
    el('p', {}, el('span', { className: 'mark ' + (none ? '' : 'ok'), textContent: none ? (r.general.tax < .05 ? '일반계좌에서도 낼 세금이 없어 차이가 없습니다' : r.early ? '3년을 채우지 못하면 ISA의 세금 혜택이 없습니다' : '두 계좌의 세금이 같습니다') : `일반계좌보다 ${(r.benefit / r.general.net * 100).toFixed(1)}% 많음` })),
    why.length && el('p', { textContent: why.filter(Boolean).join(' ') })].filter(Boolean));
  $('peek-t').replaceChildren(none ? '두 계좌가 같습니다' : `${v.years}년 뒤 ISA가 더 남는 돈`, el('b', { textContent: won(none ? r.isa.net : r.benefit) }));
}
function ledger(r, v) {
  const line = (t, f, cls = '', sub) => el('tr', { className: cls }, el('th', { scope: 'row' }, t, sub && el('small', { textContent: sub })), [r.general, r.isa].map(c => cell(f(c))));
  $('ledger').replaceChildren(el('table', { className: 'ledger wide' }, el('thead', {}, el('tr', {}, el('td', {}), el('th', { scope: 'col', textContent: '일반계좌' }), el('th', { scope: 'col', textContent: r.outIsa > .05 ? 'ISA 먼저' : 'ISA' }))), el('tbody', {},
    line('넣은 돈', c => won(c.paid), '', r.outIsa > .05 && `이 가운데 ISA에는 ${won(r.inIsa)}`), line('배당', c => won(c.div), '', '세금을 떼기 전'), line('가격이 오른 만큼', c => won(c.gain), '', v.asset === 'overseas' && v.growth > 0 && (v.part < 100 ? `이 가운데 ${+v.part}%에 세금을 매김` : '모두 세금을 매기는 것으로 계산')), line('세금', c => minus(c.tax), r.general.tax > .05 ? 'out' : ''), line(`${v.years}년 뒤 남는 돈`, c => won(c.net), 'sum'), line('그 돈에서 받는 한 달 배당', c => man(c.monthly), '', '15.4%를 뗀 금액'))));
}
/* 그래프: 한 해를 고르면 아래에 그해의 금액을 읽어 준다 */
const S = (t, a, ...c) => { const n = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) n.setAttribute(k, a[k]); n.append(...c); return n; };
const nice = m => { const p = 10 ** Math.floor(Math.log10(m || 1)); return [1, 2, 2.5, 5, 10].map(k => k * p).find(k => k * 3 >= m) ?? p * 10; };
const axis = n => n >= 1e4 ? +(n / 1e4).toFixed(2) + '억' : n.toLocaleString('ko-KR') + '만';
function draw() {
  const r = last; if (!r) return; const n = r.rows.length, W = Math.max(280, $('chart').clientWidth), H = 250, diff = view === 'diff', most = Math.max(...r.rows.map(y => diff ? y.diff : Math.max(y.isa, y.general))), top = most < .05 ? 1 : most, step = nice(top), L = 66, R = 18, T = 22, B = 30, max = step * Math.max(1, Math.ceil(top / step - 1e-9));
  const X = y => L + (W - L - R) * (diff ? (y - .5) / n : n === 1 ? .5 : (y - 1) / (n - 1)), Y = v => H - B - (H - B - T) * v / max, svg = S('svg', { viewBox: `0 0 ${W} ${H}`, 'aria-hidden': 'true' });
  for (let v = step; v <= max + 1e-9; v += step) svg.append(S('line', { class: 'grid', x1: L, x2: W - R, y1: Y(v), y2: Y(v) }), S('text', { x: L - 8, y: Y(v) + 5, 'text-anchor': 'end' }, axis(+v.toFixed(4))));
  const every = [1, 2, 5, 10].find(k => (W - L) / n * k >= 46) ?? 10; const bars = [];
  if (diff) { const w = Math.min(44, (W - L - R) / n - 2); for (const y of r.rows) { const h = Math.max(0, Y(0) - Y(y.diff)), x = X(y.year) - w / 2, c = Math.min(4, h, w / 2), b = S('path', { d: `M${x} ${Y(0)}v${-(h - c)}q0 ${-c} ${c} ${-c}h${w - 2 * c}q${c} 0 ${c} ${c}v${h - c}z`, fill: 'var(--c-isa)' }); bars.push(b); svg.append(b); } }
  svg.append(S('line', { class: 'base', x1: L, x2: W - R, y1: Y(0), y2: Y(0) }));
  for (const y of r.rows) if (y.year % every === 0 || n === 1) svg.append(S('text', { x: X(y.year), y: H - 8, 'text-anchor': 'middle' }, y.year + '년'));
  const pin = S('g', {});
  if (!diff) { svg.append(pin); for (const [k, c, d] of [['general', '--c-gen', '7 5'], ['isa', '--c-isa', '']]) svg.append(S('path', { d: r.rows.map((y, i) => (i ? 'L' : 'M') + X(y.year) + ' ' + Y(y[k])).join(''), fill: 'none', stroke: `var(${c})`, 'stroke-width': 3, 'stroke-dasharray': d, 'stroke-linejoin': 'round' })); } else svg.append(pin);
  $('legend').replaceChildren(...(diff ? [] : [['ISA', '--c-isa', 'solid'], ['일반계좌', '--c-gen', 'dashed']].map(([t, c, s]) => { const x = el('span', { textContent: t }); x.style.setProperty('--c', `var(${c})`); x.style.setProperty('--s', s); return x; }))); $('legend').hidden = diff;
  const box = $('chart'), focused = document.activeElement === svgBox; svgBox.replaceChildren(svg); if (!svgBox.isConnected) box.append(svgBox); if (focused) svgBox.focus();
  svgBox.setAttribute('aria-valuemax', n); geo = { n, L, R, W, diff, X, Y, pin, bars }; choose(Math.min(year, n));
}
const svgBox = el('div', { role: 'slider', tabindex: '0', 'aria-label': '몇 년 뒤를 볼지 고르기', 'aria-valuemin': '1' });
function choose(y) {
  year = Math.min(geo.n, Math.max(1, y)); const d = last.rows[year - 1], { X, Y, pin, bars, diff, W } = geo, x = X(year); pin.replaceChildren();
  bars.forEach((b, i) => b.setAttribute('opacity', i === year - 1 ? 1 : .45));
  if (diff) pin.append(S('text', { class: 'v', x: Math.min(W - 18, Math.max(70, x)), y: Y(d.diff) - 8, 'text-anchor': x > W - 60 ? 'end' : 'middle' }, whole(d.diff)));
  else pin.append(S('line', { class: 'pin', x1: x, x2: x, y1: 12, y2: Y(0) }), ...[['general', '--c-gen'], ['isa', '--c-isa']].map(([k, c]) => S('circle', { cx: x, cy: Y(d[k]), r: 6, fill: `var(${c})`, stroke: 'var(--hanji-bright)', 'stroke-width': 2 })));
  const say = [`${year}년 뒤 `, `ISA ${whole(d.isa)}, 일반계좌 ${whole(d.general)}`, (Math.abs(d.diff) < .05 ? '. 두 계좌가 같습니다.' : `. ISA가 ${whole(d.diff)} 많습니다.`) + (d.early ? ' 3년을 채우지 못하면 ISA의 세금 혜택 없이 15.4%를 냅니다.' : '')];
  $('read').replaceChildren(el('b', { textContent: say[0] }), say[1] + say[2]); svgBox.setAttribute('aria-valuenow', year); svgBox.setAttribute('aria-valuetext', say.join(''));
}
const at = e => { const b = svgBox.getBoundingClientRect(), q = (e.clientX - b.left) / b.width * geo.W, f = (q - geo.L) / (geo.W - geo.L - geo.R); choose(geo.diff ? Math.ceil(f * geo.n) : Math.round(f * (geo.n - 1)) + 1); };
svgBox.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.buttons) at(e); }); svgBox.addEventListener('pointerdown', at);
svgBox.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 5, PageDown: -5, Home: -99, End: 99 }[e.key]; if (d) { e.preventDefault(); choose(year + d); } });
for (const n of document.querySelectorAll('[name="view"]')) n.onchange = () => { view = n.value; draw(); };
new ResizeObserver(() => { if (geo && Math.abs($('chart').clientWidth - geo.W) > 1 && $('chart').clientWidth) draw(); }).observe($('chart'));

function table(r) {
  $('years-table').replaceChildren(el('table', { className: 'ledger wide' }, el('thead', {}, el('tr', {}, ['기간', '넣은 돈', '일반계좌', 'ISA', '차이'].map(t => el('th', { scope: 'col', textContent: t })))), el('tbody', {}, r.rows.map(y => el('tr', {}, el('th', { scope: 'row', textContent: y.year + '년' }), [y.principal, y.general, y.isa, y.diff].map(x => el('td', { textContent: Math.round(x).toLocaleString('ko-KR') })))))), el('p', { className: 'why', textContent: '단위는 만 원이고 세금을 모두 뗀 금액입니다.' }));
}
function notes(r, v) {
  const out = [], add = (c, b, t) => out.push(el('li', { className: c }, el('b', { textContent: b }), t)), L = r.L;
  if (r.early) add('no', '3년을 채우지 못하면 ISA의 세금 혜택이 없습니다', '비과세와 9.9% 세율 대신 15.4%를 돌려 내는 것으로 계산했습니다. 넣은 돈의 합계 안에서 찾는 것은 괜찮지만, 찾은 만큼 다시 넣을 수 있는 한도가 생기지는 않습니다.');
  else if (r.taxable > r.free) add('', `비과세 한도 ${man(r.free)}을 모두 썼습니다`, `ISA에서 얻은 이익 ${won(r.taxable)} 가운데 한도를 넘는 ${won(r.taxable - r.free)}에만 9.9%, ${won(r.isaTax)}을 냅니다.`);
  else add('ok', 'ISA에서 얻은 이익에 세금이 없습니다', `이익 ${won(r.taxable)}이 비과세 한도 ${man(r.free)} 안에 있습니다.`);
  if (v.asset === 'overseas' && v.growth > 0) v.part < 100 ? add('', `오른 가격의 ${+v.part}%에만 세금을 매겼습니다`, '적어 주신 비율을 투자하는 동안 똑같이 썼습니다. 실제 비율은 팔 때 정해집니다.') : add('no', '일반계좌의 세금이 실제보다 많게 나올 수 있습니다', '오른 가격 전체에 세금을 매겼습니다. 실제로는 오른 가격과 「과표기준가」가 오른 금액 가운데 작은 쪽에만 매깁니다. 과표기준가는 ETF를 운용하는 회사의 누리집에서 확인할 수 있습니다.');
  if (r.outIsa > .05) add('no', `${won(r.outIsa)}은 ISA에 넣을 수 없습니다`, `ISA에는 한 해 2,000만 원씩, 모두 1억 원까지 넣을 수 있습니다. 쓰지 않은 한도는 다음 해로 넘어갑니다. 한도를 넘는 돈은 일반계좌에서 굴리는 것으로 계산했습니다.`);
  if (r.firstSum) add('no', `${r.firstSum}년째부터 일반계좌의 배당이 한 해 2,000만 원을 넘습니다`, '이자와 배당이 2,000만 원을 넘으면 다른 소득과 합쳐 세금을 매깁니다. 일반계좌의 세금이 이 결과보다 많아질 수 있습니다.');
  else if (r.saleOver) add('no', '파는 해에 일반계좌의 금융소득이 2,000만 원을 넘습니다', '해외 지수 ETF는 오른 만큼이 파는 해의 배당으로 한꺼번에 잡힙니다. 다른 소득과 합쳐 세금을 매기므로 일반계좌의 세금이 이 결과보다 많아질 수 있습니다.');
  add('', '최근 3년 안에 금융소득이 2,000만 원을 넘은 해가 있으면 ISA에 가입할 수 없습니다', '이자와 배당을 합친 금액이고, 한 해라도 넘었으면 해당합니다. 가입 기간을 늘릴 때도 같은 조건을 봅니다.');
  if (!r.early) { const t = Math.min(r.isa.net * L.transfer.ratio, L.transfer.cap / 1e4); add('', '만기에 찾은 돈을 연금계좌로 옮기면 세액공제를 더 받습니다', `만기일부터 60일 안에 연금저축이나 IRP로 옮기면 옮긴 돈의 10%(300만 원까지)가 세액공제 대상에 더해집니다. 이 결과라면 공제 대상이 최대 ${man(t)} 늘어납니다. 계산에는 넣지 않았습니다.`); }
  if (YEAR < 2027) add('', '2027년 1월 1일부터 생산적금융 ISA가 새로 생깁니다', '국내 주식과 국내 주식형 펀드에 투자하면 이자와 배당에 소득세가 없고, 모두 2억 원까지 넣을 수 있도록 법이 정해졌습니다. 담을 수 있는 상품 같은 세부 조건은 아직 확인되지 않아 계산에 넣지 않았습니다.');
  else add('', '생산적금융 ISA는 따로 확인하세요', '2027년 1월 1일부터 가입할 수 있는 새 ISA입니다. 국내 주식과 국내 주식형 펀드에서 받는 이자와 배당에 소득세가 없고, 모두 2억 원까지 넣을 수 있습니다. 세부 조건이 확인되지 않아 계산에 넣지 않았습니다.');
  $('notes').replaceChildren(...out);
}
function basis(r) {
  const li = t => el('li', { textContent: t }), d = checked.replaceAll('-', '. ') + '.';
  $('basis').replaceChildren(el('h3', { textContent: `적용한 기준 (${YEAR}년 제도, ${d} 법령 원문 확인)` }), el('ul', {}, ['일반계좌는 배당을 받을 때마다 15.4%(소득세 14%와 지방소득세)를 떼고 남은 돈을 다시 투자합니다. (소득세법 제129조)', 'ISA는 배당에서 세금을 떼지 않고 모두 다시 투자합니다. 해지할 때 이익에서 비과세 한도(일반형 200만 원, 서민형과 농어민형 400만 원)를 빼고 9.9%를 냅니다. (조세특례제한법 제91조의18)', 'ISA에는 한 해 2,000만 원에 지난 햇수를 더해 모두 1억 원까지 넣습니다. 오늘 새로 가입한다고 보았습니다. 한도를 넘어 일반계좌에 넣은 돈은 나중에 한도가 생겨도 옮기지 않습니다. (같은 조 제3항)', '3년을 채우지 못하면 이익 전체에 15.4%를 냅니다. (같은 조 제7항)', '해외 지수 ETF는 오른 만큼도 배당소득으로 보아 일반계좌에서 팔 때 15.4%를 내고, ISA에서는 배당과 합쳐 정산합니다. 세금은 실제로 오른 금액과 과표기준가가 오른 금액 가운데 작은 쪽에 매깁니다. (소득세법 시행령 제26조의2, 시행규칙 제13조제3항)', '한 달 배당은 두 계좌에서 찾은 돈을 모두 일반계좌에서 굴린다고 보고 15.4%를 뗀 금액입니다.', '가격은 1년 뒤에 적은 상승률만큼 오르도록 달마다 같은 비율로 올렸습니다. 배당은 한 해 배당률의 12분의 1을 매달 말에 받아 바로 다시 투자하고, 돈도 매달 말에 넣는다고 보았습니다.'].map(li)),
    el('h3', { textContent: '넣지 않은 것' }), el('ul', {}, ['가격이 떨어져 손해를 보는 경우. ISA는 손해를 이익에서 빼 주므로 이때는 세금이 더 적습니다.', '금융소득이 2,000만 원을 넘어 다른 소득과 합쳐 내는 세금과, 그 때문에 늘어나는 건강보험료.', '매매 수수료, 펀드 보수, 해외에서 먼저 떼는 배당세, 물가 상승.', '미국 등 외국 거래소에 직접 상장된 주식과 ETF는 ISA에 담을 수 없습니다.', '앞으로 바뀔 세율과 한도. 처음부터 끝까지 올해 제도를 그대로 썼습니다.'].map(li)));
}
function text(r, v) {
  return ['[ISA 배당 계산기] 연금계산소', `처음 ${won(v.init)}, 매달 ${won(v.monthly)}, ${v.years}년, 배당률 ${v.div}%, 상승률 ${v.growth}%`, `${v.asset === 'overseas' ? `해외 지수 ETF(오른 가격의 ${+v.part}%에 과세)` : '국내 주식'}, ${v.type === 'low' ? '서민형' : '일반형'}`, '', `ISA에 넣은 쪽에 더 남는 돈: ${won(r.benefit)}`, `ISA: ${won(r.isa.net)} (세금 ${won(r.isa.tax)}, 한 달 배당 ${man(r.isa.monthly)})`, `일반계좌: ${won(r.general.net)} (세금 ${won(r.general.tax)}, 한 달 배당 ${man(r.general.monthly)})`, `넣은 돈: ${won(r.principal)}` + (r.outIsa > .05 ? ` (ISA 한도를 넘는 ${won(r.outIsa)}은 일반계좌)` : ''), '', 'https://dkw-kr.github.io/preview/isa-dividend-calc/'].join('\n');
}
const f = form($('in'), { keys, defaults: DEFAULTS, onChange: v => { $('say').textContent = ''; render(v); } });
$('in').addEventListener('submit', e => e.preventDefault());
$('reset').onclick = e => { const b = e.currentTarget; if (b.dataset.sure) { delete b.dataset.sure; b.textContent = '처음 값으로 되돌리기'; f.reset(); } else { b.dataset.sure = 1; b.textContent = '적은 값을 모두 지웁니다. 한 번 더 누르세요'; setTimeout(() => { delete b.dataset.sure; b.textContent = '처음 값으로 되돌리기'; }, 5000); } };
$('copy').onclick = () => { const t = text(last, last.input); copy(t, (m, manual) => { $('say').textContent = m; $('plain').hidden = !manual; if (manual) { $('plain').value = t; $('plain').select(); } }); };
$('print').onclick = () => print();
peek($('peek'), $('result')); render(f.values());
