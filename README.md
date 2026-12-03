# SENS I Smart Sensor Finder

**SENS I(센스아이)** 브랜드의 산업용 센서 1차 후보 선별용 모바일 우선 단일 페이지 정적 웹 애플리케이션입니다.  
등록된 **Sensys** 카탈로그(9종 PDF, 9장 제품 사진, 17개 모델/출력형 레코드)를 로컬 자산으로 사용하여 압력·온도·진공·레벨 센서의 1차 후보를 선별하고, 사양 비교 및 원문 PDF 확인 기능을 제공합니다.

> **주의 (권리 및 면책 안내)**
> - 본 앱은 **정적 프론트엔드 전용**이며 로그인, 결제, DB, 외부 API, 생성형 AI, 개인정보 입력 및 서버 전송 기능을 포함하지 않습니다.
> - 제조사(**Sensys**)와 운영 브랜드(**SENS I**)는 명확히 구분되며, 제조사 카탈로그의 연락처를 SENS I 문의 연락처로 사용하지 않습니다.
> - 공개 배포 전 `public/images/` 및 `public/catalogs/` 내 제조사 사진·PDF 자산의 사용 허락 여부를 반드시 확인하세요.
> - 추천 결과는 등록된 카탈로그를 기준으로 한 **1차 후보**이며, 실제 적용 및 발주 전 정격·접액 재질·인증·포트·배선 등 기술 검토가 필요합니다.

---

## 주요 기능

1. **제품 종류 선택 (모바일 2×2 / PC 4열)**
   - **압력**: 게이지압 / 절대압 / 연성압 / 차압 선택
   - **온도**: 고정 설치형 TSG 3종(`TSG**A/B/C`) 및 휴대용 표시 전용 `TBH` (대표 이미지 `images/tsg-k.png`)
   - **진공**: 게이지 음압 / 절대압 / 차압 구분 및 전용 고진공 제품 미등록 안내
   - **레벨**: 압력식 접촉형(`PLF`/`PLS`/`PLK`) 전용, 명시 정격 `mH2O` 기준 비교

2. **맞춤형 센서 찾기 (구조화된 카탈로그 규칙 기반 1차 선별)**
   - `src/data/products.json`은 원문 사양 표시용으로 보존하고, 실제 판정은 `src/data/sensorRules.ts` 및 `src/utils/sensorMatcher.ts`의 구조화된 규칙으로 수행합니다.
   - 측정 범위 필수 입력 및 `min < max` 검증, 음압(음수) 허용, 입력 변경 시 결과 자동 초기화.
   - `Pa / kPa / MPa / bar` 및 `℃ / ℉ (℃=(℉-32)×5/9)`의 명확한 단위만 정규화하며 압력 기준을 혼용하지 않습니다.
   - 정밀도의 `%FS`, `RSS`, `±1digit`, 조정 범위 반비례 각주 및 고압부 접액 재질 변경(`>35MPa`), 방폭 인증 유효성, 액체 밀도·탱크 압력 미확인 안내 등을 생략하지 않고 표시합니다.

3. **제품 사양 비교 (2~3개 후보)**
   - 선별된 후보 중 2~3개를 체크하여 원문 범위, 정밀도, 출력, 온도, 재질, 옵션/각주, 출처를 한눈에 비교합니다.
   - 모바일 화면에서는 비교표 컨테이너 내부만 좌우 스크롤(`overflow-x-auto`)되도록 설계되었습니다.

4. **원문 PDF 보기 & 기술 상담/견적 문의**
   - 각 결과 카드 및 비교표에서 로컬 카탈로그 PDF를 바로 열람/다운로드할 수 있습니다.
   - SENS I 문의 연락처는 `src/config/contact.ts`에서 관리하며, 미등록 상태에서는 `"기술 상담 및 견적 문의 정보를 준비 중입니다."` 안내를 표시합니다.

---

## 프로젝트 구조

