// 사업자 세금통장: 부가가치세와 종합소득세를 계산해 매달 모을 돈과 낼 날짜를 정한다. 화면과 분리한 순수 함수이고 입력과 결과의 단위는 모두 원이다.
import { reader, basicTax, floor } from '../shared/calc/core.js';
import biz from '../shared/rates/biz.js';
import income from '../shared/rates/income.js';
import { INDUSTRIES, GROUPS, findIndustry, industriesFor } from './industries.js';

export const MAX = 99999999999, PEOPLE_MAX = 15;                    // 예전 화면과 같은 입력 상한(1,000억 원 미만)
// shared/rates 에 값으로 들어 있지 않은 경계 금액. 근거 문서(docs/근거)와 항목 이름에 적힌 금액이다.
const SIMPLE_RATE_STEP = 40000000;                                  // 인적용역 단순경비율의 기본율과 초과율 경계. 2025년 귀속 경비율 고시 제4조
const PENSION_RATE_INCOME = 45000000;                               // 연금계좌 세액공제 15% 를 받는 종합소득금액. 소득세법 제59조의3제1항
const AGRI_RATE_BASE = 200000000, AGRI_LIMIT_BASE = 100000000;      // 의제매입세액 공제율과 한도의 과세표준 경계. 부가가치세법 제42조제1항, 시행령 제84조제2항
const R = n => { const v = Math.round(n + 1e-6); return Object.is(v, -0) ? 0 : v; }, up0 = n => Math.max(0, n), sum = a => a.reduce((x, y) => x + y, 0);

export const blank = () => ({ year: 2026, type: 'free', ind: '940909', months: Array.from({ length: 12 }, () => ({ s: 0, p: 0 })), prior: 0, newBiz: false, openMonth: 1, mode: 'simple', extra: 0, other: 0, svc: 0, people: 1, nps: 0, yellow: 0, pension: 0, pensionSav: 0, recover: 0, cardRatio: 0, agri1: 0, agri2: 0, balance: 0 });
export const SAMPLES = [
  { id: 's1', label: '월 500만 원 프리랜서', type: 'free', ind: '940909', sales: 5000000, buys: 0, prior: 30000000, mode: 'simple', cardRatio: 0 },
  { id: 's2', label: '월 800만 원 온라인 가게 (간이과세)', type: 'simple', ind: '525101', sales: 8000000, buys: 4000000, prior: 40000000, mode: 'simple', cardRatio: 80 },
  { id: 's3', label: '월 1,500만 원 온라인 가게 (일반과세)', type: 'general', ind: '525101', sales: 15000000, buys: 7000000, prior: 150000000, mode: 'standard', cardRatio: 60 },
];
export function fromSample(id, year = 2026) { const { sales, buys, id: _, label, ...rest } = SAMPLES.find(s => s.id === id) ?? SAMPLES[0]; return { ...blank(), ...rest, year, months: Array.from({ length: 12 }, () => ({ s: sales, p: buys })) }; }
export const firstMonth = months => { const k = months.findIndex(m => m.s > 0); return k < 0 ? 1 : k + 1; };
/** 영업한 달 수. 신규 개업이면 개업한 달부터 12월까지이고 1개월이 안 되는 기간은 1개월로 본다 */
export const openMonths = st => st.newBiz ? 13 - (st.openMonth ?? firstMonth(st.months)) : 12;

