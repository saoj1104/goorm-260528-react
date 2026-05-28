import { useState, type FormEvent } from 'react';
import { useWeatherContext } from '../context/WeatherContext';

export function SearchBar() {
  const { city, setCity } = useWeatherContext();
  const [query, setQuery] = useState(city);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      setCity(trimmed);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-md gap-2">
      <input
        type="text"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="도시 검색 (Seoul, Tokyo, 부산...)"
        className="flex-1 rounded-xl border border-white/30 bg-white/20 px-4 py-2.5 text-white placeholder:text-white/70 backdrop-blur-sm outline-none focus:border-white/60"
      />
      <button
        type="submit"
        className="rounded-xl bg-white/25 px-4 py-2.5 font-medium text-white backdrop-blur-sm transition hover:bg-white/35"
      >
        검색
      </button>
    </form>
  );
}
