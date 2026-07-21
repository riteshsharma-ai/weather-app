import { 
  Sun, 
  CloudSun, 
  Cloud, 
  CloudFog, 
  CloudDrizzle, 
  CloudRain, 
  CloudSnow, 
  CloudLightning,
  LucideProps
} from "lucide-react";
import React from "react";

export interface WeatherCodeInfo {
  label: string;
  icon: React.ComponentType<LucideProps>;
  bgClass: string;
  textClass: string;
}

export function getWeatherCodeInfo(code: number): WeatherCodeInfo {
  // Map Open-Meteo Weather Codes
  switch (code) {
    case 0:
      return { 
        label: "Clear Sky", 
        icon: Sun, 
        bgClass: "from-amber-500/10 to-orange-500/10 border-amber-500/20",
        textClass: "text-amber-600 dark:text-amber-400"
      };
    case 1:
    case 2:
      return { 
        label: "Partly Cloudy", 
        icon: CloudSun, 
        bgClass: "from-sky-500/10 to-blue-500/10 border-sky-500/20",
        textClass: "text-sky-600 dark:text-sky-400"
      };
    case 3:
      return { 
        label: "Overcast", 
        icon: Cloud, 
        bgClass: "from-slate-500/10 to-zinc-500/10 border-slate-500/20",
        textClass: "text-slate-600 dark:text-slate-400"
      };
    case 45:
    case 48:
      return { 
        label: "Foggy", 
        icon: CloudFog, 
        bgClass: "from-teal-500/10 to-zinc-500/10 border-teal-500/20",
        textClass: "text-teal-600 dark:text-teal-400"
      };
    case 51:
    case 53:
    case 55:
    case 56:
    case 57:
      return { 
        label: "Drizzle", 
        icon: CloudDrizzle, 
        bgClass: "from-blue-400/10 to-indigo-400/10 border-blue-400/20",
        textClass: "text-blue-500 dark:text-blue-300"
      };
    case 61:
    case 63:
    case 65:
    case 80:
    case 81:
    case 82:
      return { 
        label: "Rainy", 
        icon: CloudRain, 
        bgClass: "from-blue-600/10 to-indigo-600/10 border-blue-600/20",
        textClass: "text-blue-600 dark:text-blue-400"
      };
    case 66:
    case 67:
    case 71:
    case 73:
    case 75:
    case 77:
    case 85:
    case 86:
      return { 
        label: "Snowy", 
        icon: CloudSnow, 
        bgClass: "from-violet-500/10 to-sky-400/10 border-violet-500/20",
        textClass: "text-violet-600 dark:text-violet-400"
      };
    case 95:
    case 96:
    case 99:
      return { 
        label: "Thunderstorm", 
        icon: CloudLightning, 
        bgClass: "from-red-500/10 to-purple-600/10 border-purple-500/20",
        textClass: "text-purple-600 dark:text-purple-400"
      };
    default:
      return { 
        label: "Unknown", 
        icon: Cloud, 
        bgClass: "from-gray-500/10 to-gray-500/10 border-gray-500/20",
        textClass: "text-gray-600 dark:text-gray-400"
      };
  }
}

export function formatDayOfWeek(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
}

export function formatFriendlyDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

export function getUVIndexLevel(uv: number): { label: string; color: string } {
  if (uv <= 2) return { label: "Low", color: "text-green-500 bg-green-50" };
  if (uv <= 5) return { label: "Moderate", color: "text-amber-500 bg-amber-50" };
  if (uv <= 7) return { label: "High", color: "text-orange-500 bg-orange-50" };
  if (uv <= 10) return { label: "Very High", color: "text-red-500 bg-red-50" };
  return { label: "Extreme", color: "text-purple-500 bg-purple-50" };
}
