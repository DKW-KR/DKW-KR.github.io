// 업종별 경비율 표. 국세청고시 제2026-14호 「2025년 귀속 경비율 고시」 제3조 표에서 이 계산기가 쓰는 16개 업종만 옮겼다.
// tests/calc/biztax.test.mjs 가 shared/rates/biz.js 의 expense_rate_2025 와 같은 값인지 확인한다. 2026년 귀속 고시는 아직 없다.
export const INCOME_YEAR = 2025;
// 부가가치율은 숫자를 적지 않고 shared/rates/biz.js 의 vat_simplified_value_added_ratio 항목 이름을 가리킨다
const RETAIL = '소매업·재생용 재료수집 및 판매업·음식점업', INFO = '건설업·운수 및 창고업(소화물 전문 운송업 제외)·정보통신업', SERVICE = '그 밖의 서비스업';
const EXPERT = '금융 및 보험 관련 서비스업·전문 과학 및 기술서비스업(인물사진 및 행사용 영상 촬영업 제외)·사업시설관리 사업지원 및 임대서비스업·부동산 관련 서비스업·부동산임대업';
/** group: 기준수입금액을 정하는 업종군, simple: [기본율, 4천만 원 초과분], base: 기준경비율, expert: 간이과세가 배제되는 전문·과학·기술서비스업으로 본 업종, food: 음식점업 */
export const INDUSTRIES = [
  { code: '940306', name: '유튜버·1인 미디어 콘텐츠 창작자', group: 'human', simple: [64.1, 49.7], base: 12.1, vat: SERVICE },
  { code: '940909', name: 'IT·개발 프리랜서 (컴퓨터프로그래머)', group: 'human', simple: [64.1, 49.7], base: 17.4, vat: SERVICE },
  { code: '940926', name: '소프트웨어 프리랜서', group: 'human', simple: [64.4, 50.2], base: 20.9, vat: SERVICE },
  { code: '940100', name: '작가·글쓰기 프리랜서', group: 'human', simple: [58.7, 42.2], base: 7.2, vat: SERVICE },
  { code: '940600', name: '자문·감독·강의·고문 프리랜서', group: 'human', simple: [58.4, 41.8], base: 7.6, vat: SERVICE },
  { code: '940903', name: '학원강사·과외 프리랜서', group: 'human', simple: [61.7, 46.4], base: 15.4, vat: SERVICE },
  { code: '525101', name: '온라인 쇼핑몰 (스마트스토어 등)', group: 'a', simple: [86.0], base: 11.4, vat: RETAIL },
  { code: '525104', name: 'SNS마켓', group: 'a', simple: [86.0], base: 10.4, vat: RETAIL },
  { code: '525102', name: '기타 통신판매', group: 'a', simple: [87.6], base: 13.8, vat: RETAIL },
  { code: '552101', name: '한식 음식점', group: 'b', simple: [89.7], base: 9.7, vat: RETAIL, food: true },
  { code: '552303', name: '커피숍·카페', group: 'b', simple: [87.5], base: 15.1, vat: RETAIL, food: true },
  { code: '749915', name: '제품디자인 스튜디오', group: 'c', simple: [82.0], base: 21.0, vat: EXPERT, expert: true },
  { code: '743002', name: '광고대행', group: 'c', simple: [79.3], base: 27.6, vat: EXPERT, expert: true },
  { code: '921505', name: '미디어콘텐츠 창작 (영상·음악 등)', group: 'c', simple: [71.2], base: 15.8, vat: INFO },
  { code: '930205', name: '피부미용실', group: 'c', simple: [85.8], base: 18.3, vat: SERVICE },
  { code: '809005', name: '교과학원', group: 'c', simple: [80.0], base: 21.5, vat: SERVICE, vatFree: true },
];
/** 업종군. key 는 shared/rates/biz.js 의 기준수입금액 항목 이름이다 */
export const GROUPS = {
  human: { key: '인적용역(940***)', label: '인적용역' },
  a: { key: '가군(도소매 등)', label: '도매·소매업 등' },
  b: { key: '나군(제조·음식·정보통신 등)', label: '제조·음식점·정보통신업 등' },
  c: { key: '다군(전문서비스·교육 등)', label: '전문서비스·교육·기타 서비스업' },
};
export const industriesFor = type => INDUSTRIES.filter(x => (x.group === 'human') === (type === 'free'));
export const findIndustry = code => INDUSTRIES.find(x => x.code === code);
