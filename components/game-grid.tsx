"use client"

import type React from "react"
import { useRef, useState, useEffect } from "react"
import type { Game } from "@/lib/data"
import GameCard from "./game-card"
import GameDetailModal from "./game-detail-modal"
import { Gamepad2, ChevronLeft, ChevronRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

const ShowAllCard: React.FC<{ href: string }> = ({ href }) => {
  return (
    <a href={href} className="group cursor-pointer transition-all duration-300 hover:-translate-y-1 w-[95px] md:w-[135px] flex-shrink-0">
      <Card className="relative rounded-xl group-hover:shadow-lg transition-shadow shadow-none overflow-hidden aspect-[2/3] bg-muted hover:bg-muted/80 flex flex-col items-center justify-center p-4 text-center border-none shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.03)] mt-2">
        <CardContent className="p-0 w-full h-full flex flex-col items-center justify-center">
          <div className="w-12 h-12 bg-card rounded-xl flex items-center justify-center mb-2 transition-transform group-hover:scale-110 border border-border">
            <ChevronRight className="w-6 h-6 text-primary" />
          </div>
          <p className="font-bold text-foreground">Show All</p>
        </CardContent>
      </Card>
    </a>
  )
}

interface GameGridProps {
  title?: string
  games: Game[]
  icon?: React.ComponentType<{ className?: string }>
  showAllUrl?: string
  favoriteStatusMap?: Record<string, boolean>
}

const GameGrid: React.FC<GameGridProps> = ({ title, games, icon: Icon = Gamepad2, showAllUrl, favoriteStatusMap = {} }) => {
  const scrollContainer = useRef<HTMLDivElement>(null)
  const [selectedGame, setSelectedGame] = useState<Game | null>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  // Check scroll state
  const checkScrollState = () => {
    if (scrollContainer.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollContainer.current
      setCanScrollLeft(scrollLeft > 0)
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1)
    }
  }

  // Debug: Log games data
  // useEffect(() => {
  //   console.log('GameGrid games:', games)
  // }, [games])

  // Check scroll state on mount and when games change
  useEffect(() => {
    checkScrollState()
    const container = scrollContainer.current
    if (container) {
      container.addEventListener('scroll', checkScrollState)
      return () => container.removeEventListener('scroll', checkScrollState)
    }
  }, [games])

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainer.current) {
      const scrollAmount = direction === 'left' ? -scrollContainer.current.clientWidth : scrollContainer.current.clientWidth
      scrollContainer.current.scrollBy({ left: scrollAmount, behavior: 'smooth' })
      // Check scroll state after scrolling
      setTimeout(checkScrollState, 100)
    }
  }

  return (
    <>
      {selectedGame && (
        <GameDetailModal 
          game={selectedGame} 
          open={!!selectedGame} 
          onOpenChange={(open) => !open && setSelectedGame(null)} 
        />
      )}
      <section>
        {title && (
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-1.5">
                <Icon className="h-5 w-5 text-muted-foreground" />
                <h2 className="text-xl font-bold font-display tracking-tight text-foreground">{title}</h2>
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
        )}
        <div className="relative">
          <div ref={scrollContainer} className="flex items-start space-x-4 overflow-x-auto pb-0 md:pb-1 pr-20 scrollbar-hide">
            {games.map((game) => (
              <GameCard 
                key={game.slug} 
                game={game} 
                onClick={() => setSelectedGame(game)}
                initialIsFavorite={game.id ? favoriteStatusMap[game.id] || false : false}
                useFixedWidth={true}
              />
            ))}
            <ShowAllCard href={showAllUrl || '/slots'} />
          </div>
          {/* Gradient overlay to indicate scrollability */}
          <div className="absolute top-0 right-0 bottom-0 w-20 bg-gradient-to-l from-background to-transparent pointer-events-none"></div>
        </div>
      </section>
    </>
  )
}

export default GameGrid
