import type {
  DailyForecast,
  GeocodingResult,
  OpenMeteoForecastResponse,
  WeatherData,
} from '../types/weather';
import { getDayOfWeek, getWeatherCodeInfo } from '../utils/weatherCode';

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

export async function searchCity(city: string): Promise<GeocodingResult> {
  const params = new URLSearchParams({
    name: city,
    count: '1',
    language: 'ko',
    format: 'json',
  });

  const response = await fetch(`${GEOCODING_URL}?${params}`);
  if (!response.ok) {
    throw new Error('도시 검색에 실패했습니다.');
  }

  const data: GeocodingResponse = await response.json();
  const result = data.results?.[0];
  if (!result) {
    throw new Error(`"${city}" 도시를 찾을 수 없습니다.`);
  }

  return {
    name: result.name,
    latitude: result.latitude,
    longitude: result.longitude,
    country: result.country,
  };
}

export async function fetchWeather(
  latitude: number,
  longitude: number,
): Promise<OpenMeteoForecastResponse> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    forecast_days: '5',
    timezone: 'auto',
  });

  const response = await fetch(`${FORECAST_URL}?${params}`);
  if (!response.ok) {
    throw new Error('날씨 정보를 불러오지 못했습니다.');
  }

  return response.json();
}

export function normalizeWeatherData(
  city: GeocodingResult,
  raw: OpenMeteoForecastResponse,
): WeatherData {
  const currentInfo = getWeatherCodeInfo(raw.current.weather_code);

  const forecast: DailyForecast[] = raw.daily.time.map((date, index) => {
    const info = getWeatherCodeInfo(raw.daily.weather_code[index]);
    return {
      date,
      dayOfWeek: getDayOfWeek(date),
      tempMax: raw.daily.temperature_2m_max[index],
      tempMin: raw.daily.temperature_2m_min[index],
      condition: info.condition,
      icon: info.icon,
    };
  });

  return {
    city: `${city.name}, ${city.country}`,
    currentTemp: raw.current.temperature_2m,
    humidity: raw.current.relative_humidity_2m,
    windSpeed: raw.current.wind_speed_10m,
    currentCondition: currentInfo.condition,
    currentIcon: currentInfo.icon,
    forecast,
  };
}

export async function fetchWeatherByCity(city: string): Promise<WeatherData> {
  if (import.meta.env.PROD) {
    const params = new URLSearchParams({ city });
    const response = await fetch(`/api/weather?${params}`);
    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: '날씨 정보를 불러오지 못했습니다.' }));
      throw new Error(error.error ?? '날씨 정보를 불러오지 못했습니다.');
    }
    return response.json();
  }

  const location = await searchCity(city);
  const raw = await fetchWeather(location.latitude, location.longitude);
  return normalizeWeatherData(location, raw);
}
