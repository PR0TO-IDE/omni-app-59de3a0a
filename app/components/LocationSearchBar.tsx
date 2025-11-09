"use client"

import React from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface LocationSearchBarProps {
  cityInput: string
  onCityInputChange: (value: string) => void
  onApplyCity: () => void
  onUseSampleData: () => void
  onClearData: () => void
  className?: string
}

export const LocationSearchBar: React.FC<LocationSearchBarProps> = ({
  cityInput,
  onCityInputChange,
  onApplyCity,
  onUseSampleData,
  onClearData,
  className,
}) => {
  const isApplyDisabled = !cityInput || cityInput.trim().length === 0

  return (
    <div
      className={cn(
        "sticky top-0 z-30 flex flex-col gap-3 border-b border-white/5 bg-black/95 px-4 pt-4 pb-3 backdrop-blur",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex flex-col leading-tight">
          <span className="text-[10px] uppercase tracking-[0.22em] text-sky-400/70">
            SkyCast
          </span>
          <span className="text-sm font-medium text-slate-100/90 tracking-[0.04em]">
            Local micro-forecast
          </span>
        </div>
        <span className="rounded-full bg-sky-500/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-sky-400">
          Offline-first
        </span>
      </div>

      <div className="flex w-full items-center gap-2">
        <Input
          value={cityInput}
          onChange={(e) => onCityInputChange(e.target.value)}
          placeholder="Search city or region"
          className="h-11 flex-1 rounded-xl border-none bg-slate-900/90 px-3.5 text-[15px] font-medium tracking-[0.02em] text-slate-50 placeholder:text-slate-500 focus-visible:ring-1 focus-visible:ring-sky-500/80"
          inputMode="text"
          aria-label="City name"
        />
      </div>

      <div className="grid w-full grid-cols-3 gap-2">
        <Button
          onClick={onApplyCity}
          disabled={isApplyDisabled}
          className="min-h-[44px] rounded-xl bg-sky-500 text-xs font-semibold uppercase tracking-[0.16em] text-black hover:bg-sky-400/95"
        >
          Apply
        </Button>
        <Button
          onClick={onUseSampleData}
          type="button"
          variant="secondary"
          className="min-h-[44px] rounded-xl bg-slate-800/90 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-50 hover:bg-slate-700"
        >
          Sample
        </Button>
        <Button
          onClick={onClearData}
          type="button"
          variant="ghost"
          className="min-h-[44px] rounded-xl border border-red-500/40 bg-red-500/5 text-[11px] font-semibold uppercase tracking-[0.16em] text-red-400 hover:bg-red-500/15 hover:text-red-300"
        >
          Clear
        </Button>
      </div>
    </div>
  )
}

export default LocationSearchBar
