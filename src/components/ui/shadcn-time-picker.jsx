"use client"

import * as React from "react"
import { Input } from "@/components/ui/input"

export function ShadcnTimePicker({ 
  value, 
  onChange, 
  placeholder = "Select time",
  className = "",
  error = false 
}) {
  const handleTimeChange = (e) => {
    onChange(e.target.value);
  };

  return (
    <Input
      type="time"
      value={value || ""}
      onChange={handleTimeChange}
      placeholder={placeholder}
      className={`h-9 bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none ${error ? 'border-red-500' : ''} ${className}`}
    />
  )
}