"use client"

import React from "react"
import { Moon, Sun } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { useTheme } from "next-themes"

export default function ThemeSwitcher() {
  const { setTheme, theme } = useTheme()

  const isDark = theme === "dark"

  return (
    <div className="flex items-center space-x-3">
      <Sun className="size-4" />
      <Switch
        defaultChecked={isDark}
        onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
        aria-label="Toggle theme"
      />
      <Moon className="size-4" />
    </div>
  )
}
