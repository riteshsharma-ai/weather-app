export interface GeocodedCity {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
  country_code?: string;
  timezone?: string;
}

export interface CurrentWeather {
  temperature: number;
  apparentTemperature?: number;
  weatherCode: number;
  weatherDesc: string;
  windSpeed: number;
  humidity?: number;
  uvIndex?: number;
  pressure?: number;
  time: string;
}

export interface DailyForecast {
  date: string;
  dayOfWeek: string;
  weatherCode: number;
  weatherDesc: string;
  maxTemp: number;
  minTemp: number;
  precipitation: number;
  uvIndex: number;
}

export interface HourlyForecast {
  time: string;
  timeLabel: string;
  temp: number;
  precipitationProb: number;
  humidity: number;
}

export interface WeatherData {
  city: string;
  country: string;
  region?: string;
  latitude: number;
  longitude: number;
  current: CurrentWeather;
  daily: DailyForecast[];
  hourly: HourlyForecast[];
}

export interface TravelSuitability {
  score: number;
  rating: string;
  explanation: string;
}

export interface WeatherInsights {
  headline: string;
  outfitSuggestions: string[];
  travelSuitability: TravelSuitability;
  recommendedActivities: string[];
  planningTips: string[];
  isFallback: boolean;
}
