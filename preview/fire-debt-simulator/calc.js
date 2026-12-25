// 조기 은퇴·빚 상환 계산: 은퇴에 필요한 돈, 그 돈이 모이는 때, 빚을 갚는 순서별 이자. 화면과 분리한 순수 함수다.
// 금액 단위는 고른 화폐의 기본 단위(원 또는 달러)이고, 모든 금액은 지금 물가 기준이다.
export const MAX_DEBT_MONTHS = 600, MAX_FIRE_MONTHS = 960;    // 빚은 50년, 은퇴는 80년까지 살펴본다
/** 화폐별 설정. unit 은 이자를 반올림하는 단위, sweep 은 투자액 비교표의 [최소 상한, 눈금], extras 는 추가 상환액 비교, plus 는 「조금 더 투자하면」 금액 */
export const MONEY = { ko: { unit: 1, sweep: [4e6, 1e6], extras: [0, 1e5, 3e5, 5e5, 1e6], plus: 1e5 }, en: { unit: .01, sweep: [4000, 1000], extras: [0, 100, 250, 500, 1000], plus: 100 } };
const id = () => 'd' + Math.random().toString(36).slice(2, 9);
export const sample = lang => lang === 'en'
  ? { lang, theme: 'light', age: 34, retireAge: 60, assets: 85000, income: 95000, annualInvest: 18000, expenses: 54000, nominalReturn: 7, inflation: 2.7, swr: 4, leanPct: 70, fatPct: 150, debts: [{ id: id(), name: 'Credit card', balance: 6400, apr: 22.9, min: 190 }, { id: id(), name: 'Personal loan', balance: 2600, apr: 8.9, min: 90 }, { id: id(), name: 'Student loan', balance: 17500, apr: 5.5, min: 205 }], extraMonthly: 250, redirect: true, strategy: 'avalanche' }
  : { lang: 'ko', theme: 'light', age: 45, retireAge: 60, assets: 15e7, income: 72e6, annualInvest: 12e6, expenses: 36e6, nominalReturn: 5, inflation: 2, swr: 4, leanPct: 70, fatPct: 150, debts: [{ id: id(), name: '신용대출', balance: 15e6, apr: 6.5, min: 5e5 }, { id: id(), name: '카드론', balance: 4e6, apr: 14.5, min: 2e5 }, { id: id(), name: '자동차 할부', balance: 12e6, apr: 5.9, min: 37e4 }], extraMonthly: 3e5, redirect: true, strategy: 'avalanche' };
/** 모두 지운 상태: 금액과 나이는 비우고 가정만 처음 값으로 둔다 */
export const empty = lang => ({ ...sample(lang), age: null, retireAge: null, assets: null, income: null, annualInvest: null, expenses: null, extraMonthly: null, debts: [] });

export const FIELDS = { age: [10, 100], retireAge: [10, 100], assets: [0, 1e13], income: [0, 1e13], annualInvest: [0, 1e12], expenses: [0, 1e12], nominalReturn: [0, 20], inflation: [0, 15], swr: [1, 12], leanPct: [20, 100], fatPct: [100, 400], extraMonthly: [0, 1e11] };
const OPTIONAL = new Set(['assets', 'income', 'annualInvest', 'extraMonthly']), DEBT = { balance: [0, 1e13], apr: [0, 60], min: [0, 1e11] }, MAX_DEBTS = 30;
const blank = v => v === null || v === undefined || v === '' || !Number.isFinite(+v);

/** 저장된 값이나 가져온 파일을 안전한 모양으로 바꾼다. 모르는 칸은 버리고 글자 길이를 제한한다. */
export function normalize(raw, lang = raw?.lang === 'ko' ? 'ko' : 'en') {
  const s = sample(lang); if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return s;
  for (const k in FIELDS) if (k in raw) s[k] = raw[k] === null ? (raw.lang ? null : s[k]) : Number.isFinite(parseFloat(raw[k])) ? parseFloat(raw[k]) : null;
  s.theme = raw.theme === 'dark' ? 'dark' : 'light'; s.redirect = 'redirect' in raw ? !!raw.redirect : true; s.strategy = raw.strategy === 'snowball' ? 'snowball' : 'avalanche';
  if ('debts' in raw) { const seen = new Set(), n = v => Number.isFinite(parseFloat(v)) ? parseFloat(v) : null; s.debts = (Array.isArray(raw.debts) ? raw.debts : []).slice(0, MAX_DEBTS).filter(d => d && typeof d === 'object').map(d => { let i = /^[\w-]{1,40}$/.test(d.id) ? String(d.id) : id(); if (seen.has(i)) i = id(); seen.add(i); return { id: i, name: typeof d.name === 'string' || typeof d.name === 'number' ? String(d.name).slice(0, 40) : '', balance: n(d.balance), apr: n(d.apr), min: n(d.min) }; }); }
  return s;
}
export const newDebt = () => ({ id: id(), name: '', balance: null, apr: null, min: null });
/** 고쳐야 할 칸을 { 칸: 이유 } 로 돌려준다. 빚의 칸 이름은 '아이디.항목'이다. */
export function check(s) {
  const e = {}, test = (k, v, [lo, hi], optional) => { if (blank(v)) { if (!optional) e[k] = 'empty'; } else if (+v < lo) e[k] = 'low'; else if (+v > hi) e[k] = 'high'; };
  for (const k in FIELDS) test(k, s[k], FIELDS[k], OPTIONAL.has(k));
  for (const d of s.debts) { if (blank(d.balance) && blank(d.apr) && blank(d.min)) continue; for (const k in DEBT) test(`${d.id}.${k}`, d[k], DEBT[k]); }
  return e;
}

