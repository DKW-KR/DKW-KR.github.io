// 직원 총인건비: 총비용, 실수령액, 위반 점검, 두루누리 지원금을 계산한다. 화면과 저장소를 쓰지 않는 순수 함수이고 금액 단위는 원이다.
import { reader, floor, pos } from '../shared/calc/core.js';
import labor from '../shared/rates/labor.js';
import income from '../shared/rates/income.js';

export const KEY = 'geum08_labor_cost_v1', KEY_MORE = 'geum08_labor_cost_more_v1';
export const DAY = ['월', '화', '수', '목', '금', '토', '일'];
/** 이 기기에 남길지 이용자가 고르는 칸 */
export const PRIVATE = ['c_worker', 'c_workerAddr', 'c_workerTel', 'c_bizName', 'c_ceo', 'c_bizAddr', 'c_bizTel'];
export const SAMPLE = { c_worker: '김민지', c_workerAddr: '서울 마포구 합정동 45-12', c_workerTel: '010-2345-6789', c_bizName: '달빛카페 합정점', c_ceo: '김서준', c_bizAddr: '서울 마포구 합정동 123-4 1층', c_bizTel: '02-123-4567' };
const YES = ['yes', 'no'], YNA = ['yes', 'no', 'na'];
const PICK = { payType: ['hourly', 'monthly'], eiStab: [.25, .45, .65, .85], r_contractWritten: YES, r_contractDelivered: YES, r_contractItems: YES, r_holidayPay: YNA, r_payslip: YES, r_probation: YES, r_probation1yr: YES, r_probationSimple: YES, r_probation3m: YES, r_fivePlus: YES, r_annualLeave: YNA, r_premium: YNA, r_dismissal: YNA, c_empType: ['parttime', 'fixed', 'regular'], c_probation: YES, s_newHire: YES, s_noHistory: YES, s_notExcluded: YES };
const PICK_MORE = { year: ['auto', '2026', '2027'], age: ['under60', '60s', '65new'], inc: ['in', 'apart'], freeKind: ['general', 'three'], otClause: YES };
/** 적을 수 있는 범위. 벗어난 값은 고치지 않고 알려 준다 */
export const RANGE = { hourly: [0, 1e6], monthly: [0, 1e8], meal: [0, 1e7], allowance: [0, 1e8], tenureMonths: [0, 600], wcRate: [0, 30], c_breakMin: [0, 480], c_payday: [1, 31], s_staff: [0, 1e5], day: [0, 24], ot: [0, 300], night: [0, 300], holDays: [0, 15], holHours: [0, 24], freePay: [0, 1e9] };
const WHOLE = new Set(['tenureMonths', 'c_payday', 's_staff', 'c_breakMin', 'holDays']);

export const lawYear = (choice, now) => choice === '2026' ? 2026 : choice === '2027' ? 2027 : now >= 2027 ? 2027 : 2026;
/** 예전 화면과 같은 이름, 같은 순서의 처음 값. 이름·주소·연락처는 빈칸에서 시작한다 */
export function defaults(year) {
  const r = reader(labor, year);
  return { payType: 'hourly', hourly: r('minimum_wage.hourly'), monthly: r('minimum_wage.monthly_209h'), meal: 100000, allowance: 0, tenureMonths: 13, days: [4, 4, 4, 4, 4, 0, 0],
    insNp: true, insHi: true, insLtc: true, insEi: true, insWc: true, insFund: true, insSev: true, wcRate: 1.47, eiStab: .25,
    r_contractWritten: 'yes', r_contractDelivered: 'no', r_contractItems: 'yes', r_holidayPay: 'yes', r_payslip: 'no', r_probation: 'no', r_probation1yr: 'yes', r_probationSimple: 'no', r_probation3m: 'yes', r_fivePlus: 'no', r_annualLeave: 'na', r_premium: 'na', r_dismissal: 'na',
    c_worker: '', c_workerAddr: '', c_workerTel: '', c_bizName: '', c_ceo: '', c_bizAddr: '', c_bizTel: '',
    c_empType: 'parttime', c_start: '2027-01-01', c_end: '2027-06-30', c_workplace: '매장 내', c_duties: '음료 제조·주문 접수·매장 정리', c_restDay: '일요일', c_breakMin: 30, c_payday: 10, c_probation: 'no',
    s_staff: 3, s_newHire: 'yes', s_noHistory: 'yes', s_notExcluded: 'yes' };
}
/** 새로 더한 칸. 처음 값에서는 예전 계산 결과가 달라지지 않는다 */
export const MORE = { year: 'auto', age: 'under60', inc: 'in', ot: 0, night: 0, holDays: 0, holHours: 8, freePay: 0, freeKind: 'general', otClause: 'no', start: '', starts: ['', '', '', '', '', '', ''], breakAt: '', keep: null };

