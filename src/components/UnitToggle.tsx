import { useWeatherContext } from '../context/WeatherContext';

export function UnitToggle() {
  const { unit, toggleUnit } = useWeatherContext();

  return (
    <button
      type="button"
      onClick={toggleUnit}
      className="rounded-xl border border-white/30 bg-white/20 px-4 py-2.5 font-medium text-white backdrop-blur-sm transition hover:bg-white/35"
      aria-label="온도 단위 전환"
    >
      °{unit === 'C' ? 'C' : 'F'} / °{unit === 'C' ? 'F' : 'C'}
    </button>
  );
}
