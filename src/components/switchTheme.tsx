"use client"

import React, { useState, useLayoutEffect } from "react"
import { Moon, Sun } from "lucide-react"
import { Switch } from "@/components/ui/switch"
import { useTheme } from "next-themes"

export default function ThemeSwitcher() {
  const [mounted, setMounted] = useState(false)
  const { setTheme, resolvedTheme } = useTheme()

  const handleThemeChange = React.useCallback(
    (checked: boolean) => {
      setTheme(checked ? "dark" : "light")
    },
    [setTheme],
  )

  useLayoutEffect(() => {
    setMounted(true)
  }, []) // Vide, pas de dépendances qui changent

  if (!mounted) {
    // Rendu neutre côté serveur pour éviter l'erreur d'hydration
    return (
      <div className="flex items-center space-x-3">
        <Sun className="size-4" />
        <Switch
          checked={false}
          onCheckedChange={() => {}}
          aria-label="Toggle theme"
          disabled
        />
        <Moon className="size-4" />
      </div>
    )
  }

  const isDark = resolvedTheme === "dark"

  return (
    <div className="flex items-center space-x-3">
      <Sun className="size-4" />
      <Switch
        checked={isDark}
        onCheckedChange={handleThemeChange}
        aria-label="Toggle theme"
      />
      <Moon className="size-4" />
    </div>
  )
}