const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s, isTime = s => /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
const within = (k, n) => { const [a, b] = RANGE[k]; return Number.isFinite(n) && n >= a && n <= b; };
/** 저장된 값이나 불러온 파일을 읽는다. 종류, 길이, 범위가 맞지 않는 칸은 처음 값으로 두고 이름을 dropped 에 남긴다. */
export function parse(o, base, more = false) {
  const out = structuredClone(base), dropped = [], picks = more ? PICK_MORE : PICK; if (!o || typeof o !== 'object' || Array.isArray(o)) return { state: out, dropped, known: 0 };
  let known = 0;
  for (const k in base) {
    if (!Object.hasOwn(o, k)) continue; known++; const v = o[k], bad = () => dropped.push(k);
    if (k === 'days') { if (Array.isArray(v) && v.length === 7 && v.every(x => within('day', Number(x)))) out.days = v.map(Number); else bad(); }
    else if (k === 'starts') { if (Array.isArray(v) && v.length === 7 && v.every(x => x === '' || isTime(x))) out.starts = [...v]; else bad(); }
    else if (k === 'keep') { if (v === null || typeof v === 'boolean') out.keep = v; else bad(); }
    else if (picks[k]) { const hit = picks[k].find(x => String(x) === String(v)); if (hit === undefined) bad(); else out[k] = hit; }
    else if (k === 'start' || k === 'breakAt') { if (v === '' || isTime(v)) out[k] = v; else bad(); }
    else if (k === 'c_start' || k === 'c_end') { if (v === '' || isDate(v)) out[k] = v; else bad(); }
    else if (typeof base[k] === 'number') { const n = typeof v === 'number' || (typeof v === 'string' && v.trim() !== '') ? Number(v) : NaN; if (within(k, n)) out[k] = n; else bad(); }
    else if (typeof base[k] === 'boolean') { if (typeof v === 'boolean') out[k] = v; else bad(); }
    else if (typeof v === 'string' || typeof v === 'number') { const s = String(v); if (s.length > 300) bad(); out[k] = s.slice(0, 300); } else bad();
  }
  return { state: out, dropped, known };
}
/** 이름·주소·연락처를 뺀 사본 */
export const withoutPrivate = s => Object.fromEntries(Object.entries(s).filter(([k]) => !PRIVATE.includes(k)));
/** 저장돼 있던 이름·주소·연락처. 예전 화면이 넣어 둔 예시 그대로인 칸과 빈칸은 세지 않는다 */
export const privateIn = o => !o || typeof o !== 'object' ? [] : PRIVATE.filter(k => typeof o[k] === 'string' && o[k].trim() && o[k] !== SAMPLE[k]);

/** 고쳐야 할 칸을 { 칸: 이유 } 로 돌려준다 */
export function check(s, x) {
  const e = {}, look = (o, k) => { const v = o[k]; if (v === null || v === '' || !Number.isFinite(+v)) e[k] = 'empty'; else if (+v < RANGE[k][0]) e[k] = 'low'; else if (+v > RANGE[k][1]) e[k] = 'high'; else if (WHOLE.has(k) && !Number.isInteger(+v)) e[k] = 'whole'; };
  for (const k of [s.payType === 'monthly' ? 'monthly' : 'hourly', 'meal', 'allowance', 'tenureMonths', 'wcRate', 'c_breakMin', 'c_payday', 's_staff']) look(s, k);
  s.days.forEach((v, i) => { if (v === null || !Number.isFinite(+v)) e['d' + i] = 'empty'; else if (v < 0) e['d' + i] = 'low'; else if (v > 24) e['d' + i] = 'high'; });
  for (const k of ['ot', 'night', 'holDays', 'holHours', 'freePay']) look(x, k);
  if (s.c_empType !== 'regular' && isDate(s.c_start) && isDate(s.c_end) && s.c_end < s.c_start) e.c_end = 'order';
  return e;
}

