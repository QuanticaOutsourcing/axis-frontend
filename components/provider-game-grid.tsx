"use client"

import type React from "react"
import { useState } from "react"
import type { Game } from "@/lib/data"
import GameCard from "./game-card"
import GameDetailModal from "./game-detail-modal"

interface ProviderGameGridProps {
  title?: string
  games: Game[]
  favoriteStatusMap?: Record<string, boolean>
}

const ProviderGameGrid: React.FC<ProviderGameGridProps> = ({ 
  title, 
  games, 
  favoriteStatusMap = {} 
}) => {
  const [selectedGame, setSelectedGame] = useState<Game | null>(null)

  return (
    <>
      {selectedGame && (
        <GameDetailModal 
          game={selectedGame} 
          open={!!selectedGame} 
          onOpenChange={(open) => !open && setSelectedGame(null)} 
        />
      )}
      <section className="-mt-8">
        {/* <div className="mb-6">
          <p className="text-muted-foreground">
            {games.length} {games.length === 1 ? 'game' : 'games'} available
          </p>
        </div> */}
        
        {games.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-x-4 gap-y-0">
            {games.map((game) => (
              <GameCard 
                key={game.slug}
                game={game} 
                onClick={() => setSelectedGame(game)}
                initialIsFavorite={game.id ? favoriteStatusMap[game.id] || false : false}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No games available for this provider.</p>
          </div>
        )}
      </section>
    </>
  )
}

export default ProviderGameGrid
