import type { VercelRequest, VercelResponse } from '@vercel/node';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

interface GeocodingResponse {
  results?: Array<{
    name: string;
    latitude: number;
    longitude: number;
    country: string;
  }>;
}

interface OpenMeteoForecastResponse {
  current: {
    temperature_2m: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    weather_code: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
}

function getWeatherCodeInfo(code: number) {
  if (code === 0) return { condition: 'Clear', icon: '☀️', theme: 'Clear' };
  if (code === 1) return { condition: 'Mainly Clear', icon: '🌤️', theme: 'Clear' };
  if (code === 2) return { condition: 'Partly Cloudy', icon: '⛅', theme: 'Clouds' };
  if (code === 3) return { condition: 'Clouds', icon: '☁️', theme: 'Clouds' };
  if (code === 45 || code === 48) return { condition: 'Fog', icon: '🌫️', theme: 'Clouds' };
  if (code >= 51 && code <= 57) return { condition: 'Drizzle', icon: '🌦️', theme: 'Rain' };
  if (code >= 61 && code <= 67) return { condition: 'Rain', icon: '🌧️', theme: 'Rain' };
  if (code >= 71 && code <= 77) return { condition: 'Snow', icon: '❄️', theme: 'Snow' };
  if (code >= 80 && code <= 82) return { condition: 'Rain Showers', icon: '🌧️', theme: 'Rain' };
  if (code >= 85 && code <= 86) return { condition: 'Snow Showers', icon: '🌨️', theme: 'Snow' };
  if (code >= 95 && code <= 99) return { condition: 'Thunderstorm', icon: '⛈️', theme: 'Rain' };
  return { condition: 'Unknown', icon: '🌡️', theme: 'Default' };
}

function getDayOfWeek(dateStr: string) {
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  return days[new Date(`${dateStr}T00:00:00`).getDay()];
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const city = typeof req.query.city === 'string' ? req.query.city.trim() : '';
  if (!city) {
    return res.status(400).json({ error: 'city query parameter is required' });
  }

  try {
    const geoParams = new URLSearchParams({
      name: city,
      count: '1',
      language: 'ko',
      format: 'json',
    });

    const geoResponse = await fetch(`${GEOCODING_URL}?${geoParams}`);
    if (!geoResponse.ok) {
      return res.status(502).json({ error: '도시 검색에 실패했습니다.' });
    }

    const geoData: GeocodingResponse = await geoResponse.json();
    const location = geoData.results?.[0];
    if (!location) {
      return res.status(404).json({ error: `"${city}" 도시를 찾을 수 없습니다.` });
    }

    const forecastParams = new URLSearchParams({
      latitude: String(location.latitude),
      longitude: String(location.longitude),
      current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min',
      forecast_days: '5',
      timezone: 'auto',
    });

    const forecastResponse = await fetch(`${FORECAST_URL}?${forecastParams}`);
    if (!forecastResponse.ok) {
      return res.status(502).json({ error: '날씨 정보를 불러오지 못했습니다.' });
    }

    const raw: OpenMeteoForecastResponse = await forecastResponse.json();
    const currentInfo = getWeatherCodeInfo(raw.current.weather_code);

    const data = {
      city: `${location.name}, ${location.country}`,
      currentTemp: raw.current.temperature_2m,
      humidity: raw.current.relative_humidity_2m,
      windSpeed: raw.current.wind_speed_10m,
      currentCondition: currentInfo.condition,
      currentIcon: currentInfo.icon,
      forecast: raw.daily.time.map((date, index) => {
        const info = getWeatherCodeInfo(raw.daily.weather_code[index]);
        return {
          date,
          dayOfWeek: getDayOfWeek(date),
          tempMax: raw.daily.temperature_2m_max[index],
          tempMin: raw.daily.temperature_2m_min[index],
          condition: info.condition,
          icon: info.icon,
        };
      }),
    };

    return res.status(200).json(data);
  } catch {
    return res.status(500).json({ error: '서버 오류가 발생했습니다.' });
  }
}
