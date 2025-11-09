"use client"

import React, { useCallback, useEffect, useState } from "react"
import { api } from "@/lib/api"
import { cn } from "@/lib/utils"
import LocationSearchBar from "./components/LocationSearchBar"
import CurrentConditionsCard, {
  CurrentConditionsData,
} from "./components/CurrentConditionsCard"
import ForecastList, { ForecastDay } from "./components/ForecastList"

export interface WeatherState {
  city: string
  current: CurrentConditionsData | null
  forecast: ForecastDay[]
}

const WEATHER_STORAGE_KEY = "weather_state"

const createHash = (input: string): number => {
  let hash = 0
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i)
    hash |= 0
  }
  return Math.abs(hash)
}

const pickDescription = (hash: number): string => {
  const options = [
    "clear sky",
    "sunny intervals",
    "scattered clouds",
    "overcast",
    "light breeze",
    "coastal haze",
    "light rain",
    "showers nearby",
    "evening drizzle",
    "cool and crisp",
  ]
  return options[hash % options.length]
}

const mapDescriptionToIcon = (description: string): string => {
  const d = description.toLowerCase()
  if (d.includes("rain") || d.includes("shower") || d.includes("drizzle")) return "rain"
  if (d.includes("storm") || d.includes("thunder")) return "storm"
  if (d.includes("snow")) return "snow"
  if (d.includes("overcast")) return "overcast"
  if (d.includes("cloud")) return "cloudy"
  if (d.includes("haze") || d.includes("fog")) return "fog"
  if (d.includes("breeze") || d.includes("wind")) return "wind"
  if (d.includes("sunny") || d.includes("clear")) return "sunny"
  return "cloudy"
}

const generateForecast = (city: string, baseTemp: number, baseHash: number): ForecastDay[] => {
  const days: ForecastDay[] = []
  const now = new Date()

  for (let i = 1; i <= 5; i += 1) {
    const dayHash = (baseHash + i * 97) % 997
    const date = new Date(now)
    date.setDate(now.getDate() + i)

    const swing = (dayHash % 8) - 3
    const max = baseTemp + swing + (dayHash % 3)
    const min = max - (3 + (dayHash % 4))

    const desc = pickDescription(dayHash + city.length)
    const icon = mapDescriptionToIcon(desc)

    days.push({
      date: date.toISOString(),
      min,
      max,
      description: desc,
      icon,
    })
  }

  return days
}

const generateWeatherForCity = (cityRaw: string): WeatherState => {
  const city = cityRaw.trim()
  const hash = createHash(city.toLowerCase() || "skycast")

  const baseTemp = 6 + (hash % 22)
  const humidity = 35 + (hash % 55)
  const wind = 4 + (hash % 26)

  const description = pickDescription(hash)
  const icon = mapDescriptionToIcon(description)

  const current: CurrentConditionsData = {
    temp: baseTemp,
    feelsLike: baseTemp - 1 + ((hash % 3) - 1),
    humidity,
    windKph: wind,
    description,
    icon,
    updatedAt: new Date().toISOString(),
  }

  const forecast = generateForecast(city, baseTemp, hash)

  return {
    city,
    current,
    forecast,
  }
}

const SAMPLE_CITY = "San Francisco"

const getSampleWeather = (): WeatherState => {
  // Deterministic sample: tuned for a mild coastal pattern
  const city = SAMPLE_CITY
  const baseTemp = 18
  const description = "coastal haze & sun breaks"
  const icon = "partly-cloudy"

  const current: CurrentConditionsData = {
    temp: baseTemp,
    feelsLike: 17,
    humidity: 72,
    windKph: 18,
    description,
    icon,
    updatedAt: new Date().toISOString(),
  }

  const now = new Date()
  const forecast: ForecastDay[] = Array.from({ length: 5 }).map((_, index) => {
    const date = new Date(now)
    date.setDate(now.getDate() + index + 1)

    const pattern = [
      { min: 14, max: 19, desc: "low clouds, gentle breeze", icon: "cloudy" },
      { min: 13, max: 21, desc: "sunny intervals, cool wind", icon: "sunny" },
      { min: 14, max: 18, desc: "marine layer lingering", icon: "fog" },
      { min: 15, max: 20, desc: "mild, bright afternoon", icon: "partly-cloudy" },
      { min: 14, max: 19, desc: "patchy fog, calm seas", icon: "fog" },
    ][index]

    return {
      date: date.toISOString(),
      min: pattern.min,
      max: pattern.max,
      description: pattern.desc,
      icon: pattern.icon,
    }
  })

  return { city, current, forecast }
}

