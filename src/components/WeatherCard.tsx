import type { WeatherData } from '../types/weather';
import { formatTemp } from '../utils/formatTemp';
import { useWeatherContext } from '../context/WeatherContext';

interface WeatherCardProps {
  data: WeatherData;
}

export function WeatherCard({ data }: WeatherCardProps) {
  const { unit } = useWeatherContext();

  return (
    <section className="w-full max-w-2xl rounded-3xl border border-white/30 bg-white/20 p-8 text-white shadow-2xl backdrop-blur-md">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-widest text-white/80">현재 날씨</p>
          <h1 className="mt-1 text-3xl font-bold">{data.city}</h1>
          <p className="mt-2 text-lg text-white/90">{data.currentCondition}</p>
        </div>
        <div className="text-center sm:text-right">
          <span className="text-6xl" aria-hidden="true">
            {data.currentIcon}
          </span>
          <p className="mt-2 text-5xl font-light">{formatTemp(data.currentTemp, unit)}</p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl bg-white/15 p-4 text-center">
          <p className="text-sm text-white/70">습도</p>
          <p className="mt-1 text-xl font-semibold">{data.humidity}%</p>
        </div>
        <div className="rounded-2xl bg-white/15 p-4 text-center">
          <p className="text-sm text-white/70">풍속</p>
          <p className="mt-1 text-xl font-semibold">{Math.round(data.windSpeed)} km/h</p>
        </div>
        <div className="col-span-2 rounded-2xl bg-white/15 p-4 text-center sm:col-span-1">
          <p className="text-sm text-white/70">상태</p>
          <p className="mt-1 text-xl font-semibold">{data.currentCondition}</p>
        </div>
      </div>
    </section>
  );
}

export function WeatherCardSkeleton() {
  return (
    <section className="w-full max-w-2xl animate-pulse rounded-3xl border border-white/20 bg-white/10 p-8 backdrop-blur-md">
      <div className="h-8 w-48 rounded bg-white/20" />
      <div className="mt-6 h-16 w-32 rounded bg-white/20" />
      <div className="mt-8 grid grid-cols-3 gap-4">
        <div className="h-20 rounded-2xl bg-white/15" />
        <div className="h-20 rounded-2xl bg-white/15" />
        <div className="h-20 rounded-2xl bg-white/15" />
      </div>
    </section>
  );
}
