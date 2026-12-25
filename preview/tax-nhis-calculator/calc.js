// 세금·건강보험료 계산기: 화면과 분리한 순수 계산. 금액의 단위는 모두 원이다. 입력 이름은 브라우저 저장 키(t1.* ~ t4.*)와 같다.
import { reader, floor, pos, basicTax, severanceTax, propertyBase, officialFromMarket, localPremium, continuedPremium, dependentCheck } from '../shared/calc/core.js';
import nhis from '../shared/rates/nhis.js';
import income from '../shared/rates/income.js';
import labor from '../shared/rates/labor.js';

export const SPANS = [10, 15, 20, 25];
export const DEFAULTS = {
  't1.home': 'own', 't1.propMode': 'price', 't1.propAmt': 7e8, 't1.houseKind': 'apt', 't1.oneHome': true, 't1.deposit': 0, 't1.rent': 0,
  't1.penM': 2e6, 't1.fin': 3e6, 't1.prev': 35e5, 't1.due': '',
  't2.sev': 15e7, 't2.years': 15, 't2.span': 15,
  't3.salary': 5e7, 't3.meal': 2e5, 't3.deps': 1, 't3.age': 'under60', 't3.new65': false, 't3.saving': 0, 't3.irp': 0,
  't4.biz': 0, 't4.bizreg': 0, 't4.disabled': false, 't4.wage': 0, 't4.etc': 0, 't4.irp': 0, 't4.mode': 'now',
};
/** 칸마다 받을 수 있는 값(원, 년, 명) */
export const LIMITS = {
  't1.propAmt': [0, 1e11], 't1.deposit': [0, 1e11], 't1.rent': [0, 1e9], 't1.penM': [0, 1e7], 't1.fin': [0, 1e10], 't1.prev': [0, 1e9],
  't2.sev': [0, 1e10], 't2.years': [1, 60], 't3.salary': [0, 1e10], 't3.meal': [0, 1e6], 't3.deps': [1, 20], 't3.saving': [0, 1e9], 't3.irp': [0, 1e9],
  't4.biz': [0, 1e10], 't4.wage': [0, 1e10], 't4.etc': [0, 1e10], 't4.irp': [0, 1e10],
};
const HOUSE = i => i['t1.home'] === 'none' ? ['t1.deposit', 't1.rent'] : ['t1.propAmt'], INCOME = ['t1.penM', 't1.fin', 't4.biz', 't4.wage', 't4.etc', 't4.irp'];
const USED = { 1: i => ['t1.prev', ...HOUSE(i), ...INCOME], 2: () => ['t2.sev', 't2.years'], 3: () => ['t3.salary', 't3.meal', 't3.deps', 't3.saving', 't3.irp'], 4: i => [...HOUSE(i), ...INCOME] };
/** 그 화면에서 쓰는 칸만 확인해 { 칸: 이유 } 를 돌려준다. 값을 고치지 않는다. */
export function check(i, tab) {
  const e = {}; for (const k of USED[tab](i)) { const v = i[k], [lo, hi] = LIMITS[k]; if (v === null || v === undefined || v === '' || !Number.isFinite(+v)) e[k] = 'empty'; else if (+v < lo) e[k] = 'low'; else if (+v > hi) e[k] = 'high'; }
  if (tab === 3 && !e['t3.salary'] && !e['t3.meal'] && i['t3.salary'] > 0 && i['t3.meal'] * 12 > i['t3.salary']) e['t3.meal'] = 'over';
  return e;
}

