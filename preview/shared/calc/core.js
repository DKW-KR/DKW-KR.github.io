// 여러 계산기가 함께 쓰는 세금·건강보험 계산. 입력과 결과의 단위는 모두 원이다.
import income from '../rates/income.js';
import nhis from '../rates/nhis.js';

/** 제도 값 하나를 읽는다. 그 해 값이 확인되지 않았으면 2026년 값을 쓰고 provisional 에 이름을 남긴다. */
export function reader(table, year, provisional = new Set()) {
  const r = key => { const x = table[year]?.[key]; if (x && x.v !== undefined) return x.v; const y = table[2026][key]; if (!y || y.v === undefined) throw new Error('확인된 값이 없음: ' + key); provisional.add(key); return y.v; };
  r.provisional = provisional; return r;
}
export const floor = (n, unit = 1) => Math.floor(n / unit + 1e-7) * unit;
export const pos = n => Math.max(0, Number.isFinite(n) ? n : 0);

/** 종합소득 산출세액(소득세만). 소득세법 제55조 */
export function basicTax(base, year = 2026) {
  base = pos(base); let low = 0;
  for (const b of income[year].basic_rate.v) { if (b.upto === null || base <= b.upto) return b.base_tax + (base - low) * b.rate; low = b.upto; }
}
/** 연금소득공제. 소득세법 제47조의2 */
export function pensionDeduction(total, year = 2026) {
  total = pos(total); const r = reader(income, year); let low = 0;
  for (const b of r('pension_income_deduction')) { if (b.upto === null || total <= b.upto) return Math.min(r('pension_income_deduction_cap'), b.base + (total - low) * b.rate); low = b.upto; }
}
export const withLocal = tax => floor(floor(pos(tax)) * 1.1);   // 지방소득세 10% 포함

/** 연금만 있는 사람의 한 해 세금(지방소득세 포함). 본인공제만 넣은 값이다.
 *  publicPension: 국민연금 연액, taxableRatio: 2002년 이후 납입분 비율, privatePension: 세액공제 받은 연금저축·IRP 연액 */
export function pensionTax({ publicPension = 0, taxableRatio = 1, privatePension = 0, age, year = 2026, lifetime = false }) {
  const r = reader(income, year), pub = pos(publicPension) * Math.min(1, pos(taxableRatio)), prv = pos(privatePension);
  const personal = r('personal_deduction') + (age >= 70 ? r('senior_additional_deduction') : 0), std = r('standard_tax_credit')['근로소득없는_그외_종합소득자'];
  const whole = pen => withLocal(basicTax(pen - pensionDeduction(pen, year) - personal, year) - std);
  const pubOnly = whole(pub), combined = whole(pub + prv), over = prv > r('private_pension_separate_threshold');
  let rate = r('private_pension_withholding_by_age').find(b => age >= b.age_from && (b.age_to === null || age <= b.age_to)).rate;
  if (lifetime) rate = Math.min(rate, r('private_pension_withholding_lifetime'));
  if (over) rate = r('private_pension_over_threshold_rate');
  const separate = pubOnly + withLocal(prv * rate), useSeparate = separate <= combined;
  return { tax: Math.min(separate, combined), method: prv ? (useSeparate ? 'separate' : 'combined') : 'public', separate, combined, publicOnly: pubOnly, separateRate: rate * 1.1, overThreshold: over };
}

/** 퇴직소득세(지방소득세 제외). 소득세법 제48조·제55조제2항 */
export function severanceTax(pay, years, year = 2026) {
  const r = reader(income, year); pay = pos(pay); years = Math.max(1, Math.ceil(pos(years)));
  let sd = 0; for (const b of r('retirement_service_deduction')) if (b.years_upto === null || years <= b.years_upto) { sd = b.base + (years - b.over) * b.per_year; break; }
  const conv = pos(pay - sd) * 12 / years; let cd = 0, low = 0;
  for (const b of r('retirement_converted_deduction')) { if (b.upto === null || conv <= b.upto) { cd = b.base + (conv - low) * b.rate; break; } low = b.upto; }
  return floor(basicTax(conv - cd, year) / 12 * years);
}

