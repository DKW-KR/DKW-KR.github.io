// 은퇴 후 내 월급: 나이 구간마다 들어오는 돈, 세금, 건강보험료를 계산한다. 화면과 분리한 순수 함수이고 입력 단위는 만 원이다.
import { pensionAges, pensionTax, severanceTax, localPremium, dependentCheck, propertyBase, reader, pos } from '../shared/calc/core.js';
import income from '../shared/rates/income.js';
import biz from '../shared/rates/biz.js';
import nhisRates from '../shared/rates/nhis.js';

export const DEFAULTS = { birth: null, now: 40, ret: 60, target: 250, nps: 110, npsMode: 'normal', irp: 60, irpSev: 0, sevPay: 0, sevYears: 0, priv: 40, div: 0, privEnd: 90, nhis: 'dep', house: 0, oneHome: true, deposit: 0, taxable: 100, rate: 2, end: 90 };
export const PRIVATE_FROM = 55;                       // 연금저축·IRP 를 연금으로 받을 수 있는 나이. 소득세법 시행령 제40조의2
const man = n => pos(n) * 1e4, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** 「그중」 칸은 위 칸이 0이면 화면에서 숨는다. 숨은 칸에 남은 값은 쓰지 않는다. */
const live = v => { const i = { ...v }; if (!(i.irp > 0)) i.irpSev = 0; if (!(i.priv > 0)) i.div = 0; return i; };

/** 입력을 확인한다. 고쳐야 할 칸을 { 칸: 이유 } 로 돌려주고, 값을 몰래 바꾸지 않는다. */
export function check(input, year) {
  const i = live(input);
  const e = {}, num = (k, lo, hi) => { const v = i[k]; if (v === null || v === '' || !Number.isFinite(+v)) e[k] = 'empty'; else if (+v < lo) e[k] = 'low'; else if (+v > hi) e[k] = 'high'; };
  num('birth', year - 90, year - 19); num('ret', 40, 85); num('target', 1, 10000); num('nps', 0, 1000); num('irp', 0, 10000); num('priv', 0, 10000); num('privEnd', PRIVATE_FROM + 1, 100); num('taxable', 0, 100); num('rate', 0, 10);
  if (i.irp > 0) { num('irpSev', 0, 10000); if (!e.irpSev && +i.irpSev > +i.irp) e.irpSev = 'over'; }
  if (i.irpSev > 0 && !e.irpSev) { num('sevPay', 1, 1e7); num('sevYears', 1, 60); }
  if (i.priv > 0) { num('div', 0, 10000); if (!e.div && +i.div > +i.priv) e.div = 'over'; }
  num('house', 0, 1e7); num('deposit', 0, 1e7);
  if (!e.privEnd && !e.ret && +i.privEnd <= Math.max(+i.ret, PRIVATE_FROM)) e.privEnd = 'beforeRet';
  return e;
}

