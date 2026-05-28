import { ForecastGrid, ForecastGridSkeleton } from '../components/ForecastGrid';
import { SearchBar } from '../components/SearchBar';
import { UnitToggle } from '../components/UnitToggle';
import { WeatherBackground } from '../components/WeatherBackground';
import { WeatherCard, WeatherCardSkeleton } from '../components/WeatherCard';
import { useWeather } from '../hooks/useWeather';

export function WeatherDashboard() {
  const { data, loading, error } = useWeather();
  const condition = data?.currentCondition ?? 'Clear';

  return (
    <WeatherBackground condition={condition}>
      <header className="mb-8 flex w-full max-w-4xl flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-white/80">Weather-Vibe</p>
          <h1 className="text-2xl font-bold text-white">한 주간 날씨 예보</h1>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar />
          <UnitToggle />
        </div>
      </header>

      <main className="flex w-full max-w-4xl flex-col items-center gap-8">
        {loading && (
          <>
            <WeatherCardSkeleton />
            <ForecastGridSkeleton />
          </>
        )}

        {!loading && error && (
          <div className="w-full max-w-2xl rounded-2xl border border-red-300/40 bg-red-500/20 p-6 text-center text-white backdrop-blur-sm">
            <p className="text-lg font-medium">{error}</p>
            <p className="mt-2 text-sm text-white/80">다른 도시명으로 다시 검색해 보세요.</p>
          </div>
        )}

        {!loading && data && (
          <>
            <WeatherCard data={data} />
            <ForecastGrid forecast={data.forecast} />
          </>
        )}
      </main>

      <footer className="mt-auto pt-8 text-center text-xs text-white/60">
        Weather data by{' '}
        <a
          href="https://open-meteo.com/"
          target="_blank"
          rel="noreferrer"
          className="underline hover:text-white/80"
        >
          Open-Meteo
        </a>{' '}
        (CC BY 4.0)
      </footer>
    </WeatherBackground>
  );
}
