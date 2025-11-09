"use client"

import React from "react"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { WeatherIcon } from "./WeatherIcon"

export interface CurrentConditionsData {
  temp: number
  description: string
  feelsLike: number
  humidity: number
  windKph: number
  icon: string
  updatedAt: string
}

export interface CurrentConditionsCardProps {
  city: string
  data: CurrentConditionsData | null
  className?: string
}

const formatUpdatedAt = (timestamp: string): string => {
  if (!timestamp) return ""
  const date = new Date(timestamp)
  if (Number.isNaN(date.getTime())) return ""
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}

export const CurrentConditionsCard: React.FC<CurrentConditionsCardProps> = ({
  city,
  data,
  className,
}) => {
  const hasData = !!data
  const time = data ? formatUpdatedAt(data.updatedAt) : ""

  return (
    <Card
      className={cn(
        "mt-4 w-full rounded-3xl bg-gradient-to-b from-slate-900/95 via-slate-950 to-black px-4 py-4 text-slate-100 shadow-[0_18px_70px_rgba(15,23,42,0.8)]",
        "border border-sky-500/10",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <p className="text-[10px] uppercase tracking-[0.22em] text-sky-400/80">
            Now in
          </p>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-slate-50">
            {city || "Choose a city"}
          </h1>
          {hasData && (
            <p className="text-[11px] text-slate-400">
              Updated {time || "moments ago"}
            </p>
          )}
        </div>
        <div className="flex flex-col items-end gap-1">
          <WeatherIcon
            icon={data?.icon || (hasData ? data!.description : "cloudy")}
            description={data?.description}
            size={40}
          />
          {hasData && (
            <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-sky-400/80">
              {data.description}
            </span>
          )}
        </div>
      </div>

      {hasData ? (
        <>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-5xl font-semibold leading-none tracking-[-0.04em] text-slate-50">
              {Math.round(data.temp)}°
            </span>
            <span className="text-xs font-medium uppercase tracking-[0.16em] text-slate-400">
              Feels like {Math.round(data.feelsLike)}°C
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 text-[10px] text-slate-300">
            <div className="flex flex-col gap-1">
              <span className="text-[9px] uppercase tracking-[0.18em] text-slate-500">
                Humidity
              </span>
              <span className="text-sm font-semibold text-slate-50">
                {Math.round(data.humidity)}%
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[9px] uppercase tracking-[0.18em] text-slate-500">
                Wind
              </span>
              <span className="text-sm font-semibold text-slate-50">
                {Math.round(data.windKph)} km/h
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[9px] uppercase tracking-[0.18em] text-slate-500">
                Mood
              </span>
              <span className="text-sm font-semibold text-sky-300">
                {data.description}
              </span>
            </div>
          </div>
        </>
      ) : (
        <div className="mt-4 rounded-2xl bg-slate-900/80 px-3 py-3 text-[11px] leading-relaxed text-slate-300">
          <p className="font-medium text-slate-100">
            Search for a city to see current conditions.
          </p>
          <p className="mt-1 text-slate-400">
            Use "Sample" for a curated demo forecast or type any city name and
            tap "Apply" to generate a deterministic local outlook.
          </p>
        </div>
      )}
    </Card>
  )
}

export default CurrentConditionsCard
