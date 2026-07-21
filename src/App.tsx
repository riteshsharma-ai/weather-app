import React, { useState, useEffect, useRef } from "react";
import { 
  Search, 
  MapPin, 
  Wind, 
  Droplets, 
  Sun, 
  Sparkles, 
  Thermometer, 
  Loader2, 
  AlertCircle,
  Navigation,
  ArrowRight,
  TrendingUp,
  CloudRain
} from "lucide-react";
import { GeocodedCity, WeatherData, WeatherInsights } from "./types";
import { getWeatherCodeInfo, formatFriendlyDate, getUVIndexLevel } from "./utils";
import WeatherCharts from "./components/WeatherCharts";
import WeatherInsightsCard from "./components/WeatherInsightsCard";
import ForecastGrid from "./components/ForecastGrid";

const QUICK_CITIES = [
  { name: "New York", lat: 40.7128, lon: -74.0060, country: "United States" },
  { name: "London", lat: 51.5074, lon: -0.1278, country: "United Kingdom" },
  { name: "Tokyo", lat: 35.6762, lon: 139.6503, country: "Japan" },
  { name: "Paris", lat: 48.8566, lon: 2.3522, country: "France" },
  { name: "Sydney", lat: -33.8688, lon: 151.2093, country: "Australia" }
];

