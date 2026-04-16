import Image from "next/image"
import Link from "next/link"
import { platformConfig } from "@/lib/platform-config"

interface PlatformLogoProps {
  className?: string
  showText?: boolean
  linkToHome?: boolean
}

export function PlatformLogo({ className = "", showText = true, linkToHome = true }: PlatformLogoProps) {
  const renderLogo = () => {
    if (!platformConfig.logo) return null

    const baseWidth = platformConfig.logo.width || 120
    const baseHeight = platformConfig.logo.height || 40
    const mobileWidth = Math.round(baseWidth * 0.6) // 40% smaller on mobile
    const mobileHeight = Math.round(baseHeight * 0.6)

    // If logo has a React component, use it
    if (platformConfig.logo.component) {
      const LogoComponent = platformConfig.logo.component
      return (
        <div
          className="object-contain"
          style={{
            width: `clamp(${mobileWidth}px, 4vw + ${mobileWidth}px, ${baseWidth}px)`,
            height: `clamp(${mobileHeight}px, 3vw + ${mobileHeight}px, ${baseHeight}px)`,
          }}
        >
          <LogoComponent className="w-full h-full" />
        </div>
      )
    }

    // If logo has a src URL, use Image component
    if (platformConfig.logo.src) {
      return (
        <div className="relative">
          <Image
            src={platformConfig.logo.src || "/placeholder.svg"}
            alt={platformConfig.logo.alt}
            width={mobileWidth}
            height={mobileHeight}
            className="object-contain sm:hidden"
            priority
          />
          <Image
            src={platformConfig.logo.src || "/placeholder.svg"}
            alt={platformConfig.logo.alt}
            width={baseWidth}
            height={baseHeight}
            className="object-contain hidden sm:block"
            priority
          />
        </div>
      )
    }

    return null
  }

  const logoContent = (
    <div className={`flex items-center space-x-2 ${className}`}>
      {renderLogo()}
      {showText && <h1 className="text-2xl font-bold text-primary font-display">{platformConfig.name}</h1>}
    </div>
  )

  if (linkToHome) {
    return (
      <Link href="/home" className="flex items-center">
        {logoContent}
      </Link>
    )
  }

  return logoContent
}
