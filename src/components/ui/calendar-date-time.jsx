"use client"

import * as React from "react"
import { ChevronDownIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export function CalendarDateTime({ 
  dateValue, 
  timeValue, 
  onDateChange, 
  onTimeChange, 
  dateLabel = "Date", 
  timeLabel = "Time",
  placeholder = "Select date",
  className = "",
  error = false 
}) {
  const [open, setOpen] = React.useState(false)

  const handleDateSelect = (selectedDate) => {
    onDateChange(selectedDate)
    setOpen(false)
  }

  return (
    <div className={`flex gap-4 ${className}`}>
      <div className="flex flex-col gap-2 flex-1">
        <Label htmlFor="date-picker" className="text-sm font-medium">
          {dateLabel}
        </Label>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              id="date-picker"
              className={`h-9 justify-between font-normal ${error ? 'border-red-500' : ''}`}
            >
              {dateValue ? dateValue.toLocaleDateString() : placeholder}
              <ChevronDownIcon className="h-4 w-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto overflow-hidden p-0" align="start">
            <Calendar
              mode="single"
              selected={dateValue}
              captionLayout="dropdown"
              onSelect={handleDateSelect}
            />
          </PopoverContent>
        </Popover>
      </div>
      <div className="flex flex-col gap-2 flex-1">
        <Label htmlFor="time-picker" className="text-sm font-medium">
          {timeLabel}
        </Label>
        <Input
          type="time"
          id="time-picker"
          step="1"
          value={timeValue || ""}
          onChange={(e) => onTimeChange(e.target.value)}
          className={`h-9 bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none ${error ? 'border-red-500' : ''}`}
        />
      </div>
    </div>
  )
}