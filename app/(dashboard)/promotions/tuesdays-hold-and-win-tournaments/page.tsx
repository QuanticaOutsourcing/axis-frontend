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
    id: 'oa_777_gems_respin',
    title: '777 Gems Respin',
    image: 'https://cool-casino.s3.amazonaws.com/frontend/source-36-36.jpg',
    isTopGame: false,
  },
  {
    id: 'oa_aztec_fire_2',
    title: 'Aztec Fire 2: Hold and Win',
    image: 'https://cool-casino.s3.amazonaws.com/frontend/source-37-37.jpg',
    isTopGame: true,
  },
  {
    id: 'oa_fishin_bear',
    title: "Fishin' Bear",
    image: 'https://cool-casino.s3.amazonaws.com/frontend/source-38-38.jpg',
    isTopGame: true,
  },
  {
    id: 'oa_lucky_penny',
    title: 'Lucky Penny',
    image: 'https://cool-casino.s3.amazonaws.com/frontend/source-39-39.jpg',
    isTopGame: false,
  },
  {
    id: 'oa_3_hot_teapots',
    title: '3 Hot Teapots',
    image: 'https://cool-casino.s3.amazonaws.com/frontend/source-40-40.jpg',
    isTopGame: false,
  },
  {
    id: 'oa_super_china_pots',
    title: 'Super China Pots',
    image: 'https://cool-casino.s3.amazonaws.com/frontend/source-41-41.jpg',
    isTopGame: false,
  },
  {
    id: 'oa_coin_volcano_2',
    title: 'Coin Volcano 2',
    image: 'https://cool-casino.s3.amazonaws.com/frontend/source-42-42.jpg',
    isTopGame: false,
  },
  {
    id: 'oa_magic_clovers',
    title: 'Magic Clovers',
    image: 'https://cool-casino.s3.amazonaws.com/frontend/source-43-43.jpg',
    isTopGame: false,
  },
]

