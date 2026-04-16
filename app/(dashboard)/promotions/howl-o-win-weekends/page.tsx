"use client"

import Image from "next/image"
import Link from "next/link"
import { ChevronDown } from "lucide-react"
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { useAuth } from "@/lib/auth-context"
import { LoginRequiredScreen } from "@/components/login-required-screen"
import { LoadingScreen } from "@/components/loading-screen"

const TOURNAMENT_GAMES = [
  {
    id: 'evo_1290',
    title: 'Elven Princesses',
    image: 'https://cool-casino.s3.amazonaws.com/frontend/source-22-22.jpg',
    badge: null,
  },
  {
    id: 'evo_5517',
    title: 'Hot Triple Sevens',
    image: 'https://cool-casino.s3.amazonaws.com/frontend/source-23-23.jpg',
    badge: 'top',
  },
  {
    id: 'evo_6138',
    title: 'Young Wolf Song',
    image: 'https://cool-casino.s3.amazonaws.com/frontend/source-24-24.jpg',
    badge: null,
  },
  {
    id: 'evo_6159',
    title: 'Fruit Fantasy Hold and Win',
    image: 'https://cool-casino.s3.amazonaws.com/frontend/source-25-25.jpg',
    badge: null,
  },
  {
    id: 'evo_6184',
    title: 'Temple of Cool Casino',
    image: 'https://cool-casino.s3.amazonaws.com/frontend/source-26-26.jpg',
    badge: null,
  },
  {
    id: 'evo_6260',
    title: "Dragon's Fireworks",
    image: 'https://cool-casino.s3.amazonaws.com/frontend/source-27-27.jpg',
    badge: 'new',
  },
  {
    id: 'evo_6243',
    title: 'The Easter Catch',
    image: 'https://cool-casino.s3.amazonaws.com/frontend/source-28-28.jpg',
    badge: null,
  },
  {
    id: 'evo_6338',
    title: 'American Sevens',
    image: 'https://cool-casino.s3.amazonaws.com/frontend/source-29-29.jpg',
    badge: null,
  },
  {
    id: 'evo_6344',
    title: 'Don Juan Peppers',
    image: 'https://cool-casino.s3.amazonaws.com/frontend/source-30-30.jpg',
    badge: 'new',
  },
  {
    id: 'evo_6371',
    title: 'Mystic Pot Treasures',
    image: 'https://cool-casino.s3.amazonaws.com/frontend/source-31-31.jpg',
    badge: 'new',
  },
]

