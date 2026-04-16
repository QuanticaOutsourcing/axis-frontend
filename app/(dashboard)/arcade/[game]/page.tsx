import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { getAllGames, getArcadeGames, getCategories } from "@/app/actions/games"
import BreadcrumbHeader from "@/app/(shared)/components/BreadcrumbHeader"
import CategoryTabs from "@/app/(shared)/components/CategoryTabs"
import GameDisplay from "@/components/game-display"

type Props = { params: { game: string } }

export async function generateStaticParams() {
  const arcadeGames = await getArcadeGames(100)
  return arcadeGames.map((game) => ({ game: game.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const arcadeGames = await getArcadeGames(100)
  const game = arcadeGames.find((g) => g.slug === params.game)
  if (!game) return {}
  return {
    title: `${game.title} - Arcade Game - Cool Casino`,
    description: `Play ${game.title}, an exciting arcade game.`,
  }
}

export default async function ArcadeGamePage({ params }: Props) {
  const [arcadeGames, categories] = await Promise.all([
    getArcadeGames(100),
    getCategories()
  ])
  
  const game = arcadeGames.find((g) => g.slug === params.game)
  if (!game) notFound()

  return (
    <>
      <div className="pt-4 -mx-3 md:-mx-0">
        <CategoryTabs categories={categories} active="arcade" />
      </div>
      <BreadcrumbHeader 
        breadcrumbs={[{ label: "Arcade", href: "/arcade" }, { label: game.title }]} 
      />
      <GameDisplay game={game} gameType="arcade" />
    </>
  )
}