/* ---------- 건강보험 ---------- */
/** 주택 재산세 과세표준 추정. price 는 공시가격 */
export function propertyBase({ officialPrice = 0, oneHome = false, year = 2026 }) {
  const r = reader(nhis, year), p = pos(officialPrice);
  const ratio = oneHome ? r('공정시장가액비율_1세대1주택').find(b => b['공시가격_이하_원'] === null || p <= b['공시가격_이하_원'])['비율'] : r('공정시장가액비율_주택');
  return p * ratio;
}
export const officialFromMarket = (price, kind = 'apt', year = 2026) => pos(price) * reader(nhis, year)(kind === 'house' ? '시세반영률_표준주택_단독' : '시세반영률_공동주택');
export function propertyScore(base, year = 2026) {
  const r = reader(nhis, year), left = pos(base) - r('재산_기본공제'); if (left <= 0) return 0;
  const t = r('재산등급표'); return (t.find(g => g['상한_만원'] !== null && left <= g['상한_만원'] * 1e4) ?? t.at(-1))['점수'];
}
const ltc = (premium, r) => floor(premium * r('장기요양_건강보험료대비비율') + 1e-6, 10);
/** 건강보험이 보는 소득 합계. 금융소득은 1천만원 이하이면 빼고 넘으면 전액을 본다 */
function counted(i, r) { const fin = pos(i.financial) > r('금융소득_합산기준') ? pos(i.financial) : 0; return { full: fin + pos(i.business) + pos(i.other), half: pos(i.publicPension) + pos(i.wage) + pos(i.privatePension) }; }
/** 지역가입자 월 보험료. income 은 연액이고 privatePension 은 기본으로 0(현재 실무에서 부과 여부 미확인) */
export function localPremium({ income: i = {}, propertyBase: base = 0, year = 2026 }) {
  const prov = new Set(), r = reader(nhis, year, prov), c = counted(i, r), monthly = (c.full + c.half * r('연금소득_반영률')) / 12;
  const lo = r('지역_월하한'), incomePart = monthly <= r('하한적용_소득월액') ? lo : floor(monthly * r('건강보험료율')), score = propertyScore(base, year), propertyPart = floor(score * r('재산점수당금액'));
  const health = Math.min(r('지역_월상한'), Math.max(lo, floor(incomePart + propertyPart, 10))), care = ltc(health, r);
  return { total: health + care, health, care, incomePart, propertyPart, score, provisional: [...prov] };
}
/** 피부양자 판정. 이유를 함께 돌려준다 */
export function dependentCheck({ income: i = {}, propertyBase: base = 0, businessRegistered = false, housingRent = 0, disabled = false, year = 2026 }) {
  const r = reader(nhis, year), c = counted(i, r), total = c.full + c.half + pos(housingRent), why = [], rent = pos(housingRent), b = pos(i.business) + (disabled ? rent : 0), p = pos(base);
  if (total > r('피부양자_소득한도')) why.push('income');
  if (rent > 0 && !disabled) why.push('rent');      // 등록장애인 등은 임대소득도 사업소득 500만 원 예외에 함께 넣는다(시행규칙 별표 1의2)
  if (b > ((businessRegistered && !disabled) ? 0 : r('피부양자_사업소득_예외한도'))) why.push('business');
  if (p > r('피부양자_재산한도_최대')) why.push('property');
  else if (p > r('피부양자_재산한도_소득무관구간') && total > r('피부양자_소득한도_재산초과구간')) why.push('both');
  return { ok: !why.length, why, countedIncome: total };
}
/** 임의계속가입 월 보험료. wage 는 퇴직 전 12개월 평균 월급(원), income 은 연액 */
export function continuedPremium({ wage, income: i = {}, year = 2026 }) {
  const prov = new Set(), r = reader(nhis, year, prov), c = counted(i, r), total = c.full + c.half, extra = pos(total - r('보수외소득_공제'));
  const full = Math.min(r('직장_보수월액보험료_상한_노사합계'), Math.max(r('직장_보수월액보험료_하한_노사합계'), floor(pos(wage) * r('건강보험료율')))), main = floor(full * r('임의계속_경감률'), 10);
  const add = total ? Math.min(r('지역_월상한'), floor(extra / 12 * (c.full + c.half * r('연금소득_반영률')) / total * r('건강보험료율'), 10)) : 0;
  const health = main + add; return { total: health + ltc(main, r) + ltc(add, r), health, main, add, provisional: [...prov] };
}
/** 국민연금 지급 나이. 국민연금법 부칙(제8541호) 제8조, 제62조, 제63조 */
export function pensionAges(birthYear) {
  const add = birthYear <= 1952 ? 0 : birthYear <= 1956 ? 1 : birthYear <= 1960 ? 2 : birthYear <= 1964 ? 3 : birthYear <= 1968 ? 4 : 5;
  return { early: 55 + add, normal: 60 + add, late: 65 + add };
}
