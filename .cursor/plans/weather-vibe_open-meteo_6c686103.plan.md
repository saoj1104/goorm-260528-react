---
name: Weather-Vibe Open-Meteo
overview: 빈 워크스페이스에 Vite + React + TypeScript + Tailwind 기반 Weather-Vibe 앱을 처음부터 구축합니다. Open-Meteo Geocoding + Forecast API를 연동하고, 날씨 상태별 동적 테마·5일 예보·검색·C/F 토글을 구현합니다.
todos:
  - id: scaffold
    content: Vite React-TS + Tailwind CSS 프로젝트 스캐폴딩 및 기본 설정
    status: completed
  - id: types-utils
    content: types/weather.ts, weatherCode.ts, formatTemp.ts 작성
    status: completed
  - id: ui-components
    content: WeatherCard, ForecastGrid/Item, SearchBar, UnitToggle, WeatherBackground 정적 UI
    status: completed
  - id: api-hook
    content: src/api/weather.ts + useWeather 훅으로 Open-Meteo 연동
    status: completed
  - id: context-state
    content: WeatherContext + 검색/단위 토글 상태 결합
    status: completed
  - id: animations
    content: 날씨 조건별 동적 그라데이션 및 Rain/Snow CSS 애니메이션
    status: completed
  - id: vercel-deploy
    content: api/weather.ts 서버리스 프록시, vercel.json, 빌드 및 배포
    status: completed
isProject: false
---

# Weather-Vibe (Open-Meteo) 구현 계획

## API 선택 확정

