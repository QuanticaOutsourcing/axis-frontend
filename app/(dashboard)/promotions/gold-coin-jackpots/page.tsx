import Image from "next/image"
import Link from "next/link"
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"

export default function GoldCoinJackpotsPage() {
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
              <BreadcrumbPage>Gold Coin Jackpots</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="bg-gradient-to-b from-background to-card rounded-lg border overflow-hidden">
          {/* Hero Image */}
          <div className="w-full">
            <Image
              src="https://cool-casino.s3.amazonaws.com/frontend/gold-coin-jackpots-promo.jpg"
              alt="Gold Coin Jackpots"
              width={1576}
              height={472}
              className="w-full h-auto"
              sizes="(max-width: 768px) 100vw, 896px"
              priority
            />
          </div>

          {/* Content Section */}
          <div className="p-8 md:p-12 space-y-8">
            {/* Main Heading */}
            <div className="text-center">
              <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight">
                Join the Gold Coin Jackpots for the chance to win big!
              </h1>
            </div>

            {/* Intro Content */}
            <div className="prose prose-lg max-w-none dark:prose-invert">
              <p>
                Each week you get TWO chances to make it rain Gold Coins in two thrilling Gold Coin Jackpots.
              </p>
              <p>
                Add an extra thrill to your gameplay by choosing how many Gold Coins you will contribute to the prize pools with each spin you play during the week.
              </p>
              <p>
                Hold onto your hats, these jackpots could go through the roof!
              </p>
            </div>

            {/* Gold Mine Jackpot Section */}
            <div className="space-y-6 pt-8 border-t">
              <h2 className="text-2xl font-display font-bold tracking-tight">Gold Mine Jackpot</h2>
              <div className="prose prose-lg max-w-none dark:prose-invert">
                <h3 className="text-xl font-display font-bold tracking-tight">What's in it for me?</h3>
                <p>
                  Each week, the winner takes all in this eye-watering progressive jackpot that grows with every spin. 
                  Keep your eye on this one, the current jackpot displays at the bottom of every game!
                </p>

                <h3 className="text-xl font-display font-bold tracking-tight mt-6">How do I get it?</h3>
                <ul className="list-disc list-outside ml-6 space-y-2">
                  <li>Click "opt in" to participate in the promotion.</li>
                  <li>Join each week between Monday 00:00 am (PST) to Sunday 11:59 pm (PST).</li>
                  <li>Choose how many Gold Coins you will contribute to the prize pool with each Gold Coin spin you play during the week.</li>
                  <li>The more Gold Coins you contribute, the more chances to win!</li>
                  <li>The week's lucky jackpot winner will be announced and credited their prize every Monday.</li>
                </ul>
              </div>
            </div>

            {/* My Stash Section */}
            <div className="space-y-6 pt-8 border-t">
              <h2 className="text-2xl font-display font-bold tracking-tight">My Stash</h2>
              <div className="prose prose-lg max-w-none dark:prose-invert">
                <h3 className="text-xl font-display font-bold tracking-tight">What's in it for me?</h3>
                <p>
                  This jackpot is yours, yours, all yours! Stash away a reserve of Gold Coins in your My Stash balance 
                  with every Gold Coins spin you play. Watch it grow all week, then claim your jackpot on Monday! 
                  You could hit up to 1,000x the balance!
                </p>

                <h3 className="text-xl font-display font-bold tracking-tight mt-6">How do I get it?</h3>
                <ul className="list-disc list-outside ml-6 space-y-2">
                  <li>Click "opt in" to participate in the promotion.</li>
                  <li>Join each week between Monday 00:00 am (PST) to Sunday 11:59 pm (PST).</li>
                  <li>Choose how many Gold Coins you will contribute to your personal prize pool with each Gold Coin spin you play during the week.</li>
                  <li>Come back each Monday to claim your jackpot, and see what multiplier size you win!</li>
                </ul>
              </div>
            </div>

            {/* Gold Mine Jackpot Leaderboard */}
            <div className="space-y-6 pt-8 border-t">
              <h2 className="text-2xl font-display font-bold tracking-tight text-center">Gold Mine Jackpot Leaderboard</h2>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse bg-background/50 rounded-lg">
                  <tbody>
                    <tr className="border-b"><td className="p-4 text-left">Jesus S.</td><td className="p-4 text-left">01/06/2025</td><td className="p-4 text-left">GC 51,953,698,259</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">James Edward P.</td><td className="p-4 text-left">01/13/2025</td><td className="p-4 text-left">GC 48,892,717,621</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Char L.</td><td className="p-4 text-left">01/20/2025</td><td className="p-4 text-left">GC 48,937,457,832</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Jason M.</td><td className="p-4 text-left">01/27/2025</td><td className="p-4 text-left">GC 47,974,586,736</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Nikita P.</td><td className="p-4 text-left">02/03/2025</td><td className="p-4 text-left">GC 54,919,113,854</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Robert P.</td><td className="p-4 text-left">02/10/2025</td><td className="p-4 text-left">GC 55,222,394,585</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Jeffrey Allen E.</td><td className="p-4 text-left">02/17/2025</td><td className="p-4 text-left">GC 57,370,767,082</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Dana Deann W.</td><td className="p-4 text-left">02/24/2025</td><td className="p-4 text-left">GC 58,198,658,978</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Robin Rae E.</td><td className="p-4 text-left">03/03/2025</td><td className="p-4 text-left">GC 62,302,657,375</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Michael Shane B.</td><td className="p-4 text-left">03/11/2025</td><td className="p-4 text-left">GC 73,581,199,989</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Matthew D.</td><td className="p-4 text-left">03/17/2025</td><td className="p-4 text-left">GC 64,002,797,290</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Ethan C.</td><td className="p-4 text-left">03/24/2025</td><td className="p-4 text-left">GC 61,031,662,832</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Matthew James O.</td><td className="p-4 text-left">03/31/2025</td><td className="p-4 text-left">GC 62,778,836,427</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Breniya S.</td><td className="p-4 text-left">04/07/2025</td><td className="p-4 text-left">GC 64,529,894,852</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Candace L.</td><td className="p-4 text-left">04/14/2025</td><td className="p-4 text-left">GC 64,633,841,529</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">David W.</td><td className="p-4 text-left">04/21/2025</td><td className="p-4 text-left">GC 61,673,059,699</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Leslie L.</td><td className="p-4 text-left">04/28/2025</td><td className="p-4 text-left">GC 67,271,110,094</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Quontavious F.</td><td className="p-4 text-left">05/05/2025</td><td className="p-4 text-left">GC 65,733,753,989</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Breanna A.</td><td className="p-4 text-left">05/12/2025</td><td className="p-4 text-left">GC 66,546,613,974</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Anna V.</td><td className="p-4 text-left">05/19/2025</td><td className="p-4 text-left">GC 60,024,059,155</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Victoria N.</td><td className="p-4 text-left">05/26/2025</td><td className="p-4 text-left">GC 60,448,745,494</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Jose Y.</td><td className="p-4 text-left">06/02/2025</td><td className="p-4 text-left">GC 57,236,012,039</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Monette M.</td><td className="p-4 text-left">06/09/2025</td><td className="p-4 text-left">GC 62,017,807,372</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Flona M.</td><td className="p-4 text-left">06/16/2025</td><td className="p-4 text-left">GC 56,923,704,602</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Christa P.</td><td className="p-4 text-left">06/23/2025</td><td className="p-4 text-left">GC 64,905,307,965</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Nichole W.</td><td className="p-4 text-left">06/30/2025</td><td className="p-4 text-left">GC 62,250,578,667</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Jimmy K.</td><td className="p-4 text-left">07/07/2025</td><td className="p-4 text-left">GC 58,444,929,456</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Sonya D.</td><td className="p-4 text-left">07/14/2025</td><td className="p-4 text-left">GC 62,513,876,868</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Brett Wade S.</td><td className="p-4 text-left">07/21/2025</td><td className="p-4 text-left">GC 63,127,205,294</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Angel C.</td><td className="p-4 text-left">07/28/2025</td><td className="p-4 text-left">GC 59,469,756,922</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Jenny A.</td><td className="p-4 text-left">08/04/2025</td><td className="p-4 text-left">GC 68,726,579,017</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Margaretann M.</td><td className="p-4 text-left">08/11/2025</td><td className="p-4 text-left">GC 58,636,657,811</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Paul K.</td><td className="p-4 text-left">08/18/2025</td><td className="p-4 text-left">GC 59,632,570,288</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Manivan X.</td><td className="p-4 text-left">08/25/2025</td><td className="p-4 text-left">GC 59,442,381,357</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Michael Anthony S.</td><td className="p-4 text-left">09/01/2025</td><td className="p-4 text-left">GC 55,374,947,980</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Benjamin D.</td><td className="p-4 text-left">09/08/2025</td><td className="p-4 text-left">GC 53,195,373,285</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Anthony R.</td><td className="p-4 text-left">09/15/2025</td><td className="p-4 text-left">GC 57,795,683,071</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Jason B.</td><td className="p-4 text-left">09/22/2025</td><td className="p-4 text-left">GC 54,435,635,918</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">Adam R.</td><td className="p-4 text-left">09/29/2025</td><td className="p-4 text-left">GC 59,415,806,220</td></tr>
                    <tr><td className="p-4 text-left">David Abram O.</td><td className="p-4 text-left">10/06/2025</td><td className="p-4 text-left">GC 63,180,311,779</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Multiplier Probability Table */}
            <div className="space-y-6 pt-8">
              <div className="prose prose-sm max-w-none dark:prose-invert">
                <p>When the My Stash jackpot is credited, an additional multiplier is automatically applied to the My Stash balance. The additional multiplier can range from 0.1% to 1,000%. The multiplier is applied using a Random Number Generator based on the probabilities shown below:</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse bg-background/50 rounded-lg">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-4 font-medium">Multiplier</th>
                      <th className="text-left p-4 font-medium">Probability</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b"><td className="p-4 text-left">1,000</td><td className="p-4 text-left">0.001%</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">15</td><td className="p-4 text-left">0.05%</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">2</td><td className="p-4 text-left">0.949%</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">1.5</td><td className="p-4 text-left">3%</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">1.25</td><td className="p-4 text-left">4%</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">1.1</td><td className="p-4 text-left">7%</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">1</td><td className="p-4 text-left">28%</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">0.75</td><td className="p-4 text-left">9%</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">0.5</td><td className="p-4 text-left">11%</td></tr>
                    <tr className="border-b"><td className="p-4 text-left">0.25</td><td className="p-4 text-left">12.46%</td></tr>
                    <tr><td className="p-4 text-left">0.1</td><td className="p-4 text-left">24.54%</td></tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Terms and Conditions */}
            <div className="space-y-6 pt-8 border-t">
              <div className="prose prose-sm max-w-none dark:prose-invert">
                <p>Please <Link href="/player-safety" className="underline">enjoy social gaming responsibly</Link></p>
                <p>Terms of Use apply.</p>
              </div>

              <h2 className="text-2xl font-display font-bold tracking-tight">Gold Coin Jackpots Terms of Use:</h2>
              <div className="prose prose-sm max-w-none dark:prose-invert bg-card/50 p-6 rounded-lg">
                <ol className="list-decimal list-outside ml-6 space-y-3">
                  <li>Registered members on Cool Casino.com ("Eligible Entrants") must opt into the promotion in order to participate.</li>
                  <li>The promotion is open to entries from Eligible Entrants each week between Monday 00:00am, PST and Sunday 11:59pm, PST ("the Promotional Period").</li>
                  <li>The promotion consists of two separate jackpots: Gold Mine Jackpot and My Stash Jackpot. By opting into the promotion, Eligible Entrants opt into both jackpots. Once opted in, players will automatically participate in the promotion each week until such time as they choose to opt out. Player can opt out by navigating to the "INFO" button while participating in any game, then selecting "OPT OUT".</li>
                  <li>By opting in, Eligible Entrants agree that their nominated Gold Coin contribution amount will be deducted with every spin.</li>
                  <li>The default Gold Coin contribution amount for these jackpots is set at 0.5% of the available Gold Coin balance and the contribution is recalculated whenever a game is opened. The minimum Gold Coin contribution is 50 Gold Coins.</li>
                  <li>The minimum RTP for this promotion is 70%.</li>
                </ol>

                <h3 className="text-xl font-display font-bold tracking-tight mt-8">Gold Mine Jackpot:</h3>
                <ol className="list-decimal list-outside ml-6 space-y-3">
                  <li>The Gold Mine Jackpot is a progressive jackpot, where with every spin a portion of the nominated Gold Coin contribution is added to the jackpot.</li>
                  <li>10% of the contribution amount is added to the Gold Mine Jackpot, of which 20% goes to the next jackpot.</li>
                  <li>Each Gold Coin contributed to the Gold Mine Jackpot counts as one ticket.</li>
                  <li>Every Monday one winner is drawn at random from all qualifying tickets.</li>
                  <li>The winner of the Gold Mine Jackpot will be listed on the promotion page.</li>
                  <li>The winner of the Gold Mine Jackpot will be credited with their prizes within twenty-four hours.</li>
                </ol>

                <h3 className="text-xl font-display font-bold tracking-tight mt-8">My Stash Jackpot:</h3>
                <ol className="list-decimal list-outside ml-6 space-y-3">
                  <li>My Stash is an individual jackpot, where with every spin a portion of the contribution is added to this jackpot. 90% of the contribution amounts is added to My Stash.</li>
                  <li>Eligible Entrants can claim their My Stash jackpot every Monday on cool-casino.com and for seven days after on Cool Casino.com. If not claimed within those seven days, the My Stash jackpot will expire.</li>
                  <li>When the My Stash jackpot is credited, an additional multiplier is automatically applied to the My Stash balance. The additional multiplier can range from 0.1% to 1,000%. The multiplier is applied using a Random Number Generator based on the probabilities shown above.</li>
                </ol>

                <h3 className="text-xl font-display font-bold tracking-tight mt-8">Terms of Use:</h3>
                <ol className="list-decimal list-outside ml-6 space-y-3">
                  <li>Any person deemed to be abusing this promotion will be removed from future promotions, prizes won during the Promotion Period will be forfeited and we may reserve the right to suspend or close the account of that person at the discretion of Cool Casino.com.</li>
                  <li>We reserve the right to withdraw, change or amend any terms of the promotion at any time, specific to a particular jurisdiction or applicable to all jurisdictions, at our own discretion, without providing a notice.</li>
                  <li>This offer is subject to the <Link href="/terms-of-use" className="underline">Terms of Use</Link>.</li>
                  <li>As a condition of claiming any prize under this promotion, Eligible Entrants may be required to complete Know Your Customer ("KYC") verification (if not already completed), including providing valid identification and other requested documentation to confirm eligibility and compliance with applicable rules. Failure to satisfactorily complete KYC verification within a reasonable timeframe may result in the prize being withheld, forfeited, or otherwise deemed invalid at our sole discretion. <Link href="http://cool-casino.com/" className="underline" target="_blank" rel="noopener noreferrer">Cool Casino.com</Link> reserves the right to determine, in its reasonable discretion, whether KYC requirements have been met.</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