/* ---------- 재산 ---------- */
/** 재산세 과세표준(owned)과 전월세 평가액(lease). 지역보험료에는 둘 중 해당하는 것을, 피부양자 판정에는 owned 만 쓴다 */
export function property(i, year, prov = new Set()) {
  const r = reader(nhis, year, prov);
  if (i['t1.home'] === 'none') { const lease = Math.round((pos(i['t1.deposit']) + pos(i['t1.rent']) * r('월세_환산배수')) * r('전월세_평가비율')); return { owned: 0, lease, base: lease }; }
  const mode = i['t1.propMode'], amt = pos(i['t1.propAmt']); if (mode === 'taxbase') return { owned: Math.round(amt), lease: 0, base: Math.round(amt) };
  const share = mode === 'price' ? r(i['t1.houseKind'] === 'house' ? '시세반영률_표준주택_단독' : '시세반영률_공동주택') : null;
  const official = Math.round(share ? officialFromMarket(amt, i['t1.houseKind'], year) : amt), oneHome = i['t1.oneHome'];
  const fair = oneHome ? r('공정시장가액비율_1세대1주택').find(b => b['공시가격_이하_원'] === null || official <= b['공시가격_이하_원'])['비율'] : r('공정시장가액비율_주택');
  const owned = Math.round(propertyBase({ officialPrice: official, oneHome, year })); return { owned, lease: 0, base: owned, official, share, fair };
}
/** 시세, 공시가격, 과세표준 가운데 적는 기준을 바꿀 때 같은 집이 되도록 금액을 옮긴다(만 원 단위) */
export function convert(i, to, year = 2026) {
  const r = reader(nhis, year), base = property(i, year).owned; if (to === 'taxbase') return Math.round(base / 1e4) * 1e4;
  const steps = r('공정시장가액비율_1세대1주택'), fair = i['t1.oneHome'] ? steps.find(b => b['공시가격_이하_원'] === null || base <= b['공시가격_이하_원'] * b['비율'])['비율'] : r('공정시장가액비율_주택');
  const share = to === 'price' ? r(i['t1.houseKind'] === 'house' ? '시세반영률_표준주택_단독' : '시세반영률_공동주택') : 1; return Math.round(base / fair / share / 1e4) * 1e4;
}

/* ---------- 건강보험: 퇴직 후 비교와 피부양자 판정이 같은 소득과 재산을 쓴다 ---------- */
const sources = (i, withPrivate) => ({ publicPension: pos(i['t1.penM']) * 12, financial: pos(i['t1.fin']), business: pos(i['t4.biz']), wage: pos(i['t4.wage']), other: pos(i['t4.etc']), privatePension: withPrivate ? pos(i['t4.irp']) : 0 });
export function health(i, year) {
  const prov = new Set(), p = property(i, year, prov), src = sources(i, i['t4.mode'] === 'irp'), local = localPremium({ income: src, propertyBase: p.base, year }), wage = pos(i['t1.prev']);
  // 퇴직 전 월급이 없으면 임의계속가입을 비교하지 않는다. 직장가입자였던 사람만 신청할 수 있다(국민건강보험법 제110조)
  const cont = wage > 0 ? continuedPremium({ wage, income: src, year }) : null; for (const x of [...local.provisional, ...(cont?.provisional ?? [])]) prov.add(x);
  return { src, property: p, local, cont, diff: cont ? local.total - cont.total : null, incomeMonth: monthlyIncome(src, year), provisional: [...prov] };
}
function monthlyIncome(s, year) { const r = reader(nhis, year), fin = s.financial > r('금융소득_합산기준') ? s.financial : 0; return (fin + s.business + s.other + (s.publicPension + s.privatePension + s.wage) * r('연금소득_반영률')) / 12; }