/* ---------- 저장: 예전 화면의 bzj1:* 키와 형식을 그대로 쓴다 ---------- */
export const PREFIX = 'bzj1:', NEW_KEYS = ['year', 'openMonth', 'pensionSav', 'agri1', 'agri2', 'other', 'svc'];
const NUMS = ['prior', 'extra', 'people', 'nps', 'yellow', 'pension', 'recover', 'cardRatio', 'balance'];
/** 저장된 값을 읽는다. get 은 앞말(bzj1:)을 뺀 이름을 받는다. 저장한 적이 없으면 null */
export function fromStored(get, year = 2026) {
  if (get('init') !== '1') return null;
  const st = { ...blank(), year }, num = k => { const v = get(k); return v === null || v === undefined || v === '' || !Number.isFinite(+v) ? null : Math.min(MAX, Math.max(0, +v)); };
  if (['free', 'simple', 'general'].includes(get('type'))) st.type = get('type');
  if (['simple', 'standard', 'book'].includes(get('mode'))) st.mode = get('mode');
  if (findIndustry(get('ind'))) st.ind = get('ind');
  if (!industriesFor(st.type).some(x => x.code === st.ind)) st.ind = industriesFor(st.type)[0].code;
  for (let i = 0; i < 12; i++) st.months[i] = { s: num('s' + (i + 1)) ?? 0, p: num('p' + (i + 1)) ?? 0 };
  for (const k of NUMS) st[k] = num(k) ?? st[k];
  st.people = Math.min(PEOPLE_MAX, Math.max(1, Math.round(st.people))); st.cardRatio = Math.min(100, st.cardRatio); st.newBiz = get('newBiz') === '1';
  // 새로 생긴 칸. 예전에 저장한 값에는 없으므로 예전과 같은 결과가 나오도록 채운다
  if (['2026', '2027'].includes(get('year'))) st.year = +get('year');
  st.agri1 = num('agri1') ?? 0; st.agri2 = num('agri2') ?? 0; st.other = num('other') ?? 0; st.svc = num('svc') ?? 0;
  const m = num('openMonth'); st.openMonth = Number.isInteger(m) && m >= 1 && m <= 12 ? m : firstMonth(st.months);
  st.pensionSav = Math.min(st.pension, num('pensionSav') ?? reader(income, st.year)('pension_account_credit_limit_savings'));
  return st;
}
export function toStored(st) {
  const o = { init: '1', type: st.type, ind: st.ind, mode: st.mode, newBiz: st.newBiz ? '1' : '0' };
  for (const k of [...NUMS, ...NEW_KEYS]) o[k] = String(st[k]);
  st.months.forEach((m, i) => { o['s' + (i + 1)] = String(m.s); o['p' + (i + 1)] = String(m.p); }); return o;
}

/** 입력을 확인한다. 고칠 칸을 { 칸: 이유 } 로 돌려주고 값을 몰래 바꾸지 않는다. 달별 칸의 이름은 s1~s12, p1~p12 다 */
export function check(st) {
  const e = {}, num = (k, v, lo = 0, hi = MAX) => { if (typeof v !== 'number' || !Number.isFinite(v)) e[k] = 'bad'; else if (v < lo) e[k] = 'low'; else if (v > hi) e[k] = 'high'; };
  st.months.forEach((m, i) => { num('s' + (i + 1), m.s); num('p' + (i + 1), m.p); });
  for (const k of ['prior', 'extra', 'other', 'svc', 'nps', 'yellow', 'pension', 'pensionSav', 'recover', 'agri1', 'agri2', 'balance']) if (st[k] !== undefined) num(k, st[k]);
  num('people', st.people, 1, PEOPLE_MAX); num('cardRatio', st.cardRatio, 0, 100);
  const buys = sum(st.months.map(m => m.p)); if (!e.svc && buys > 0 && st.svc > buys) e.svc = 'over';
  if (!e.people && !Number.isInteger(st.people)) e.people = 'bad';
  if (st.newBiz) { const k = st.months.findIndex(m => m.s > 0); if (k >= 0 && k + 1 < 13 - openMonths(st)) e.openMonth = 'early'; }
  return e;
}

