# Weather-Vibe

Open-Meteo API 기반 한 주간 날씨 예보 웹앱입니다.

## 기술 스택

- Vite + React 18+ (TypeScript)
- Tailwind CSS v4
- React Context API
- Open-Meteo Geocoding & Forecast API

## 시작하기

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:5173` 접속

## 기능

- 도시 검색 (기본값: Seoul)
- 현재 날씨 (온도, 습도, 풍속)
- 5일 일별 예보
- 섭씨/화씨 단위 전환
- 날씨 상태별 동적 배경 테마 및 애니메이션

## API

- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api)
- [Open-Meteo Forecast API](https://open-meteo.com/en/docs)

로컬 개발 시 Open-Meteo API를 직접 호출합니다.  
Vercel 배포 시 `/api/weather` 서버리스 프록시를 통해 동일한 데이터를 제공합니다.

## 배포 (Vercel)

```bash
npm run build
vercel deploy
```

Open-Meteo API 키는 필요하지 않습니다.

## 데이터 출처

Weather data by [Open-Meteo](https://open-meteo.com/) (CC BY 4.0)