export function dependent(i, year, withPrivate = i['t4.mode'] === 'irp') {
  const prov = new Set(), r = reader(nhis, year, prov), p = property(i, year, prov), src = sources(i, withPrivate), reg = +i['t4.bizreg'], rent = reg === 2, biz = src.business;
  // 주택임대소득은 등록이 없어도 500만 원 예외가 없다. 장애인 등은 등록이나 임대소득이 있어도 500만 원까지 예외가 있다(시행규칙 별표 1의2 제1호나목)
  const c = dependentCheck({ income: src, propertyBase: p.owned, businessRegistered: reg >= 1, disabled: !!i['t4.disabled'], year });
  const over = p.owned > r('피부양자_재산한도_최대'), middle = !over && p.owned > r('피부양자_재산한도_소득무관구간'), limit = r(middle ? '피부양자_소득한도_재산초과구간' : '피부양자_소득한도');
  const h = health({ ...i, 't4.mode': withPrivate ? 'irp' : 'now' }, year); for (const x of h.provisional) prov.add(x);
  return { ok: c.ok, why: c.why, total: c.countedIncome, finIn: src.financial > r('금융소득_합산기준') ? src.financial : 0, src, irp: pos(i['t4.irp']), rent, registered: reg >= 1, disabled: !!i['t4.disabled'], bizFail: c.why.includes('business'), bizLimit: reg >= 1 && !i['t4.disabled'] ? 0 : r('피부양자_사업소득_예외한도'),
    property: p, band: over ? 'over' : middle ? 'middle' : 'low', propertyMax: r('피부양자_재산한도_최대'), limit, gap: limit - c.countedIncome, health: h, withPrivate, provisional: [...prov] };
}
/** 피부양자로 남기 위해 줄일 수 있는 것. 효과가 큰 순서로 셋까지 돌려준다 */
export function fixes(d, year) {
  const r = reader(nhis, year), limit = d.limit, out = [], fin = d.src.financial, pen = d.src.publicPension, biz = d.src.business, cap = r('금융소득_합산기준');
  if (d.band === 'over') return [{ id: 'property', gain: d.property.owned - d.propertyMax, ok: false }, { id: 'incomeAfter', gain: 0, limit: r('피부양자_소득한도'), after: d.total, ok: d.total <= r('피부양자_소득한도') && !d.bizFail }];
  const ok = v => v <= limit && !d.bizFail;
  if (d.finIn > 0) out.push({ id: 'fin', gain: d.finIn, after: d.total - d.finIn, ok: ok(d.total - d.finIn) }); else if (fin > 0) out.push({ id: 'finKeep', gain: 0, left: cap - fin, ok: true });
  if (d.src.privatePension > 0) out.push({ id: 'private', gain: d.irp / 2, after: d.total - d.irp / 2, ok: ok(d.total - d.irp / 2) }); else if (d.irp > 0) out.push({ id: 'privateOut', gain: 0, after: d.total + d.irp, ok: true });
  if (pen > 0) { const others = d.total - pen, room = limit - others;
    if (room > 0) out.push({ id: 'pension', gain: Math.min(pen, Math.max(0, d.total - limit)), room, monthly: floor(room / 12, 1e4), ok: !d.bizFail });
    else out.push({ id: 'others', gain: 0, others, ok: false }); }
  if (biz > 0) out.push({ id: 'business', gain: biz, after: d.total - biz, ok: d.total - biz <= limit });
  return out.sort((a, b) => b.gain - a.gain).slice(0, 3);
}
/** 임의계속가입 신청 마감일: 첫 지역보험료 납부기한에서 2개월. 날짜는 YYYY-MM-DD */
export function deadline(due, today) {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(due ?? ''); if (!m) return null; const [y, mo, d] = m.slice(1).map(Number), add = reader(nhis, 2026)('임의계속_신청기한');
  const last = new Date(Date.UTC(y, mo - 1 + add + 1, 0)).getUTCDate(), end = new Date(Date.UTC(y, mo - 1 + add, Math.min(d, last)));
  return { date: end.toISOString().slice(0, 10), left: Math.round((end - Date.parse(today + 'T00:00:00Z')) / 864e5) };
}

/* ---------- 퇴직금 ---------- */
export function severance(i, year) {
  const r = reader(income, year), pay = pos(i['t2.sev']), years = Math.max(1, Math.ceil(pos(i['t2.years']))), span = +i['t2.span'];
  const s = r('retirement_service_deduction').find(b => b.years_upto === null || years <= b.years_upto), service = Math.min(pay, s.base + (years - s.over) * s.per_year), converted = (pay - service) * 12 / years;
  let low = 0, cd = 0; for (const b of r('retirement_converted_deduction')) { if (b.upto === null || converted <= b.upto) { cd = b.base + (converted - low) * b.rate; break; } low = b.upto; }
  const tax = severanceTax(pay, years, year), local = floor(tax * r('local_withholding_ratio')), total = tax + local, ratio = pay ? tax / pay : 0, share = r('deferred_retirement_pension_ratio');
  const pension = n => { const per = pay / n, groups = share.map(g => { const from = g.actual_year_from, to = Math.min(n, g.actual_year_to ?? n), k = Math.max(0, to - from + 1); return { from, to: g.actual_year_to, years: k, keep: g.ratio, tax: per * k * ratio * g.ratio * (1 + r('local_withholding_ratio')) }; }), t = groups.reduce((a, g) => a + g.tax, 0); return { span: n, per, groups, total: t, saved: total - t }; };
  return { pay, years, service, converted, convertedDeduction: cd, base: Math.max(0, converted - cd), tax, local, total, ratio, pension: pension(span), spans: SPANS.map(pension) };
}

