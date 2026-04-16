import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { 
  Gamepad2, 
  Trophy, 
  Gift, 
  Users, 
  Star, 
  Smartphone, 
  Zap, 
  Target, 
  Crown, 
  Sparkles,
  Dice1,
  Heart,
  Shield
} from "lucide-react"

export default function SEOContent() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-12 border-t border-border">
      {/* Hero Section */}
      <div className="text-center space-y-6">
        <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-primary font-display to-pink-600 bg-clip-text text-transparent">
          Play the Best Social Casino Games Online
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Welcome to <Link href="/" className="text-primary hover:underline font-semibold">Cool Casino.com</Link>, where you can find the most popular social casino games. Be part of the action and explore exciting gameplay and rewards.
        </p>
      </div>

      {/* Why Choose Cool Casino Section */}
      <div className="space-y-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold font-display tracking-tight mb-4">Why You'll Find the Best Social Casino Games at Cool Casino</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Cool Casino social casino is the #1 choice when it comes to enjoying the best social casino games around, which deliver fun and rewards from another world.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <Gamepad2 className="w-4 h-4 text-primary" />
                </div>
                <h3 className="text-lg font-display font-semibold tracking-tight">Massive Selection</h3>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base">
                At Cool Casino, you can find more than a thousand casino social games. Whether you're a new player or a seasoned one, you'll find top social casino games all around you.
              </CardDescription>
              <Badge variant="secondary" className="mt-3">Mobile Optimized</Badge>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <Trophy className="w-4 h-4 text-primary" />
                </div>
                <h3 className="text-lg font-display font-semibold tracking-tight">Top Providers</h3>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base">
                With game titles from the <Link href="/providers" className="text-primary hover:underline font-semibold">best game providers</Link> around, including <Link href="/providers/habanero" className="text-primary hover:underline font-semibold">Habanero</Link> and <Link href="/providers/relax-gaming" className="text-primary hover:underline font-semibold">Relax Gaming</Link>.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <Gift className="w-4 h-4 text-primary" />
                </div>
                <h3 className="text-lg font-display font-semibold tracking-tight">Free Gaming</h3>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base">
                Access the best casino-style gaming thrills for free - no purchase necessary. Enjoy daily log-in offers and <Link href="/promotions" className="text-primary hover:underline font-semibold">exclusive promotions</Link>!
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <Users className="w-4 h-4 text-primary" />
                </div>
                <h3 className="text-lg font-display font-semibold tracking-tight">Games for Everyone</h3>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base">
                Every player is special to us at Cool Casino. Enjoy blackjack and poker without waiting for tables to open. Try exclusive social casino games available for Cool Casino players first.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <Star className="w-4 h-4 text-primary" />
                </div>
                <h3 className="text-lg font-display font-semibold tracking-tight">VIP Experience</h3>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base">
                Earn VIP points as you play and climb the membership ladder. Our customer service is available 24/7 to enhance your gaming experience.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                  <Smartphone className="w-4 h-4 text-primary" />
                </div>
                <h3 className="text-lg font-display font-semibold tracking-tight">Mobile First</h3>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="text-base">
                All games are optimized for mobile devices. Play wherever you are and enjoy the same great experience on any device.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </div>

      <Separator />

      {/* Game Types Section */}
      <div className="space-y-8">
        <div className="text-center">
          <h2 className="text-2xl font-display font-bold tracking-tight mb-4">All Free Social Casino Games We Offer</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            At Cool Casino social casino, you can find the best social casino games for free. These are the main types of online casino-style games you'll enjoy playing with us.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Slot Games Card */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <Gamepad2 className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-xl font-display font-semibold tracking-tight">Slot Games</h3>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <CardDescription className="text-base">
                Play hundreds of online slot games from the best social game providers around with spectacular graphics and original storylines.
              </CardDescription>
              
              <div>
                <h4 className="font-semibold tracking-tight mb-2">Latest Slot Mechanics:</h4>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline"><Link href="/slots/megaways" className="hover:text-primary">Megaways</Link></Badge>
                  <Badge variant="outline"><Link href="/slots/tumbling-reels" className="hover:text-primary">Tumbling Reels</Link></Badge>
                  <Badge variant="outline"><Link href="/slots/hold-and-win" className="hover:text-primary">Hold and Win</Link></Badge>
                  <Badge variant="outline"><Link href="/slots/play-the-feature" className="hover:text-primary">Play the Feature</Link></Badge>
                </div>
              </div>

              <div className="space-y-2">
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/slots/new">New Games</Link>
                </Button>
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/slots/top">Top Slots</Link>
                </Button>
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/slots/epic-wins">Epic Wins</Link>
                </Button>
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/slots/classic-games">Classic Slots</Link>
                </Button>
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/slots/exclusive-games">Exclusive Games</Link>
                </Button>
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/slots/cool-casinotastic-games">Cool Casino-themed Games</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Arcade Games Card */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <Target className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-xl font-display font-semibold tracking-tight">Arcade Games</h3>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <CardDescription className="text-base">
                Rediscover the best of traditional arcade games as they've evolved into online casino-style games.
              </CardDescription>
              
              <div className="space-y-2">
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/slots/arcade-games">All Arcade Games</Link>
                </Button>
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/slots/classic-mines">Classic Mines</Link>
                </Button>
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/slots/hilo-deluxe">Hilo Deluxe</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Table Games Card */}
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <Dice1 className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-xl font-display font-semibold tracking-tight">Table Games</h3>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <CardDescription className="text-base">
                Make the most of Texas Holdem Poker and other table games from top providers that don't make you wait for tables to open.
              </CardDescription>
              
              <div className="space-y-2">
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/table-games/multihand-blackjack">Texas Holdem Poker</Link>
                </Button>
                <Button variant="outline" size="sm" asChild className="w-full">
                  <Link href="/table-games">All Table Games</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Separator />

      {/* Call to Action Section */}
      <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-display font-bold tracking-tight">Ready to Start Playing?</CardTitle>
          <CardDescription className="text-lg">
            Join thousands of players enjoying the best social casino games online
          </CardDescription>
        </CardHeader>
        <CardContent className="text-center space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" asChild>
              <Link href="/register">Create an Account</Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/login">Login</Link>
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Pick your favorite game and hit play to get started! Explore our exciting selection of social games and make every moment a part of your ultimate Cool Casino experience.
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
