import React from "react"
import { platformConfig } from "@/lib/platform-config"

interface SimpleLogoProps {
  className?: string
}

export function SimpleLogo({ className = "" }: SimpleLogoProps) {
  const LogoComponent = platformConfig.logo?.component
  
  if (!LogoComponent) {
    return null
  }

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <LogoComponent className="h-8 w-auto" />
    </div>
  )
}
