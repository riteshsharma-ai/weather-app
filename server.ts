import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client if API key is present
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
  try {
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini AI client initialized successfully.");
  } catch (err) {
    console.error("Failed to initialize Gemini AI client:", err);
  }
} else {
  console.warn("WARNING: GEMINI_API_KEY is not set. Using rule-based fallback for recommendations.");
}

// Fallback suggestions generator (Rule-based)
function generateFallbackInsights(
  city: string,
  temp: number,
  code: number,
  desc: string,
  forecast: any[]
) {
  let headline = "";
  let outfitSuggestions: string[] = [];
  let travelSuitability = { score: 75, rating: "Good", explanation: "" };
  let recommendedActivities: string[] = [];
  let planningTips: string[] = [];

  // Determine weather category
  const isRain = (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || (code >= 95);
  const isSnow = (code >= 71 && code <= 77) || (code >= 85 && code <= 86);
  const isFog = code === 45 || code === 48;

  // Temperature vibe
  if (temp >= 30) {
    headline = `Scorching day in ${city}! Stay hydrated and protect yourself from the sun.`;
    outfitSuggestions = [
      "Lightweight, breathable cotton T-shirt or linen shirt",
      "Shorts or light skirt",
      "Sunglasses and a wide-brimmed sun hat",
      "High-SPF sunscreen (essential)"
    ];
    travelSuitability = {
      score: 65,
      rating: "Moderate",
      explanation: "Extreme heat can make walking tours draining. Plan indoor or water-based activities during peak afternoon hours."
    };
    recommendedActivities = [
      "Visit local air-conditioned museums or art galleries",
      "Relax at a beach, lake, or public swimming facility",
      "Sip iced drinks at a shaded rooftop lounge"
    ];
    planningTips = [
      "Drink at least 3 liters of water throughout the day.",
      "Avoid strenuous physical outdoor activity between 11 AM and 4 PM.",
      "Seek out air-conditioned spaces to cool off regularly."
    ];
  } else if (temp >= 20) {
    headline = `Warm and pleasant weather in ${city}. Perfect for outdoor exploration!`;
    outfitSuggestions = [
      "Casual T-shirt or short-sleeve button-up",
      "Comfortable jeans, chinos, or shorts",
      "Comfortable walking sneakers or sandals",
      "Light jacket or cardigan for the cooler evening hours"
    ];
    travelSuitability = {
      score: 95,
      rating: "Excellent",
      explanation: "Highly comfortable temperatures make this an absolute dream for city walks, photography, and transit."
    };
    recommendedActivities = [
      "Take a guided walking tour of historical city landmarks",
      "Have a picnic in a major city park or botanical garden",
      "Explore local street food markets and open-air shopping"
    ];
    planningTips = [
      "Excellent time to take public transit or walk instead of taking taxis.",
      "Pack light layers as temperatures might dip slightly after sunset.",
      "Popular attractions might be busy—book tickets in advance."
    ];
  } else if (temp >= 10) {
    headline = `Cool and crisp in ${city}. A fantastic climate for active sightseeing.`;
    outfitSuggestions = [
      "Long-sleeve shirt or lightweight sweater",
      "Versatile jacket, trench coat, or denim jacket",
      "Jeans or long trousers",
      "Closed-toe shoes or stylish leather boots"
    ];
    travelSuitability = {
      score: 85,
      rating: "Very Good",
      explanation: "Cool, dry conditions prevent exhaustion during long walks, though a warm layer is necessary."
    };
    recommendedActivities = [
      "Explore historic neighborhoods or architectural walks",
      "Visit cozy coffee shops and local boutique bakeries",
      "Rent a bicycle to tour the city's scenic waterfront paths"
    ];
    planningTips = [
      "Dress in smart layers so you can adjust when moving between indoors and outdoors.",
      "Plan outdoor tours during midday when the sun provides the most warmth.",
      "Keep a light lip balm or moisturizer handy for the cool breeze."
    ];
  } else if (temp >= 0) {
    headline = `Chilly weather in ${city}. Wrap up warm before heading out!`;
    outfitSuggestions = [
      "Thick wool sweater or thermal base layer",
      "Warm winter coat, parka, or down jacket",
      "Beanie, warm scarf, and insulated gloves",
      "Thick socks and sturdy, weather-resistant boots"
    ];
    travelSuitability = {
      score: 70,
      rating: "Fair",
      explanation: "Cold temperatures are highly manageable with the right gear, but plan regular indoor warming breaks."
    };
    recommendedActivities = [
      "Attend an indoor theatrical show, concert, or opera",
      "Indulge in a warm local specialty dish at a traditional eatery",
      "Visit historic libraries, cathedrals, or indoor botanical conservatories"
    ];
    planningTips = [
      "Identify indoor heating hubs or cafes along your walking route.",
      "Daylight hours are shorter, so start your outdoor sightseeing early in the morning.",
      "Ensure your camera/phone batteries are fully charged, as cold weather drains them faster."
    ];
  } else {
    headline = `Freezing temperatures in ${city}. Cozy indoor plans are highly recommended!`;
    outfitSuggestions = [
      "Thermal underwear (tops and bottoms)",
      "Heavy down parka or windproof winter coat",
      "Fleece-lined pants or heavy trousers",
      "Woolen beanie, thick scarf, insulated gloves, and hand warmers"
    ];
    travelSuitability = {
      score: 50,
      rating: "Challenging",
      explanation: "Freezing cold can limit mobility and make outdoor transit uncomfortable. Emphasize indoor sights and warm transport."
    };
    recommendedActivities = [
      "Warm up at a premium thermal spa or wellness bath",
      "Tour a major palace, castle, or grand indoor museum",
      "Enjoy a long, cozy hot chocolate session at an artisan cafe"
    ];
    planningTips = [
      "Wear proper traction footwear to avoid slipping on potential black ice.",
      "Rely on indoor underground transit networks or taxi services to stay warm.",
      "Check if any outdoor sights have shortened seasonal opening hours."
    ];
  }

  // Weather-specific modifications
  if (isRain) {
    headline = `Rainy conditions in ${city}. Don't forget your umbrella!`;
    outfitSuggestions.push("Water-resistant jacket/raincoat with hood", "Waterproof shoes or boots");
    travelSuitability.score = Math.max(40, travelSuitability.score - 25);
    travelSuitability.rating = travelSuitability.score > 70 ? "Good" : travelSuitability.score > 50 ? "Fair" : "Challenging";
    travelSuitability.explanation += " Active rain will make walking tours wet and slippery. Prioritize indoor activities.";
    recommendedActivities = [
      "Explore the city's premier indoor shopping galleries or malls",
      "Visit the aquarium, science center, or art museums",
      "Take a scenic tourist tram or bus ride to see the sights while staying dry"
    ];
    planningTips.push(
      "Keep a small foldable umbrella or poncho in your daypack at all times.",
      "Double-check museum booking availability as indoor venues get crowded on rainy days."
    );
  } else if (isSnow) {
    headline = `Snowy wonderland in ${city}! A magical view awaits.`;
    outfitSuggestions.push("Insulated snow boots with good grip", "Waterproof outer layers");
    travelSuitability.score = Math.max(45, travelSuitability.score - 15);
    travelSuitability.rating = "Fair";
    travelSuitability.explanation += " Snow adds scenic magic but can cause transit delays or slick walking surfaces.";
    recommendedActivities = [
      "Capture beautiful winter wonderland photographs in the old town squares",
      "Go ice skating at an outdoor seasonal rink",
      "Sip hot mulled wine or warm tea at a local winter market"
    ];
    planningTips.push(
      "Allow extra travel time for public transit and airport transfers.",
      "Ensure footwear is waterproof to prevent cold, wet feet."
    );
  } else if (isFog) {
    headline = `Misty and foggy vibes in ${city}. Atmospheric but reduces visibility.`;
    travelSuitability.score = Math.max(60, travelSuitability.score - 10);
    travelSuitability.explanation += " Low visibility affects panoramic viewpoints. Perfect for mysterious street photography.";
    recommendedActivities = [
      "Take moody black-and-white photos of historical monuments",
      "Explore cozy hidden alleyways and ancient bookshops",
      "Relax in a traditional bathhouse or local pub"
    ];
    planningTips.push(
      "Avoid climbing tall towers or visiting high viewpoints, as the view will be blocked by fog.",
      "Be highly visible when walking near traffic crossings."
    );
  }

  return {
    headline,
    outfitSuggestions,
    travelSuitability,
    recommendedActivities,
    planningTips,
    isFallback: true
  };
}

// API endpoint for weather insights
app.post("/api/weather-insights", async (req, res) => {
  const { city, currentTemp, weatherCode, weatherDesc, forecast } = req.body;

  if (!city || currentTemp === undefined) {
    return res.status(400).json({ error: "Missing required weather parameters." });
  }

  // If Gemini is not configured, send the clean rule-based fallback
  if (!ai) {
    console.log("Using local rule-based fallback for weather insights.");
    const fallback = generateFallbackInsights(city, currentTemp, weatherCode, weatherDesc, forecast || []);
    return res.json(fallback);
  }

  try {
    const forecastSummary = forecast
      ? forecast.slice(0, 5).map((f: any) => `- ${f.date}: Min ${f.minTemp}°C, Max ${f.maxTemp}°C, Weather: ${f.weatherDesc}`).join("\n")
      : "No forecast data available.";

    const prompt = `You are an expert meteorological analyst and luxury travel advisor.
Generate professional, highly curated travel, outfit, and planning recommendations for a traveler in "${city}" based on today's weather and the upcoming forecast.

Current Weather:
- Temperature: ${currentTemp}°C
- Weather Code/Condition: ${weatherCode} (${weatherDesc})

Upcoming Forecast Summary:
${forecastSummary}

Create an exceptionally clever, contextual, and atmospheric recommendation package. Customize suggestions specifically to these parameters. Avoid generic advice (e.g., instead of just "wear a jacket", specify "a breathable trench coat for drizzle" or "a wool-blend pea coat").

You must return your response in raw JSON format, strictly matching the following schema structure. Do not include markdown codeblocks (no \`\`\`json blocks), just the raw JSON string:

{
  "headline": "A poetic, highly engaging 1-sentence summary of the weather vibe (e.g., 'A gorgeous, sun-drenched day perfect for strolling through historical plazas.')",
  "outfitSuggestions": [
    "Item 1 (highly specific layer, e.g., 'Waterproof hooded trench coat over light sweater')",
    "Item 2 (pants/skirt choice, e.g., 'Linen trousers or a flowy midi skirt')",
    "Item 3 (footwear, e.g., 'Waterproof leather boots with excellent grip')",
    "Item 4 (accessories, e.g., 'Polarized sunglasses and SPF 50 sunscreen')"
  ],
  "travelSuitability": {
    "score": 85,
    "rating": "Excellent / Good / Fair / Challenging",
    "explanation": "A 1-2 sentence brilliant analysis explaining why this climate suits or complicates travel today."
  },
  "recommendedActivities": [
    "Activity 1 (e.g., 'Embark on an early morning architectural photography walk through the old town')",
    "Activity 2 (e.g., 'Seek shelter during afternoon showers at the grand municipal library and cafe')",
    "Activity 3 (e.g., 'Savor a rich, hot stew at a cozy traditional tavern in the evening')"
  ],
  "planningTips": [
    "Tip 1 (e.g., 'Keep a compact windproof umbrella anchored to your outer pack.')",
    "Tip 2 (e.g., 'Indoor museum tickets will sell out rapidly today due to the rain; reserve yours now.')",
    "Tip 3 (e.g., 'Sunset is at 5:42 PM; aim to capture skyline photos from the bridge by 5:25 PM.')"
  ]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are a travel advisor who excels at generating atmospheric and practical planning advice based strictly on local meteorology. Keep responses elegant, structured, and in precise JSON.",
        temperature: 0.7,
      }
    });

    const responseText = response.text || "";
    // Parse the JSON output safely
    const insights = JSON.parse(responseText.trim());
    res.json({ ...insights, isFallback: false });

  } catch (error) {
    console.error("Error generating Gemini weather insights:", error);
    // If Gemini fails, gracefully send the fallback so the UI never breaks
    const fallback = generateFallbackInsights(city, currentTemp, weatherCode, weatherDesc, forecast || []);
    res.json(fallback);
  }
});

// Vite & Static file serving setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Weather Intelligence server running at http://localhost:${PORT}`);
  });
}

startServer();