/** 빚을 달마다 갚아 본다. order: 'avalanche'(금리 높은 빚부터) | 'snowball'(잔액 적은 빚부터) | 'minimum'(최소 금액만)
 *  이자 = 잔액 × 연 금리 ÷ 12 를 unit 단위로 반올림. 다 갚은 빚의 최소 상환액은 다음 빚으로 넘긴다. */
export function payDebts(debts, extra, order, unit = .01, cap = MAX_DEBT_MONTHS) {
  const k = Math.round(1 / unit), r = x => Math.round((x + Number.EPSILON) * k) / k, by = (a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
  const list = debts.filter(d => +d.balance > 0).map(d => ({ id: d.id, name: d.name, bal: r(+d.balance), apr: +d.apr || 0, min: +d.min || 0, interest: 0, paid: 0, month: null }));
  extra = order === 'minimum' ? 0 : Math.max(0, +extra || 0);
  const start = r(list.reduce((a, d) => a + d.bal, 0)), mins = r(list.reduce((a, d) => a + d.min, 0)), rows = [];
  const queue = order === 'minimum' ? [] : [...list].sort(order === 'snowball' ? (a, b) => a.bal - b.bal || b.apr - a.apr || by(a, b) : (a, b) => b.apr - a.apr || a.bal - b.bal || by(a, b));
  let m = 0, interest = 0, paid = 0;
  while (list.some(d => d.bal > 0) && m < cap) {
    m++; let i = 0, p = 0, target = '', pool = order === 'minimum' ? 0 : r(extra + list.reduce((a, d) => a + (d.bal > 0 ? 0 : d.min), 0));   // 이미 다 갚은 빚에 내던 돈도 다음 빚에 보탠다
    for (const d of list) if (d.bal > 0) { const x = r(d.bal * d.apr / 1200); d.bal = r(d.bal + x); d.interest = r(d.interest + x); i = r(i + x); }
    const pay = (d, x) => { d.bal = r(d.bal - x); d.paid = r(d.paid + x); p = r(p + x); };
    for (const d of list) if (d.bal > 0 && d.min > 0) { const x = r(Math.min(d.bal, d.min)); pool = r(pool + d.min - x); pay(d, x); }   // 마지막 달에 남은 최소 상환액은 다음 빚으로
    for (const d of queue) { if (pool < unit / 2) break; if (d.bal > 0) { const x = Math.min(pool, d.bal); pay(d, x); pool = r(pool - x); target ||= d.name || d.id; } }
    for (const d of list) if (d.bal <= 0 && d.month === null) d.month = m;
    interest = r(interest + i); paid = r(paid + p); rows.push({ m, target, payment: p, interest: i, principal: r(p - i), balance: r(list.reduce((a, d) => a + d.bal, 0)), each: Object.fromEntries(list.map(d => [d.id, d.bal])) });
  }
  const stalled = list.some(d => d.bal > 0);
  return { order, start, mins, months: m, interest, paid, stalled, outlay: r(mins + extra), rows, debts: list.map(({ id, name, min, interest, paid, month }) => ({ id, name, min, interest, paid, month })) };
}

/** 은퇴할 돈이 모이는 때는 모은 돈에서 그때 남은 빚을 뺀 금액으로 정한다. net 을 끄면 빚을 빼지 않는다(예전 계산과 비교하는 시험에만 쓴다) */
export function compute(s, lang = s.lang, { net = true } = {}) {
  const M = MONEY[lang] ?? MONEY.en, v = Object.fromEntries(Object.keys(FIELDS).map(k => [k, Math.max(0, +s[k] || 0)])), debts = s.debts.filter(d => +d.balance > 0);
  // 물가를 뺀 수익률로 굴리고 매달 초에 넣는다. 목표 금액은 지금 물가로 고정한다
  const real = Math.max(-.99, (1 + v.nominalReturn / 100) / (1 + v.inflation / 100) - 1), g = (1 + real) ** (1 / 12), swr = v.swr / 100, monthly = v.annualInvest / 12;
  const target = { lean: v.expenses * v.leanPct / 100 / swr, regular: v.expenses / swr, fat: v.expenses * v.fatPct / 100 / swr }, years = Math.max(0, v.retireAge - v.age);
  const plan = { minimum: payDebts(debts, 0, 'minimum', M.unit), snowball: payDebts(debts, v.extraMonthly, 'snowball', M.unit), avalanche: payDebts(debts, v.extraMonthly, 'avalanche', M.unit) };
  const chosen = plan[s.strategy] ?? plan.avalanche, hasDebts = debts.length > 0, moved = !!s.redirect && hasDebts && !chosen.stalled;
  const long = chosen.stalled ? payDebts(debts, v.extraMonthly, chosen.order, M.unit, MAX_FIRE_MONTHS) : chosen, balance = p => m => !net ? 0 : m === 0 ? p.start : p.rows[m - 1]?.balance ?? 0, owing = balance(long), none = () => 0;   // m 달 뒤에 남은 빚
  const reach = (goal, { add = monthly, from = moved ? chosen.months : Infinity, freed = chosen.outlay, owed = owing } = {}) => { let b = v.assets; if (b - owed(0) >= goal) return 0; for (let m = 1; m <= MAX_FIRE_MONTHS; m++) { b = (b + add + (m > from ? freed : 0)) * g; if (b - owed(m) >= goal) return m; } return null; };
  const fire = { lean: reach(target.lean), regular: reach(target.regular), fat: reach(target.fat), coast: null }, still = reach(target.regular, { from: Infinity });
  // 더 넣지 않아도 되는 돈: 은퇴하고 싶은 나이에 남아 있을 빚까지 갚을 수 있어야 한다
  const end = Math.round(years * 12), coastNow = (target.regular + owing(end)) / (1 + real) ** years;
  let b = v.assets; for (let m = 0; m <= MAX_FIRE_MONTHS; m++) { if (b >= (target.regular + owing(Math.max(m, end))) / (1 + real) ** Math.max(0, v.retireAge - v.age - m / 12) - 1e-9) { fire.coast = m; break; } b = (b + monthly + (moved && m + 1 > chosen.months ? chosen.outlay : 0)) * g; }
  const less = (a, c) => a === null || c === null ? null : a - c;
  // 투자액을 바꿔 보기
  const top = Math.max(M.sweep[0], Math.ceil(monthly * 3 / M.sweep[1]) * M.sweep[1]), points = new Set([...Array(9).keys()].map(i => Math.round(top * i / 8))); points.add(monthly);
  const sweep = [...points].sort((a, c) => a - c).map(x => ({ invest: x, months: reach(target.regular, { add: x }), now: x === monthly }));
  // 추가 상환액을 바꿔 보기: 금리 높은 빚부터 갚고, 다 갚은 뒤에는 그 돈을 투자한다
  const extras = [...new Set([...M.extras, v.extraMonthly])].sort((a, c) => a - c).map(x => { const p = payDebts(debts, x, 'avalanche', M.unit); return { extra: x, now: x === v.extraMonthly, stalled: p.stalled, months: p.months, interest: p.interest, fire: p.stalled ? null : reach(target.regular, { from: p.months, freed: p.outlay, owed: balance(p) }) }; });
  for (const e of extras) e.earlier = less(extras[0].fire, e.fire);
  const ok = !plan.snowball.stalled && !plan.avalanche.stalled;    // 끝까지 갚지 못하는 방법은 이자 합계가 없어 비교하지 않는다
  return { v, real, swr, monthly, target, fire, still, coastNow, years, worth: v.assets - owing(0), gross: reach(target.regular, { owed: none }), owing: fire.regular === null ? null : owing(fire.regular), progress: target.regular > 0 ? Math.max(0, Math.min(1, (v.assets - owing(0)) / target.regular)) : v.assets >= owing(0) ? 1 : 0, savings: v.income > 0 ? v.annualInvest / v.income : null, plan, chosen, hasDebts, moved,
    saved: ok ? plan.snowball.interest - plan.avalanche.interest : null, sooner: ok ? plan.snowball.months - plan.avalanche.months : null, movedEarlier: moved ? less(still, fire.regular) : null,
    plus: M.plus, plusEarlier: less(fire.regular, reach(target.regular, { add: monthly + M.plus })), cutEarlier: less(fire.regular, reach(target.regular * .95)), sweep, extras,
    spare: v.income > 0 ? v.income - v.expenses - v.annualInvest - (hasDebts ? plan.avalanche.outlay * 12 : 0) : null };
}
/** m 달 뒤의 첫날. 날짜를 1일로 고정해 31일에 계산해도 달이 밀리지 않는다. */
export const monthAt = (today, m) => new Date(today.getFullYear(), today.getMonth() + m, 1);