export function compute(input, year) {
  const i = live({ ...DEFAULTS, ...input }); for (const k in i) if (typeof DEFAULTS[k] === 'number' && k !== 'now') i[k] = pos(+i[k]);
  const age = year - i.birth, ages = pensionAges(i.birth), rI = reader(income, year), rB = reader(biz, year), rN = reader(nhisRates, year);
  const mode = { early: [ages.early, .7], normal: [ages.normal, 1], delay: [ages.late, 1.36] }[i.npsMode];
  const start = Math.max(i.ret, age), npsFrom = mode[0], nps = i.nps * mode[1], end = Math.max(i.end, start + 1);
  const privFrom = Math.max(start, PRIVATE_FROM), privTo = Math.min(end, Math.max(i.privEnd, privFrom)), sevOn = i.irpSev > 0;
  const sevRate = sevOn && i.sevPay ? severanceTax(i.sevPay * 1e4, i.sevYears, year) * 1.1 / (i.sevPay * 1e4) : 0;
  const cuts = new Set([start, end]); for (const a of [npsFrom, 70, 80, privFrom, privTo, ...(sevOn ? [privFrom + 10, privFrom + 20] : [])]) if (a > start && a < end) cuts.add(a);
  const at = [...cuts].sort((a, b) => a - b);
  const property = i.house > 0 ? propertyBase({ officialPrice: man(i.house), oneHome: i.oneHome, year }) : man(i.deposit) * rN('전월세_평가비율');
  let stages = at.slice(0, -1).map((from, k) => {
    const to = at[k + 1], on = from >= privFrom && from < privTo;
    const pub = from >= npsFrom ? nps : 0, sev = on ? i.irpSev : 0, pen = on ? i.irp - i.irpSev + i.priv - i.div : 0, div = i.div, gross = pub + sev + pen + div;
    const t = pensionTax({ publicPension: man(pub) * 12, taxableRatio: i.taxable / 100, privatePension: man(pen) * 12, age: from, year });
    const nth = from - privFrom + 1, cut = sev ? rI('deferred_retirement_pension_ratio').find(b => b.actual_year_to === null || nth <= b.actual_year_to).ratio : 0;
    const sevTax = man(sev) * 12 * sevRate * cut, divTax = man(div) * 12 * rB('dividend_withholding_income_tax_rate') * 1.1;
    const src = { publicPension: man(pub) * 12, financial: man(div) * 12 }, dep = dependentCheck({ income: src, propertyBase: i.house > 0 ? property : 0, year });
    const local = localPremium({ income: src, propertyBase: property, year }), pays = i.nhis === 'local' || !dep.ok;
    const tax = (t.tax + sevTax + divTax) / 12e4, premium = pays ? local.total / 1e4 : 0, net = gross - tax - premium;
    return { from, to, pub, sev, pen, div, gross, tax, premium, net, gap: net - i.target, ratio: net / i.target, taxParts: { pension: t.tax / 12e4, sev: sevTax / 12e4, div: divTax / 12e4 }, taxInfo: t, dependent: dep, local: local.total / 1e4, pays, provisional: local.provisional };
  });
  // 금액이 같은 이웃 구간은 한 줄로 합친다
  stages = stages.reduce((a, s) => { const p = a.at(-1); if (p && Math.abs(p.net - s.net) < .05 && p.pub === s.pub && p.pen === s.pen && p.sev === s.sev && p.pays === s.pays) p.to = s.to; else a.push(s); return a; }, []);
  const low = stages.reduce((a, s) => s.net < a.net ? s : a), g = i.rate / 100, m = Math.pow(1 + g, 1 / 12) - 1;
  // 은퇴 시점에 더 있어야 하는 돈: 모자란 달의 금액을 은퇴 시점 가치로 바꿔 더한다
  let capital = 0; for (const s of stages) if (s.gap < 0) for (let k = (s.from - start) * 12; k < (s.to - start) * 12; k++) capital += -s.gap / Math.pow(1 + m, k);
  const months = Math.max(0, (start - age) * 12), save = !capital ? 0 : !months ? null : m ? capital * m / (Math.pow(1 + m, months) - 1) : capital / months;
  const ratio = low.ratio, grade = ratio >= 1.1 ? 'S' : ratio >= .95 ? 'A' : ratio >= .75 ? 'B' : ratio >= .55 ? 'C' : 'D';
  return { age, ages, start, end, npsFrom, privFrom, privTo, npsMonthly: nps, stages, low, main: stages.find(s => s.from >= npsFrom) ?? stages.at(-1), capital, save, months, grade, ratio, sevRate, property, financialOver: man(i.div) * 12 > rB('financial_income_aggregation_threshold'), provisional: stages[0].provisional };
}
/** 국민연금을 일찍, 제때, 늦게 받을 때를 나란히 비교한다 */
export const compareStart = (input, year) => ['early', 'normal', 'delay'].map(npsMode => { const r = compute({ ...input, npsMode }, year); return { npsMode, from: r.npsFrom, monthly: r.npsMonthly, low: r.low.net, main: r.main.net, capital: r.capital, save: r.save }; });