**Open-Meteo** ([open-meteo.com](https://open-meteo.com/)) 사용 — API 키 불필요, CC BY 4.0 라이선스.

| 역할 | 엔드포인트 |
|------|-----------|
| 도시 검색 | `GET https://geocoding-api.open-meteo.com/v1/search?name={city}&count=1&language=ko` |
| 날씨 예보 | `GET https://api.open-meteo.com/v1/forecast?latitude=&longitude=&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto` |

Open-Meteo는 **일별(daily) 예보를 네이티브 제공**하므로, 기획서의 OpenWeatherMap용 `transformData.ts`(3시간→일별 변환)는 **WMO weather_code → condition/icon 매핑** 유틸로 대체합니다.

### 프록시 전략

- **로컬 개발:** 클라이언트에서 Open-Meteo 직접 호출 (CORS 허용됨, 키 불필요)
- **Vercel 배포(Phase 4):** [`api/weather.ts`](api/weather.ts) 서버리스 프록시 추가 — API 키는 없지만, 배포 환경 일관성·향후 rate-limit 대비용으로 기획서 구조 유지
- `.env.local`은 Open-Meteo 기준 **필수 아님** (OpenWeatherMap 전환 시에만 `OPENWEATHER_API_KEY` 추가)

```mermaid
flowchart LR
  Client[Vite_React_Client]
  Proxy[Vercel_api_weather]
  Geo[OpenMeteo_Geocoding]
  Forecast[OpenMeteo_Forecast]

  Client -->|"dev: direct / prod: proxy"| Proxy
  Proxy --> Geo
  Proxy --> Forecast
  Client -.->|"dev fallback"| Geo
  Client -.->|"dev fallback"| Forecast
```

---

## Phase 0 — 프로젝트 스캐폴딩

워크스페이스가 비어 있으므로 아래 순서로 초기화:

```bash
npm create vite@latest . -- --template react-ts
npm install
npm install -D tailwindcss @tailwindcss/vite
```

- [`vite.config.ts`](vite.config.ts): `@tailwindcss/vite` 플러그인 등록
- [`src/index.css`](src/index.css): `@import "tailwindcss"`
- 기본 Vite 보일러플레이트 정리 ([`src/App.tsx`](src/App.tsx) → WeatherDashboard 연결)

---

## Phase 1 — 정적 UI (Tailwind)

기획서 디렉토리 구조대로 컴포넌트 뼈대 작성:

```
src/
├── api/weather.ts
├── components/
│   ├── WeatherCard.tsx      # 현재 날씨 (온도, 습도, 풍속, 상태)
│   ├── ForecastGrid.tsx     # 5일 그리드 컨테이너
│   ├── ForecastItem.tsx     # 요일별 카드
│   ├── SearchBar.tsx        # 도시 검색
│   ├── UnitToggle.tsx       # °C / °F
│   └── WeatherBackground.tsx # 날씨별 그라데이션 + Rain/Snow 애니메이션
├── pages/WeatherDashboard.tsx
├── hooks/useWeather.ts
├── context/WeatherContext.tsx
├── types/weather.ts
└── utils/
    ├── weatherCode.ts       # WMO code → condition, icon, theme key
    └── formatTemp.ts        # C/F 변환
```

**UI 레이아웃 ([`pages/WeatherDashboard.tsx`](src/pages/WeatherDashboard.tsx)):**
- 상단: SearchBar + UnitToggle
- 중앙: WeatherCard (현재 날씨)
- 하단: ForecastGrid (5열 → 모바일 1~2열 반응형)
- 전체 배경: WeatherBackground가 `currentCondition`에 따라 클래스/애니메이션 바인딩

**동적 테마 매핑 (`utils/weatherCode.ts`):**

| condition | 배경 톤 | 애니메이션 |
|-----------|---------|-----------|
| Clear | gold/orange gradient | subtle sun glow |
| Clouds | gray-blue gradient | floating clouds |
| Rain | deep blue gradient | rain drops (CSS) |
| Snow | cool white-blue | snowflakes (CSS) |
| 기타 | neutral purple-gray | none |

---

## Phase 2 — 타입 & API & 훅

### [`src/types/weather.ts`](src/types/weather.ts)

기획서 인터페이스 유지 + Open-Meteo 응답용 내부 타입 추가:

```typescript
export interface DailyForecast {
  date: string;
  dayOfWeek: string;
  tempMax: number;
  tempMin: number;
  condition: string;
  icon: string;
}

export interface WeatherData {
  city: string;
  currentTemp: number;
  humidity: number;
  windSpeed: number;
  currentCondition: string;
  forecast: DailyForecast[];
}
```

### [`src/api/weather.ts`](src/api/weather.ts)

- `searchCity(city: string)` → geocoding API → `{ name, latitude, longitude }`
- `fetchWeather(lat, lon)` → forecast API → raw JSON
- `fetchWeatherByCity(city)` → 위 두 함수 조합
- 프로덕션: `/api/weather?city=Seoul` 호출, 개발: Open-Meteo 직접 호출 (`import.meta.env.PROD` 분기)

### [`api/weather.ts`](api/weather.ts) (Vercel Serverless)

```typescript
// GET /api/weather?city=Seoul
// 1) geocoding → 2) forecast → 3) normalize → JSON 반환
```

[`vercel.json`](vercel.json)에 `api/` 함수 라우팅 설정.

### [`src/hooks/useWeather.ts`](src/hooks/useWeather.ts)

- `city`, `unit` (Context에서 수신) 기반 fetch
- `loading`, `error`, `data: WeatherData | null` 반환
- city 변경 시 debounce 없이 즉시 refetch (검색 submit 기준)

### [`src/utils/weatherCode.ts`](src/utils/weatherCode.ts)

Open-Meteo WMO code (0~99) → `{ condition, icon, themeKey }` 매핑. 예: `0=Clear`, `61~67=Rain`, `71~77=Snow`, `1~3=Clouds`.

---

## Phase 3 — 상태 결합 & 애니메이션

### [`src/context/WeatherContext.tsx`](src/context/WeatherContext.tsx)

```typescript
interface WeatherContextValue {
  city: string;           // default: "Seoul"
  setCity: (c: string) => void;
  unit: 'C' | 'F';
  toggleUnit: () => void;
}
```

[`main.tsx`](src/main.tsx)에서 `WeatherProvider`로 앱 래핑.

### 기능 연결

- **SearchBar:** submit 시 `setCity` → `useWeather` refetch
- **UnitToggle:** `toggleUnit` → WeatherCard·ForecastItem에서 `formatTemp(value, unit)` 적용
- **WeatherBackground:** `data.currentCondition` → gradient class + Rain/Snow CSS keyframes
- **로딩/에러:** skeleton 카드 + "도시를 찾을 수 없습니다" 메시지

---

## Phase 4 — Vercel 배포

1. `npm run build` 로컬 검증
2. GitHub repo 연결 → Vercel import
3. 환경변수: Open-Meteo 기준 **없음** (README에 attribution 명시)
4. `vercel deploy` 또는 Git push auto-deploy

**README 포함 사항:**
- Open-Meteo 데이터 출처 attribution ([CC BY 4.0](https://open-meteo.com/))
- 로컬 실행: `npm run dev`
- 기본 도시: Seoul

---

## 구현 순서 (권장)

1. Vite + Tailwind 스캐폴딩
2. `types`, `weatherCode`, `formatTemp` 유틸
3. 정적 UI 컴포넌트 (mock 데이터로)
4. `api/weather.ts` + `useWeather` 연동
5. Context + SearchBar + UnitToggle 결합
6. WeatherBackground 애니메이션
7. Vercel serverless 프록시 + 배포

---

## OpenWeatherMap 대비 변경 요약

| 기획서 항목 | Open-Meteo 적용 |
|------------|----------------|
| 5 Day / 3 Hour API | daily forecast API (5일 직접 제공) |
| `transformData.ts` (3h→daily) | `weatherCode.ts` (WMO 매핑) |
| `OPENWEATHER_API_KEY` | 불필요 |
| icon code (OpenWeather) | WMO code 기반 이모지/SVG 아이콘 |
| humidity, wind | `current` 파라미터로 포함 |