/* ---------- 연봉 실수령액 ---------- */
// 총급여 5,500만 원 이하이면 높은 공제율을 쓴다. 소득세법 제59조의3제1항. shared/rates/income.js 에는 비율만 있고 이 기준 금액이 없어 여기에 둔다(근거: docs/근거/소득세_연금_퇴직.json 의 unit)
const CREDIT_HIGH_UPTO = 55e6;
const step = (t, x) => { let low = 0; for (const b of t) { if (b.upto === null || x <= b.upto) return b.base + (x - low) * b.rate; low = b.upto; } };
export function takeHome(i, year) {
  const prov = new Set(), n = reader(nhis, year, prov), t = reader(income, year, prov), l = reader(labor, year, prov), half = year === 2027 ? '2027H1' : '2026H2';
  const salary = pos(i['t3.salary']), gross = pos(salary - Math.min(t('meal_nontax_monthly'), pos(i['t3.meal'])) * 12), pay = gross / 12, on = pay > 0, old = i['t3.age'] === 'over60';
  // 기준소득월액은 1,000원 미만을 버린다(국민연금법 시행령 제5조). 60세부터는 사업장가입자가 아니다(국민연금법 제8조)
  const pension = h => on && !old ? floor(Math.min(l(`national_pension.income_cap_${h}`), Math.max(l(`national_pension.income_floor_${h}`), floor(pay, l('national_pension.income_truncation')))) * l('national_pension.employee_rate'), 10) : 0;
  // 상한과 하한은 해마다 7월에 바뀐다. 2026년은 지금 적용되는 7월 이후 값을 쓰고, 6월까지의 금액(npBefore)은 안내에만 쓴다
  const np = pension(half), npBefore = year === 2027 ? null : pension('2026H1');
  const hi = on ? Math.min(n('직장_보수월액보험료_상한_노사합계') / 2, Math.max(n('직장_보수월액보험료_하한_노사합계') / 2, floor(pay * n('건강보험료율') / 2, 10))) : 0, ltc = floor(hi * n('장기요양_건강보험료대비비율') + 1e-6, 10);
  const ei = on && !(old && i['t3.new65']) ? floor(pay * l('employment_insurance.unemployment_employee'), 10) : 0;
  const deduct = Math.min(t('earned_income_deduction_cap'), step(t('earned_income_deduction'), gross)), personal = t('personal_deduction') * Math.max(1, pos(i['t3.deps']));
  const g = t('earned_income_tax_credit_limit').find(b => b.gross_upto === null || gross <= b.gross_upto), limit = Math.max(g.min, g.start - (gross - (g.over ?? 0)) * g.slope);
  const save = Math.min(t('pension_account_credit_limit_savings'), pos(i['t3.saving'])), counted = Math.min(t('pension_account_credit_limit_total'), save + pos(i['t3.irp'])), rate = t(gross <= CREDIT_HIGH_UPTO ? 'pension_account_credit_rate_high' : 'pension_account_credit_rate_low');
  const settle = (extra, standard) => { const base = pos(gross - deduct - personal - np * 12 - extra), tax = basicTax(base, year), [a, b] = t('earned_income_tax_credit'), credit = Math.min(limit, tax <= a.tax_upto ? tax * a.rate : b.base + (tax - a.tax_upto) * b.rate), before = pos(tax - credit - standard), used = Math.min(before, counted * rate); return { base, tax, credit, standard, extra, pensionCredit: used, due: before - used }; };
  // 표준세액공제와 보험료 소득공제 중 세금이 적은 쪽을 쓴다(소득세법 제52조, 제59조의4제9항)
  const A = settle(0, t('standard_tax_credit')['근로소득자_특별소득공제등_미신청']), B = settle((hi + ltc + ei) * 12, 0), s = B.due < A.due ? B : A;
  const it = floor(s.due / 12, 10), lt = floor(it * t('local_withholding_ratio'), 10); if (year === 2027) t('local_tax_credit_ratio');
  const sum = np + hi + ltc + ei + it + lt, month = salary / 12;
  return { salary, gross, pay, month, np, npBefore, hi, ltc, ei, it, lt, insurance: np + hi + ltc + ei, tax: it + lt, sum, net: pos(month - sum), settle: s, savingCounted: counted, savingOver: pos(i['t3.saving']) + pos(i['t3.irp']) - counted, creditRate: rate, provisional: [...prov] };
}
