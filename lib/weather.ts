import type { WeatherDay } from './types';

const WMO: Record<number, string> = {
  0: 'Clear', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Foggy', 48: 'Foggy', 51: 'Light drizzle', 53: 'Drizzle', 55: 'Heavy drizzle',
  61: 'Light rain', 63: 'Rain', 65: 'Heavy rain', 71: 'Light snow', 73: 'Snow', 75: 'Heavy snow',
  80: 'Showers', 81: 'Showers', 82: 'Heavy showers', 95: 'Thunderstorm', 96: 'Thunderstorm', 99: 'Thunderstorm',
};

export const weatherLabel = (code: number) => WMO[code] ?? 'Mixed skies';

export interface Place {
  name: string;
  latitude: number;
  longitude: number;
}

export const KNOWN_CITIES: Place[] = [
  { name: 'Kurnool', latitude: 15.8281, longitude: 78.0373 },
  { name: 'Hyderabad', latitude: 17.385, longitude: 78.4867 },
  { name: 'Bengaluru', latitude: 12.9716, longitude: 77.5946 },
  { name: 'Chennai', latitude: 13.0827, longitude: 80.2707 },
  { name: 'Mumbai', latitude: 19.076, longitude: 72.8777 },
  { name: 'Delhi', latitude: 28.6139, longitude: 77.209 },
  { name: 'Kolkata', latitude: 22.5726, longitude: 88.3639 },
  { name: 'Pune', latitude: 18.5204, longitude: 73.8567 },
  { name: 'London', latitude: 51.5072, longitude: -0.1276 },
  { name: 'New York', latitude: 40.7128, longitude: -74.006 },
];

export async function geocodeCity(city: string): Promise<Place | null> {
  const known = KNOWN_CITIES.find((place) => place.name.toLowerCase() === city.trim().toLowerCase());
  if (known) return known;
  try {
    const response = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`,
    );
    if (!response.ok) return null;
    const data = (await response.json()) as { results?: { name: string; latitude: number; longitude: number }[] };
    const first = data.results?.[0];
    return first ? { name: first.name, latitude: first.latitude, longitude: first.longitude } : null;
  } catch {
    return null;
  }
}

export async function fetchForecast(place: Place, days = 7): Promise<WeatherDay[] | null> {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&daily=temperature_2m_max,weather_code&timezone=auto&forecast_days=${days}`;
    const response = await fetch(url);
    if (!response.ok) return null;
    const data = (await response.json()) as {
      daily?: { time: string[]; temperature_2m_max: number[]; weather_code: number[] };
    };
    if (!data.daily) return null;
    return data.daily.time.map((date, index) => ({
      date,
      temp: Math.round(data.daily!.temperature_2m_max[index] ?? 27),
      code: data.daily!.weather_code[index] ?? 0,
      label: weatherLabel(data.daily!.weather_code[index] ?? 0),
    }));
  } catch {
    return null;
  }
}

export function getBrowserLocation(): Promise<{ latitude: number; longitude: number } | null> {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({ latitude: position.coords.latitude, longitude: position.coords.longitude }),
      () => resolve(null),
      { timeout: 8000, maximumAge: 600_000 },
    );
  });
}
