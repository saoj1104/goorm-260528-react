import type { TempUnit, WeatherCodeInfo, WeatherTheme } from '../types/weather';

export function celsiusToFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32;
}

export function formatTemp(value: number, unit: TempUnit): string {
  const temp = unit === 'F' ? celsiusToFahrenheit(value) : value;
  return `${Math.round(temp)}°${unit}`;
}

export function getWeatherCodeInfo(code: number): WeatherCodeInfo {
  if (code === 0) {
    return { condition: 'Clear', icon: '☀️', theme: 'Clear' };
  }
  if (code === 1) {
    return { condition: 'Mainly Clear', icon: '🌤️', theme: 'Clear' };
  }
  if (code === 2) {
    return { condition: 'Partly Cloudy', icon: '⛅', theme: 'Clouds' };
  }
  if (code === 3) {
    return { condition: 'Clouds', icon: '☁️', theme: 'Clouds' };
  }
  if (code === 45 || code === 48) {
    return { condition: 'Fog', icon: '🌫️', theme: 'Clouds' };
  }
  if (code >= 51 && code <= 57) {
    return { condition: 'Drizzle', icon: '🌦️', theme: 'Rain' };
  }
  if (code >= 61 && code <= 67) {
    return { condition: 'Rain', icon: '🌧️', theme: 'Rain' };
  }
  if (code >= 71 && code <= 77) {
    return { condition: 'Snow', icon: '❄️', theme: 'Snow' };
  }
  if (code >= 80 && code <= 82) {
    return { condition: 'Rain Showers', icon: '🌧️', theme: 'Rain' };
  }
  if (code >= 85 && code <= 86) {
    return { condition: 'Snow Showers', icon: '🌨️', theme: 'Snow' };
  }
  if (code >= 95 && code <= 99) {
    return { condition: 'Thunderstorm', icon: '⛈️', theme: 'Rain' };
  }
  return { condition: 'Unknown', icon: '🌡️', theme: 'Default' };
}

export function getThemeClasses(theme: WeatherTheme): string {
  const themes: Record<WeatherTheme, string> = {
    Clear: 'from-amber-400 via-orange-500 to-rose-500',
    Clouds: 'from-slate-400 via-blue-400 to-indigo-500',
    Rain: 'from-slate-700 via-blue-800 to-indigo-900',
    Snow: 'from-slate-200 via-blue-100 to-indigo-300',
    Default: 'from-violet-500 via-purple-600 to-indigo-700',
  };
  return themes[theme];
}

export function getDayOfWeek(dateStr: string): string {
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  const date = new Date(`${dateStr}T00:00:00`);
  return days[date.getDay()];
}
