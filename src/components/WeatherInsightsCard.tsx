import React from "react";
import { WeatherInsights } from "../types";
import { 
  Sparkles, 
  Shirt, 
  Compass, 
  CalendarRange, 
  AlertCircle,
  ThumbsUp,
  Flame,
  CheckCircle,
  Lightbulb
} from "lucide-react";
import { motion } from "motion/react";

interface WeatherInsightsCardProps {
  insights: WeatherInsights | null;
  loading: boolean;
}

export default function WeatherInsightsCard({ insights, loading }: WeatherInsightsCardProps) {
  if (loading) {
    return (
      <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 h-full flex flex-col justify-between animate-pulse">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="w-32 h-5 bg-slate-200 dark:bg-slate-800 rounded" />
          </div>
          <div className="w-full h-10 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          <div className="space-y-2 pt-2">
            <div className="w-full h-4 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="w-5/6 h-4 bg-slate-200 dark:bg-slate-800 rounded" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 mt-6">
          <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
          <div className="h-28 bg-slate-200 dark:bg-slate-800 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!insights) {
    return (
      <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-3xl p-8 h-full flex flex-col items-center justify-center text-center">
        <AlertCircle className="w-10 h-10 text-slate-400 mb-3" />
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">
          Search for a city above to generate custom travel weather insights.
        </p>
      </div>
    );
  }

  const { headline, outfitSuggestions, travelSuitability, recommendedActivities, planningTips, isFallback } = insights;

  // Determine suitability color
  const getScoreColor = (score: number) => {
    if (score >= 85) return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20";
    if (score >= 70) return "text-blue-500 bg-blue-500/10 border-blue-500/20";
    if (score >= 50) return "text-amber-500 bg-amber-500/10 border-amber-500/20";
    return "text-rose-500 bg-rose-500/10 border-rose-500/20";
  };

  const getScoreBg = (score: number) => {
    if (score >= 85) return "bg-emerald-500";
    if (score >= 70) return "bg-blue-500";
    if (score >= 50) return "bg-amber-500";
    return "bg-rose-500";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      id="weather-insights-card"
      className="bg-gradient-to-br from-indigo-50/40 via-white to-sky-50/20 dark:from-indigo-950/10 dark:via-slate-900 dark:to-slate-900 border border-indigo-100/50 dark:border-slate-800/80 rounded-3xl p-6 shadow-sm flex flex-col justify-between h-full relative overflow-hidden"
    >
      {/* Decorative gradient glowing orb */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      <div>
        {/* Header Badge */}
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
              AI Travel Intelligence 
              {isFallback && <span className="text-[10px] lowercase text-slate-400 dark:text-slate-500 font-normal">(rule engine)</span>}
            </span>
          </div>

          <div className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${getScoreColor(travelSuitability.score)}`}>
            {travelSuitability.rating} ({travelSuitability.score}/100)
          </div>
        </div>

        {/* Dynamic Vibe Headline */}
        <blockquote className="text-lg font-medium text-slate-900 dark:text-white leading-relaxed tracking-tight border-l-2 border-indigo-500/30 pl-4 mb-6">
          "{headline}"
        </blockquote>

        {/* Suitability Explanation */}
        <div className="bg-white/60 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60 rounded-2xl p-4 mb-6">
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
            Travel Conditions Report
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {travelSuitability.explanation}
          </p>
          {/* Custom micro indicator bar */}
          <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 mt-3 overflow-hidden">
            <div 
              className={`h-full ${getScoreBg(travelSuitability.score)} rounded-full`} 
              style={{ width: `${travelSuitability.score}%` }} 
            />
          </div>
        </div>

        {/* Dynamic Modules Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
          {/* Outfit Planner */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Shirt className="w-3.5 h-3.5 text-indigo-500" />
              Outfit Recommendation
            </h4>
            <ul className="space-y-2">
              {outfitSuggestions.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500 mt-0.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Activities */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-indigo-500" />
              Curated Activities
            </h4>
            <ul className="space-y-2">
              {recommendedActivities.map((activity, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span className="w-4 h-4 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{activity}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Footer Planning Tips */}
      <div className="border-t border-slate-100 dark:border-slate-800/60 pt-4 mt-2">
        <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
          <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
          Pro Travel & Packing Tips
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {planningTips.map((tip, idx) => (
            <div key={idx} className="bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/40 rounded-xl p-2.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {tip}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