/* ---------- 총비용 ---------- */
export const WEEKS = 4.3452;                          // 한 달 평균 주 수. 365일 ÷ 7일 ÷ 12개월, 최저임금법 시행령 제5조
const DAY_MAX = 8, WEEK_MAX = 40, WEEK_LIMIT = 52;    // 근로기준법 제50조, 제53조
const f10 = n => Math.floor((Number.isFinite(n) ? n : 0) / 10 + 1e-6) * 10;
const text = n => +(n * 100).toFixed(4) + '%';

/** 그 해의 제도 값 */
export function rules(year) {
  const provisional = new Set(), r = reader(labor, year, provisional), half = year === 2027 ? '2027H1' : '2026H2', hours = r('minimum_wage.monthly_hours_40h');
  return { year, read: r, min: r('minimum_wage.hourly'), minMonth: r('minimum_wage.monthly_209h'), probationMin: r('minimum_wage.probation_min_hourly'), hours40: hours,
    np: r('national_pension.employer_rate'), npShortPay: r('national_pension.short_time_income_threshold'), npLow: r('national_pension.income_floor_' + half), npHigh: r('national_pension.income_cap_' + half), hi: r('health_insurance.total_rate') / 2, ltc: r('long_term_care.rate_of_pay') / 2,
    ei: r('employment_insurance.unemployment_total') / 2, stab: r('employment_insurance.job_stability.under_150'), fund: r('wage_claim_fund.employer_rate'), mealFree: reader(income, year)('meal_nontax_monthly'),
    premium: { over: r('labor_standards.overtime_premium'), night: r('labor_standards.night_premium'), hol: r('labor_standards.holiday_premium_within_8h'), holOver: r('labor_standards.holiday_premium_over_8h') }, provisional: [...provisional] };
}
export const probationOk = s => s.r_probation === 'yes' && s.r_probation1yr === 'yes' && s.r_probationSimple === 'no' && s.r_probation3m === 'yes';
/** 가입 대상인 보험만 남긴다. 월 60시간 미만: 국민건강보험법 시행령 제9조, 국민연금법 시행령 제2조제4호(한 달 넘게 일하고 소득이 고시 금액 이상이면 국민연금은 가입, 라목). 나이: 국민연금법 제8조, 고용산재보험료징수법 제13조제3항 */
function target(s, x, weekly, R, income) {
  const under60 = weekly * WEEKS < R.read('national_pension.excluded_monthly_hours_under'), short = under60 || weekly < R.read('employment_insurance.excluded_weekly_hours_under');
  const npByPay = under60 && s.tenureMonths >= 1 && income >= R.npShortPay;
  return { np: s.insNp && (!under60 || npByPay) && x.age === 'under60', npByPay, hi: s.insHi && !under60, ltc: s.insLtc && !under60, ei: s.insEi && !(short && s.tenureMonths < 3), jobless: x.age !== '65new', under60 };
}
function premiums(base, t, s, R) {
  if (!(base > 0)) return [];
  const np = Math.min(R.npHigh, Math.max(R.npLow, base)), jobless = t.jobless ? R.ei : 0, rows = [], add = (id, name, rate, v, w, note) => rows.push({ id, k: name, rate, v: f10(v), w: f10(w), note });
  if (t.np) add('np', '국민연금', text(R.np), np * R.np, np * R.np, np === base ? '' : `기준소득월액 ${np.toLocaleString('ko-KR')}원으로 계산`);
  if (t.hi) add('hi', '건강보험', text(R.hi), base * R.hi, base * R.hi, '');
  if (t.ltc) add('ltc', '장기요양보험', text(R.ltc), base * R.ltc, base * R.ltc, '');
  if (t.ei) add('ei', '고용보험', text(jobless + s.eiStab / 100), base * (jobless + s.eiStab / 100), base * jobless, t.jobless ? `실업급여 ${text(R.ei)}, 고용안정·직업능력개발 ${s.eiStab}%` : '실업급여 보험료는 노사 모두 내지 않습니다');
  if (s.insWc) add('wc', '산재보험', s.wcRate + '%', base * (s.wcRate / 100), 0, '사업주가 모두 냅니다');
  if (s.insFund) add('fund', '임금채권부담금', text(R.fund), base * R.fund, 0, '사업주가 모두 냅니다');
  return rows;
}

