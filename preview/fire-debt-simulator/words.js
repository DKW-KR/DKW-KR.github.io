// 화면에 나오는 고정된 글. 한국어와 영어를 같은 순서로 둔다.
export const WORDS = {
  ko: { skip: '계산 결과로 건너뛰기', nav: '사이트 메뉴', back: '마을로 돌아가기', others: '다른 계산기', title: '조기 은퇴·빚 상환 계산기', lead: '지금처럼 모으면 몇 살에 은퇴할 수 있을까요? 빚은 어떤 순서로 갚아야 이자가 적을까요?', form: '계산에 넣을 값',
    hFire: '은퇴에 필요한 돈', hDebt: '빚을 갚는 세 가지 방법', hIf: '조금 바꾸면 얼마나 빨라질까요?', hPlan: '한 달씩 갚는 표', hNote: '살펴볼 점', hFile: '저장하고 인쇄하기', hBasis: '계산 방법과 넣지 않은 것', tabs: '빚을 갚는 방법', plain: '복사할 결과',
    avalanche: '금리 높은 빚부터', snowball: '잔액 적은 빚부터', minimum: '최소 금액만', fileWhy: '다른 기기에서 이어서 쓰거나 브라우저 기록을 지우기 전에 파일로 저장해 두세요.', copy: '결과 복사하기', print: '인쇄하기', csv: '갚는 표를 CSV로 저장', save: '적은 값을 파일로 저장', open: '저장한 파일 열기', end: '오늘의 계산 끝!', see: '결과 보기',
    foot: '이 계산은 참고용이며 투자나 채무 상담을 대신하지 않습니다. 입력한 값은 이 기기의 브라우저에만 저장됩니다.', home: '연금계산소 마을', privacy: '개인정보처리방침', other: 'English (US dollars)', dark: '어두운 화면', light: '밝은 화면', sample: '예시 값 넣기', clear: '모두 지우기', sure: '적은 값이 없어집니다. 한 번 더 누르세요', add: '빚 추가하기', del: '지우기' },
  en: { skip: 'Skip to results', nav: 'Site menu', back: 'Back to the village', others: 'Other calculators', title: 'FIRE & Debt Payoff Calculator', lead: 'At your current pace, when could you retire? And which debt should you pay off first to pay the least interest?', form: 'Your numbers',
    hFire: 'What retirement takes', hDebt: 'Three ways to pay off debt', hIf: 'What a small change does', hPlan: 'Month-by-month schedule', hNote: 'Worth knowing', hFile: 'Save and print', hBasis: 'How this is calculated and what is left out', tabs: 'Payoff method', plain: 'Text to copy',
    avalanche: 'Avalanche', snowball: 'Snowball', minimum: 'Minimum only', fileWhy: 'Save a file before you clear browser data or move to another device.', copy: 'Copy results', print: 'Print report', csv: 'Save schedule as CSV', save: 'Save my numbers to a file', open: 'Open a saved file', end: 'That’s today’s math done!', see: 'See results',
    foot: 'For education and planning only. This is not financial, tax or investment advice. Your numbers are saved only in this browser.', home: 'Yeongeum Calculator Village', privacy: 'Privacy policy (Korean)', other: '한국어 (원)', dark: 'Dark screen', light: 'Light screen', sample: 'Load sample', clear: 'Clear all', sure: 'This erases your numbers. Press again', add: 'Add a debt', del: 'Remove' },
};
// 입력 칸: [칸, 화면 배율(ko), 눈금(ko), 눈금(en), 단위(ko), 단위(en), 이름(ko), 이름(en), 설명(ko), 설명(en)]
export const GROUPS = [
  { ko: '나와 은퇴', en: 'You and retirement', rows: [
    ['age', 1, 1, 1, '세', 'yrs', '지금 나이', 'Current age'], ['retireAge', 1, 1, 1, '세', 'yrs', '은퇴하고 싶은 나이', 'Target retirement age'],
    ['expenses', 12e4, 10, 1000, '만 원', '$', '은퇴 후 한 달 생활비', 'Living expenses per year', '지금 물가로 적으세요. 빚 갚는 돈은 빼고 적습니다.', 'In today’s dollars. Leave out debt payments.']] },
  { ko: '모은 돈과 모을 돈', en: 'Savings and investing', rows: [
    ['assets', 1e4, 500, 1000, '만 원', '$', '지금까지 모은 돈', 'Investable assets today', '예금, 주식, 연금저축, IRP를 더한 금액입니다. 살고 있는 집은 빼세요.', '401(k), IRA, brokerage and cash savings.'],
    ['annualInvest', 12e4, 10, 500, '만 원', '$', '한 달에 투자하는 돈', 'Amount invested per year'],
    ['income', 1e4, 100, 1000, '만 원', '$', '세금 뗀 한 해 소득', 'Take-home income per year', '저축률과 남는 돈을 살필 때만 씁니다. 비워 두어도 됩니다.', 'Used only for your savings rate. You can leave it blank.']] },
  { ko: '계산 가정', en: 'Assumptions', more: { ko: '수익률과 물가 바꾸기', en: 'Change return, inflation and spending' }, rows: [
    ['nominalReturn', 1, .5, .1, '%', '%', '한 해 투자 수익률', 'Expected return per year', '보장된 수익률이 아닙니다. 물가를 빼기 전 비율입니다.', 'Before inflation. Not guaranteed.'], ['inflation', 1, .5, .1, '%', '%', '한 해 물가 상승률', 'Inflation per year'],
    ['swr', 1, .5, .1, '%', '%', '은퇴 뒤 한 해에 꺼내 쓰는 비율', 'Withdrawal rate per year', '모은 돈의 4%를 해마다 쓴다는 뜻입니다. 낮출수록 더 많이 모아야 하고 더 안전합니다.', '4% is the classic FIRE rule of thumb.'],
    ['leanPct', 1, 5, 1, '%', '%', '아껴 쓸 때의 생활비', 'Lean spending', '지금 생활비와 비교한 비율입니다.', 'As a share of regular spending.'], ['fatPct', 1, 5, 5, '%', '%', '넉넉히 쓸 때의 생활비', 'Fat spending']] },
];
export const EXTRA = ['extraMonthly', 1e4, 5, 25, '만 원', '$', '매달 더 갚을 돈', 'Extra payment per month', '최소 상환액에 더해 한 빚에 몰아서 갚는 돈입니다.', 'On top of the minimums, aimed at one debt at a time.'];
export const DEBT = [['balance', 1e4, 10, 100, '남은 돈 (만 원)', 'Balance ($)'], ['apr', 1, .1, .1, '금리 (%)', 'APR (%)'], ['min', 1e4, 1, 5, '한 달 최소 (만 원)', 'Minimum ($/mo)']];
export const BASIS = {
  ko: [['계산 방법', ['은퇴에 필요한 돈은 한 해 생활비를 꺼내 쓰는 비율로 나눈 금액입니다. 한 달 300만 원을 쓰고 해마다 4%를 꺼내면 3,600만 원 ÷ 4% = 9억 원입니다.', '4%는 미국의 과거 주식과 채권 수익률을 바탕으로 한 경험 법칙입니다. 앞으로도 그대로 맞는다는 보장은 없습니다.', '모은 돈은 물가를 뺀 수익률로 매달 불어나고, 투자금은 매달 초에 넣는다고 보았습니다. 모든 금액은 지금 물가 기준입니다.', '은퇴하는 때는 모은 돈에서 그때 남은 빚을 빼고도 필요한 돈이 남는 첫 달입니다. 물가가 오르면 빚의 실제 부담이 줄어드는 효과는 넣지 않았습니다.', '「더 넣지 않아도 되는 돈」은 지금부터 한 푼도 더 넣지 않아도 은퇴하고 싶은 나이에 필요한 돈이 되는 금액입니다. 그 나이에 빚이 남으면 그 빚을 갚을 돈까지 더합니다. 코스트 파이어(Coast FIRE)라고도 합니다.', '빚의 이자는 남은 돈 × 금리 ÷ 12이고 원 단위로 반올림합니다. 먼저 모든 빚에 최소 금액을 내고, 더 갚을 돈과 이미 다 갚은 빚에 내던 돈을 다음 빚에 몰아 갚습니다. 「최소 금액만」에서는 몰아 갚지 않습니다.', '빚을 다 갚은 다음 달부터 빚에 내던 돈을 모두 투자한다고 보았습니다. 이 칸은 끌 수 있습니다.']],
    ['넣지 않은 것', ['국민연금, 퇴직연금에서 받는 돈. 넣으면 모아야 할 돈이 줄어듭니다. 「은퇴 후 내 월급」 계산기에서 따로 볼 수 있습니다.', '투자 이익에 붙는 세금, 수수료, 건강보험료, 큰 병원비.', '수익률이 해마다 달라지는 것. 은퇴 직후에 크게 떨어지면 돈이 더 빨리 줄어듭니다.', '변동금리, 중도상환 수수료, 원리금균등처럼 정해진 상환표. 실제로 갚을 때는 금융회사에 확인하세요.']]],
  en: [['How it works', ['FIRE number = annual spending ÷ withdrawal rate. At 4%, $54,000 a year needs $1,350,000.', '4% is a rule of thumb based on past US stock and bond returns. It is not a guarantee.', 'Your portfolio grows monthly at the return after inflation, and contributions go in at the start of each month. All amounts are in today’s dollars.', 'You can retire in the first month when savings minus the debt still owed reach your number. The relief inflation gives on debt is not included.', 'Coast FIRE is the amount that would grow to your FIRE number, plus any debt still owed, by your target age with no further contributions.', 'Monthly interest = balance × APR ÷ 12, rounded to the cent. Every debt gets its minimum first. The extra payment, plus the minimums of debts already paid off, goes to the next target. “Minimum only” does not roll payments over.', 'From the month after your last debt is paid, everything you were paying is invested. You can turn this off.']],
    ['Not included', ['Social Security, pensions and other retirement income.', 'Taxes, fees and healthcare costs.', 'Good and bad market years in a row. A sharp drop right after retiring drains savings faster.', 'Variable rates, prepayment fees and fixed amortization schedules. Check with your lender.']]],
};
