import React from 'react'

export interface PlatformConfig {
  name: string
  title: string
  description: string
  logo?: {
    src?: string
    component?: React.ComponentType<{ className?: string }>
    alt: string
    width?: number
    height?: number
  }
  favicon?: string
  colors?: {
    primary?: string
    secondary?: string
  }
  social?: {
    facebook?: string
    instagram?: string
    twitter?: string
    youtube?: string
  }
}

// Import the Logo component
import Logo from '../components/logo'

// Default configuration - can be overridden for different platforms
const defaultConfig: PlatformConfig = {
  name: "Cool Casino",
  title: "Cool Casino - Your Ultimate Gaming Destination",
  description: "Your ultimate gaming destination",
  logo: {
    component: Logo,
    alt: "Cool Casino Logo",
    width: 124
  },
  social: {
    facebook: "https://www.facebook.com",
    instagram: "https://www.instagram.com",
    twitter: "https://x.com",
    youtube: "https://www.youtube.com",
  },
}

// Platform-specific configurations
const platformConfigs: Record<string, PlatformConfig> = {
  coolcasino: defaultConfig,

  // Example alternative platform configuration
  casino: {
    name: "Casino Elite",
    title: "Casino Elite - Premium Gaming Experience",
    description: "Premium gaming experience with exclusive games",
    logo: {
      src: "/casino-logo.png",
      alt: "Casino Elite Logo",
      width: 140,
      height: 45,
    },
  },

  // Another example platform
  slots: {
    name: "SlotMaster",
    title: "SlotMaster - Best Slot Games Online",
    description: "The best slot games and casino entertainment",
    logo: {
      src: "/slots-logo.png",
      alt: "SlotMaster Logo",
      width: 130,
      height: 42,
    },
  },
}

// Get current platform from environment variable or default to 'cool-casino'
const currentPlatform = process.env.NEXT_PUBLIC_PLATFORM || "cool-casino"

// Export the current platform configuration
export const platformConfig = platformConfigs[currentPlatform] || defaultConfig

// Helper function to get platform-specific page title
export function getPageTitle(pageTitle?: string): string {
  if (!pageTitle) return platformConfig.title
  return `${pageTitle} - ${platformConfig.name}`
}

// Helper function to get platform name for use in content
export function getPlatformName(): string {
  return platformConfig.name
}