export default function HowlOWinWeekendsPage() {
  const { isAuthenticated, isLoading } = useAuth()

  // Show loading state while checking authentication
  if (isLoading) {
    return <LoadingScreen />
  }

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return (
      <LoginRequiredScreen 
        title="Please Login or Register!"
        description="You are currently logged out! To view this promotion - please login or sign up to Cool Casino.com!"
      />
    )
  }

  return (
    <div className="promo-page bg-background">
      <div className="acontainer mx-auto px-0 md:px-4 py-8 max-w-4xl">
        {/* Breadcrumbs */}
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/home">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/promotions">Promotions</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Howl-O-Win Weekends</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="space-y-0 relative rounded-t-2xl overflow-hidden">
          {/* Hero Banner */}
          <div className="w-full relative z-1 rounded-t-2xl overflow-hidden">           
            <div className="relative z-10">
              <Image
                src="https://cool-casino.s3.amazonaws.com/frontend/promo-cool-casino-howl-o-win-weekends.jpg"
                alt="Howl-O-Win Weekends"
                width={1576}
                height={400}
                className="w-full h-auto rounded-t-2xl"
                sizes="(max-width: 768px) 100vw, 896px"
                priority
              />
            </div>
          </div>

          {/* Main Content */}
          <div className="px-8 md:px-12 py-8 border-x bg-background">
            <div className="max-w-4xl mx-auto space-y-12">
              {/* Intro Section */}
              <div className="text-center space-y-4">
                <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight">
                  A single spin can win!
                </h1>
                <div className="prose prose-lg dark:prose-invert mx-auto">
                  <p>
                    This weekend – and every weekend – we&apos;ve a howler of a tourney for you!
                  </p>
                  <p>
                    Any single spin could put you on top of the leaderboard or secure you a random prize drop in Howl-O-Win weekends.
                  </p>
                  <p>
                    Play along on Fridays, Saturdays and Sundays to win a piece of this:
                  </p>
                </div>
              </div>

              {/* Prize Pool Highlight */}
              <div className="bg-card border rounded-2xl p-8 text-center">
                <p className="text-2xl md:text-3xl font-display tracking-tight font-bold text-yellow-600 dark:text-yellow-400">
                  900,000 Gold Coins +
                </p>
                <p className="text-2xl md:text-3xl font-display tracking-tight font-bold text-green-600 dark:text-green-400">
                  4,500 FREE Sweepstakes Coins
                </p>
              </div>

              <div className="text-center">
                <p className="text-lg font-semibold">
                  Get spinning, start (hallo)winning!
                </p>
              </div>

              {/* How It Works Section */}
              <div className="space-y-6 pt-4">
                <div>
                  <h3 className="text-lg font-display tracking-tight font-bold mb-2">Play games</h3>
                  <p className="text-muted-foreground">
                    Spin these slots <strong>Fri, Sat or Sun</strong> – any spin could get you a win.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-display tracking-tight font-bold mb-2">Choose coins</h3>
                  <p className="text-muted-foreground">
                    Play with Gold Coins for the chance to win GC, Sweepstakes Coins for SC…
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-display tracking-tight font-bold mb-2">Get rewards</h3>
                  <p className="text-muted-foreground">
                    Climb the leaderboard towards BIG rewards or win a random prize drop!
                  </p>
                </div>
              </div>

              {/* Games Section */}
              <div className="space-y-6 pt-4">
                <h2 className="text-2xl font-display font-bold tracking-tight">
                  The games:
                </h2>
                
                {/* Game Grid */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {TOURNAMENT_GAMES.map((game) => (
                    <div key={game.id} className="group cursor-pointer">
                      <div className="relative aspect-[135/76] rounded-lg overflow-hidden mb-2">
                        {game.badge === 'top' && (
                          <div className="absolute top-2 right-2 z-10 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold px-2 py-1 rounded">
                            Top
                          </div>
                        )}
                        {game.badge === 'new' && (
                          <div className="absolute top-2 right-2 z-10 bg-gradient-to-r from-green-400 to-emerald-500 text-white text-xs font-bold px-2 py-1 rounded">
                            New
                          </div>
                        )}
                        <Image
                          src={game.image}
                          alt={game.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-200"
                          sizes="(max-width: 768px) 50vw, 20vw"
                        />
                      </div>
                      <p className="text-xs font-medium text-center">{game.title}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Prizes Section */}
              <div className="space-y-8 pt-4">
                <h2 className="text-2xl font-display font-bold tracking-tight">
                  The prizes:
                </h2>

                {/* Daily Tournament */}
                <div className="space-y-4">
                  <h3 className="text-xl font-display tracking-tight font-bold">Daily tournament:</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
                      <thead>
                        <tr className="bg-gray-50 dark:bg-gray-800">
                          <th className="px-3 py-3 text-center font-bold border-b border-gray-200 dark:border-gray-700">
                            Place
                          </th>
                          <th className="px-3 py-3 text-center font-bold border-b border-gray-200 dark:border-gray-700">
                            GC tournament
                          </th>
                          <th className="px-3 py-3 text-center font-bold border-b border-gray-200 dark:border-gray-700">
                            Free SC tournament
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <td className="px-3 py-2 text-center">1st</td>
                          <td className="px-3 py-2 text-center font-semibold text-yellow-600 dark:text-yellow-400">
                            GC 20,000
                          </td>
                          <td className="px-3 py-2 text-center font-semibold text-green-600 dark:text-green-400">
                            FREE SC 100
                          </td>
                        </tr>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <td className="px-3 py-2 text-center">2nd-3rd</td>
                          <td className="px-3 py-2 text-center font-semibold text-yellow-600 dark:text-yellow-400">
                            GC 10,000
                          </td>
                          <td className="px-3 py-2 text-center font-semibold text-green-600 dark:text-green-400">
                            FREE SC 50
                          </td>
                        </tr>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <td className="px-3 py-2 text-center">4th-7th</td>
                          <td className="px-3 py-2 text-center font-semibold text-yellow-600 dark:text-yellow-400">
                            GC 7,000
                          </td>
                          <td className="px-3 py-2 text-center font-semibold text-green-600 dark:text-green-400">
                            FREE SC 35
                          </td>
                        </tr>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <td className="px-3 py-2 text-center">8th-15th</td>
                          <td className="px-3 py-2 text-center font-semibold text-yellow-600 dark:text-yellow-400">
                            GC 4,000
                          </td>
                          <td className="px-3 py-2 text-center font-semibold text-green-600 dark:text-green-400">
                            FREE SC 20
                          </td>
                        </tr>
                        <tr>
                          <td className="px-3 py-2 text-center">16th-40th</td>
                          <td className="px-3 py-2 text-center font-semibold text-yellow-600 dark:text-yellow-400">
                            GC 2,000
                          </td>
                          <td className="px-3 py-2 text-center font-semibold text-green-600 dark:text-green-400">
                            FREE SC 10
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Daily Prize Drops */}
                <div className="space-y-4">
                  <h3 className="text-xl font-display tracking-tight font-bold">Daily prize drops:</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
                      <thead>
                        <tr className="bg-gray-50 dark:bg-gray-800">
                          <th className="px-3 py-3 text-center font-bold border-b border-gray-200 dark:border-gray-700">
                            No. of prizes
                          </th>
                          <th className="px-3 py-3 text-center font-bold border-b border-gray-200 dark:border-gray-700">
                            GC prize
                          </th>
                          <th className="px-3 py-3 text-center font-bold border-b border-gray-200 dark:border-gray-700">
                            Free SC prize
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <td className="px-3 py-2 text-center">1x</td>
                          <td className="px-3 py-2 text-center font-semibold text-yellow-600 dark:text-yellow-400">
                            GC 20,000
                          </td>
                          <td className="px-3 py-2 text-center font-semibold text-green-600 dark:text-green-400">
                            FREE SC 100
                          </td>
                        </tr>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <td className="px-3 py-2 text-center">2x</td>
                          <td className="px-3 py-2 text-center font-semibold text-yellow-600 dark:text-yellow-400">
                            GC 10,000
                          </td>
                          <td className="px-3 py-2 text-center font-semibold text-green-600 dark:text-green-400">
                            FREE SC 50
                          </td>
                        </tr>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <td className="px-3 py-2 text-center">4x</td>
                          <td className="px-3 py-2 text-center font-semibold text-yellow-600 dark:text-yellow-400">
                            GC 7,000
                          </td>
                          <td className="px-3 py-2 text-center font-semibold text-green-600 dark:text-green-400">
                            FREE SC 35
                          </td>
                        </tr>
                        <tr className="border-b border-gray-200 dark:border-gray-700">
                          <td className="px-3 py-2 text-center">8x</td>
                          <td className="px-3 py-2 text-center font-semibold text-yellow-600 dark:text-yellow-400">
                            GC 4,000
                          </td>
                          <td className="px-3 py-2 text-center font-semibold text-green-600 dark:text-green-400">
                            FREE SC 20
                          </td>
                        </tr>
                        <tr>
                          <td className="px-3 py-2 text-center">25x</td>
                          <td className="px-3 py-2 text-center font-semibold text-yellow-600 dark:text-yellow-400">
                            GC 2,000
                          </td>
                          <td className="px-3 py-2 text-center font-semibold text-green-600 dark:text-green-400">
                            FREE SC 10
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Player Safety */}
              <div className="text-center pt-8">
                <p className="text-sm">
                  Please{' '}
                  <Link href="/player-safety" className="text-pink-600 dark:text-pink-400 hover:underline">
                    enjoy social gaming safely
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>

          {/* Terms and Conditions */}
          <div className="bg-background px-8 md:px-12 py-8 mt-0 border-x rounded-b-lg border-b relative z-10">
            <div className="max-w-4xl mx-auto">
              <div className="pt-8 border-t relative z-20">
                <Accordion type="single" collapsible className="w-full">
                  <AccordionItem value="terms" className="border-none">
                    <AccordionTrigger className="hover:no-underline group [&>svg]:hidden">
                      <div className="flex items-center justify-between w-full">
                        <h2 className="text-2xl font-display font-bold tracking-tight">Terms &amp; conditions</h2>
                        <Button variant="outline" size="sm" className="ml-4 gap-2 group-data-[state=open]:bg-accent" type="button">
                          <span className="group-data-[state=open]:hidden">Show terms</span>
                          <span className="hidden group-data-[state=open]:inline">Hide terms</span>
                          <ChevronDown className="h-4 w-4 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                        </Button>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="prose prose-sm max-w-none dark:prose-invert bg-card/50 p-6 rounded-lg">
                        <ol className="list-decimal list-outside ml-6 space-y-3">
                          <li>
                            The promotion is open to registered members on Cool Casino.com AND Cool CasinoBingo.com (&quot;Eligible Entrants&quot;) 
                            daily every Friday, Saturday and Sunday from 00:00 (PST) - 21:00 (PST) for tournaments and between 
                            00:00 (PST) - 23:59 (PST) for prize drops from October 10th, 2025 until further notice (&quot;the 
                            Promotional Period&quot;).
                          </li>
                          <li>
                            Eligible Entrants must play at least one spin of the minimum Gold Coin (GC) or Sweepstakes Coin (SC) 
                            spin size on the participating game(s) on either Cool Casino.com or Cool CasinoBingo.com, during the Promotional 
                            Period, to enter the promotion (hereinafter a &quot;Qualifying Spin&quot;).
                          </li>
                          <li>
                            A Qualifying Spin can be played on participating games in Gold Coin (GC) or Sweepstakes Coin (SC) mode 
                            for the chance to trigger a prize of Gold Coins or Sweepstakes Coins. Gold Coin prizes will be awarded 
                            to Eligible Entrants using Gold Coins. Sweepstakes Coins will be awarded to Eligible Entrants using 
                            Sweepstakes Coins.
                          </li>
                          <li>
                            Participating games are as follows: Hot Triple Sevens, American Sevens, Elven Princesses, Temple of Cool Casino, 
                            Young Wolf Song, Don Juan Peppers, Mystic Pot Treasures, Dragon&apos;s Fireworks, Fruity Fantasy Hold &amp; Win, 
                            The Easter Catch.
                          </li>
                          <li>
                            The leaderboard is ranked in accordance with the score. The score is based on highest accumulation of 
                            equalised wins (win divided by spin) on any participating game. Eligible entrants from Cool Casino.com and 
                            Cool CasinoBingo.com will feature on a combined leaderboard. The leaderboard is updated in real time and eligible 
                            entrants can view the real time leaderboard in game at any time of their own choosing when playing the 
                            participating game(s). In the event that two or more eligible entrants finish a Tournament on the same 
                            leaderboard position, the Eligible Entrant who has achieved the score first, will receive the higher prize.
                          </li>
                          <li>
                            The total prize pool combined over Cool Casino.com and Cool Casinobingo.com for each weekend of combined prize drops 
                            and tournaments is 900,000 Gold Coins plus 4,500 Sweepstakes Coins - comprised of three daily tournaments 
                            crediting 150,000 Gold Coins and 750 Sweepstakes Coins each day AND 3 daily prize drops crediting 150,000 
                            Gold Coins and 750 Sweepstakes Coins each day.
                          </li>
                          <li>
                            The total prize pool combined over Cool Casino.com AND Cool Casinobingo.com for the 3 Tournaments each weekend is Gold 
                            Coins (&quot;GC&quot;) 450,000 and FREE Sweepstakes Coins (&quot;SC&quot;) 2,250.
                          </li>
                          <li>
                            The Coins prizes will be awarded to winners in the form of a fixed coins amount.
                          </li>
                          <li>
                            The prizes will be distributed to eligible entrants based on the final score shown on the in-game leaderboard 
                            by the end of the Tournaments.
                          </li>
                          <li>
                            The Promotional Period also includes prize winnings (&quot;Prize Drops&quot;) on the same participating games.
                          </li>
                          <li>
                            One (1) Qualifying Spin (as defined hereunder) may trigger one (1) prize from the Prize Drops prize pool 
                            during the Promotional Period.
                          </li>
                          <li>
                            ​​The total Prize Drops prize pool each weekend is Gold Coins (&quot;GC&quot;) 450,000 and FREE Sweepstakes 
                            Coins (&quot;SC&quot;) 2,250.
                          </li>
                          <li>
                            Eligible Entrants must play at least one spin of the minimum Gold Coin or Sweepstakes Coin spin size on the 
                            participating game(s) on either Cool Casino.com or Cool CasinoBingo.com, during the Promotional Period, to enter the 
                            promotion (hereinafter a &quot;Qualifying Spin&quot;).
                          </li>
                          <li>
                            A Qualifying Spin can be played on participating games in Gold Coin (GC) or Sweepstakes Coin (SC) mode for 
                            the chance to trigger a prize of Gold Coins or Sweepstakes Coins. Gold Coin prizes will be awarded to Eligible 
                            Entrants using Gold Coins. Sweepstakes Coins will be awarded to Eligible Entrants using Sweepstakes Coins.
                          </li>
                          <li>
                            The random Prize Drop rules and prize tables are built in the participating games. The prize table updates 
                            in real time showing the current standings as well as the number of prizes left.
                          </li>
                          <li>
                            Prizes will be awarded as per the &apos;Prizes&apos; tab, found in each of the participating games.
                          </li>
                          <li>
                            Prizes are awarded to Eligible Entrants as a fixed amount.
                          </li>
                          <li>
                            Eligible Entrants may win multiple Prize Drops during the promotional period on Cool Casino.com and Cool CasinoBingo.com.
                          </li>
                          <li>
                            The Prize Drops will end upon the earlier of: (i) 23:59 PST each day or (ii) when there are no more prizes left.
                          </li>
                          <li>
                            Prizes will be credited to winners&apos; Cool Casino.com or Cool CasinoBingo account promptly within participating games.
                          </li>
                          <li>
                            Any person deemed to be abusing this promotion will be removed from future promotions, prizes won during the 
                            Promotion Period will be forfeited and we reserve the right to suspend or close the account of that person.
                          </li>
                          <li>
                            We reserve the right to withdraw, change or amend any terms of the promotion at any time.
                          </li>
                          <li>
                            This offer is subject to the{' '}
                            <Link href="/terms-of-use" className="underline">Terms of Use</Link> and{' '}
                            <Link href="/sweepstakes-rules" className="underline">Sweepstakes Rules</Link>.
                          </li>
                          <li>
                            If the promotion suffers a technical, production, human, or other error, or presents incorrect information 
                            to you such as incorrect prizes won, we reserve the right not to honor your prize. This includes but is not 
                            limited to circumstances where the problem is not obvious to you and is only discovered when we check or verify 
                            the result of a transaction or a winning. We endeavor to provide you with high standards, however we cannot 
                            guarantee that the services will at all times perform correctly. By participating you understand and agree to 
                            this term, and you must accept these as part of the service.
                          </li>
                          <li>
                            No purchase is necessary to play Sweepstakes Coin games. Please Refer to{' '}
                            <Link href="/sweepstakes-rules" className="underline">Sweepstakes Rules</Link> for further information.
                          </li>
                          <li>
                            As a condition of claiming any prize under this promotion, Eligible Entrants may be required to complete 
                            Know Your Customer (&quot;KYC&quot;) verification (if not already completed), including providing valid 
                            identification and other requested documentation to confirm eligibility and compliance with applicable rules. 
                            Failure to satisfactorily complete KYC verification within a reasonable timeframe may result in the prize 
                            being withheld, forfeited, or otherwise deemed invalid at our sole discretion. Cool Casino.com reserves the right 
                            to determine, in its reasonable discretion, whether KYC requirements have been met.
                          </li>
                        </ol>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

