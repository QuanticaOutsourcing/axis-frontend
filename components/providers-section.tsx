"use client"

import React, { useRef, useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ChevronLeft, ChevronRight, Joystick } from "lucide-react"
import ProviderCard from './provider-card'

interface Provider {
  id: string
  title: string
  image_url: string
  slug: string
  gameCount?: number
}

const ShowAllCard: React.FC<{ href: string }> = ({ href }) => {
  return (
    <div className="flex-shrink-0 w-40 flex flex-col items-center space-y-2">
      <a href={href} className="block w-full">
        <Card className="relative bg-muted/70 rounded-xl h-24 w-full flex items-center justify-center p-4 transition-all duration-300 hover:bg-muted cursor-pointer group">
          <CardContent className="p-0 w-full h-full flex flex-col items-center justify-center">
            <div className="w-8 h-8 bg-card rounded-xl flex items-center justify-center mb-1 transition-transform group-hover:scale-110 border border-border">
              <ChevronRight className="w-4 h-4 text-primary" />
            </div>
            <p className="text-xs font-bold text-foreground">Show All</p>
          </CardContent>
        </Card>
      </a>
      <div className="w-full flex items-center space-x-1.5">
        <Joystick className="w-4 h-4 text-primary" />
        <p className="text-xs text-muted-foreground font-medium">
          <span className="font-bold">All</span> providers
        </p>
      </div>
    </div>
  )
}

interface ProvidersSectionProps {
  providers: Provider[]
}

const ProvidersSection: React.FC<ProvidersSectionProps> = ({ providers }) => {
  const scrollContainer = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  // Preload first few provider images for better UX
  useEffect(() => {
    const preloadImages = () => {
      // Preload first 6 provider images
      providers.slice(0, 6).forEach(provider => {
        const img = new Image()
        img.src = provider.image_url
      })
    }
    
    preloadImages()
  }, [providers])

  // Check scroll state
  const checkScrollState = () => {
    if (scrollContainer.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainer.current
      setCanScrollLeft(scrollLeft > 0)
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1)
    }
  }

  // Check scroll state on mount and when providers change
  useEffect(() => {
    checkScrollState()
    const container = scrollContainer.current
    if (container) {
      container.addEventListener('scroll', checkScrollState)
      return () => container.removeEventListener('scroll', checkScrollState)
    }
  }, [providers])

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainer.current) {
      const scrollAmount = direction === 'left' ? -300 : 300
      scrollContainer.current.scrollBy({ left: scrollAmount, behavior: 'smooth' })
      // Check scroll state after scrolling
      setTimeout(checkScrollState, 100)
    }
  }

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-1.5">
          <Joystick className="h-6 w-6 text-foreground" />
          <h2 className="text-xl font-bold font-display tracking-tight text-foreground">Providers</h2>
        </div>
        {(canScrollLeft || canScrollRight) && (
          <div className="flex items-center">
            <Button 
              onClick={() => scroll('left')} 
              aria-label="Scroll left" 
              variant="outline"
              size="icon"
              className="rounded-l-full border-r-0"
              disabled={!canScrollLeft}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button 
              onClick={() => scroll('right')} 
              aria-label="Scroll right" 
              variant="outline"
              size="icon"
              className="rounded-r-full"
              disabled={!canScrollRight}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
      <div className="relative">
        <div ref={scrollContainer} className="flex items-start space-x-4 overflow-x-auto pb-4 pr-20 scrollbar-hide">
          {providers.map((provider) => (
            <ProviderCard key={provider.id} provider={provider} />
          ))}
          <ShowAllCard href="/providers" />
        </div>
        {/* Gradient overlay to indicate scrollability */}
        <div className="absolute top-0 right-0 bottom-0 w-20 bg-gradient-to-l from-background to-transparent pointer-events-none"></div>
      </div>
    </section>
  )
}

export default ProvidersSection