```text
├── public/
│   ├── images/          # 카탈로그 제품 사진 9종 (dpi-k.png, tsg-k.png 등)
│   └── catalogs/        # 카탈로그 원문 PDF 9종 (dpi-k.pdf, tsg-k.pdf 등)
├── src/
│   ├── config/
│   │   └── contact.ts   # SENS I 문의 연락처 설정 (미입력 시 준비 중 안내)
│   ├── data/
│   │   ├── products.json   # 17개 모델/출력형 카탈로그 원문 요약 데이터
│   │   └── sensorRules.ts  # 출처 페이지 및 세부 조건이 구조화된 규칙 정의
│   ├── utils/
│   │   └── sensorMatcher.ts # 1차 후보 선별 및 검증 로직
│   ├── types/
│   │   └── sensor.ts       # TypeScript 타입 정의
│   ├── components/
│   │   ├── CategorySelector.tsx
│   │   ├── SensorFinderForm.tsx
│   │   ├── CandidateCard.tsx
│   │   ├── ComparisonSection.tsx
│   │   ├── InquiryModal.tsx
│   │   └── PdfPreviewModal.tsx
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── package.json
└── vite.config.ts
```

---

## 로컬 실행 및 빌드

```bash
# 의존성 설치
npm install

# 개발 서버 실행 (http://localhost:3000)
npm run dev

# 타입 검사
npm run lint

# 프로덕션 정적 빌드 (dist/ 생성)
npm run build

# 빌드 결과 미리보기
npm run preview
```

---

## GitHub 소스 관리 및 Vercel 배포

1. **GitHub 저장소 업로드**
   ```bash
   git init
   git add .
   git commit -m "feat: SENS I Smart Sensor Finder 초기 구현"
   git branch -M main
   git remote add origin <YOUR_GITHUB_REPO_URL>
   git push -u origin main
   ```

2. **Vercel 배포 및 OpenGraph(OG) 소셜 공유 카드**
   - Vercel 대시보드에서 GitHub 저장소를 연결합니다.
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - `index.html`에 OpenGraph(`og:title`, `og:description`, `og:image`, `og:url`, `og:locale`), Twitter Card(`summary_large_image`), `canonical`, Schema.org JSON-LD(`WebApplication`)가 포함되어 있으며 대표 공유 이미지는 `public/og-image.jpg`(1376×768)를 사용합니다.
   - Vercel 빌드 시 `VERCEL_PROJECT_PRODUCTION_URL` / `VERCEL_URL`을 자동으로 감지해 절대 URL의 `og:image` 및 `og:url`을 생성합니다.

---

## 완료 테스트 시나리오 체크리스트

- ① 압력 선택 → 게이지/절대/연성/차압 기준 입력
- ② 비부식성 가스 `±100Pa` 차압 → `DPI`/`DPO` 후보 및 `±0.5%FS ±1digit (<±1kPa)`·조정비율 각주 표시
- ③ 부식성 액체 → `DPI`/`DPO` 제외, `SCA` 조건부 후보(약품·오링 적합성 확인 안내)
- ④ 게이지 `120MPa` + `4~20mA(2W)` → `PHPH`(최대 100MPa) 제외
- ⑤ 게이지 `120MPa` + 정확도 `0.25%FS` → `PXA 0.5%FS`형 제외
- ⑥ 레벨 `10 mH2O` → `PLF`/`PLS`/`PLK` 후보 및 액체 밀도·탱크 압력 확인 안내 표시
- ⑦ 온도 선택 → `TSG**A/B/C` 및 `TBH` 전용 조건 입력 및 후보 선별
  - `0~100℃` + `4~20mA(2W)` → `TSG**A`만 후보
  - `RS485` 요구 → `TSG**C`만 후보
  - `2채널 릴레이` 요구 → `TSG**B`만 후보
  - `휴대용` + `배터리(AAA)` + `표시 전용(출력 없음)` + `0~200℃` → `TBH` 후보 (포함 정격 목록 표시)
  - `450℃` 측정 → 전체 제외
  - 주위 온도 `60℃` → `TBH` 제외
  - `4~20mA(2W)` + `RS485` 동시 요구 → 등록 제품 없음
- ⑧ 범위 역전(`min >= max`) → 입력 오류 안내
- ⑨ 후보 2~3개 선택 → 제품 사양 비교표 표시
- ⑩ 문의 연락처 미등록 → `"기술 상담 및 견적 문의 정보를 준비 중입니다."` 표시
- ⑪ 360px / 390px 모바일 화면 → 잘림 및 페이지 가로 넘침 없음
- ⑫ `npm run build` 성공