export default function App() {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<GeocodedCity[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [insights, setInsights] = useState<WeatherInsights | null>(null);
  const [loadingWeather, setLoadingWeather] = useState(false);
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close suggestions dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch default city on mount
  useEffect(() => {
    fetchWeatherData(40.7128, -74.0060, "New York", "United States", "New York");
  }, []);

  // Handle Geocoding Search
  const handleSearchChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);

    if (val.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    try {
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(val)}&count=5&language=en&format=json`
      );
      if (!res.ok) throw new Error("Failed to contact geocoding service.");
      const data = await res.json();
      if (data.results) {
        setSuggestions(data.results);
        setShowSuggestions(true);
      } else {
        setSuggestions([]);
      }
    } catch (err) {
      console.error("Geocoding error:", err);
    }
  };

  // Fetch full weather data from Open-Meteo
  const fetchWeatherData = async (
    lat: number,
    lon: number,
    cityName: string,
    countryName: string,
    regionName?: string
  ) => {
    setLoadingWeather(true);
    setLoadingInsights(true);
    setError(null);
    setShowSuggestions(false);

    try {
      // 1. Fetch from Open-Meteo Forecast API
      const forecastUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,relative_humidity_2m,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,uv_index_max&timezone=auto`;
      const res = await fetch(forecastUrl);
      if (!res.ok) throw new Error("Failed to fetch weather forecast from Open-Meteo.");
      
      const data = await res.json();
      
      if (!data.current_weather) {
        throw new Error("No current meteorological observations available for this location.");
      }

      // 2. Parse hourly trends (24 hours starting from current time)
      const currentHourIso = data.current_weather.time.substring(0, 13) + ":00";
      const hourIndex = data.hourly.time.findIndex((t: string) => t.startsWith(currentHourIso)) || 0;
      
      const hourlyForecasts = data.hourly.time
        .slice(hourIndex, hourIndex + 24)
        .map((time: string, idx: number) => {
          const actualIdx = hourIndex + idx;
          const dateObj = new Date(time);
          const hourNum = dateObj.getHours();
          const ampm = hourNum >= 12 ? "PM" : "AM";
          const displayHour = hourNum % 12 === 0 ? 12 : hourNum % 12;
          return {
            time,
            timeLabel: `${displayHour} ${ampm}`,
            temp: data.hourly.temperature_2m[actualIdx],
            precipitationProb: data.hourly.precipitation_probability[actualIdx],
            humidity: data.hourly.relative_humidity_2m[actualIdx]
          };
        });

      // 3. Parse daily 7-day forecast grid
      const dailyForecasts = data.daily.time.map((time: string, idx: number) => {
        const dateObj = new Date(time);
        const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
        // Ensure UTC translation for clean day displays
        const dayOfWeek = days[dateObj.getUTCDay()];
        const weatherCode = data.daily.weather_code[idx];
        const codeInfo = getWeatherCodeInfo(weatherCode);

        return {
          date: time,
          dayOfWeek,
          weatherCode,
          weatherDesc: codeInfo.label,
          maxTemp: data.daily.temperature_2m_max[idx],
          minTemp: data.daily.temperature_2m_min[idx],
          precipitation: data.daily.precipitation_sum[idx],
          uvIndex: data.daily.uv_index_max[idx]
        };
      });

      // Extract current humidity index from the hourly readings
      const currentHumidity = data.hourly.relative_humidity_2m[hourIndex] || 50;

      const parsedWeather: WeatherData = {
        city: cityName,
        country: countryName,
        region: regionName,
        latitude: lat,
        longitude: lon,
        current: {
          temperature: data.current_weather.temperature,
          weatherCode: data.current_weather.weathercode,
          weatherDesc: getWeatherCodeInfo(data.current_weather.weathercode).label,
          windSpeed: data.current_weather.windspeed,
          humidity: currentHumidity,
          uvIndex: data.daily.uv_index_max[0] || 0,
          time: data.current_weather.time
        },
        daily: dailyForecasts,
        hourly: hourlyForecasts
      };

      setWeather(parsedWeather);
      setLoadingWeather(false);

      // 4. Trigger Gemini AI Insights cascade via proxy endpoint
      fetchWeatherInsights(parsedWeather);

    } catch (err: any) {
      console.error(err);
      setError(err.message || "An unexpected error occurred while loading weather intelligence.");
      setLoadingWeather(false);
      setLoadingInsights(false);
    }
  };

  // Request recommendations from our server proxy
  const fetchWeatherInsights = async (weatherData: WeatherData) => {
    try {
      const res = await fetch("/api/weather-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city: weatherData.city,
          currentTemp: weatherData.current.temperature,
          weatherCode: weatherData.current.weatherCode,
          weatherDesc: weatherData.current.weatherDesc,
          forecast: weatherData.daily
        })
      });

      if (!res.ok) throw new Error("Failed to load meteorological insights.");
      const insightsData = await res.json();
      setInsights(insightsData);
    } catch (err) {
      console.error("AI recommendations failed, fallback is loaded on the component:", err);
    } finally {
      setLoadingInsights(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length === 0) return;

    if (suggestions.length > 0) {
      const first = suggestions[0];
      fetchWeatherData(first.latitude, first.longitude, first.name, first.country, first.admin1);
    } else {
      // Trigger search based on exact text
      triggerTextSearch(query);
    }
  };

  const triggerTextSearch = async (name: string) => {
    setLoadingWeather(true);
    setLoadingInsights(true);
    setError(null);
    try {
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=en&format=json`
      );
      const data = await res.json();
      if (data.results && data.results.length > 0) {
        const target = data.results[0];
        fetchWeatherData(target.latitude, target.longitude, target.name, target.country, target.admin1);
      } else {
        throw new Error(`Could not find coordinates for city matching "${name}". Please check the spelling.`);
      }
    } catch (err: any) {
      setError(err.message || "City lookup failed.");
      setLoadingWeather(false);
      setLoadingInsights(false);
    }
  };

  const currentCodeInfo = weather ? getWeatherCodeInfo(weather.current.weatherCode) : null;
  const CurrentWeatherIcon = currentCodeInfo ? currentCodeInfo.icon : Sun;

  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-800 font-sans antialiased pb-12">
      {/* Decorative top ambient bar */}
      <div className="bg-indigo-600 h-1.5 w-full" />

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* Navigation & Brand Header */}
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-indigo-600 text-white rounded-lg">
                <Navigation className="w-5 h-5" />
              </span>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">
                WEATHER<span className="text-indigo-600 font-medium">INTELLIGENCE</span>
              </h1>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Precision global geocoding, predictive forecast modeling, and dynamic AI travel advisory
            </p>
          </div>

          {/* Quick suggestions shortcut bar */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mr-1 sm:block hidden">
              Popular Cities:
            </span>
            {QUICK_CITIES.map((c) => (
              <button
                key={c.name}
                onClick={() => fetchWeatherData(c.lat, c.lon, c.name, c.country)}
                className="text-xs px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:border-indigo-500 hover:text-indigo-600 transition-all font-medium text-slate-600 shadow-sm"
              >
                {c.name}
              </button>
            ))}
          </div>
        </header>

        {/* Search & Suggestions Console */}
        <section className="relative max-w-2xl mx-auto">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <div className="absolute left-4 text-slate-400">
              {loadingWeather ? (
                <Loader2 className="w-5 h-5 animate-spin text-indigo-500" />
              ) : (
                <Search className="w-5 h-5" />
              )}
            </div>
            <input
              type="text"
              value={query}
              onChange={handleSearchChange}
              onFocus={() => query.trim().length >= 2 && setShowSuggestions(true)}
              placeholder="Search for any global city (e.g. Kyoto, Vancouver, Geneva)..."
              className="w-full bg-white border border-slate-200/80 rounded-2xl pl-12 pr-28 py-3.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm text-slate-900 placeholder:text-slate-400"
            />
            <button
              type="submit"
              className="absolute right-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
            >
              Analyze
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Autocomplete Dropdown List */}
          {showSuggestions && suggestions.length > 0 && (
            <div 
              ref={dropdownRef}
              className="absolute z-20 left-0 right-0 mt-2 bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl shadow-xl overflow-hidden divide-y divide-slate-100"
            >
              {suggestions.map((city) => (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => fetchWeatherData(city.latitude, city.longitude, city.name, city.country, city.admin1)}
                  className="w-full px-4 py-3 text-left hover:bg-indigo-50/50 flex items-center justify-between transition-colors group"
                >
                  <div className="flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition-colors" />
                    <div>
                      <span className="text-sm font-semibold text-slate-800">
                        {city.name}
                      </span>
                      {city.admin1 && (
                        <span className="text-xs text-slate-400 ml-1.5">
                          {city.admin1}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider bg-slate-50 border px-2 py-0.5 rounded-md">
                    {city.country_code || city.country.substring(0, 2)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Global Error Alert banner */}
        {error && (
          <div className="bg-rose-50 border border-rose-200/80 rounded-2xl p-4 flex items-start gap-3 max-w-2xl mx-auto">
            <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-rose-800">Search Error</p>
              <p className="text-xs text-rose-600 mt-1">{error}</p>
            </div>
          </div>
        )}

        {/* Primary Dashboard Grid (Current Weather + AI Insights) */}
        {weather && (
          <main className="space-y-8 animate-fade-in">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              
              {/* CURRENT WEATHER OVERVIEW PANEL (Lg: 5 columns) */}
              <div 
                id="current-weather-panel"
                className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm flex flex-col justify-between relative overflow-hidden"
              >
                {/* Visual meteorological accent gradient according to weather code */}
                <div className={`absolute top-0 right-0 w-36 h-36 bg-gradient-to-br ${currentCodeInfo?.bgClass} rounded-full blur-2xl opacity-40 pointer-events-none`} />

                <div className="space-y-6">
                  {/* Location & Time info header */}
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5 leading-none">
                        {weather.city}
                      </h2>
                      <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mt-1.5">
                        {weather.region ? `${weather.region}, ` : ""}{weather.country}
                      </p>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-50 dark:bg-slate-800 border px-2.5 py-1 rounded-xl">
                      LAT: {weather.latitude.toFixed(2)} | LON: {weather.longitude.toFixed(2)}
                    </span>
                  </div>

                  {/* Gigantic temperature display */}
                  <div className="flex items-center gap-4 py-2">
                    <span className="text-6xl font-black tracking-tighter text-slate-900 dark:text-white flex">
                      {Math.round(weather.current.temperature)}
                      <span className="text-3xl text-indigo-500 font-light mt-1">°C</span>
                    </span>

                    <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 rounded-2xl p-3">
                      <CurrentWeatherIcon className={`w-8 h-8 ${currentCodeInfo?.textClass}`} />
                      <div>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider leading-none">
                          Conditions
                        </p>
                        <p className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-1">
                          {weather.current.weatherDesc}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Grid of secondary meteorological stats */}
                <div className="grid grid-cols-3 gap-3 border-t border-slate-100 dark:border-slate-800/60 pt-6 mt-6">
                  
                  {/* Stat Card: Wind Speed */}
                  <div className="bg-slate-50/50 dark:bg-slate-800/30 border border-slate-50 dark:border-slate-800 rounded-2xl p-3 flex flex-col justify-between">
                    <span className="text-slate-400 dark:text-slate-500 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider">
                      <Wind className="w-3.5 h-3.5 text-sky-500" />
                      Wind
                    </span>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-2">
                      {weather.current.windSpeed} <span className="text-[10px] font-medium text-slate-500">km/h</span>
                    </p>
                  </div>

                  {/* Stat Card: Humidity */}
                  <div className="bg-slate-50/50 dark:bg-slate-800/30 border border-slate-50 dark:border-slate-800 rounded-2xl p-3 flex flex-col justify-between">
                    <span className="text-slate-400 dark:text-slate-500 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider">
                      <Droplets className="w-3.5 h-3.5 text-blue-500" />
                      Humidity
                    </span>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-2">
                      {weather.current.humidity}%
                    </p>
                  </div>

                  {/* Stat Card: UV Index */}
                  <div className="bg-slate-50/50 dark:bg-slate-800/30 border border-slate-50 dark:border-slate-800 rounded-2xl p-3 flex flex-col justify-between">
                    <span className="text-slate-400 dark:text-slate-500 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider">
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                      UV Index
                    </span>
                    <p className="text-sm font-bold text-slate-900 dark:text-white mt-2 flex items-center gap-1.5">
                      {Math.round(weather.current.uvIndex)}
                      <span className={`text-[8px] font-bold px-1.5 py-0.2 rounded-md ${getUVIndexLevel(weather.current.uvIndex).color}`}>
                        {getUVIndexLevel(weather.current.uvIndex).label}
                      </span>
                    </p>
                  </div>

                </div>
              </div>

              {/* AI CURATED RECOMMENDATIONS PANEL (Lg: 7 columns) */}
              <div className="lg:col-span-7">
                <WeatherInsightsCard insights={insights} loading={loadingInsights} />
              </div>

            </div>

            {/* 7-DAY EXTENDED METEOROLOGIC GRID */}
            <section>
              <ForecastGrid forecast={weather.daily} />
            </section>

            {/* HOURLY METEOROLOGIC CHARTS */}
            <section className="grid grid-cols-1 gap-8">
              <WeatherCharts hourlyData={weather.hourly} />
            </section>

          </main>
        )}

      </div>
    </div>
  );
}
