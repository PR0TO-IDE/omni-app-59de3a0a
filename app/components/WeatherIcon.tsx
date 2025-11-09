"use client"

import React from "react"

export type WeatherIconKey =
  | "sunny"
  | "clear"
  | "partly-cloudy"
  | "cloudy"
  | "overcast"
  | "rain"
  | "drizzle"
  | "storm"
  | "thunderstorm"
  | "snow"
  | "fog"
  | "wind"
  | "night"
  | string

export interface WeatherIconProps {
  icon: WeatherIconKey
  description?: string
  size?: number
  className?: string
}

const normalize = (value: string): string => {
  return value.trim().toLowerCase()
}

const resolveEmoji = (icon: string, description?: string): string => {
  const source = normalize(icon || description || "")

  if (!source) return "☁️"

  if (source.includes("thunder") || source.includes("storm")) return "⛈️"
  if (source.includes("rain") || source.includes("shower") || source.includes("drizzle")) return "🌧️"
  if (source.includes("snow") || source.includes("sleet")) return "❄️"
  if (source.includes("fog") || source.includes("mist") || source.includes("haze")) return "🌫️"
  if (source.includes("wind") || source.includes("breeze")) return "💨"
  if (source.includes("sunny") || source.includes("clear") || source.includes("hot")) return "☀️"
  if (source.includes("partly") || source.includes("clouds") || source.includes("broken")) return "⛅"
  if (source.includes("cloud")) return "☁️"
  if (source.includes("night") || source.includes("moon")) return "🌙"

  switch (normalize(icon)) {
    case "01d":
    case "sunny":
      return "☀️"
    case "01n":
    case "night":
      return "🌙"
    case "02d":
    case "02n":
    case "partly-cloudy":
      return "⛅"
    case "03d":
    case "03n":
    case "cloudy":
    case "overcast":
      return "☁️"
    case "09d":
    case "09n":
    case "10d":
    case "10n":
    case "rain":
    case "drizzle":
      return "🌧️"
    case "11d":
    case "11n":
    case "storm":
    case "thunderstorm":
      return "⛈️"
    case "13d":
    case "13n":
    case "snow":
      return "❄️"
    case "50d":
    case "50n":
    case "fog":
      return "🌫️"
    case "wind":
      return "💨"
    default:
      return "☁️"
  }
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({
  icon,
  description,
  size = 30,
  className,
}) => {
  const emoji = resolveEmoji(icon, description)

  const mergedClassName = [
    "inline-flex items-center justify-center select-none align-middle",
    "text-[28px] leading-none",
    className,
  ]
    .filter(Boolean)
    .join(" ")

  const style: React.CSSProperties = {
    fontSize: `${size}px`,
    lineHeight: 1,
  }

  return (
    <span
      aria-label={description || icon}
      role="img"
      className={mergedClassName}
      style={style}
    >
      {emoji}
    </span>
  )
}

export default WeatherIcon