const isValidWeatherState = (value: unknown): value is WeatherState => {
  if (!value || typeof value !== "object") return false
  const v = value as WeatherState
  if (typeof v.city !== "string") return false
  if (!Array.isArray(v.forecast)) return false

  if (v.current) {
    const c = v.current as CurrentConditionsData
    if (
      typeof c.temp !== "number" ||
      typeof c.feelsLike !== "number" ||
      typeof c.humidity !== "number" ||
      typeof c.windKph !== "number" ||
      typeof c.description !== "string" ||
      typeof c.icon !== "string" ||
      typeof c.updatedAt !== "string"
    ) {
      return false
    }
  }

  for (const d of v.forecast) {
    if (
      typeof d.date !== "string" ||
      typeof d.min !== "number" ||
      typeof d.max !== "number" ||
      typeof d.description !== "string" ||
      typeof d.icon !== "string"
    ) {
      return false
    }
  }

  return true
}

const WeatherDashboard: React.FC = () => {
  const [cityInput, setCityInput] = useState<string>("")
  const [weather, setWeather] = useState<WeatherState | null>(null)
  const [hydrated, setHydrated] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load from localStorage on mount
  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const stored = await api.get<unknown | WeatherState>(
          WEATHER_STORAGE_KEY,
          null as unknown as WeatherState | null
        )
        if (!active) return
        if (stored && isValidWeatherState(stored)) {
          setWeather(stored)
          setCityInput(stored.city)
        }
      } catch (e) {
        console.error("Failed to load weather state", e)
      } finally {
        if (active) setHydrated(true)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  // Persist on change
  useEffect(() => {
    if (!hydrated) return
    const persist = async () => {
      try {
        if (weather) {
          await api.set<WeatherState>(WEATHER_STORAGE_KEY, weather)
        }
      } catch (e) {
        console.error("Failed to persist weather state", e)
      }
    }
    void persist()
  }, [weather, hydrated])

  const handleCityInputChange = useCallback((value: string) => {
    setCityInput(value)
    setError(null)
  }, [])

  const handleApplyCity = useCallback(() => {
    const trimmed = cityInput.trim()
    if (!trimmed) return
    const next = generateWeatherForCity(trimmed)
    setWeather(next)
    setError(null)
  }, [cityInput])

  const handleUseSampleData = useCallback(() => {
    const sample = getSampleWeather()
    setWeather(sample)
    setCityInput(sample.city)
    setError(null)
  }, [])

  const handleClearData = useCallback(() => {
    const clear = async () => {
      try {
        await api.delete(WEATHER_STORAGE_KEY)
      } catch (e) {
        console.error("Failed to clear weather state", e)
      } finally {
        setWeather(null)
        setCityInput("")
        setError(null)
      }
    }
    void clear()
  }, [])

  return (
    <main
      className={cn(
        "flex min-h-screen flex-col bg-black text-slate-50",
        "bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.07),transparent_65%)]"
      )}
    >
      <LocationSearchBar
        cityInput={cityInput}
        onCityInputChange={handleCityInputChange}
        onApplyCity={handleApplyCity}
        onUseSampleData={handleUseSampleData}
        onClearData={handleClearData}
      />

      <section className="flex flex-1 flex-col px-4 pb-6">
        {error && (
          <div className="mt-3 rounded-2xl bg-red-500/10 px-3 py-2 text-[11px] text-red-300">
            {error}
          </div>
        )}

        <CurrentConditionsCard
          city={weather?.city || cityInput}
          data={weather?.current || null}
          className="mt-3"
        />

        <div className="mt-5 flex items-center justify-between px-1">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
            Next 5 days
          </h2>
          {weather?.city && (
            <span className="text-[9px] text-slate-500">
              Synthetic outlook for {weather.city}
            </span>
          )}
        </div>

        <ForecastList days={weather?.forecast || []} />
      </section>
    </main>
  )
}

export default WeatherDashboard
