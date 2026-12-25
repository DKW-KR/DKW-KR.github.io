// 자동 생성: node tools/build-rates.mjs. 직접 고치지 말고 docs/근거/노동_4대보험.json 을 고친다.
export const checked = "2026-12-23";
export default {
 "2026": {
  "national_pension.claim_age_by_birth_year": {
   "v": [
    {
     "birth": "1953~1956",
     "normal": 61,
     "earliest": 56,
     "latest_deferral": 66
    },
    {
     "birth": "1957~1960",
     "normal": 62,
     "earliest": 57,
     "latest_deferral": 67
    },
    {
     "birth": "1961~1964",
     "normal": 63,
     "earliest": 58,
     "latest_deferral": 68
    },
    {
     "birth": "1965~1968",
     "normal": 64,
     "earliest": 59,
     "latest_deferral": 69
    },
    {
     "birth": "1969~",
     "normal": 65,
     "earliest": 60,
     "latest_deferral": 70
    }
   ],
   "status": "시행",
   "article": "국민연금법 부칙(법률 제8541호) 제8조, 제61조~제63조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=291347&efYd=20261020",
   "effective": "2026-10-20"
  },
  "national_pension.early_5y_multiplier": {
   "v": 0.7,
   "status": "시행",
   "article": "국민연금법 제63조제2항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=291347&efYd=20261020",
   "effective": "2026-10-20",
   "note": "1개월 늦출 때마다 0.005 증가"
  },
  "national_pension.deferral_per_month": {
   "v": 0.006,
   "status": "시행",
   "article": "국민연금법 제62조제2항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=291347&efYd=20261020",
   "effective": "2026-10-20",
   "note": "최대 60개월, 36%"
  },
  "national_pension.workplace_age_min": {
   "v": 18,
   "status": "시행",
   "article": "국민연금법 제8조제1항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=291347&efYd=20261020",
   "effective": "2026-10-20"
  },
  "national_pension.workplace_age_under": {
   "v": 60,
   "status": "시행",
   "article": "국민연금법 제8조제1항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=291347&efYd=20261020",
   "effective": "2026-10-20"
  },
  "national_pension.income_truncation": {
   "v": 1000,
   "status": "시행",
   "article": "국민연금법 시행령 제5조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=272577&efYd=20260101",
   "effective": "2026-01-01"
  },
  "national_pension.excluded_monthly_hours_under": {
   "v": 60,
   "status": "시행",
   "article": "국민연금법 시행령 제2조제4호",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=272577&efYd=20260101",
   "effective": "2026-01-01",
   "note": "3개월 이상+사용자 동의, 합산 60시간 이상 신청, 1개월 이상+고시 소득 이상 등은 가입"
  },
  "national_pension.short_time_income_threshold": {
   "v": 2200000,
   "status": "시행",
   "article": "국민연금법 시행령 제2조제4호라목(1개월 이상 계속 근로, 1개월 소득이 고시 금액 이상)",
   "source": "https://nps.or.kr/pnsinfo/ntpsklg/getOHAF0016M0.do",
   "effective": "2022-07-01",
   "note": "조문은 법제처 원문, 금액은 국민연금공단 안내에서 확인. 보건복지부 고시문 자체는 읽지 못함. 3년마다 다시 고시"
  },
  "health_insurance.excluded_monthly_hours_under": {
   "v": 60,
   "status": "시행",
   "article": "국민건강보험법 시행령 제9조제1호",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292081&efYd=20261201",
   "effective": "2026-12-01"
  },
  "employment_insurance.no_unemployment_premium_hired_after_age": {
   "v": 65,
   "status": "시행",
   "article": "고용산재보험료징수법 제13조제3항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=285369&efYd=20261008",
   "effective": "2026-10-08"
  },
  "labor_standards.weekly_holiday_min_hours": {
   "v": 15,
   "status": "시행",
   "article": "근로기준법 제18조제3항, 제55조제1항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286771&efYd=20261210",
   "effective": "2026-12-10"
  },
  "labor_standards.overtime_premium": {
   "v": 0.5,
   "status": "시행",
   "article": "근로기준법 제56조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286771&efYd=20261210",
   "effective": "2026-12-10",
   "note": "5인 이상"
  },
  "labor_standards.night_premium": {
   "v": 0.5,
   "status": "시행",
   "article": "근로기준법 제56조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286771&efYd=20261210",
   "effective": "2026-12-10",
   "note": "22~06시, 5인 이상"
  },
  "labor_standards.holiday_premium_within_8h": {
   "v": 0.5,
   "status": "시행",
   "article": "근로기준법 제56조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286771&efYd=20261210",
   "effective": "2026-12-10",
   "note": "5인 이상"
  },
  "labor_standards.holiday_premium_over_8h": {
   "v": 1,
   "status": "시행",
   "article": "근로기준법 제56조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286771&efYd=20261210",
   "effective": "2026-12-10",
   "note": "5인 이상"
  },
  "labor_standards.dismissal_notice_days": {
   "v": 30,
   "status": "시행",
   "article": "근로기준법 제26조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286771&efYd=20261210",
   "effective": "2026-12-10",
   "note": "4명 이하에도 적용. 계속 근로 3개월 미만 등 예외"
  },
  "labor_standards.late_interest": {
   "v": 0.2,
   "status": "시행",
   "article": "근로기준법 제37조, 시행령 제17조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292561&efYd=20261208",
   "effective": "2025-10-23",
   "note": "퇴직자와 재직자의 정기임금"
  },
  "labor_standards.applies_to_4_or_fewer": {
   "v": {
    "§17": true,
    "§23①": false,
    "§23②": true,
    "§26": true,
    "§27": false,
    "§28": false,
    "§37": true,
    "§46": false,
    "§48": true,
    "§50": false,
    "§53": false,
    "§54": true,
    "§55①": true,
    "§55②": false,
    "§56": false,
    "§60": false
   },
   "status": "시행",
   "article": "근로기준법 시행령 별표 1",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292561&efYd=20261208",
   "effective": "2026-12-08"
  },
  "severance.min_service_months": {
   "v": 12,
   "status": "시행",
   "article": "근로자퇴직급여 보장법 제4조제1항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=284455&efYd=20260918",
   "effective": "2026-09-18"
  },
  "severance.min_weekly_hours": {
   "v": 15,
   "status": "시행",
   "article": "근로자퇴직급여 보장법 제4조제1항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=284455&efYd=20260918",
   "effective": "2026-09-18"
  },
  "severance.days_per_year": {
   "v": 30,
   "status": "시행",
   "article": "근로자퇴직급여 보장법 제8조제1항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=284455&efYd=20260918",
   "effective": "2026-09-18"
  },
  "penalties.minimum_wage": {
   "v": {
    "prison_years": 3,
    "fine": 20000000,
    "both_possible": true
   },
   "status": "시행",
   "article": "최저임금법 제28조제1항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=285389&efYd=20261208",
   "effective": "2026-12-08"
  },
  "penalties.unpaid_wage_or_premium": {
   "v": {
    "prison_years": 5,
    "fine": 50000000
   },
   "status": "시행",
   "article": "근로기준법 제107조(제43조·제56조 등)",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=285279&efYd=20261008",
   "effective": "2026-10-08"
  },
  "penalties.unpaid_wage_or_premium_before_20261008": {
   "v": {
    "prison_years": 3,
    "fine": 30000000
   },
   "status": "시행",
   "article": "근로기준법 제109조(개정 전)",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=290781&efYd=20261002",
   "effective": "~2026-10-07"
  },
  "penalties.dismissal_notice_annual_leave_weekly_holiday": {
   "v": {
    "prison_years": 2,
    "fine": 20000000
   },
   "status": "시행",
   "article": "근로기준법 제110조(제26조·제55조·제60조 등)",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286771&efYd=20261210",
   "effective": "2026-12-10"
  },
  "penalties.contract_written": {
   "v": {
    "fine": 5000000
   },
   "status": "시행",
   "article": "근로기준법 제114조(제17조)",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286771&efYd=20261210",
   "effective": "2026-12-10"
  },
  "penalties.payslip_max": {
   "v": {
    "administrative_fine": 5000000
   },
   "status": "시행",
   "article": "근로기준법 제116조제2항(제48조)",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286771&efYd=20261210",
   "effective": "2026-12-10"
  },
  "penalties.payslip_not_given_by_count": {
   "v": [
    300000,
    500000,
    1000000
   ],
   "status": "시행",
   "article": "근로기준법 시행령 별표 7",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292561&efYd=20261208",
   "effective": "2026-12-08"
  },
  "penalties.fixed_term_contract_items": {
   "v": {
    "administrative_fine": 5000000
   },
   "status": "시행",
   "article": "기간제법 제24조제2항제2호(제17조)",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=285375&efYd=20261208",
   "effective": "2026-12-08"
  },
  "penalties.severance_unpaid": {
   "v": {
    "prison_years": 5,
    "fine": 50000000
   },
   "status": "시행",
   "article": "근로자퇴직급여 보장법 제43조제1호",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=284455&efYd=20260918",
   "effective": "2026-09-18"
  },
  "national_pension.total_rate": {
   "v": 0.095,
   "status": "시행",
   "article": "국민연금법 부칙(법률 제20903호) 제4조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=291347&efYd=20261020",
   "effective": "2026-01-01"
  },
  "national_pension.employee_rate": {
   "v": 0.0475,
   "status": "시행",
   "article": "같은 조: 1만분의 475",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=291347&efYd=20261020",
   "effective": "2026-01-01"
  },
  "national_pension.employer_rate": {
   "v": 0.0475,
   "status": "시행",
   "article": "같은 조: 1만분의 475",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=291347&efYd=20261020",
   "effective": "2026-01-01"
  },
  "national_pension.income_floor_2026H1": {
   "v": 400000,
   "status": "시행",
   "article": "보건복지부고시 제2025-24호",
   "source": "https://www.law.go.kr/LSW/admRulInfoP.do?admRulSeq=2100000254486",
   "effective": "2025-07-01~2026-06-30"
  },
  "national_pension.income_cap_2026H1": {
   "v": 6370000,
   "status": "시행",
   "article": "보건복지부고시 제2025-24호",
   "source": "https://www.law.go.kr/LSW/admRulInfoP.do?admRulSeq=2100000254486",
   "effective": "2025-07-01~2026-06-30"
  },
  "national_pension.income_floor_2026H2": {
   "v": 410000,
   "status": "시행",
   "article": "보건복지부고시 제2026-31호",
   "source": "https://www.law.go.kr/LSW/admRulInfoP.do?admRulSeq=2100000274228",
   "effective": "2026-07-01~2027-06-30"
  },
  "national_pension.income_cap_2026H2": {
   "v": 6590000,
   "status": "시행",
   "article": "보건복지부고시 제2026-31호",
   "source": "https://www.law.go.kr/LSW/admRulInfoP.do?admRulSeq=2100000274228",
   "effective": "2026-07-01~2027-06-30"
  },
  "health_insurance.total_rate": {
   "v": 0.0719,
   "status": "시행",
   "article": "국민건강보험법 시행령 제44조제1항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292081&efYd=20261201",
   "effective": "2026-01-01",
   "note": "노사 각 3.595%"
  },
  "long_term_care.rate_of_pay": {
   "v": 0.009448,
   "status": "시행",
   "article": "노인장기요양보험법 시행령 제4조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286011&efYd=20260512",
   "effective": "2026-01-01",
   "note": "건강보험료에 곱하는 비율은 소수점 이하 다섯째 자리에서 반올림(법 제9조제1항)"
  },
  "employment_insurance.unemployment_total": {
   "v": 0.018,
   "status": "시행",
   "article": "고용산재보험료징수법 시행령 제12조제1항제2호",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280527&efYd=20251223",
   "effective": "2025-12-23"
  },
  "employment_insurance.unemployment_employee": {
   "v": 0.009,
   "status": "시행",
   "article": "고용산재보험료징수법 제13조제2항(2분의 1)",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=285369&efYd=20261008",
   "effective": "2026-10-08"
  },
  "employment_insurance.job_stability.under_150": {
   "v": 0.0025,
   "status": "시행",
   "article": "고용산재보험료징수법 시행령 제12조제1항제1호가목",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280527&efYd=20251223",
   "effective": "2025-12-23"
  },
  "employment_insurance.job_stability.150_plus_priority": {
   "v": 0.0045,
   "status": "시행",
   "article": "같은 호 나목",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280527&efYd=20251223",
   "effective": "2025-12-23"
  },
  "employment_insurance.job_stability.150_to_999": {
   "v": 0.0065,
   "status": "시행",
   "article": "같은 호 다목",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280527&efYd=20251223",
   "effective": "2025-12-23"
  },
  "employment_insurance.job_stability.1000_plus_or_public": {
   "v": 0.0085,
   "status": "시행",
   "article": "같은 호 라목",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280527&efYd=20251223",
   "effective": "2025-12-23"
  },
  "employment_insurance.excluded_monthly_hours_under": {
   "v": 60,
   "status": "시행",
   "article": "고용보험법 시행령 제3조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=288717&efYd=20260918",
   "effective": "2026-09-18",
   "note": "3개월 이상 계속 근로자와 일용근로자는 적용"
  },
  "employment_insurance.excluded_weekly_hours_under": {
   "v": 15,
   "status": "시행",
   "article": "고용보험법 시행령 제3조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=288717&efYd=20260918",
   "effective": "2026-09-18",
   "note": "위와 같은 예외"
  },
  "industrial_accident.average_incl_commute": {
   "v": 0.0147,
   "status": "시행",
   "article": "고용노동부 발표 2025-12-31",
   "source": "https://www.moel.go.kr/news/enews/report/enewsView.do?news_seq=18810",
   "effective": "2026-01-01~2026-12-31"
  },
  "industrial_accident.commute": {
   "v": 0.0006,
   "status": "시행",
   "article": "고시 Ⅰ.2",
   "source": "고용노동부고시 제2025-91호 https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20251201757",
   "effective": "2026-01-01~2026-12-31"
  },
  "industrial_accident.industry_per_mille_excl_commute": {
   "v": {
    "coal_quarry": 185,
    "limestone_metal_other_mining": 57,
    "food_mfg": 16,
    "textile": 11,
    "wood_paper": 20,
    "printing": 9,
    "chemical_rubber": 13,
    "pharma_cosmetics": 7,
    "machinery_metal_nonmetal": 13,
    "metal_smelting": 10,
    "electronics": 6,
    "shipbuilding": 24,
    "handcraft_other": 12,
    "electricity_gas_water": 7,
    "construction": 35,
    "rail_air_warehouse": 8,
    "road_water_transport": 18,
    "telecom": 9,
    "forestry": 58,
    "fishery": 27,
    "agriculture": 20,
    "facility_support": 8,
    "other_services": 8,
    "professional_health_education_leisure": 6,
    "wholesale_retail_food_lodging": 8,
    "real_estate_rental": 7,
    "government": 9,
    "finance_insurance": 5,
    "overseas_dispatch": 14
   },
   "status": "시행",
   "article": "고시 별지",
   "source": "고용노동부고시 제2025-91호 https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20251201757",
   "effective": "2026-01-01~2026-12-31"
  },
  "industrial_accident.retail_food_lodging_total": {
   "v": 0.0086,
   "status": "시행",
   "article": "8‰ + 0.6‰",
   "source": "고용노동부고시 제2025-91호 https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20251201757",
   "effective": "2026-01-01~2026-12-31"
  },
  "wage_claim_fund.employer_rate": {
   "v": 0.0009,
   "status": "시행",
   "article": "임금채권보장법 제9조제2항",
   "source": "고용노동부고시 제2025-100호 https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20260100011",
   "effective": "2026-01-01"
  },
  "minimum_wage.hourly": {
   "v": 10320,
   "status": "시행",
   "article": "최저임금법 제10조제1항",
   "source": "고용노동부고시 제2025-47호 https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20250800121",
   "effective": "2026-01-01~2026-12-31"
  },
  "minimum_wage.daily_8h": {
   "v": 82560,
   "status": "시행",
   "article": "시간급×8시간",
   "source": "고용노동부고시 제2025-47호 https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20250800121",
   "effective": "2026-01-01~2026-12-31"
  },
  "minimum_wage.monthly_209h": {
   "v": 2156880,
   "status": "시행",
   "article": "월 환산액(209시간)",
   "source": "고용노동부고시 제2025-47호 https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20250800121",
   "effective": "2026-01-01~2026-12-31"
  },
  "minimum_wage.monthly_hours_40h": {
   "v": 209,
   "status": "시행",
   "article": "주당 유급주휴 8시간 포함",
   "source": "고용노동부고시 제2025-47호 https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20250800121",
   "effective": "2026-01-01~2026-12-31"
  },
  "minimum_wage.probation_min_hourly": {
   "v": 9288,
   "status": "시행",
   "article": "최저임금법 제5조제2항, 시행령 제3조(시간급의 100분의 10 감액)",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292365",
   "effective": "2026-01-01~2026-12-31",
   "note": "1년 이상 계약, 수습 시작 3개월 이내, 단순노무(대분류 9) 제외"
  },
  "durunuri.monthly_pay_under": {
   "v": 2700000,
   "status": "시행",
   "article": "두루누리 안내 1. 지원대상",
   "source": "http://insurancesupport.or.kr/durunuri/intro.php",
   "effective": "2026년"
  },
  "durunuri.employees_under": {
   "v": 10,
   "status": "시행",
   "article": "고용산재보험료징수법 시행령 제28조제1항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280527&efYd=20251223",
   "effective": "2025-12-23"
  },
  "durunuri.support_rate": {
   "v": 0.8,
   "status": "시행",
   "article": "두루누리 안내 2. 지원수준",
   "source": "http://insurancesupport.or.kr/durunuri/intro.php",
   "effective": "2026년",
   "note": "근로자와 사업주가 각자 부담하는 보험료(국민연금은 각 4.75%)의 80%"
  },
  "durunuri.max_months": {
   "v": 36,
   "status": "시행",
   "article": "두루누리 안내 2. 지원기간",
   "source": "http://insurancesupport.or.kr/durunuri/intro.php",
   "effective": "2026년",
   "note": "2018-01-01 이후 지원 기간 합산"
  },
  "durunuri.no_history_months": {
   "v": 12,
   "status": "시행",
   "article": "두루누리 안내 신규가입자 정의",
   "source": "http://insurancesupport.or.kr/durunuri/intro.php",
   "effective": "2026년"
  },
  "durunuri.property_under": {
   "v": 600000000,
   "status": "시행",
   "article": "두루누리 안내 3. 지원 제외대상",
   "source": "http://insurancesupport.or.kr/durunuri/intro.php",
   "effective": "2026년"
  },
  "durunuri.global_income_under": {
   "v": 43000000,
   "status": "시행",
   "article": "두루누리 안내 3. 지원 제외대상",
   "source": "http://insurancesupport.or.kr/durunuri/intro.php",
   "effective": "2026년"
  },
  "durunuri.cap_pension_each": {
   "v": 87400,
   "status": "시행",
   "article": "두루누리 안내 2. 지원수준",
   "source": "http://insurancesupport.or.kr/durunuri/intro.php",
   "effective": "2026년"
  },
  "durunuri.cap_ei_employee": {
   "v": 16560,
   "status": "시행",
   "article": "두루누리 안내 2. 지원수준",
   "source": "http://insurancesupport.or.kr/durunuri/intro.php",
   "effective": "2026년"
  },
  "durunuri.cap_ei_employer": {
   "v": 21160,
   "status": "시행",
   "article": "두루누리 안내 2. 지원수준",
   "source": "http://insurancesupport.or.kr/durunuri/intro.php",
   "effective": "2026년"
  }
 },
 "2027": {
  "national_pension.claim_age_by_birth_year": {
   "v": [
    {
     "birth": "1953~1956",
     "normal": 61,
     "earliest": 56,
     "latest_deferral": 66
    },
    {
     "birth": "1957~1960",
     "normal": 62,
     "earliest": 57,
     "latest_deferral": 67
    },
    {
     "birth": "1961~1964",
     "normal": 63,
     "earliest": 58,
     "latest_deferral": 68
    },
    {
     "birth": "1965~1968",
     "normal": 64,
     "earliest": 59,
     "latest_deferral": 69
    },
    {
     "birth": "1969~",
     "normal": 65,
     "earliest": 60,
     "latest_deferral": 70
    }
   ],
   "status": "시행",
   "article": "국민연금법 부칙(법률 제8541호) 제8조, 제61조~제63조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=291347&efYd=20261020",
   "effective": "2026-10-20"
  },
  "national_pension.early_5y_multiplier": {
   "v": 0.7,
   "status": "시행",
   "article": "국민연금법 제63조제2항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=291347&efYd=20261020",
   "effective": "2026-10-20",
   "note": "1개월 늦출 때마다 0.005 증가"
  },
  "national_pension.deferral_per_month": {
   "v": 0.006,
   "status": "시행",
   "article": "국민연금법 제62조제2항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=291347&efYd=20261020",
   "effective": "2026-10-20",
   "note": "최대 60개월, 36%"
  },
  "national_pension.workplace_age_min": {
   "v": 18,
   "status": "시행",
   "article": "국민연금법 제8조제1항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=291347&efYd=20261020",
   "effective": "2026-10-20"
  },
  "national_pension.workplace_age_under": {
   "v": 60,
   "status": "시행",
   "article": "국민연금법 제8조제1항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=291347&efYd=20261020",
   "effective": "2026-10-20"
  },
  "national_pension.income_truncation": {
   "v": 1000,
   "status": "시행",
   "article": "국민연금법 시행령 제5조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=272577&efYd=20260101",
   "effective": "2026-01-01"
  },
  "national_pension.excluded_monthly_hours_under": {
   "v": 60,
   "status": "시행",
   "article": "국민연금법 시행령 제2조제4호",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=272577&efYd=20260101",
   "effective": "2026-01-01",
   "note": "3개월 이상+사용자 동의, 합산 60시간 이상 신청, 1개월 이상+고시 소득 이상 등은 가입"
  },
  "national_pension.short_time_income_threshold": {
   "v": 2200000,
   "status": "시행",
   "article": "국민연금법 시행령 제2조제4호라목(1개월 이상 계속 근로, 1개월 소득이 고시 금액 이상)",
   "source": "https://nps.or.kr/pnsinfo/ntpsklg/getOHAF0016M0.do",
   "effective": "2022-07-01",
   "note": "조문은 법제처 원문, 금액은 국민연금공단 안내에서 확인. 보건복지부 고시문 자체는 읽지 못함. 3년마다 다시 고시"
  },
  "health_insurance.excluded_monthly_hours_under": {
   "v": 60,
   "status": "시행",
   "article": "국민건강보험법 시행령 제9조제1호",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292081&efYd=20261201",
   "effective": "2026-12-01"
  },
  "employment_insurance.no_unemployment_premium_hired_after_age": {
   "v": 65,
   "status": "시행",
   "article": "고용산재보험료징수법 제13조제3항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=285369&efYd=20261008",
   "effective": "2026-10-08"
  },
  "labor_standards.weekly_holiday_min_hours": {
   "v": 15,
   "status": "시행",
   "article": "근로기준법 제18조제3항, 제55조제1항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286771&efYd=20261210",
   "effective": "2026-12-10"
  },
  "labor_standards.overtime_premium": {
   "v": 0.5,
   "status": "시행",
   "article": "근로기준법 제56조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286771&efYd=20261210",
   "effective": "2026-12-10",
   "note": "5인 이상"
  },
  "labor_standards.night_premium": {
   "v": 0.5,
   "status": "시행",
   "article": "근로기준법 제56조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286771&efYd=20261210",
   "effective": "2026-12-10",
   "note": "22~06시, 5인 이상"
  },
  "labor_standards.holiday_premium_within_8h": {
   "v": 0.5,
   "status": "시행",
   "article": "근로기준법 제56조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286771&efYd=20261210",
   "effective": "2026-12-10",
   "note": "5인 이상"
  },
  "labor_standards.holiday_premium_over_8h": {
   "v": 1,
   "status": "시행",
   "article": "근로기준법 제56조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286771&efYd=20261210",
   "effective": "2026-12-10",
   "note": "5인 이상"
  },
  "labor_standards.dismissal_notice_days": {
   "v": 30,
   "status": "시행",
   "article": "근로기준법 제26조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286771&efYd=20261210",
   "effective": "2026-12-10",
   "note": "4명 이하에도 적용. 계속 근로 3개월 미만 등 예외"
  },
  "labor_standards.late_interest": {
   "v": 0.2,
   "status": "시행",
   "article": "근로기준법 제37조, 시행령 제17조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292561&efYd=20261208",
   "effective": "2025-10-23",
   "note": "퇴직자와 재직자의 정기임금"
  },
  "labor_standards.applies_to_4_or_fewer": {
   "v": {
    "§17": true,
    "§23①": false,
    "§23②": true,
    "§26": true,
    "§27": false,
    "§28": false,
    "§37": true,
    "§46": false,
    "§48": true,
    "§50": false,
    "§53": false,
    "§54": true,
    "§55①": true,
    "§55②": false,
    "§56": false,
    "§60": false
   },
   "status": "시행",
   "article": "근로기준법 시행령 별표 1",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292561&efYd=20261208",
   "effective": "2026-12-08"
  },
  "severance.min_service_months": {
   "v": 12,
   "status": "시행",
   "article": "근로자퇴직급여 보장법 제4조제1항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=284455&efYd=20260918",
   "effective": "2026-09-18"
  },
  "severance.min_weekly_hours": {
   "v": 15,
   "status": "시행",
   "article": "근로자퇴직급여 보장법 제4조제1항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=284455&efYd=20260918",
   "effective": "2026-09-18"
  },
  "severance.days_per_year": {
   "v": 30,
   "status": "시행",
   "article": "근로자퇴직급여 보장법 제8조제1항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=284455&efYd=20260918",
   "effective": "2026-09-18"
  },
  "penalties.minimum_wage": {
   "v": {
    "prison_years": 3,
    "fine": 20000000,
    "both_possible": true
   },
   "status": "시행",
   "article": "최저임금법 제28조제1항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=285389&efYd=20261208",
   "effective": "2026-12-08"
  },
  "penalties.unpaid_wage_or_premium": {
   "v": {
    "prison_years": 5,
    "fine": 50000000
   },
   "status": "시행",
   "article": "근로기준법 제107조(제43조·제56조 등)",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=285279&efYd=20261008",
   "effective": "2026-10-08"
  },
  "penalties.unpaid_wage_or_premium_before_20261008": {
   "v": {
    "prison_years": 3,
    "fine": 30000000
   },
   "status": "시행",
   "article": "근로기준법 제109조(개정 전)",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=290781&efYd=20261002",
   "effective": "~2026-10-07"
  },
  "penalties.dismissal_notice_annual_leave_weekly_holiday": {
   "v": {
    "prison_years": 2,
    "fine": 20000000
   },
   "status": "시행",
   "article": "근로기준법 제110조(제26조·제55조·제60조 등)",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286771&efYd=20261210",
   "effective": "2026-12-10"
  },
  "penalties.contract_written": {
   "v": {
    "fine": 5000000
   },
   "status": "시행",
   "article": "근로기준법 제114조(제17조)",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286771&efYd=20261210",
   "effective": "2026-12-10"
  },
  "penalties.payslip_max": {
   "v": {
    "administrative_fine": 5000000
   },
   "status": "시행",
   "article": "근로기준법 제116조제2항(제48조)",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286771&efYd=20261210",
   "effective": "2026-12-10"
  },
  "penalties.payslip_not_given_by_count": {
   "v": [
    300000,
    500000,
    1000000
   ],
   "status": "시행",
   "article": "근로기준법 시행령 별표 7",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292561&efYd=20261208",
   "effective": "2026-12-08"
  },
  "penalties.fixed_term_contract_items": {
   "v": {
    "administrative_fine": 5000000
   },
   "status": "시행",
   "article": "기간제법 제24조제2항제2호(제17조)",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=285375&efYd=20261208",
   "effective": "2026-12-08"
  },
  "penalties.severance_unpaid": {
   "v": {
    "prison_years": 5,
    "fine": 50000000
   },
   "status": "시행",
   "article": "근로자퇴직급여 보장법 제43조제1호",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=284455&efYd=20260918",
   "effective": "2026-09-18"
  },
  "national_pension.total_rate": {
   "v": 0.1,
   "status": "확정(시행예정)",
   "article": "국민연금법 부칙(법률 제20903호) 제4조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=291347&efYd=20261020",
   "effective": "2027-01-01"
  },
  "national_pension.employee_rate": {
   "v": 0.05,
   "status": "확정(시행예정)",
   "article": "같은 조: 1만분의 500",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=291347&efYd=20261020",
   "effective": "2027-01-01"
  },
  "national_pension.employer_rate": {
   "v": 0.05,
   "status": "확정(시행예정)",
   "article": "같은 조: 1만분의 500",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=291347&efYd=20261020",
   "effective": "2027-01-01"
  },
  "national_pension.income_floor_2027H1": {
   "v": 410000,
   "status": "시행",
   "article": "보건복지부고시 제2026-31호",
   "source": "https://www.law.go.kr/LSW/admRulInfoP.do?admRulSeq=2100000274228",
   "effective": "2026-07-01~2027-06-30",
   "note": "2027-07-01 이후 값은 고시되지 않음"
  },
  "national_pension.income_cap_2027H1": {
   "v": 6590000,
   "status": "시행",
   "article": "보건복지부고시 제2026-31호",
   "source": "https://www.law.go.kr/LSW/admRulInfoP.do?admRulSeq=2100000274228",
   "effective": "2026-07-01~2027-06-30",
   "note": "2027-07-01 이후 값은 고시되지 않음"
  },
  "national_pension.income_floor_2027H2": {
   "status": "미확인",
   "article": "국민연금법 시행령 제5조",
   "effective": "2027-07-01"
  },
  "national_pension.income_cap_2027H2": {
   "status": "미확인",
   "article": "국민연금법 시행령 제5조",
   "effective": "2027-07-01"
  },
  "health_insurance.total_rate": {
   "v": 0.0719,
   "status": "확정(시행예정)",
   "article": "국민건강보험법 시행령 제44조제1항",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=289701&efYd=20270101",
   "effective": "2027-01-01"
  },
  "long_term_care.rate_of_pay": {
   "status": "미확인",
   "article": "노인장기요양보험법 시행령 제4조",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286011&efYd=20260512",
   "effective": "2027-01-01",
   "note": "공포된 시행령은 100만분의 9,448. 기존 화면의 0.9994%는 원문을 확인하지 못함"
  },
  "employment_insurance.unemployment_total": {
   "status": "미확인",
   "article": "고용산재보험료징수법 시행령 제12조제1항제2호 개정안",
   "source": "고용노동부공고 제2026-450호 https://www.moel.go.kr/info/lawinfo/lawmaking/view.do?bbs_seq=20260900688",
   "effective": "2027-01-01",
   "note": "현행 1.8%, 개정안 2.0%. 2026-12-23 현재 공포를 확인하지 못함"
  },
  "employment_insurance.job_stability.under_150": {
   "v": 0.0025,
   "status": "시행",
   "article": "고용산재보험료징수법 시행령 제12조제1항제1호가목",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280527&efYd=20251223",
   "effective": "2025-12-23",
   "note": "2027년에 적용될 개정은 찾지 못함. 연말에 다시 확인"
  },
  "employment_insurance.job_stability.150_plus_priority": {
   "v": 0.0045,
   "status": "시행",
   "article": "같은 호 나목",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280527&efYd=20251223",
   "effective": "2025-12-23",
   "note": "2027년에 적용될 개정은 찾지 못함. 연말에 다시 확인"
  },
  "employment_insurance.job_stability.150_to_999": {
   "v": 0.0065,
   "status": "시행",
   "article": "같은 호 다목",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280527&efYd=20251223",
   "effective": "2025-12-23",
   "note": "2027년에 적용될 개정은 찾지 못함. 연말에 다시 확인"
  },
  "employment_insurance.job_stability.1000_plus_or_public": {
   "v": 0.0085,
   "status": "시행",
   "article": "같은 호 라목",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280527&efYd=20251223",
   "effective": "2025-12-23",
   "note": "2027년에 적용될 개정은 찾지 못함. 연말에 다시 확인"
  },
  "employment_insurance.income_threshold": {
   "status": "미확인",
   "article": "고용보험법 제10조제1항제2호(법률 제21473호), 시행령 제3조 개정안",
   "source": "고용노동부공고 제2026-357호 https://www.moel.go.kr/info/lawinfo/lawmaking/view.do?bbs_seq=20260700394",
   "effective": "2027-01-01",
   "note": "소득 기준으로 바뀌는 것은 확정. 금액 80만 원은 예고안"
  },
  "industrial_accident.average_incl_commute": {
   "status": "미확인",
   "article": "2027년도 사업종류별 산재보험료율 고시안",
   "source": "고용노동부공고 제2026-584호 https://www.moel.go.kr/info/lawinfo/lawmaking/view.do?bbs_seq=20261200937",
   "effective": "2027-01-01",
   "note": "고시안 1.41%, 의견 제출 2026-12-28까지"
  },
  "industrial_accident.industry_per_mille_excl_commute": {
   "status": "미확인",
   "article": "고시안 별지",
   "source": "고용노동부공고 제2026-584호 https://www.moel.go.kr/info/lawinfo/lawmaking/view.do?bbs_seq=20261200937",
   "effective": "2027-01-01",
   "note": "고시안의 도소매·음식·숙박업은 8‰, 출퇴근재해는 0.6‰"
  },
  "wage_claim_fund.employer_rate": {
   "v": 0.0009,
   "status": "시행",
   "article": "임금채권보장법 제9조제2항",
   "source": "고용노동부고시 제2025-100호 https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20260100011",
   "effective": "2026-01-01",
   "note": "고시에 종료일이 없음. 2027년 개정 고시는 찾지 못함"
  },
  "minimum_wage.hourly": {
   "v": 10700,
   "status": "확정(시행예정)",
   "article": "최저임금법 제10조제1항",
   "source": "고용노동부고시 제2026-60호 https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20260800150",
   "effective": "2027-01-01~2027-12-31"
  },
  "minimum_wage.daily_8h": {
   "v": 85600,
   "status": "확정(시행예정)",
   "article": "시간급×8시간",
   "source": "고용노동부고시 제2026-60호 https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20260800150",
   "effective": "2027-01-01~2027-12-31"
  },
  "minimum_wage.monthly_209h": {
   "v": 2236300,
   "status": "확정(시행예정)",
   "article": "월 환산액(209시간)",
   "source": "고용노동부고시 제2026-60호 https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20260800150",
   "effective": "2027-01-01~2027-12-31"
  },
  "minimum_wage.monthly_hours_40h": {
   "v": 209,
   "status": "확정(시행예정)",
   "article": "주당 유급주휴 8시간 포함",
   "source": "고용노동부고시 제2026-60호 https://www.moel.go.kr/info/lawinfo/instruction/view.do?bbs_seq=20260800150",
   "effective": "2027-01-01~2027-12-31"
  },
  "minimum_wage.probation_min_hourly": {
   "v": 9630,
   "status": "확정(시행예정)",
   "article": "최저임금법 제5조제2항, 시행령 제3조(시간급의 100분의 10 감액)",
   "source": "https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292365",
   "effective": "2027-01-01~2027-12-31",
   "note": "1년 이상 계약, 수습 시작 3개월 이내, 단순노무(대분류 9) 제외"
  },
  "durunuri.all_limits": {
   "status": "미확인",
   "article": "2027년 공고 없음",
   "source": "http://insurancesupport.or.kr/durunuri/intro.php",
   "effective": "2027-01-01",
   "note": "2026년 금액을 2027년에 그대로 쓰지 않음"
  }
 }
};