export default function TuesdaysHoldAndWinTournamentsPage() {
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
              <BreadcrumbPage>Tuesdays Hold & Win Tournaments</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="space-y-0 relative rounded-t-2xl overflow-hidden">
          {/* Hero Banner */}
          <div className="w-full relative z-1 rounded-t-2xl overflow-hidden">           
            <div className="relative z-10">
              <Image
                src="https://cool-casino.s3.amazonaws.com/frontend/promo-hold-and-win-cool-casino.jpg"
                alt="3 Oaks Hold & Win Tuesdays"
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
                  3 Oaks Hold &amp; Win Tuesdays ARE BACK!
                </h1>
                <div className="prose prose-lg dark:prose-invert mx-auto">
                  <p>
                    Dive into fan-favorite games every Tuesday and score big in our Hold &amp; Win Tournament! 
                    You could win a share of these tournament prize pools:
                  </p>
                  <p className="text-xl font-bold">
                    GC 200,000 and SC 1,000
                  </p>
                  <p>
                    Any spin could land you a place on the leaderboard. Start spinning and start winning!
                  </p>
                </div>
              </div>

              {/* Games Section */}
              <div className="space-y-6 pt-4">
                <h2 className="text-2xl font-display font-bold tracking-tight">
                  What games do I play?
                </h2>
                
                {/* Game Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {TOURNAMENT_GAMES.map((game) => (
                    <div key={game.id} className="group cursor-pointer">
                      <div className="relative aspect-[135/76] rounded-lg overflow-hidden mb-2">
                        {game.isTopGame && (
                          <div className="absolute top-2 right-2 z-10 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-bold px-2 py-1 rounded">
                            Top
                          </div>
                        )}
                        <Image
                          src={game.image}
                          alt={game.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-200"
                          sizes="(max-width: 768px) 50vw, 25vw"
                        />
                      </div>
                      <p className="text-sm font-medium text-center">{game.title}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Prizes Section */}
              <div className="space-y-6 pt-4">
                <h2 className="text-2xl font-display font-bold tracking-tight">
                  What's in it for me?
                </h2>
                <p className="text-lg">
                  Win up to GC 50,000 or SC 250!
                </p>
                <p className="text-base">
                  Check out the full prize tables for each tournament:
                </p>

                {/* Prize Tables */}
                <div className="grid md:grid-cols-2 gap-8 mt-6">
                  {/* Gold Coins Tournament */}
                  <div className="space-y-4">
                    <h3 className="text-xl font-display tracking-tight font-bold">Gold coins tournament:</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
                        <thead>
                          <tr className="bg-gray-50 dark:bg-gray-800">
                            <th className="px-4 py-3 text-center font-bold border-b border-gray-200 dark:border-gray-700">
                              Place
                            </th>
                            <th className="px-4 py-3 text-center font-bold border-b border-gray-200 dark:border-gray-700">
                              GC prize
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b border-gray-200 dark:border-gray-700">
                            <td className="px-4 py-2 text-center">1st</td>
                            <td className="px-4 py-2 text-center font-semibold text-yellow-600 dark:text-yellow-400">
                              GC 50,000
                            </td>
                          </tr>
                          <tr className="border-b border-gray-200 dark:border-gray-700">
                            <td className="px-4 py-2 text-center">2nd</td>
                            <td className="px-4 py-2 text-center font-semibold text-yellow-600 dark:text-yellow-400">
                              GC 30,000
                            </td>
                          </tr>
                          <tr className="border-b border-gray-200 dark:border-gray-700">
                            <td className="px-4 py-2 text-center">3rd</td>
                            <td className="px-4 py-2 text-center font-semibold text-yellow-600 dark:text-yellow-400">
                              GC 20,000
                            </td>
                          </tr>
                          <tr className="border-b border-gray-200 dark:border-gray-700">
                            <td className="px-4 py-2 text-center">4th-5th</td>
                            <td className="px-4 py-2 text-center font-semibold text-yellow-600 dark:text-yellow-400">
                              GC 15,000
                            </td>
                          </tr>
                          <tr className="border-b border-gray-200 dark:border-gray-700">
                            <td className="px-4 py-2 text-center">6th-10th</td>
                            <td className="px-4 py-2 text-center font-semibold text-yellow-600 dark:text-yellow-400">
                              GC 10,000
                            </td>
                          </tr>
                          <tr>
                            <td className="px-4 py-2 text-center">11th-20th</td>
                            <td className="px-4 py-2 text-center font-semibold text-yellow-600 dark:text-yellow-400">
                              GC 2,000
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Sweepstakes Coins Tournament */}
                  <div className="space-y-4">
                    <h3 className="text-xl font-display tracking-tight font-bold">Sweepstakes coins tournament:</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
                        <thead>
                          <tr className="bg-gray-50 dark:bg-gray-800">
                            <th className="px-4 py-3 text-center font-bold border-b border-gray-200 dark:border-gray-700">
                              Place
                            </th>
                            <th className="px-4 py-3 text-center font-bold border-b border-gray-200 dark:border-gray-700">
                              Free SC prize
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b border-gray-200 dark:border-gray-700">
                            <td className="px-4 py-2 text-center">1st</td>
                            <td className="px-4 py-2 text-center font-semibold text-green-600 dark:text-green-400">
                              FREE SC 250
                            </td>
                          </tr>
                          <tr className="border-b border-gray-200 dark:border-gray-700">
                            <td className="px-4 py-2 text-center">2nd</td>
                            <td className="px-4 py-2 text-center font-semibold text-green-600 dark:text-green-400">
                              FREE SC 150
                            </td>
                          </tr>
                          <tr className="border-b border-gray-200 dark:border-gray-700">
                            <td className="px-4 py-2 text-center">3rd</td>
                            <td className="px-4 py-2 text-center font-semibold text-green-600 dark:text-green-400">
                              FREE SC 100
                            </td>
                          </tr>
                          <tr className="border-b border-gray-200 dark:border-gray-700">
                            <td className="px-4 py-2 text-center">4th-5th</td>
                            <td className="px-4 py-2 text-center font-semibold text-green-600 dark:text-green-400">
                              FREE SC 75
                            </td>
                          </tr>
                          <tr className="border-b border-gray-200 dark:border-gray-700">
                            <td className="px-4 py-2 text-center">6th-10th</td>
                            <td className="px-4 py-2 text-center font-semibold text-green-600 dark:text-green-400">
                              FREE SC 50
                            </td>
                          </tr>
                          <tr>
                            <td className="px-4 py-2 text-center">11th-20th</td>
                            <td className="px-4 py-2 text-center font-semibold text-green-600 dark:text-green-400">
                              FREE SC 10
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>

              {/* How to Enter Section */}
              <div className="space-y-6 pt-4">
                <h2 className="text-2xl font-display font-bold tracking-tight">
                  How do I enter?
                </h2>
                <ul className="list-disc list-outside ml-6 space-y-2 prose dark:prose-invert">
                  <li>Join the week&apos;s selected games all day, every Tuesday.</li>
                  <li>Play in Gold Coins to enter the GC Tournament and <strong>win GC prizes</strong>, or…</li>
                  <li>Play in Sweepstakes Coins to enter the SC Tournament and <strong>win SC prizes</strong>!</li>
                </ul>
                <p className="text-sm mt-4">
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
                            The promotion is open to entries from registered members on Cool Casino.com AND Cool CasinoBingo.com, 
                            (&quot;Eligible Entrants&quot;) from 00:00 - 23:59 (PST) every Tuesday from August 19, 2025 until 
                            further notice (&quot;the Promotional Period&quot;).
                          </li>
                          <li>
                            Eligible Entrants must play at least one spin of the minimum Gold Coin or Sweepstakes Coin spin 
                            size on the participating game(s) on either Cool Casino.com or Cool CasinoBingo.com, during the Promotional 
                            Period, to enter the promotion (hereinafter a &quot;Qualifying Spin&quot;).
                          </li>
                          <li>
                            A Qualifying Spin can be played on participating games in Gold Coin (GC) or Sweepstakes Coin (SC) 
                            mode for the chance to trigger a prize of Gold Coins or Sweepstakes Coins. Gold Coin prizes will 
                            be awarded to Eligible Entrants using Gold Coins. Sweepstakes Coins will be awarded to Eligible 
                            Entrants using Sweepstakes Coins.
                          </li>
                          <li>
                            Participating games: Coin Volcano 2, Aztec Fire 2, Fishin Bear, Super China Pots, Magic Clover, 
                            Lucky Penny, 3 Hot Teapots, 777 Gems Respin.
                          </li>
                          <li>
                            The leaderboard is ranked in accordance with the score. The score is based on the highest total 
                            win multipliers per player, on any participating game (total wins adjusted to the size of the spins). 
                            Eligible Entrants from Cool Casino.com and Cool CasinoBingo.com will feature on a combined leaderboard. The 
                            leaderboard is updated in real time and Eligible Entrants can view the real time leaderboard in 
                            game at any time of their own choosing when playing the participating game(s). In the event that 
                            two or more Eligible Entrants finish a Tournament on the same leaderboard position, the Eligible 
                            Entrant who has achieved the score first, will receive the higher prize.
                          </li>
                          <li>
                            The higher the value of the amount the Eligible Entrant wins in one single spin, relative to the 
                            Eligible Entrant&apos;s spin size, the higher the score would be.
                          </li>
                          <li>
                            The total prize pool combined over Cool Casino.com and Cool CasinoBingo.com for each Tournament is 200,000 
                            Gold Coins and FREE 1,000 Sweepstakes Coins. The Coins prizes will be awarded to Eligible Entrants 
                            in the form of a fixed coins amount.
                          </li>
                          <li>
                            The prizes will be distributed to Eligible Entrants based on the final score shown on the in-game 
                            leaderboard when the tournament has ended.
                          </li>
                          <li>
                            Prizes will be credited to winners&apos; Cool Casino.com or Cool CasinoBingo.com account (as applicable) promptly.
                          </li>
                          <li>
                            Any person deemed to be abusing this promotion will be removed from future promotions, prizes won 
                            during the promotion will be forfeited and we may suspend or close the account of that customer.
                          </li>
                          <li>
                            As a condition of claiming any prize under this promotion, Eligible Entrants may be required to 
                            complete Know Your Customer (&quot;KYC&quot;) verification (if not already completed), including 
                            providing valid identification and other requested documentation to confirm eligibility and compliance 
                            with applicable rules. Failure to satisfactorily complete KYC verification within a reasonable 
                            timeframe may result in the prize being withheld, forfeited, or otherwise deemed invalid at our 
                            sole discretion. Cool Casino.com reserves the right to determine, in its reasonable discretion, whether 
                            KYC requirements have been met.
                          </li>
                          <li>
                            We reserve the right to withdraw, change or amend any promotion at any time.
                          </li>
                          <li>
                            This offer is subject to the{' '}
                            <Link href="/terms-of-use" className="underline">Terms of Use</Link> and{' '}
                            <Link href="/sweepstakes-rules" className="underline">Sweepstakes Rules</Link>.
                          </li>
                          <li>
                            If the promotion suffers a technical, production, human, or other error, or presents incorrect 
                            information to you such as incorrect prizes won, we reserve the right not to honour your prize. 
                            This includes but is not limited to circumstances where the problem is not obvious to you and is 
                            only discovered when we check or verify the result of a transaction or a winning. We endeavour to 
                            provide you with high standards, however we cannot guarantee that the services will at all times 
                            perform correctly. By participating you understand and agree to this term, and you must accept 
                            these as part of the service.
                          </li>
                          <li>
                            No purchase is necessary to play Sweepstakes Coin games. Please Refer to{' '}
                            <Link href="/sweepstakes-rules" className="underline">Sweepstakes Rules</Link> for further information.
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

