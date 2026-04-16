import { notFound } from "next/navigation"
import { PageHeader } from "@/app/(shared)/components/PageHeader"
import { getGameBySlug } from "@/lib/data"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

interface PreviouslyPlayedGamePageProps {
  params: {
    slug: string
  }
}

export default async function PreviouslyPlayedGamePage({ params }: PreviouslyPlayedGamePageProps) {
  const game = await getGameBySlug(params.slug)

  if (!game) {
    notFound()
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <PageHeader title={`Continue Playing ${game.name}`} description="Pick up where you left off" />

      <div className="max-w-4xl mx-auto space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>{game.name}</CardTitle>
            <CardDescription>Last played: 2 hours ago</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
              <p className="text-muted-foreground">Game Preview</p>
            </div>
            <div className="flex gap-4">
              <Button size="lg">Continue Playing</Button>
              <Button variant="outline" size="lg">
                Start Over
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Game Statistics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold">15</div>
                <div className="text-sm text-muted-foreground">Sessions</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">2h 30m</div>
                <div className="text-sm text-muted-foreground">Total Time</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">$125</div>
                <div className="text-sm text-muted-foreground">Total Wagered</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">$89</div>
                <div className="text-sm text-muted-foreground">Total Won</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
