# 무료 계산기 모음 (dkw-kr.github.io)

회원가입 없이 브라우저에서 바로 쓰는 무료 계산기 6종을 GitHub Pages로 제공합니다.
모든 페이지는 단일 HTML 파일이며, 입력값은 서버로 전송되지 않고 브라우저(localStorage)에만 저장됩니다.

## 페이지 구성

| 경로 | 계산기 | 카테고리 |
| --- | --- | --- |
| `/` | 무료 계산기 모음 (허브) | 전체 |
| `/isa-dividend-calc/` | ISA vs 일반계좌 배당·절세 시뮬레이터 | 연금·은퇴 |
| `/retirement-paycheck/` | 은퇴 후 내 월급 계산기 · 노후 등급 시뮬레이터 | 연금·은퇴 |
| `/tax-nhis-calculator/` | 실전 세금·건보료 계산기 (4종) | 세금·4대보험 |
| `/biz-tax-jar/` | 사업자 세금통장 시뮬레이터 | 세금·4대보험 |
| `/employer-labor-cost-2026/` | 2026 사장님 총인건비·노무 리스크 키트 | 세금·4대보험 |
| `/fire-debt-simulator/` | FIRE & Debt-Free Simulator (English) | 글로벌 |

## 광고 슬롯 활성화 방법

현재 광고 자리는 **점선 자리 표시(`data-ad-slot="..."`)** 만 있고 실제 광고 스크립트는 넣지 않았습니다.
아래 순서대로 코드를 붙여넣으면 바로 광고가 게재됩니다.

### 1) Google AdSense

1. AdSense 승인 후 발급받은 게시자 ID(`ca-pub-XXXXXXXXXXXXXXXX`)를 확인합니다.
2. `ads.txt` 파일 끝의 주석 표시를 지우고 `pub-XXXXXXXXXXXXXXXX` 를 실제 게시자 ID로 바꿔 저장합니다.
3. 광고를 넣을 페이지의 HTML 주석 `[광고 슬롯: ...]` 위치에서, `<div class="hub-ad" ...>` (허브는 `<div class="ad-slot" ...>`) 안에 아래 코드를 붙여넣습니다.

   ```html
   <ins class="adsbygoogle" style="display:block"
        data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
        data-ad-slot="0000000000"
        data-ad-format="auto"
        data-full-width-responsive="true"></ins>
   <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
   ```

4. 페이지 `<head>`에 AdSense 로더를 한 번 추가합니다.

   ```html
   <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXXXXXXXXXXXXX" crossorigin="anonymous"></script>
   ```

광고 슬롯 위치:

| 페이지 | 슬롯 이름 | 비고 |
| --- | --- | --- |
| 허브 `/` | `hub-top`, `hub-mid`, `hub-footer` | 상단·중단·하단 3곳 |
| 모든 계산기 페이지 | `footer-banner` | 페이지 하단 1곳 |

### 2) Kakao AdFit

1. 카카오 AdFit 매체 관리에서 사이트(`dkw-kr.github.io`)와 광고 단위를 등록합니다.
2. 발급된 단위 코드를 같은 자리 표시 영역에 붙여넣습니다.

   ```html
   <ins class="kakao_ad_area" style="display:none;" data-ad-unit="DAN-XXXXXXXX" data-ad-width="320" data-ad-height="100"></ins>
   <script async src="//t1.daumcdn.net/kas/static/ba.min.js"></script>
   ```

3. AdFit은 `ads.txt` 등록이 필요하지 않습니다.

### 3) 광고를 숨기거나 잠시 끄고 싶을 때

- 자리 표시만 숨기기: 해당 페이지 `<style>` 에 `.hub-ad,.ad-slot{display:none!important}` 한 줄을 추가합니다.
- 완전히 제거: `[광고 슬롯: ...]` 주석 블록을 통째로 삭제하면 됩니다.

> 주의: 실제 광고 코드를 넣기 전에는 `ca-pub-...` 예시값 외의 가짜 스크립트를 추가하지 마세요.
> 금융·세금 계산기는 참고용 도구이며, 각 페이지 하단의 면책 고지 문구를 유지해야 합니다.

## 로컬 미리보기

```bash
cd DKW-KR.github.io
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000/ 접속
```

## 배포

`main` 브랜치에 커밋·푸시하면 GitHub Pages가 자동으로 빌드합니다(보통 30초~90초 소요).
배포 후 다음 주소로 상태를 확인할 수 있습니다.

- <https://dkw-kr.github.io/>
- <https://dkw-kr.github.io/sitemap.xml>
- <https://dkw-kr.github.io/robots.txt>
- <https://dkw-kr.github.io/ads.txt>