/** 한 달에 최저임금보다 모자라는 돈. 시급을 반올림하지 않고 한 달 금액으로 비교한다. 1원이 안 되는 차이는 줄 수 없는 금액이라 0으로 본다 */
export const shortOf = (eq, hours, min) => { const n = (min - eq) * hours; return n > 1 - 1e-6 ? n : 0; };
export function cost(s, x, year) {
  const R = rules(year), five = s.r_fivePlus === 'yes', weekly = s.days.reduce((a, b) => a + pos(b), 0);
  const holidayHours = weekly >= R.read('labor_standards.weekly_holiday_min_hours') ? Math.min(weekly, WEEK_MAX) / WEEK_MAX * DAY_MAX : 0, monthlyHours = (weekly + holidayHours) * WEEKS;
  const hourly = s.payType !== 'monthly', plain = hourly ? s.hourly : monthlyHours > 0 ? s.monthly / monthlyHours : 0;
  const monthlyWage = hourly ? (weekly + holidayHours) * s.hourly * WEEKS : s.monthly, holidayPay = holidayHours * plain * WEEKS, basePay = hourly ? weekly * s.hourly * WEEKS : Math.max(0, monthlyWage - holidayPay);
  // 월급은 주 40시간이면 고시가 정한 209시간으로 나누어 시급을 구한다
  const payHours = !hourly && weekly === WEEK_MAX ? R.hours40 : monthlyHours;
  // 가산수당: 근로기준법 제56조. 5인 이상 사업장만 더 주고, 5인 미만은 일한 시간만큼만 준다(시행령 별표 1)
  const P = R.premium, g = five ? 1 : 0, dayOver = s.days.reduce((a, h) => a + Math.max(0, h - DAY_MAX), 0), overWeek = Math.max(dayOver, weekly - WEEK_MAX, 0), h = x.holHours, inEight = Math.min(h, DAY_MAX), past = Math.max(0, h - DAY_MAX);
  const units = { sched: overWeek * WEEKS * P.over * g, ot: x.ot * (1 + P.over * g), night: x.night * P.night * g, hol: x.holDays * (h + (inEight * P.hol + past * P.holOver) * g) }, unitSum = units.sched + units.ot + units.night + units.hol;
  const inside = !hourly && x.inc === 'in', w = hourly ? s.hourly : payHours > 0 ? s.monthly / (payHours + (inside ? unitSum : 0)) : 0;
  const parts = Object.fromEntries(Object.entries(units).map(([k, u]) => [k, u * w])), extraAll = unitSum * w, extra = inside ? 0 : extraAll;
  const taxable = monthlyWage + extra + s.allowance + Math.max(0, s.meal - R.mealFree), t = target(s, x, weekly, R, taxable), ins = premiums(taxable, t, s, R);
  const insTotal = ins.reduce((a, i) => a + i.v, 0), deduct = ins.reduce((a, i) => a + i.w, 0), paid = monthlyWage + extra + s.meal + s.allowance;
  const sev = s.insSev && weekly >= R.read('severance.min_weekly_hours') && s.tenureMonths >= R.read('severance.min_service_months') ? f10(paid / 12) : 0;
  const total = paid + insTotal + sev;
  // 최저임금: 매월 현금으로 주는 식대와 수당은 더하고(최저임금법 제6조제4항) 연장·야간·휴일수당은 뺀다
  const required = probationOk(s) ? R.probationMin : R.min, minHours = payHours + (inside ? unitSum : 0), eq = payHours > 0 ? (monthlyWage + s.meal + s.allowance) / minHours : 0;
  const minShort = payHours > 0 ? shortOf(eq, minHours, required) : 0;
  const ftIns = [Math.min(R.npHigh, Math.max(R.npLow, R.minMonth)) * R.np, R.minMonth * R.hi, R.minMonth * R.ltc, R.minMonth * (R.ei + s.eiStab / 100), R.minMonth * (s.wcRate / 100), R.minMonth * R.fund].reduce((a, v) => a + f10(v), 0), ftSev = f10(R.minMonth / 12);
  return { year, rules: R, five, leave: five && weekly >= R.read('labor_standards.weekly_holiday_min_hours'), weekly, holidayHours, monthlyHours, payHours, minHours, hourlyEq: eq, required, minShort, target: t, monthlyWage, basePay, holidayPay, overWeek, parts, extra, extraAll, inside, wage: w, taxable, ins, insTotal, sev, paid, total, annual: total * 12, extraPct: monthlyWage > 0 ? (total - monthlyWage) / monthlyWage * 100 : 0, deduct, net: Math.max(0, paid - deduct),
    longWeek: five && weekly + (x.ot + x.holDays * h) / WEEKS > WEEK_LIMIT, weekAll: weekly + (x.ot + x.holDays * h) / WEEKS, ftWage: R.minMonth, ftIns, ftSev, ftTotal: R.minMonth + ftIns + ftSev };
}

