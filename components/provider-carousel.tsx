"use client"

import Link from "next/link"
import { useRef, useEffect } from "react"
import ProviderImage from "./provider-image"
import { cn } from "@/lib/utils"

interface Provider {
  id: string
  title: string
  image_url: string
  slug: string
  gameCount?: number
}

interface ProviderCarouselProps {
  providers: Provider[]
  activeProviderId: string
}

export default function ProviderCarousel({ providers, activeProviderId }: ProviderCarouselProps) {
  const activeRef = useRef<HTMLAnchorElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  // Scroll active provider into view on mount
  useEffect(() => {
    if (activeRef.current && containerRef.current) {
      const container = containerRef.current
      const active = activeRef.current
      const containerWidth = container.offsetWidth
      const activeLeft = active.offsetLeft
      const activeWidth = active.offsetWidth
      
      // Scroll to center the active provider
      container.scrollLeft = activeLeft - (containerWidth / 2) + (activeWidth / 2)
    }
  }, [activeProviderId])

  return (
    <div className="w-full mb-6 z-50">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold -mb-2">Choose provider:</h2>
        <Link 
          href="/providers" 
          className="text-sm text-primary hover:underline font-medium"
        >
          SHOW ALL →
        </Link>
      </div>
      
      <div 
        ref={containerRef}
        className="flex gap-3 overflow-x-auto p-3 py-6 -mt-4 hide-scrollbar"
      >
        {providers
          .filter(p => (p.gameCount ?? 0) > 0)
          .map((provider) => {
            const isActive = provider.id === activeProviderId
            
            return (
              <Link
                key={provider.id}
                href={`/providers/${provider.slug}`}
                ref={isActive ? activeRef : null}
                className={cn(
                  "flex-shrink-0 rounded-xl transition-all duration-300 overflow-hidden",
                  "border relative",
                  isActive
                    ? "border-primary shadow-[0_0_15px_rgba(254,19,156,0.2)] scale-105 z-10"
                    : "border-border opacity-90 hover:opacity-100 hover:border-muted-foreground/30 hover:shadow-md hover:scale-101"
                )}
                style={{ width: '185px', height: '85px' }}
              >
                <div className={cn(
                  "w-full h-full flex items-center justify-center p-4",
                  "transition-all duration-300",
                  isActive 
                    ? "bg-gradient-to-br from-primary/10 via-primary/5 to-transparent" 
                    : "bg-card hover:bg-muted/50"
                )}>
                  {provider.image_url ? (
                    <div className={cn(
                      "transition-all duration-300",
                      isActive ? "brightness-110 saturate-105" : "brightness-95 saturate-90 grayscale-[15%]"
                    )}>
                      <ProviderImage
                        src={provider.image_url}
                        alt={provider.title}
                        title={provider.title}
                        size="small"
                      />
                    </div>
                  ) : (
                    <div className={cn(
                      "text-2xl font-bold text-muted-foreground",
                      isActive ? "opacity-100" : "opacity-70"
                    )}>
                      {provider.title.charAt(0)}
                    </div>
                  )}
                </div>
                {isActive && (
                  <div className="absolute inset-0 rounded-xl pointer-events-none">
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/8 via-transparent to-primary/8 rounded-xl" />
                  </div>
                )}
              </Link>
            )
          })}
      </div>
    </div>
  )
}

