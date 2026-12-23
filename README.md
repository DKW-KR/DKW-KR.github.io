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

### 무료 웹게임 (2026-12-23 추가)

| 경로 | 게임 | 비고 |
| --- | --- | --- |
| `/games/` | 게임 허브 (게임 3종 카드·사용 방법) | 허브 `/`에 「🎮 게임」 섹션·상단/푸터 링크 추가 |
| `/games/arrow-escape/` | Arrow Out · 길 터주기 퍼즐 | 단일 HTML, 외부 의존성 0 |
| `/games/invest-survival/` | 1분 투자 서바이벌 · 100만 원 → 1억 | 단일 HTML, 가상 시뮬레이션 |
| `/games/coin-merge/` | Coin Merge — Money Drop: 동전 합치기 퍼즐 | 단일 HTML |

- 게임 페이지는 단일 HTML 원본(`downloads/games/*/index.html`)에 사이트 메타(캐노니컬·OG·AdSense)와 「← 게임 목록」 고정 오버레이 링크만 덧붙인 것입니다. 게임 코드 로직은 수정하지 않았습니다.
- 허브 썸네일: `games/img/*.jpg` (800×500, 390×844 화면 캡처 기반 합성).
- 게임 페이지의 AdSense 슬롯은 없습니다(전체 화면 게임 레이아웃 유지). 게임 내 광고 버튼은 현재 테스트 모달로 동작합니다.

## 광고 슬롯 활성화 방법

현재 광고 자리는 **점선 자리 표시(`data-ad-slot="..."`)** 만 있고 실제 광고 스크립트는 넣지 않았습니다.
아래 순서대로 코드를 붙여넣으면 바로 광고가 게재됩니다.

### 1) Google AdSense

> **현재 상태 (2026-12-23)**: AdSense 계정 `simon199990@gmail.com` 생성 완료 · 게시자 ID **`ca-pub-3003678218319977`**.
> - 모든 페이지 `<head>`에 `google-adsense-account` 메타 태그와 AdSense 로더 스크립트가 이미 들어 있습니다.
> - `ads.txt`에 `google.com, pub-3003678218319977, DIRECT, f08c47fec0942fa0` 줄이 이미 들어 있습니다.
> - 사이트 검토·승인 후, AdSense에서 만든 광고 단위 ID(`data-ad-slot`)만 아래 자리에 넣으면 됩니다.

1. AdSense 승인 후 발급받은 게시자 ID(`ca-pub-3003678218319977`)를 확인합니다.
2. `ads.txt`는 이미 실제 게시자 ID로 설정되어 있습니다(주석 줄 제외하고 한 줄).
3. 광고를 넣을 페이지의 HTML 주석 `[광고 슬롯: ...]` 위치에서, `<div class="hub-ad" ...>` (허브는 `<div class="ad-slot" ...>`) 안에 아래 코드를 붙여넣습니다. (`data-ad-client="ca-pub-3003678218319977"`, `data-ad-slot`은 AdSense에서 만든 광고 단위 ID)

   ```html
   <ins class="adsbygoogle" style="display:block"
        data-ad-client="ca-pub-XXXXXXXXXXXXXXXX"
        data-ad-slot="0000000000"
        data-ad-format="auto"
        data-full-width-responsive="true"></ins>
   <script>(adsbygoogle = window.adsbygoogle || []).push({});</script>
   ```

4. 페이지 `<head>`의 AdSense 로더는 이미 모든 페이지에 들어 있습니다.

   ```html
   <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3003678218319977" crossorigin="anonymous"></script>
   ```

광고 슬롯 위치:

| 페이지 | 슬롯 이름 | 비고 |
| --- | --- | --- |
| 허브 `/` | `hub-top`, `hub-mid`, `hub-footer` | 상단·중단·하단 3곳 |
| 게임 허브 `/games/` | `games-top`, `games-footer` | 상단·하단 2곳 |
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

> 주의: 실제 광고 단위 코드(`data-ad-slot`)를 넣기 전에는 예시(`0000000000`) 외의 가짜 광고 코드를 추가하지 마세요.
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