/* ---------- 위반 점검 ---------- */
/** 화면에 적는 시급. 모자랄 때는 반올림하면 기준과 같아 보일 수 있어 내림한다 */
export const showEq = c => c.minShort > 0 ? Math.floor(c.hourlyEq + 1e-6) : c.hourlyEq;
const N = n => Math.round(n).toLocaleString('ko-KR'), fine = n => n >= 1e8 ? N(n / 1e8) + '억 원' : N(n / 1e4) + '만 원';
export function risk(s, c) {
  const R = c.rules, p = k => R.read('penalties.' + k), list = [], min = { ok: true, required: c.required, hourlyEq: c.hourlyEq, short: 0, probation: probationOk(s) }, add = (id, sev, title, law, cap, more, fix) => list.push({ id, sev, title, law, cap, more, fix });
  const mw = p('minimum_wage'), pay = p('unpaid_wage_or_premium'), std = p('dismissal_notice_annual_leave_weekly_holiday'), jail = x => `${x.prison_years}년 이하 징역 또는 ${fine(x.fine)} 이하 벌금`;
  if (c.monthlyWage > 0 && c.minShort > 0) {
    min.ok = false; min.short = c.minShort;
    add('min', 'bad', `최저임금보다 적습니다. 시급으로 ${N(showEq(c))}원이고 기준은 ${N(c.required)}원입니다`, `최저임금법 제6조, 제28조. ${jail(mw)}이며 두 가지를 함께 받을 수도 있습니다.`, mw.fine, `한 달에 약 ${N(c.minShort)}원이 모자랍니다.`, `시급을 ${N(c.required)}원 이상으로 올리고 그동안 모자랐던 금액을 정산하세요. 계약서와 임금명세서도 함께 고치세요.`);
  }
  if (s.r_probation === 'yes' && !probationOk(s)) add('probation', 'bad', '수습 감액 조건에 맞지 않습니다', `최저임금법 제5조제2항, 시행령 제3조. 1년 이상으로 계약하고, 단순노무직이 아니며, 수습을 시작한 지 3개월 안일 때만 최저임금의 90%(${N(R.probationMin)}원)까지 줄일 수 있습니다.`, 0, `조건에 맞지 않으면 시급 ${N(R.min)}원 이상을 주어야 합니다.`, `세 조건 가운데 하나라도 맞지 않으면 ${N(R.min)}원으로 정산하세요.`);
  if (s.r_contractWritten === 'no' || s.r_contractDelivered === 'no' || s.r_contractItems === 'no') {
    add('contract', 'bad', s.r_contractWritten === 'no' ? '근로계약서를 쓰지 않았습니다' : s.r_contractDelivered === 'no' ? '근로계약서를 직원에게 주지 않았습니다' : '근로계약서에 빠진 항목이 있습니다', `근로기준법 제17조, 제114조. ${fine(p('contract_written').fine)} 이하 벌금입니다. 5인 미만 사업장과 아르바이트에도 적용됩니다.`, p('contract_written').fine, '계약서를 썼더라도 직원에게 주지 않으면 위반입니다.', '임금, 일하는 시간, 휴일, 연차, 일하는 곳과 업무를 적어 두 부를 만들고 한 부를 직원에게 주세요. 이 화면의 「계약서」에서 바로 만들 수 있습니다.');
    if (s.c_empType !== 'regular') add('fixed', 'warn', '기간제·단시간 직원은 과태료가 따로 있습니다', `기간제 및 단시간근로자 보호 등에 관한 법률 제17조, 제24조. ${fine(p('fixed_term_contract_items').administrative_fine)} 이하 과태료입니다.`, p('fixed_term_contract_items').administrative_fine, '근로기준법 벌금과 별도로 부과될 수 있습니다.', '계약기간, 일하는 요일과 요일별 시간, 휴게시간을 계약서에 적으세요.');
  }
  if (c.weekly >= R.read('labor_standards.weekly_holiday_min_hours') && s.r_holidayPay === 'no') add('holiday', 'bad', `주휴수당을 주지 않고 있습니다. 약속한 시간이 주 ${c.weekly}시간입니다`, `근로기준법 제55조, 제43조, 제107조(2026년 10월 8일 시행). ${jail(pay)}이고 늦게 준 임금에는 연 ${R.read('labor_standards.late_interest') * 100}%의 이자가 붙습니다(제37조).`, pay.fine, `한 달에 약 ${N(c.holidayPay)}원이 빠진 것으로 보입니다.`, `주 15시간 이상 일하기로 하고 그 주에 모두 나온 직원에게는 주휴수당을 주세요. 이 계산에서는 한 달에 ${N(c.holidayPay)}원입니다.`);
  if (s.r_payslip === 'no') { const a = p('payslip_not_given_by_count'); add('payslip', 'warn', '임금명세서를 주지 않고 있습니다', `근로기준법 제48조제2항, 제116조. ${fine(p('payslip_max').administrative_fine)} 이하 과태료이며 5인 미만 사업장도 해당합니다.`, p('payslip_max').administrative_fine, `주지 않았을 때 실제 부과 기준은 1차 ${fine(a[0])}, 2차 ${fine(a[1])}, 3차부터 ${fine(a[2])}입니다.`, '월급날마다 임금 항목, 계산 방법, 뺀 금액을 적은 명세서를 종이나 전자문서로 주세요.'); }
  // 주 15시간 미만은 연차휴가(제60조)를 적용하지 않는다. 근로기준법 제18조제3항
  if (c.leave && s.r_annualLeave === 'no') add('leave', 'bad', '연차휴가를 주지 않고 있습니다', `근로기준법 제18조제3항, 제60조, 제110조. ${jail(std)}입니다.`, std.fine, '상시 근로자 5인 이상 사업장에서 주 15시간 이상 일하는 직원에게 적용됩니다.', '일한 지 1년이 안 되면 한 달을 모두 나올 때마다 1일, 1년이 넘으면 15일 이상을 주세요. 쓰지 못한 휴가는 수당으로 정산합니다.');
  if (c.five && s.r_premium === 'no') add('premium', 'bad', '연장·야간·휴일 가산수당을 주지 않고 있습니다', `근로기준법 제56조, 제107조(2026년 10월 8일 시행). ${jail(pay)}입니다.`, pay.fine, '상시 근로자 5인 이상 사업장에 적용됩니다.', '연장근로와 밤 10시부터 아침 6시까지의 근로에는 50%를 더 주세요. 휴일근로는 8시간까지 50%, 넘는 시간은 100%를 더 줍니다. 연장과 야간이 겹치면 둘 다 더합니다.');
  if (s.r_dismissal === 'no') add('dismiss', 'warn', '해고를 30일 전에 알리지 않았습니다', `근로기준법 제26조, 제110조. ${jail(std)}입니다. 5인 미만 사업장에도 적용됩니다.`, std.fine, '계속 일한 기간이 3개월이 안 되는 경우 등은 예외입니다.', '해고하기 30일 전에 알리거나, 30일분 이상의 통상임금을 해고예고수당으로 주세요.');
  return { list, exposure: list.reduce((a, f) => a + f.cap, 0), min };
}

