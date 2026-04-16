"use client"

import React, { useState } from 'react'
import { Card, CardContent } from "@/components/ui/card"
import { PulseIcon } from "./icons"

interface Provider {
  id: string
  title: string
  image_url: string
  slug: string
  gameCount?: number
}

interface ProviderCardProps {
  provider: Provider
}

const ProviderCard: React.FC<ProviderCardProps> = ({ provider }) => {
  const [isLoaded, setIsLoaded] = useState(false)
  const [hasError, setHasError] = useState(false)
  
  return (
    <div className="flex-shrink-0 w-40 flex flex-col items-center space-y-2">
      <a href={`/providers/${provider.slug}`} className="block w-full">
        <Card className="relative bg-muted/70 rounded-xl h-24 w-full flex items-center justify-center p-4 transition-all duration-300 hover:bg-muted cursor-pointer group">
          {/* Loading skeleton */}
          {!isLoaded && !hasError && (
            <div className="absolute inset-0 bg-muted animate-pulse rounded-xl flex items-center justify-center">
              <div className="w-8 h-8 bg-muted-foreground/20 rounded"></div>
            </div>
          )}
          <CardContent className="p-0 w-full h-full flex items-center justify-center">
            {hasError ? (
              <div className="text-muted-foreground text-xs text-center">
                <div className="w-8 h-8 bg-muted rounded flex items-center justify-center mb-1">
                  <span className="text-xs font-bold">{provider.title.charAt(0)}</span>
                </div>
                <span className="text-xs">{provider.title}</span>
              </div>
            ) : (
              <img
                src={provider.image_url}
                alt={provider.title}
                className={`max-h-full max-w-full object-contain transition-opacity duration-300 ${
                  isLoaded ? 'opacity-100' : 'opacity-0'
                }`}
                onLoad={() => setIsLoaded(true)}
                onError={() => {
                  setHasError(true)
                  setIsLoaded(true)
                }}
                loading="lazy"
                decoding="async"
              />
            )}
          </CardContent>
        </Card>
      </a>
      <div className="w-full flex items-center space-x-1.5">
        <PulseIcon className="w-4 h-4 text-primary" />
        <p className="text-xs text-muted-foreground font-medium">
          <span className="font-bold">{(provider.gameCount || 0).toLocaleString()}</span> games
        </p>
      </div>
    </div>
  )
}

export default ProviderCard
