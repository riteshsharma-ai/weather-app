import React, { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";
import { HourlyForecast } from "../types";
import { Thermometer, Umbrella, Clock } from "lucide-react";

interface WeatherChartsProps {
  hourlyData: HourlyForecast[];
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
  type: "temp" | "rain";
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label, type }) => {
  if (active && payload && payload.length) {
    const value = payload[0].value;
    const isTemp = type === "temp";
    return (
      <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-3 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl">
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          {label}
        </p>
        <p className="text-sm font-bold text-slate-900 dark:text-white">
          {isTemp ? (
            <span className="flex items-center gap-1 text-orange-600 dark:text-orange-400">
              <Thermometer className="w-4 h-4" />
              {value}°C
            </span>
          ) : (
            <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400">
              <Umbrella className="w-4 h-4" />
              {value}% Chance
            </span>
          )}
        </p>
      </div>
    );
  }
  return null;
};

export default function WeatherCharts({ hourlyData }: WeatherChartsProps) {
  const [chartType, setChartType] = useState<"temp" | "rain">("temp");

  // Filter or downsample to show every 2 hours or just 12 intervals for cleaner layout
  const filteredHourly = hourlyData.filter((_, idx) => idx % 2 === 0).slice(0, 12);

  const isTemp = chartType === "temp";

  return (
    <div id="weather-charts-card" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            Hourly Outlook
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Detailed 24-hour meteorological trends
          </p>
        </div>

        <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800/50 p-1 rounded-xl border border-slate-100 dark:border-slate-800">
          <button
            onClick={() => setChartType("temp")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              isTemp
                ? "bg-white dark:bg-slate-700 text-orange-600 dark:text-orange-300 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Thermometer className="w-3.5 h-3.5" />
            Temperature
          </button>
          <button
            onClick={() => setChartType("rain")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              !isTemp
                ? "bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-300 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Umbrella className="w-3.5 h-3.5" />
            Rain Chance
          </button>
        </div>
      </div>

      <div className="h-[240px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={filteredHourly} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f97316" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#f97316" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="colorRain" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" className="dark:stroke-slate-800/60" />
            <XAxis
              dataKey="timeLabel"
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#94a3b8", fontSize: 10 }}
              dy={10}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#94a3b8", fontSize: 10 }}
              domain={isTemp ? ["auto", "auto"] : [0, 100]}
              tickFormatter={(val) => (isTemp ? `${val}°` : `${val}%`)}
            />
            <Tooltip content={<CustomTooltip type={chartType} />} cursor={{ stroke: "#cbd5e1", strokeWidth: 1, strokeDasharray: "4 4" }} />
            <Area
              type="monotone"
              dataKey={isTemp ? "temp" : "precipitationProb"}
              stroke={isTemp ? "#ea580c" : "#2563eb"}
              strokeWidth={2}
              fillOpacity={1}
              fill={isTemp ? "url(#colorTemp)" : "url(#colorRain)"}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
