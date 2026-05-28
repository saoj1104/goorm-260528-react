import type { ReactNode } from 'react';
import { getThemeClasses } from '../utils/weatherCode';
import type { WeatherTheme } from '../types/weather';

interface WeatherBackgroundProps {
  condition: string;
  children: ReactNode;
}

function getThemeFromCondition(condition: string): WeatherTheme {
  const themes: Record<string, WeatherTheme> = {
    Clear: 'Clear',
    'Mainly Clear': 'Clear',
    'Partly Cloudy': 'Clouds',
    Clouds: 'Clouds',
    Fog: 'Clouds',
    Drizzle: 'Rain',
    Rain: 'Rain',
    'Rain Showers': 'Rain',
    Thunderstorm: 'Rain',
    Snow: 'Snow',
    'Snow Showers': 'Snow',
  };
  return themes[condition] ?? 'Default';
}

export function WeatherBackground({ condition, children }: WeatherBackgroundProps) {
  const theme = getThemeFromCondition(condition);
  const gradient = getThemeClasses(theme);

  return (
    <div className={`relative min-h-screen overflow-hidden bg-gradient-to-br ${gradient} transition-all duration-700`}>
      {theme === 'Rain' && <RainAnimation />}
      {theme === 'Snow' && <SnowAnimation />}
      {theme === 'Clear' && <SunGlow />}
      {theme === 'Clouds' && <CloudAnimation />}

      <div className="relative z-10 flex min-h-screen flex-col items-center px-4 py-8 sm:px-6">
        {children}
      </div>
    </div>
  );
}

function RainAnimation() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 50 }).map((_, i) => (
        <span
          key={i}
          className="rain-drop absolute h-12 w-0.5 rounded-full bg-blue-200/40"
          style={{
            left: `${(i * 2) % 100}%`,
            animationDelay: `${(i % 10) * 0.15}s`,
            animationDuration: `${0.6 + (i % 5) * 0.1}s`,
          }}
        />
      ))}
    </div>
  );
}

function SnowAnimation() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 40 }).map((_, i) => (
        <span
          key={i}
          className="snowflake absolute text-white/70"
          style={{
            left: `${(i * 2.5) % 100}%`,
            fontSize: `${8 + (i % 4) * 4}px`,
            animationDelay: `${(i % 8) * 0.4}s`,
            animationDuration: `${3 + (i % 4)}s`,
          }}
        >
          ❄
        </span>
      ))}
    </div>
  );
}

function SunGlow() {
  return (
    <div
      className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 animate-pulse rounded-full bg-yellow-200/30 blur-3xl"
      aria-hidden="true"
    />
  );
}

function CloudAnimation() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <span className="cloud absolute left-[10%] top-[15%] text-6xl opacity-30">☁</span>
      <span className="cloud absolute left-[60%] top-[25%] text-4xl opacity-20" style={{ animationDelay: '2s' }}>
        ☁
      </span>
      <span className="cloud absolute left-[35%] top-[8%] text-5xl opacity-25" style={{ animationDelay: '4s' }}>
        ☁
      </span>
    </div>
  );
}
