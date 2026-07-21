import React from "react";
import { DailyForecast } from "../types";
import { getWeatherCodeInfo, formatDayOfWeek, formatFriendlyDate, getUVIndexLevel } from "../utils";
import { Sun, Droplets, Compass } from "lucide-react";
import { motion } from "motion/react";

interface ForecastGridProps {
  forecast: DailyForecast[];
}

export default function ForecastGrid({ forecast }: ForecastGridProps) {
  // Container stagger animations
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div id="forecast-section" className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
          7-Day Meteorologic Forecast
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          Extended atmospheric projections with precipitation sums and UV metrics
        </p>
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4"
      >
        {forecast.map((day, idx) => {
          const { label, icon: WeatherIcon, bgClass, textClass } = getWeatherCodeInfo(day.weatherCode);
          const uvInfo = getUVIndexLevel(day.uvIndex);

          return (
            <motion.div
              key={day.date}
              variants={itemVariants}
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
              className={`bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-4 flex flex-col justify-between shadow-sm transition-all duration-300 relative overflow-hidden`}
            >
              {/* Highlight background strip according to weather type */}
              <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${bgClass.includes("from-amber") ? "from-amber-400 to-orange-500" : bgClass.includes("from-blue") ? "from-blue-400 to-indigo-500" : "from-slate-400 to-zinc-500"}`} />

              <div className="space-y-3">
                {/* Date & Day Header */}
                <div className="text-center">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {idx === 0 ? "Today" : day.dayOfWeek}
                  </p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium mt-0.5">
                    {formatFriendlyDate(day.date)}
                  </p>
                </div>

                {/* Weather Visual Icon */}
                <div className={`flex flex-col items-center justify-center py-2.5 px-2 rounded-xl bg-gradient-to-br ${bgClass} border`}>
                  <WeatherIcon className={`w-8 h-8 ${textClass}`} />
                  <span className="text-[10px] font-bold mt-1.5 text-center truncate w-full text-slate-700 dark:text-slate-300">
                    {label}
                  </span>
                </div>

                {/* Temperatures Range */}
                <div className="flex items-center justify-center gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {Math.round(day.maxTemp)}°
                  </span>
                  <span className="text-xs text-slate-400 dark:text-slate-500">
                    {Math.round(day.minTemp)}°
                  </span>
                </div>
              </div>

              {/* Extra Weather Info Footer */}
              <div className="border-t border-slate-100 dark:border-slate-800/60 mt-3 pt-3 space-y-1.5 text-[10px] text-slate-500 dark:text-slate-400">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Droplets className="w-3 h-3 text-blue-500 shrink-0" />
                    Rain:
                  </span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {day.precipitation.toFixed(1)}mm
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Sun className="w-3 h-3 text-amber-500 shrink-0" />
                    UV Index:
                  </span>
                  <span className={`px-1 py-0.2 rounded font-bold text-[9px] ${uvInfo.color}`}>
                    {Math.round(day.uvIndex)}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
