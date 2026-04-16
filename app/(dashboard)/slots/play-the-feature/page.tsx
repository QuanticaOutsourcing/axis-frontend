import type { Metadata } from "next"
import { getGamesByCategory } from "@/app/actions/games"
import GameGridWithPagination from "@/components/game-grid-with-pagination"
import BreadcrumbHeader from "@/app/(shared)/components/BreadcrumbHeader"
import CategoryTabs from "@/app/(shared)/components/CategoryTabs"
import PlayTheFeatureSEO from "@/components/playthefeature-seo"
import { getCategories } from "@/app/actions/games"

export const metadata: Metadata = {
  title: "Play the Feature Slots - Cool Casino",
  description: "Skip the wait and jump straight to the bonus! Play the Feature slots let you trigger exciting bonuses instantly for bigger wins.",
}

export default async function PlayTheFeaturePage() {
  const [gamesData, categories] = await Promise.all([
    getGamesByCategory("play-the-feature", 100),
    getCategories()
  ])

  return (
    <>
      <div className="pt-4 -mx-3 md:-mx-0">
        <CategoryTabs categories={categories} active="play-the-feature" />
      </div>
      <BreadcrumbHeader
        breadcrumbs={[{ label: "Slots", href: "/slots" }, { label: "Play the Feature" }]}
      />
      <GameGridWithPagination 
        title="Play the Feature" 
        initialGames={gamesData} 
        initialPagination={{
          total_games: gamesData.length,
          page: 1,
          limit: 100,
          total_pages: 1
        }}
        gameType="play-the-feature"
      />
      <PlayTheFeatureSEO />
    </>
  )
}