/* ---------- 부가가치세 ---------- */
/** 음식점 의제매입세액공제 한 과세기간분. base 는 그 기간의 매출 공급가액 */
export function deemedInput(agri, base, year = 2026) {
  const r = reader(biz, year), limits = r('vat_deemed_input_limit_restaurant_individual'), rates = r('vat_deemed_input_credit_rate_restaurant_individual');
  const ratio = limits[base <= AGRI_LIMIT_BASE ? '1억원 이하' : base <= AGRI_RATE_BASE ? '1억원 초과 2억원 이하' : '2억원 초과'], text = rates[`과세표준 2억원 ${base <= AGRI_RATE_BASE ? '이하' : '초과'}(과세기간별)`], [a, b] = text.split('/').map(Number);
  const cap = base * ratio, used = Math.min(agri, cap); return { agri, cap, used, ratio, rate: text, credit: R(used * a / b) };
}
/** 일반과세자: 1기와 2기를 따로 계산하고 환급과 납부를 서로 빼지 않는다 */
function vatGeneral(st, ind, half, r, year) {
  const rate = r('vat_rate'), cardRate = r('vat_card_credit_rate'), cardOff = !st.newBiz && st.prior > r('vat_card_credit_excluded_prior_supply'); let left = r('vat_card_credit_limit');
  const periods = half.map((h, k) => {
    const out = R(h.s * rate), inp = R((h.p + (k ? st.recover : 0)) * rate), deemed = ind.food ? deemedInput(st[k ? 'agri2' : 'agri1'] ?? 0, h.s, year) : null, diff = out - inp - (deemed?.credit ?? 0);
    const card = cardOff ? 0 : Math.min(R(h.s * (1 + rate) * st.cardRatio / 100 * cardRate), left, up0(diff)); left -= card;
    return { out, inp, deemed, card, due: up0(diff) - card, refund: up0(-diff) };
  });
  const [a, b] = periods, tot = k => a[k] + b[k];
  let notice = floor(a.due * r('vat_preliminary_notice_ratio'), 1000); if (notice < r('vat_preliminary_notice_min')) notice = 0;    // 10월 예정고지. 부가가치세법 제48조제3항
  return { kind: 'general', periods, outTax: tot('out'), inTax: tot('inp'), deemed: (a.deemed?.credit ?? 0) + (b.deemed?.credit ?? 0), cardCredit: tot('card'), cardBase: (half[0].s + half[1].s) * (1 + rate) * st.cardRatio / 100, cardOff, due: tot('due'), refund: tot('refund'), due1: a.due, due2: b.due, refund1: a.refund, refund2: b.refund, notice, jan: b.due - b.refund - notice };
}
/** 간이과세자: 1년에 한 번. 신규 개업자는 12개월로 환산한 금액으로 납부의무 면제를 판단한다(부가가치세법 제69조제3항) */
function vatSimple(st, ind, sales, buys, r) {
  const pct = r('vat_simplified_value_added_ratio')[ind.vat], rate = r('vat_rate'), buyRate = r('vat_simplified_purchase_credit_rate'), months = openMonths(st), judged = sales / months * 12;
  const base = R(sales * pct * rate), buyCredit = R(buys * buyRate + st.recover * (1 + rate) * buyRate), pre = up0(base - buyCredit), exempt = judged < r('vat_simplified_exempt_threshold') - 1e-6;
  const cardBase = sales * st.cardRatio / 100, cardCredit = exempt ? 0 : Math.min(R(cardBase * r('vat_card_credit_rate')), r('vat_card_credit_limit'), pre);
  return { kind: 'simple', pct, base, buyCredit, pre, exempt, judged, months, cardBase, cardCredit, due: exempt ? 0 : pre - cardCredit, refund: 0, overLimit: judged >= r('vat_simplified_eligibility_threshold') - 1e-6 };
}

