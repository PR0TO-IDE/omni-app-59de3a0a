"use client"

import React from "react"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { WeatherIcon } from "./WeatherIcon"

export interface ForecastDay {
  date: string
  min: number
  max: number
  description: string
  icon: string
}

export interface ForecastListProps {
  days: ForecastDay[]
  className?: string
}

const formatDateLabel = (iso: string): string => {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  const weekday = date.toLocaleDateString(undefined, { weekday: "short" })
  const day = date.getDate()
  return `${weekday} ${day}`
}

export const ForecastList: React.FC<ForecastListProps> = ({ days, className }) => {
  if (!days || days.length === 0) {
    return (
      <p className={cn("mt-3 px-1 text-[10px] text-slate-500", className)}>
        5-day forecast will appear here once you apply a city or load sample data.
      </p>
    )
  }

  return (
    <div
      className={cn(
        "mt-4 flex flex-col gap-2 px-1 pb-4",
        className
      )}
    >
      {days.map((day) => (
        <Card
          key={day.date}
          className={
            "flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border border-slate-800/80 bg-slate-950/95 px-3 py-2.5 text-slate-100 shadow-[0_10px_40px_rgba(15,23,42,0.6)]"
          }
        >
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold tracking-[0.08em] text-slate-300">
              {formatDateLabel(day.date)}
            </span>
            <span className="text-[10px] text-slate-500">{day.description}</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-baseline gap-1">
              <span className="text-sm font-semibold text-sky-300">
                {Math.round(day.max)}°
              </span>
              <span className="text-[10px] text-slate-500">
                / {Math.round(day.min)}°
              </span>
            </div>
            <WeatherIcon
              icon={day.icon || day.description}
              description={day.description}
              size={26}
            />
          </div>
        </Card>
      ))}
    </div>
  )
}

export default ForecastList
