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
  currentIcon: string;
  forecast: DailyForecast[];
}

export type WeatherTheme = 'Clear' | 'Clouds' | 'Rain' | 'Snow' | 'Default';

export interface WeatherCodeInfo {
  condition: string;
  icon: string;
  theme: WeatherTheme;
}

export interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
  country: string;
}

export interface OpenMeteoForecastResponse {
  current: {
    time: string;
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

export type TempUnit = 'C' | 'F';