/* ---------- 종합소득세 ---------- */
function incomeTax(earned, st, penaltyOn, minPenalty, year, ri, rb) {
  const yLimit = ri('yellow_umbrella_deduction_limit').find(b => b.business_income_upto === null || earned <= b.business_income_upto).limit, yDed = Math.min(st.yellow, yLimit, earned);
  const baseDed = ri('personal_deduction') * st.people, npsDed = Math.min(st.nps, earned), ded = Math.min(earned, baseDed + npsDed + yDed), taxable = up0(earned - ded), calc = R(basicTax(taxable, year));
  // 연금저축은 600만 원까지, IRP 를 더해 900만 원까지. 소득세법 제59조의3제1항 단서
  const savLimit = ri('pension_account_credit_limit_savings'), allLimit = ri('pension_account_credit_limit_total'), sav = Math.min(st.pension, st.pensionSav ?? savLimit), irp = st.pension - sav, pBase = Math.min(Math.min(sav, savLimit) + irp, allLimit);
  const pRate = ri(earned <= PENSION_RATE_INCOME ? 'pension_account_credit_rate_high' : 'pension_account_credit_rate_low'), pCredit = Math.min(R(pBase * pRate), calc), stdCredit = Math.min(ri('standard_tax_credit')['근로소득없는_그외_종합소득자'], calc - pCredit), credit = pCredit + stdCredit;
  const penalty = penaltyOn ? Math.max(R(calc * rb('no_bookkeeping_penalty_rate')), R(minPenalty)) : 0, afterCredit = calc - credit;
  const local = R(calc * .1 - credit * ri('local_tax_credit_ratio') + penalty * ri('local_penalty_ratio'));                 // 지방세법 제92조·제99조제1항, 지방세특례제한법 제167조의2
  return { income: earned, yLimit, yDed, baseDed, npsDed, ded, taxable, calc, rate: income[year].basic_rate.v.find(b => b.upto === null || taxable <= b.upto).rate, savLimit, allLimit, sav, irp, pBase, pRate, pCredit, stdCredit, credit, afterCredit, penalty, determined: afterCredit + penalty, local, total: afterCredit + penalty + local };
}

function core(st) {
  const prov = new Set(), year = st.year ?? 2026, rb = reader(biz, year, prov), ri = reader(income, year, prov), ind = findIndustry(st.ind) ?? INDUSTRIES[0], group = GROUPS[ind.group];
  const half = [st.months.slice(0, 6), st.months.slice(6)].map(a => ({ s: sum(a.map(m => m.s)), p: sum(a.map(m => m.p)) })), sales = half[0].s + half[1].s, buys = half[0].p + half[1].p;
  const vatFree = st.type !== 'free' && !!ind.vatFree, general = st.type === 'general' && !vatFree;
  const vat = general ? vatGeneral(st, ind, half, rb, year) : st.type === 'simple' && !vatFree ? vatSimple(st, ind, sales, buys, rb) : { kind: 'none', due: 0, refund: 0 };

  const simpleLimit = rb('simple_rate_prior_revenue_limit')[group.key], bookLimit = rb('double_entry_prior_revenue_limit')[group.key], bookish = !st.newBiz && st.prior >= bookLimit, simpleOk = (st.newBiz || st.prior < simpleLimit) && sales < bookLimit;
  // 면세 농산물은 부가세 매입 칸과 따로 적는다. 공제받은 의제매입세액은 원재료 매입가액에서 뺀다(소득세법 시행령 제89조제4항)
  const agriCost = general && ind.food ? (st.agri1 ?? 0) + (st.agri2 ?? 0) - vat.deemed : 0;
  const recover = st.type === 'simple' ? R(st.recover * (1 + rb('vat_rate'))) : st.recover, other = st.other ?? 0, svc = Math.min(st.svc ?? 0, buys);
  // 장부는 쓴 경비를 모두 인정하고, 기준경비율은 주요경비(재화 매입, 임차료, 인건비)만 뺀다. 통신비·보험료·수수료 같은 용역은 기준경비율에 이미 들어 있다. 소득세법 시행령 제143조제3항, 국세청고시 제2024-31호 제2조
  const major = Math.min(sales, buys - svc + st.extra + recover + agriCost), cost = Math.min(sales, buys + st.extra + other + recover + agriCost);
  const human = ind.group === 'human', expSimple = Math.min(sales, human ? R(Math.min(sales, SIMPLE_RATE_STEP) * ind.simple[0] / 100 + up0(sales - SIMPLE_RATE_STEP) * ind.simple[1] / 100) : R(sales * ind.simple[0] / 100)), incSimple = sales - expSimple;
  const stdRate = ind.base / 100 * (bookish ? rb('standard_rate_double_entry_factor') : 1), stdExp = R(sales * stdRate), strong = up0(sales - major - stdExp), capMul = rb('standard_rate_cap_multiplier')[bookish ? '복식부기의무자' : '간편장부대상자'], capAmt = R(incSimple * capMul), incStandard = Math.min(strong, capAmt), incBook = sales - cost;
  const penaltyOn = bookish || (!st.newBiz && st.prior >= rb('no_bookkeeping_penalty_exempt_prior_revenue')), minPen = bookish ? sales * ri('nonfiling_penalty_double_entry')['수입금액_비율'] : 0;
  const tax = (inc, pen) => incomeTax(inc, st, pen, minPen, year, ri, rb), modes = { simple: tax(incSimple, penaltyOn), standard: tax(incStandard, penaltyOn), book: tax(incBook, false) }, main = modes[st.mode];
  return { st, year, ind, group, half, sales, buys, vatFree, vat, cash: general ? R(sales * (1 + rb('vat_rate'))) : sales, simpleLimit, bookLimit, bookish, simpleOk, agriCost, cost, major, svc, recover, expSimple, incSimple, stdRate, stdExp, strong, capMul, capAmt, capped: strong >= capAmt, incStandard, incBook, modes, main, expense: sales - main.income, penaltyOn: penaltyOn && st.mode !== 'book', provisional: [...prov], rb, ri };
}