/* ---------- 두루누리 ---------- */
export function subsidy(s, c) {
  const R = rules(2026).read, d = k => R('durunuri.' + k), rate = d('support_rate'), pay = c.taxable, cap = 2300000;   // 상한 230만 원: 87,400원 ÷ 4.75% ÷ 80%
  const staffOk = s.s_staff < d('employees_under'), payOk = pay > 0 && pay < d('monthly_pay_under'), newOk = s.s_newHire === 'yes' && s.s_noHistory === 'yes', etcOk = s.s_notExcluded === 'yes', base = Math.min(pay, cap), ui = R('employment_insurance.unemployment_employee');
  const ei = c.target.ei && c.target.jobless, np = c.target.np ? Math.min(d('cap_pension_each'), f10(base * R('national_pension.employee_rate') * rate)) : 0, eiWorker = ei ? Math.min(d('cap_ei_employee'), f10(base * ui * rate)) : 0, eiOwner = ei ? Math.min(d('cap_ei_employer'), f10(base * (ui + R('employment_insurance.job_stability.under_150')) * rate)) : 0;
  const meets = staffOk && payOk && newOk && etcOk, monthly = meets ? np * 2 + eiWorker + eiOwner : 0, months = d('max_months');
  return { staffOk, payOk, newOk, etcOk, meets, eligible: meets && monthly > 0, base, np, eiWorker, eiOwner, worker: np + eiWorker, owner: np + eiOwner, monthly, months, total: monthly * months, capped: pay > cap, oldYear: c.year !== 2026 };
}

