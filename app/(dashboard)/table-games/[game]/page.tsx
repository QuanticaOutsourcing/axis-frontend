import { notFound } from "next/navigation"
import type { Metadata } from "next"
import { getAllGames, getTableGames } from "@/app/actions/games"
import BreadcrumbHeader from "@/app/(shared)/components/BreadcrumbHeader"
import GameDisplay from "@/components/game-display"

type Props = { params: { game: string } }

export async function generateStaticParams() {
  const tableGames = await getTableGames(100)
  return tableGames.map((game) => ({ game: game.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tableGames = await getTableGames(100)
  const game = tableGames.find((g) => g.slug === params.game)
  if (!game) return {}
  return {
    title: `${game.title} - Table Game - Cool Casino`,
    description: `Play ${game.title}, an exciting table game.`,
  }
}

export default async function TableGamePage({ params }: Props) {
  const tableGames = await getTableGames(100)
  const game = tableGames.find((g) => g.slug === params.game)
  if (!game) notFound()

  return (
    <>
      <BreadcrumbHeader
        breadcrumbs={[{ label: "Table Games", href: "/table-games" }, { label: game.title }]}
      />
      <GameDisplay game={game} gameType="table" />
    </>
  )
}