/* ---------- 납부 일정과 적립 ---------- */
const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
/** 기한이 토요일이나 일요일이면 다음 평일로 미룬다(국세기본법 제5조제1항). 공휴일은 따로 확인해야 한다 */
export function weekday(y, m, d) { const t = new Date(Date.UTC(y, m - 1, d)); while ([0, 6].includes(t.getUTCDay())) t.setUTCDate(t.getUTCDate() + 1); return t.toISOString().slice(0, 10); }
const days = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);

/** today 는 'YYYY-MM-DD' */
export function compute(st, today = '2026-12-24') {
  const c = core(st), { rb, ri, vat, main, year, sales, cash } = c, free = st.type === 'free';
  const w = rb('freelancer_withholding_income_tax_rate'), wRate = typeof w === 'number' ? w : w['일반 인적용역'], prepaidRate = wRate * (1 + ri('local_withholding_ratio')), prepaid = free ? R(sales * prepaidRate) : 0, prepaidIncome = free ? R(sales * wRate) : 0, settle = main.total - prepaid;
  const reserve = free ? up0(settle) : vat.due + main.total, months = openMonths(st), rate = cash > 0 ? reserve / cash : 0;

  const pays = [], add = (id, date, title, amount, note) => pays.push({ id, date, month: +date.slice(5, 7) + (+date.slice(0, 4) - year) * 12, title, amount, note, left: days(today, date) });
  if (vat.kind === 'general') {
    add('h1', rb('vat_filing_due_1st_half'), '부가가치세 (1~6월분)', vat.due1 - vat.refund1);
    if (vat.notice) add('notice', weekday(year, 10, 25), '부가가치세 예정고지', vat.notice, '1~6월분의 절반을 미리 냅니다');
    add('h2', rb('vat_filing_due_2nd_half'), '부가가치세 (7~12월분)', vat.jan, vat.notice ? '10월에 낸 돈을 뺀 금액입니다' : '');
  } else if (vat.kind === 'simple') add('year', rb('vat_filing_due_2nd_half'), '부가가치세 (한 해분)', vat.due, vat.exempt ? '낼 돈은 없지만 신고는 해야 합니다' : '');
  add('income', weekday(year + 1, 5, 31), '종합소득세와 지방소득세', settle, free ? '미리 뗀 세금을 뺀 금액입니다' : '');
  // 모아 둔 돈은 앞으로 낼 날짜 순서대로 쓴다. 한 번 쓴 돈을 다음 세금에 다시 세지 않고, 받을 날이 정해지지 않은 환급은 더하지 않는다
  let purse = st.balance; for (const p of pays) if (p.amount > 0 && p.left >= 0) { const use = Math.min(purse, p.amount); p.cover = use / p.amount; p.lack = p.amount - use; purse -= use; }

  // 달마다 모을 돈. 매출이 들어온 비율대로 나누고, 반올림 오차는 매출이 있는 마지막 달에 넣는다
  const got = st.months.map(m => vat.kind === 'general' ? R(m.s * (1 + rb('vat_rate'))) : m.s), last = got.findLastIndex(x => x > 0), put = got.map((x, i) => cash > 0 && i !== last ? R(reserve * x / cash) : 0);
  if (last >= 0) put[last] = up0(reserve - sum(put)); let acc = 0; const plan = got.map((sale, i) => ({ month: i + 1, sale, put: put[i], acc: acc += put[i] }));
  // 통장 잔액의 흐름: 그달에 낼 돈은 지난달까지 모은 돈으로 낸다고 본다
  let bal = 0; const flow = Array.from({ length: 17 }, (_, i) => { const m = i + 1, pay = sum(pays.filter(p => p.month === m && p.amount > 0).map(p => p.amount)), add = put[i] ?? 0, short = up0(pay - bal); bal += add - pay; return { month: m, add, pay, short, end: bal }; });
  const ahead = pays.filter(p => p.left >= 0 && p.amount > 0), next = ahead[0] ?? null, aheadSum = sum(ahead.map(p => p.amount));

  // 절세 항목마다 그 항목만 넣었을 때 줄어드는 세금. 부가세 환급이 늘어나는 것도 함께 센다
  const only = o => { const x = core({ ...st, yellow: 0, pension: 0, recover: 0, ...o }), v = x.vat.due - x.vat.refund; return { income: x.main.total, vat: v, total: x.main.total + v }; }, none = only({});
  const y = only({ yellow: st.yellow }), p = only({ pension: st.pension }), rec = only({ recover: st.recover }), all = only({ yellow: st.yellow, pension: st.pension, recover: st.recover });
  const saving = { yellow: none.total - y.total, pension: none.total - p.total, recover: none.total - rec.total, recoverIncome: none.income - rec.income, recoverVat: none.vat - rec.vat, all: none.total - all.total };
  const rows = [['simple', c.incSimple, c.simpleOk], ['standard', c.incStandard, true], ['book', c.incBook, true]].map(([mode, inc, ok]) => ({ mode, income: inc, expense: sales - inc, total: c.modes[mode].total, penalty: c.modes[mode].penalty, ok })), best = rows.filter(x => x.ok).reduce((a, b) => b.total < a.total ? b : a);
  const { rb: _, ri: __, ...pub } = c;
  return { ...pub, prepaid, prepaidIncome, prepaidLocal: prepaid - prepaidIncome, prepaidRate, settle, reserve, months, monthly: reserve / months, rate, burden: cash > 0 ? (vat.due + main.total) / cash : 0, incomeReserve: free ? reserve : main.total, pays, plan, flow, ahead, next, aheadSum, aheadLack: up0(aheadSum - st.balance), saving, rows, best, modeOk: st.mode !== 'simple' || c.simpleOk };
}

/* ---------- 내보내기 ---------- */
const cell = v => /[",\r\n]/.test(v = String(v)) ? '"' + v.replace(/"/g, '""') + '"' : v;
/** 달마다 옮길 금액 표. 엑셀에서 바로 열리도록 앞에 BOM 을 붙여 저장한다 */
export function csv(r) {
  const w = n => Math.round(Math.abs(n)).toLocaleString('ko-KR') + '원', day = d => `${+d.slice(0, 4)}년 ${+d.slice(5, 7)}월 ${+d.slice(8)}일`;
  const rows = [['월', '예상매출(원)', '세금통장 적립액(원)', '누적 적립액(원)', '비고'], ...r.plan.map((p, i) => [p.month + '월', p.sale, p.put, p.acc, i ? '' : `들어오는 돈의 ${(r.rate * 100).toFixed(1)}%`])];
  rows.push(['합계', Math.round(r.cash), Math.round(r.reserve), Math.round(r.reserve), r.pays.filter(p => p.amount).map(p => `${day(p.date)} ${p.title} ${p.amount < 0 ? '환급 ' : ''}${w(p.amount)}`).join(' / ')]);
  return rows.map(x => x.map(cell).join(',')).join('\r\n') + '\r\n';
}