/** 지금 할 일 */
export function todo(s, c, r, d) {
  const has = id => r.list.some(f => f.id === id), out = [];
  if (!r.min.ok) out.push(`시급을 ${N(r.min.required)}원 이상으로 올리고 그동안 모자란 금액(한 달 약 ${N(r.min.short)}원)을 정산합니다.`);
  if (has('contract')) out.push('근로계약서 두 부를 만들어 한 부를 직원에게 주고 교부확인서를 받습니다.');
  if (has('holiday')) out.push(`주휴수당(한 달 ${N(c.holidayPay)}원)을 주고 임금명세서에 따로 적습니다.`);
  if (has('payslip')) out.push('월급날마다 임금명세서를 줍니다.');
  if (has('leave')) out.push('연차휴가를 주고 쓰지 못한 휴가를 정산합니다.');
  if (has('premium')) out.push('연장·야간·휴일 가산수당을 줍니다.');
  if (has('dismiss')) out.push('해고하기 30일 전에 알리거나 해고예고수당을 줍니다.');
  if (d.eligible) out.push(`두루누리 지원을 신청합니다. 한 달에 ${N(d.monthly)}원까지 받을 수 있습니다.`);
  return out.length ? out : ['지금 답으로는 고칠 항목이 없습니다. 해마다 바뀌는 최저임금과 보험료율을 확인하세요.'];
}

/* ---------- 프리랜서 원천징수 ---------- */
/** 소득세법 제129조제1항제3호, 지방세법 제103조의13. 2027년에 주는 돈부터 일반 인적용역은 2%로 내려간다(부칙 제16조) */
export function freelance(pay, kind, year) {
  const r = reader(income, year), t = r('freelancer_withholding_rate'), rate = kind === 'three' ? t['의료보건용역'] ?? t['일반'] : t['일반'], tax = floor(pos(pay) * rate), local = floor(tax * r('local_withholding_ratio'));
  return { rate, all: rate * (1 + r('local_withholding_ratio')), tax, local, held: tax + local, net: pos(pay) - tax - local };
}
/** 업종별 산재보험료율(%). 출퇴근재해 요율을 더한 값이다 */
export function accidentRate(industry, year) { const r = rules(year).read, v = r('industrial_accident.industry_per_mille_excl_commute')[industry]; return v === undefined ? null : +((v / 1000 + r('industrial_accident.commute')) * 100).toFixed(2); }
