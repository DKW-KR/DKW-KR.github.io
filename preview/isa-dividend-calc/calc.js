// ISA 배당 계산기: ISA(한도를 넘는 돈은 일반계좌)와 일반계좌에 똑같이 넣었을 때의 세후 금액을 비교한다. 화면과 분리한 순수 함수이고 금액 단위는 만 원이다.
import { reader } from '../shared/calc/core.js';
import biz from '../shared/rates/biz.js';

export const DEFAULTS = { init: 1000, monthly: 50, years: 10, div: 5, growth: 4, type: 'basic', asset: 'domestic', part: 100 };
const RANGE = { init: [0, 50000], monthly: [0, 2000], years: [1, 30], div: [0, 20], growth: [0, 20], part: [0, 100] };

/** 입력을 확인한다. 고쳐야 할 칸을 { 칸: 이유 } 로 돌려주고, 값을 몰래 바꾸지 않는다. */
export function check(i) {
  const e = {};
  for (const [k, [lo, hi]] of Object.entries(RANGE)) { if (k === 'part' && i.asset !== 'overseas') continue; const v = i[k]; if (v === null || v === undefined || v === '' || !Number.isFinite(+v)) e[k] = 'empty'; else if (+v < lo) e[k] = 'low'; else if (+v > hi) e[k] = 'high'; }
  if (!e.years && !Number.isInteger(+i.years)) e.years = 'whole';
  if (!e.init && !e.monthly && !+i.init && !+i.monthly) e.init = 'none';
  return e;
}

/** 그 해 제도 값. 세율은 지방소득세 10%를 더한 값이고 금액은 만 원이다. */
export function rules(year) {
  const r = reader(biz, year), free = r('isa_tax_free_limit'), won = n => n / 1e4;
  return { general: r('dividend_withholding_income_tax_rate') * 1.1, excess: r('isa_excess_rate') * 1.1, free: { basic: won(free['일반']), low: won(free['서민형·농어민형']) }, minYears: r('isa_min_contract_years'), yearly: won(r('isa_annual_contribution_limit').base), total: won(r('isa_total_contribution_limit')), sum: won(r('financial_income_aggregation_threshold')), transfer: r('isa_pension_transfer_credit_base'), provisional: [...r.provisional] };
}

/** 상승률은 1년 뒤에 꼭 그만큼 오르도록 열두 달로 나누고(복리), 배당은 한 해 배당률의 12분의 1을 매달 받는다.
 *  part: 해외 자산 ETF 가 오른 만큼 가운데 세금을 매기는 비율(%). 과표기준가 상승분과 실제 차익 중 작은 쪽만 과세한다(소득세법 시행규칙 제13조제3항). 모르면 100 으로 본다.
 *  세율과 납입한도는 처음부터 끝까지 고른 해의 제도를 쓴다. 매달 말에 배당을 받고 그 돈을 다시 넣는다. */
export function compute(i, year) {
  const L = rules(year), free = L.free[i.type], up = i.asset === 'overseas' ? (i.part ?? 100) / 100 : 0, dm = i.div / 1200, gm = (1 + i.growth / 100) ** (1 / 12) - 1;
  // 납입한도 = 연 한도 × (1 + 지난 해, 최대 4) − 이미 넣은 돈. 조세특례제한법 제91조의18제3항제5호
  let paid = 0; const split = (x, passed) => { const a = Math.min(x, Math.max(0, Math.min(L.yearly * (1 + Math.min(passed, 4)), L.total) - paid)); paid += a; return [a, x - a]; };
  const box = v => ({ v, div: 0, gain: 0, tax: 0 });
  // 일반계좌: 배당에서 바로 세금을 뗀다
  const taxed = (b, add) => { const d = b.v * dm, g = b.v * gm, t = d * L.general; b.div += d; b.gain += g; b.tax += t; b.v += g + d - t + add; return d; };
  const [first, rest] = split(i.init, 0), gen = box(i.init), isa = box(first), over = box(rest);
  // 해외 자산 ETF 의 상승분은 일반계좌에서 팔 때 배당으로 과세하고, ISA 에서는 배당과 합쳐 정산한다
  const sale = b => b.gain * up * L.general, settle = y => { const net = isa.div + isa.gain * up; return y < L.minYears ? net * L.general : Math.max(0, net - free) * L.excess; };
  const rows = []; let principal = i.init, divYear = 0, firstSum = 0;
  for (let m = 1; m <= i.years * 12; m++) {
    const [a, b] = split(i.monthly, Math.floor((m - 1) / 12)), d = isa.v * dm, g = isa.v * gm;
    divYear += taxed(gen, i.monthly); taxed(over, b); isa.div += d; isa.gain += g; isa.v += d + g + a; principal += i.monthly;
    if (m % 12) continue;
    const y = m / 12, g1 = gen.v - sale(gen), i1 = isa.v - settle(y) + over.v - sale(over);
    if (!firstSum && divYear > L.sum) firstSum = y;
    rows.push({ year: y, principal, general: g1, isa: i1, diff: i1 - g1, early: y < L.minYears, dividend: divYear }); divYear = 0;
  }
  const end = rows.at(-1), isaTax = settle(i.years), overTax = over.tax + sale(over), after = 1 - L.general;
  const general = { paid: principal, div: gen.div, gain: gen.gain, tax: gen.tax + sale(gen), net: end.general, monthly: end.general * dm * after };
  const mix = { paid: principal, div: isa.div + over.div, gain: isa.gain + over.gain, tax: isaTax + overTax, net: end.isa, monthly: end.isa * dm * after };
  return { year, rows, principal, general, isa: mix, inIsa: paid, outIsa: principal - paid, isaTax, overTax, taxable: isa.div + isa.gain * up, free, early: i.years < L.minYears,
    benefit: end.diff, taxSaved: general.tax - mix.tax, deferral: end.diff - (general.tax - mix.tax), firstSum, saleOver: up > 0 && end.dividend + gen.gain * up > L.sum && !firstSum, L };
}
