"use client"

import type React from "react"
import { useState } from "react"
import type { Game } from "@/lib/data"
import GameCard from "./game-card"
import GameDetailModal from "./game-detail-modal"

interface GameGridFullProps {
  title: string
  games: Game[]
  icon?: React.ComponentType<{ className?: string }>
}

const GameGridFull: React.FC<GameGridFullProps> = ({ title, games, icon: Icon }) => {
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
      {/* {games?.length > 0 && (
        <section>
            <div className="flex flex-wrap gap-4">
              {games?.length} games found
            </div>
        </section>
      )} */}

      <section>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-x-4 gap-y-0">
          {games.map((game) => (
            <GameCard key={game.slug} game={game} onClick={() => setSelectedGame(game)} />
          ))}
        </div>
      </section>
    </>
  )
}

export default GameGridFull
