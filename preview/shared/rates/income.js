// 자동 생성: node tools/build-rates.mjs. 직접 고치지 말고 docs/근거/소득세_연금_퇴직.json 을 고친다.
export const checked = "2026-12-23";
export default {
 "2026": {
  "basic_rate": {
   "v": [
    {
     "upto": 14000000,
     "rate": 0.06,
     "base_tax": 0
    },
    {
     "upto": 50000000,
     "rate": 0.15,
     "base_tax": 840000
    },
    {
     "upto": 88000000,
     "rate": 0.24,
     "base_tax": 6240000
    },
    {
     "upto": 150000000,
     "rate": 0.35,
     "base_tax": 15360000
    },
    {
     "upto": 300000000,
     "rate": 0.38,
     "base_tax": 37060000
    },
    {
     "upto": 500000000,
     "rate": 0.4,
     "base_tax": 94060000
    },
    {
     "upto": 1000000000,
     "rate": 0.42,
     "base_tax": 174060000
    },
    {
     "upto": null,
     "rate": 0.45,
     "base_tax": 384060000
    }
   ],
   "status": "시행",
   "article": "제55조제1항",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01",
   "note": "세액 = base_tax + (과세표준 - 직전 구간 상한) × rate"
  },
  "earned_income_deduction": {
   "v": [
    {
     "upto": 5000000,
     "base": 0,
     "rate": 0.7
    },
    {
     "upto": 15000000,
     "base": 3500000,
     "rate": 0.4
    },
    {
     "upto": 45000000,
     "base": 7500000,
     "rate": 0.15
    },
    {
     "upto": 100000000,
     "base": 12000000,
     "rate": 0.05
    },
    {
     "upto": null,
     "base": 14750000,
     "rate": 0.02
    }
   ],
   "status": "시행",
   "article": "제47조제1항",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "earned_income_deduction_cap": {
   "v": 20000000,
   "status": "시행",
   "article": "제47조제1항 단서",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "earned_income_tax_credit": {
   "v": [
    {
     "tax_upto": 1300000,
     "base": 0,
     "rate": 0.55
    },
    {
     "tax_upto": null,
     "base": 715000,
     "rate": 0.3
    }
   ],
   "status": "시행",
   "article": "제59조제1항",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "earned_income_tax_credit_limit": {
   "v": [
    {
     "gross_upto": 33000000,
     "start": 740000,
     "slope": 0,
     "min": 740000
    },
    {
     "gross_upto": 70000000,
     "start": 740000,
     "slope": 0.008,
     "over": 33000000,
     "min": 660000
    },
    {
     "gross_upto": 120000000,
     "start": 660000,
     "slope": 0.5,
     "over": 70000000,
     "min": 500000
    },
    {
     "gross_upto": null,
     "start": 500000,
     "slope": 0.5,
     "over": 120000000,
     "min": 200000
    }
   ],
   "status": "시행",
   "article": "제59조제2항",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01",
   "note": "한도 = max(min, start - (총급여액 - over) × slope)"
  },
  "personal_deduction": {
   "v": 1500000,
   "status": "시행",
   "article": "제50조제1항",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "dependent_income_limit": {
   "v": 1000000,
   "status": "시행",
   "article": "제50조제1항제2호·제3호",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "dependent_wage_only_limit": {
   "v": 5000000,
   "status": "시행",
   "article": "제50조제1항제2호·제3호",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "senior_additional_deduction": {
   "v": 1000000,
   "status": "시행",
   "article": "제51조제1항제1호",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "pension_premium_deduction_ratio": {
   "v": 1,
   "status": "시행",
   "article": "제51조의3제1항",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "special_income_deduction_insurance_ratio": {
   "v": 1,
   "status": "시행",
   "article": "제52조제1항",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01",
   "note": "신청하면 표준세액공제 13만원을 받을 수 없음(제59조의4제9항제1호)"
  },
  "standard_tax_credit": {
   "v": {
    "근로소득자_특별소득공제등_미신청": 130000,
    "근로소득없는_성실사업자": 120000,
    "근로소득없는_그외_종합소득자": 70000
   },
   "status": "시행",
   "article": "제59조의4제9항",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "meal_nontax_monthly": {
   "v": 200000,
   "status": "시행",
   "article": "제12조제3호러목",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "pension_income_deduction": {
   "v": [
    {
     "upto": 3500000,
     "base": 0,
     "rate": 1
    },
    {
     "upto": 7000000,
     "base": 3500000,
     "rate": 0.4
    },
    {
     "upto": 14000000,
     "base": 4900000,
     "rate": 0.2
    },
    {
     "upto": null,
     "base": 6300000,
     "rate": 0.1
    }
   ],
   "status": "시행",
   "article": "제47조의2제1항",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "pension_income_deduction_cap": {
   "v": 9000000,
   "status": "시행",
   "article": "제47조의2제1항 단서",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "private_pension_separate_threshold": {
   "v": 15000000,
   "status": "시행",
   "article": "제14조제3항제9호다목",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01",
   "note": "이연퇴직소득, 의료목적 등 부득이한 인출, 세액공제를 받지 않은 납입액, 일반계좌 배당은 합계에 넣지 않음"
  },
  "private_pension_over_threshold_rate": {
   "v": 0.15,
   "status": "시행",
   "article": "제64조의4제2호가목",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01",
   "note": "종합과세(제1호)와 비교하여 납세자가 선택"
  },
  "private_pension_withholding_by_age": {
   "v": [
    {
     "age_from": 0,
     "age_to": 69,
     "rate": 0.05
    },
    {
     "age_from": 70,
     "age_to": 79,
     "rate": 0.04
    },
    {
     "age_from": 80,
     "age_to": null,
     "rate": 0.03
    }
   ],
   "status": "시행",
   "article": "제129조제1항제5호의2가목",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "private_pension_withholding_lifetime": {
   "v": 0.03,
   "status": "시행",
   "article": "제129조제1항제5호의2다목",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "deferred_retirement_pension_ratio": {
   "v": [
    {
     "actual_year_from": 1,
     "actual_year_to": 10,
     "ratio": 0.7
    },
    {
     "actual_year_from": 11,
     "actual_year_to": 20,
     "ratio": 0.6
    },
    {
     "actual_year_from": 21,
     "actual_year_to": null,
     "ratio": 0.5
    }
   ],
   "status": "시행",
   "article": "제129조제1항제5호의3",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01",
   "note": "연금 실제 수령연차는 시행령 제187조의3제1항에 따라 실제로 받은 과세기간만 누적"
  },
  "pension_withdrawal_limit": {
   "v": "연금계좌 평가액 ÷ (11 - 연금수령연차) × 1.2",
   "status": "시행",
   "article": "제40조의2제3항제3호·제4항",
   "source": "소득세법 시행령(대통령령 제36878호, 2026.12.1.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292131&efYd=20261203",
   "effective": "2026-12-03",
   "note": "연금수령연차 11년 이상은 적용하지 않음. 2013.3.1. 전 가입 계좌 등은 기산연차 6년차"
  },
  "pension_withdrawal_order": {
   "v": [
    "과세제외금액",
    "이연퇴직소득",
    "세액공제 받은 납입액·운용수익"
   ],
   "status": "시행",
   "article": "제40조의3제1항",
   "source": "소득세법 시행령(대통령령 제36878호, 2026.12.1.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292131&efYd=20261203",
   "effective": "2026-12-03"
  },
  "public_pension_taxable_base": {
   "v": "과세기간 연금수령액 × 2002.1.1. 이후 납입기간 환산소득 누계액 ÷ 총 납입기간 환산소득 누계액",
   "status": "시행",
   "article": "제40조제1항제1호",
   "source": "소득세법 시행령(대통령령 제36878호, 2026.12.1.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292131&efYd=20261203",
   "effective": "2026-12-03",
   "note": "확인된 과세제외기여금등은 뺌(제40조제3항)"
  },
  "public_pension_tax_rate": {
   "v": "기본세율(매월 지급 시 연금소득 간이세액표)",
   "status": "시행",
   "article": "제129조제1항제5호·제3항",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "retirement_service_deduction": {
   "v": [
    {
     "years_upto": 5,
     "base": 0,
     "per_year": 1000000,
     "over": 0
    },
    {
     "years_upto": 10,
     "base": 5000000,
     "per_year": 2000000,
     "over": 5
    },
    {
     "years_upto": 20,
     "base": 15000000,
     "per_year": 2500000,
     "over": 10
    },
    {
     "years_upto": null,
     "base": 40000000,
     "per_year": 3000000,
     "over": 20
    }
   ],
   "status": "시행",
   "article": "제48조제1항제1호",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01",
   "note": "1년 미만의 기간은 1년으로 봄"
  },
  "retirement_converted_deduction": {
   "v": [
    {
     "upto": 8000000,
     "base": 0,
     "rate": 1
    },
    {
     "upto": 70000000,
     "base": 8000000,
     "rate": 0.6
    },
    {
     "upto": 100000000,
     "base": 45200000,
     "rate": 0.55
    },
    {
     "upto": 300000000,
     "base": 61700000,
     "rate": 0.45
    },
    {
     "upto": null,
     "base": 151700000,
     "rate": 0.35
    }
   ],
   "status": "시행",
   "article": "제48조제1항제2호",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "retirement_tax_formula": {
   "v": "기본세율 적용액 ÷ 12 × 근속연수",
   "status": "시행",
   "article": "제55조제2항",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "pension_account_credit_rate_high": {
   "v": 0.15,
   "status": "시행",
   "article": "제59조의3제1항",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "pension_account_credit_rate_low": {
   "v": 0.12,
   "status": "시행",
   "article": "제59조의3제1항",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "pension_account_credit_limit_savings": {
   "v": 6000000,
   "status": "시행",
   "article": "제59조의3제1항 단서",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "pension_account_credit_limit_total": {
   "v": 9000000,
   "status": "시행",
   "article": "제59조의3제1항 단서",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "yellow_umbrella_deduction_limit": {
   "v": [
    {
     "business_income_upto": 40000000,
     "limit": 6000000
    },
    {
     "business_income_upto": 60000000,
     "limit": 5000000
    },
    {
     "business_income_upto": 100000000,
     "limit": 4000000
    },
    {
     "business_income_upto": null,
     "limit": 2000000
    }
   ],
   "status": "시행",
   "article": "제86조의3제1항",
   "source": "조세특례제한법(법률 제21467호, 2026.3.17.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=284389&efYd=20260918",
   "effective": "2026-09-18",
   "note": "부동산임대업 소득금액 비율만큼 줄어듦"
  },
  "no_bookkeeping_penalty_rate": {
   "v": 0.2,
   "status": "시행",
   "article": "제81조의5",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  },
  "no_bookkeeping_penalty_exempt_revenue": {
   "v": 48000000,
   "status": "시행",
   "article": "제147조제1항·제132조제4항",
   "source": "소득세법 시행령(대통령령 제36878호, 2026.12.1.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292131&efYd=20261203",
   "effective": "2026-12-03",
   "note": "해당 과세기간 신규 개업자와 법 제73조제1항제4호 적용자도 제외"
  },
  "nonfiling_penalty_double_entry": {
   "v": {
    "무신고납부세액_비율": 0.2,
    "수입금액_비율": 0.0007
   },
   "status": "시행",
   "article": "제47조의2제1항·제2항·제6항",
   "source": "국세기본법(법률 제21987호, 2026.9.29.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=289999&efYd=20261002",
   "effective": "2026-10-02"
  },
  "local_income_tax_rate": {
   "v": [
    {
     "upto": 14000000,
     "rate": 0.006
    },
    {
     "upto": 50000000,
     "rate": 0.015
    },
    {
     "upto": 88000000,
     "rate": 0.024
    },
    {
     "upto": 150000000,
     "rate": 0.035
    },
    {
     "upto": 300000000,
     "rate": 0.038
    },
    {
     "upto": 500000000,
     "rate": 0.04
    },
    {
     "upto": 1000000000,
     "rate": 0.042
    },
    {
     "upto": null,
     "rate": 0.045
    }
   ],
   "status": "시행",
   "article": "제92조제1항",
   "source": "지방세법(법률 제21308호, 2025.12.31.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=282559&efYd=20260701",
   "effective": "2026-07-01"
  },
  "local_withholding_ratio": {
   "v": 0.1,
   "status": "시행",
   "article": "제103조의13제1항",
   "source": "지방세법(법률 제21308호, 2025.12.31.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=282559&efYd=20260701",
   "effective": "2026-07-01"
  },
  "local_penalty_ratio": {
   "v": 0.1,
   "status": "시행",
   "article": "제99조제1항",
   "source": "지방세법(법률 제21308호, 2025.12.31.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=282559&efYd=20260701",
   "effective": "2026-07-01",
   "note": "지방세기본법 제53조 무신고가산세와 겹치면 큰 금액만 적용"
  },
  "local_tax_credit_ratio": {
   "v": 0.1,
   "status": "시행",
   "article": "제167조의2제1항",
   "source": "지방세특례제한법(법률 제21738호, 2026.6.2.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=286607&efYd=20260602",
   "effective": "2026-06-02",
   "note": "2026.12.31.까지 적용한다는 부기가 있음"
  },
  "freelancer_withholding_rate": {
   "v": {
    "일반": 0.03
   },
   "status": "시행",
   "article": "제129조제1항제3호",
   "source": "소득세법(법률 제21221호, 2025.12.23.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=280405&efYd=20260101",
   "effective": "2026-01-01"
  }
 },
 "2027": {
  "basic_rate": {
   "v": [
    {
     "upto": 14000000,
     "rate": 0.06,
     "base_tax": 0
    },
    {
     "upto": 50000000,
     "rate": 0.15,
     "base_tax": 840000
    },
    {
     "upto": 88000000,
     "rate": 0.24,
     "base_tax": 6240000
    },
    {
     "upto": 150000000,
     "rate": 0.35,
     "base_tax": 15360000
    },
    {
     "upto": 300000000,
     "rate": 0.38,
     "base_tax": 37060000
    },
    {
     "upto": 500000000,
     "rate": 0.4,
     "base_tax": 94060000
    },
    {
     "upto": 1000000000,
     "rate": 0.42,
     "base_tax": 174060000
    },
    {
     "upto": null,
     "rate": 0.45,
     "base_tax": 384060000
    }
   ],
   "status": "확정(시행예정)",
   "article": "제55조제1항",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01",
   "note": "세액 = base_tax + (과세표준 - 직전 구간 상한) × rate"
  },
  "earned_income_deduction": {
   "v": [
    {
     "upto": 5000000,
     "base": 0,
     "rate": 0.7
    },
    {
     "upto": 15000000,
     "base": 3500000,
     "rate": 0.4
    },
    {
     "upto": 45000000,
     "base": 7500000,
     "rate": 0.15
    },
    {
     "upto": 100000000,
     "base": 12000000,
     "rate": 0.05
    },
    {
     "upto": null,
     "base": 14750000,
     "rate": 0.02
    }
   ],
   "status": "확정(시행예정)",
   "article": "제47조제1항",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "earned_income_deduction_cap": {
   "v": 20000000,
   "status": "확정(시행예정)",
   "article": "제47조제1항 단서",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "earned_income_tax_credit": {
   "v": [
    {
     "tax_upto": 1300000,
     "base": 0,
     "rate": 0.55
    },
    {
     "tax_upto": null,
     "base": 715000,
     "rate": 0.3
    }
   ],
   "status": "확정(시행예정)",
   "article": "제59조제1항",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "earned_income_tax_credit_limit": {
   "v": [
    {
     "gross_upto": 33000000,
     "start": 740000,
     "slope": 0,
     "min": 740000
    },
    {
     "gross_upto": 70000000,
     "start": 740000,
     "slope": 0.008,
     "over": 33000000,
     "min": 660000
    },
    {
     "gross_upto": 120000000,
     "start": 660000,
     "slope": 0.5,
     "over": 70000000,
     "min": 500000
    },
    {
     "gross_upto": null,
     "start": 500000,
     "slope": 0.5,
     "over": 120000000,
     "min": 200000
    }
   ],
   "status": "확정(시행예정)",
   "article": "제59조제2항",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01",
   "note": "한도 = max(min, start - (총급여액 - over) × slope)"
  },
  "personal_deduction": {
   "v": 1500000,
   "status": "확정(시행예정)",
   "article": "제50조제1항",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "dependent_income_limit": {
   "v": 3000000,
   "status": "확정(시행예정)",
   "article": "제50조제1항제2호·제3호",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01",
   "note": "부칙 제20조: 시행 전 과세기간은 종전 규정(100만원)을 적용"
  },
  "dependent_wage_only_limit": {
   "v": 7500000,
   "status": "확정(시행예정)",
   "article": "제50조제1항제2호·제3호",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "senior_additional_deduction": {
   "v": 1000000,
   "status": "확정(시행예정)",
   "article": "제51조제1항제1호",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "pension_premium_deduction_ratio": {
   "v": 1,
   "status": "확정(시행예정)",
   "article": "제51조의3제1항",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "special_income_deduction_insurance_ratio": {
   "v": 1,
   "status": "확정(시행예정)",
   "article": "제52조제1항",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01",
   "note": "신청하면 표준세액공제 13만원을 받을 수 없음(제59조의4제9항제1호)"
  },
  "standard_tax_credit": {
   "v": {
    "근로소득자_특별소득공제등_미신청": 130000,
    "근로소득없는_성실사업자": 120000,
    "근로소득없는_그외_종합소득자": 70000
   },
   "status": "확정(시행예정)",
   "article": "제59조의4제9항",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "meal_nontax_monthly": {
   "v": 200000,
   "status": "확정(시행예정)",
   "article": "제12조제3호러목",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "pension_income_deduction": {
   "v": [
    {
     "upto": 3500000,
     "base": 0,
     "rate": 1
    },
    {
     "upto": 7000000,
     "base": 3500000,
     "rate": 0.4
    },
    {
     "upto": 14000000,
     "base": 4900000,
     "rate": 0.2
    },
    {
     "upto": null,
     "base": 6300000,
     "rate": 0.1
    }
   ],
   "status": "확정(시행예정)",
   "article": "제47조의2제1항",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "pension_income_deduction_cap": {
   "v": 9000000,
   "status": "확정(시행예정)",
   "article": "제47조의2제1항 단서",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "private_pension_separate_threshold": {
   "v": 15000000,
   "status": "확정(시행예정)",
   "article": "제14조제3항제9호다목",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01",
   "note": "이연퇴직소득, 의료목적 등 부득이한 인출, 세액공제를 받지 않은 납입액, 일반계좌 배당은 합계에 넣지 않음"
  },
  "private_pension_over_threshold_rate": {
   "v": 0.15,
   "status": "확정(시행예정)",
   "article": "제64조의4제2호가목",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01",
   "note": "종합과세(제1호)와 비교하여 납세자가 선택"
  },
  "private_pension_withholding_by_age": {
   "v": [
    {
     "age_from": 0,
     "age_to": 69,
     "rate": 0.05
    },
    {
     "age_from": 70,
     "age_to": 79,
     "rate": 0.04
    },
    {
     "age_from": 80,
     "age_to": null,
     "rate": 0.03
    }
   ],
   "status": "확정(시행예정)",
   "article": "제129조제1항제5호의2가목",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "private_pension_withholding_lifetime": {
   "v": 0.03,
   "status": "확정(시행예정)",
   "article": "제129조제1항제5호의2다목",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "deferred_retirement_pension_ratio": {
   "v": [
    {
     "actual_year_from": 1,
     "actual_year_to": 10,
     "ratio": 0.7
    },
    {
     "actual_year_from": 11,
     "actual_year_to": 20,
     "ratio": 0.6
    },
    {
     "actual_year_from": 21,
     "actual_year_to": null,
     "ratio": 0.5
    }
   ],
   "status": "확정(시행예정)",
   "article": "제129조제1항제5호의3",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01",
   "note": "연금 실제 수령연차는 시행령 제187조의3제1항에 따라 실제로 받은 과세기간만 누적"
  },
  "pension_withdrawal_limit": {
   "v": "연금계좌 평가액 ÷ (11 - 연금수령연차) × 1.2",
   "status": "확정(시행예정)",
   "article": "제40조의2제3항제3호·제4항",
   "source": "소득세법 시행령(대통령령 제36129호, 2026.2.27.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=283631&efYd=20270101",
   "effective": "2027-01-01",
   "note": "연금수령연차 11년 이상은 적용하지 않음. 2013.3.1. 전 가입 계좌 등은 기산연차 6년차"
  },
  "pension_withdrawal_order": {
   "v": [
    "과세제외금액",
    "이연퇴직소득",
    "세액공제 받은 납입액·운용수익"
   ],
   "status": "확정(시행예정)",
   "article": "제40조의3제1항",
   "source": "소득세법 시행령(대통령령 제36129호, 2026.2.27.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=283631&efYd=20270101",
   "effective": "2027-01-01"
  },
  "public_pension_taxable_base": {
   "v": "과세기간 연금수령액 × 2002.1.1. 이후 납입기간 환산소득 누계액 ÷ 총 납입기간 환산소득 누계액",
   "status": "확정(시행예정)",
   "article": "제40조제1항제1호",
   "source": "소득세법 시행령(대통령령 제36129호, 2026.2.27.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=283631&efYd=20270101",
   "effective": "2027-01-01",
   "note": "확인된 과세제외기여금등은 뺌(제40조제3항)"
  },
  "public_pension_tax_rate": {
   "v": "기본세율(매월 지급 시 연금소득 간이세액표)",
   "status": "확정(시행예정)",
   "article": "제129조제1항제5호·제3항",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "retirement_service_deduction": {
   "v": [
    {
     "years_upto": 5,
     "base": 0,
     "per_year": 1000000,
     "over": 0
    },
    {
     "years_upto": 10,
     "base": 5000000,
     "per_year": 2000000,
     "over": 5
    },
    {
     "years_upto": 20,
     "base": 15000000,
     "per_year": 2500000,
     "over": 10
    },
    {
     "years_upto": null,
     "base": 40000000,
     "per_year": 3000000,
     "over": 20
    }
   ],
   "status": "확정(시행예정)",
   "article": "제48조제1항제1호",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01",
   "note": "1년 미만의 기간은 1년으로 봄"
  },
  "retirement_converted_deduction": {
   "v": [
    {
     "upto": 8000000,
     "base": 0,
     "rate": 1
    },
    {
     "upto": 70000000,
     "base": 8000000,
     "rate": 0.6
    },
    {
     "upto": 100000000,
     "base": 45200000,
     "rate": 0.55
    },
    {
     "upto": 300000000,
     "base": 61700000,
     "rate": 0.45
    },
    {
     "upto": null,
     "base": 151700000,
     "rate": 0.35
    }
   ],
   "status": "확정(시행예정)",
   "article": "제48조제1항제2호",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "retirement_tax_formula": {
   "v": "기본세율 적용액 ÷ 12 × 근속연수",
   "status": "확정(시행예정)",
   "article": "제55조제2항",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "pension_account_credit_rate_high": {
   "v": 0.15,
   "status": "확정(시행예정)",
   "article": "제59조의3제1항",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "pension_account_credit_rate_low": {
   "v": 0.12,
   "status": "확정(시행예정)",
   "article": "제59조의3제1항",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "pension_account_credit_limit_savings": {
   "v": 6000000,
   "status": "확정(시행예정)",
   "article": "제59조의3제1항 단서",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "pension_account_credit_limit_total": {
   "v": 9000000,
   "status": "확정(시행예정)",
   "article": "제59조의3제1항 단서",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "pension_account_credit_rate_youth_retirement": {
   "v": 0.15,
   "status": "확정(시행예정)",
   "article": "제59조의3제1항, 부칙 제10조제1항",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01",
   "note": "비율은 법률로 확정. 청년의 범위는 대통령령 위임이며 2026-12-23 현재 해당 시행령 공포본을 찾지 못함"
  },
  "pension_account_credit_youth_definition": {
   "status": "미확인",
   "article": "제59조의3제1항의 위임",
   "source": "미확인",
   "note": "시행령 개정본이 공포되면 확인 필요"
  },
  "yellow_umbrella_deduction_limit": {
   "v": [
    {
     "business_income_upto": 40000000,
     "limit": 6000000
    },
    {
     "business_income_upto": 60000000,
     "limit": 5000000
    },
    {
     "business_income_upto": 100000000,
     "limit": 4000000
    },
    {
     "business_income_upto": null,
     "limit": 2000000
    }
   ],
   "status": "확정(시행예정)",
   "article": "제86조의3제1항",
   "source": "조세특례제한법(법률 제22152호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292831&efYd=20270101",
   "effective": "2027-01-01",
   "note": "부동산임대업 소득금액 비율만큼 줄어듦"
  },
  "no_bookkeeping_penalty_rate": {
   "v": 0.2,
   "status": "확정(시행예정)",
   "article": "제81조의5",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01"
  },
  "no_bookkeeping_penalty_exempt_revenue": {
   "v": 48000000,
   "status": "확정(시행예정)",
   "article": "제147조제1항·제132조제4항",
   "source": "소득세법 시행령(대통령령 제36129호, 2026.2.27.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=283631&efYd=20270101",
   "effective": "2027-01-01",
   "note": "해당 과세기간 신규 개업자와 법 제73조제1항제4호 적용자도 제외"
  },
  "nonfiling_penalty_double_entry": {
   "v": {
    "무신고납부세액_비율": 0.2,
    "수입금액_비율": 0.0007
   },
   "status": "확정(시행예정)",
   "article": "제47조의2제1항·제2항·제6항",
   "source": "국세기본법(법률 제22143호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292967&efYd=20270101",
   "effective": "2027-01-01"
  },
  "local_income_tax_rate": {
   "v": [
    {
     "upto": 14000000,
     "rate": 0.006
    },
    {
     "upto": 50000000,
     "rate": 0.015
    },
    {
     "upto": 88000000,
     "rate": 0.024
    },
    {
     "upto": 150000000,
     "rate": 0.035
    },
    {
     "upto": 300000000,
     "rate": 0.038
    },
    {
     "upto": 500000000,
     "rate": 0.04
    },
    {
     "upto": 1000000000,
     "rate": 0.042
    },
    {
     "upto": null,
     "rate": 0.045
    }
   ],
   "status": "확정(시행예정)",
   "article": "제92조제1항",
   "source": "지방세법(법률 제21308호, 2025.12.31.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=282559&efYd=20270101",
   "effective": "2027-01-01"
  },
  "local_withholding_ratio": {
   "v": 0.1,
   "status": "확정(시행예정)",
   "article": "제103조의13제1항",
   "source": "지방세법(법률 제21308호, 2025.12.31.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=282559&efYd=20270101",
   "effective": "2027-01-01"
  },
  "local_penalty_ratio": {
   "v": 0.1,
   "status": "확정(시행예정)",
   "article": "제99조제1항",
   "source": "지방세법(법률 제21308호, 2025.12.31.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=282559&efYd=20270101",
   "effective": "2027-01-01",
   "note": "지방세기본법 제53조 무신고가산세와 겹치면 큰 금액만 적용"
  },
  "local_tax_credit_ratio": {
   "status": "미확인",
   "article": "제167조의2제1항",
   "source": "지방세특례제한법(법률 제22158호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292911&efYd=20270101",
   "effective": "2027-01-01",
   "note": "시행예정본에도 2026.12.31.까지 적용한다고 되어 있음. 연장 법률 공포본을 찾지 못함"
  },
  "freelancer_withholding_rate": {
   "v": {
    "일반": 0.02,
    "의료보건용역": 0.03,
    "보험모집인": 0.03,
    "방문판매원등": 0.03,
    "음료품배달원": 0.03,
    "외국인직업운동가": 0.2
   },
   "status": "확정(시행예정)",
   "article": "제129조제1항제3호, 부칙 제16조",
   "source": "소득세법(법률 제22151호, 2026.12.22.) https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=292829&efYd=20270101",
   "effective": "2027-01-01",
   "note": "2027.1.1. 이후 지급분부터 적용"
  }
 }
};
