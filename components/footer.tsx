import Link from "next/link"
import Logo from "./logo"

export function Footer() {
  return (
    <footer className="bg-muted/30 backdrop-blur-sm border-t border-border/50 mt-20">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-7xl mx-auto px-6">
            {/* Company Information */}
            <div className="">
            {/* <h3 className="text-lg font-semibold mb-6">Cool Casino.com</h3> */}
            <div className="mb-12">
              <Logo className="w-24 h-auto" />
              <div className="text-xs text-muted-foreground mt-0.5">
              Copyright © 2025 Inimitable Solutions Ltd. 
              </div>
              <p className="text-base font-semibold text-foreground/80 mt-1">
              #1 for Social Casino Gaming with Daily Coin Rewards
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {/* Table Games */}
            <div>
              <h3 className="text-lg font-semibold mb-6">Table Games</h3>
              <div className="space-y-3">
                <Link href="/slots" className="text-muted-foreground hover:text-primary transition-colors block">Online Slots</Link>
                <Link href="/slots/new" className="text-muted-foreground hover:text-primary transition-colors block">New Slots</Link>
                <Link href="/slots/top" className="text-muted-foreground hover:text-primary transition-colors block">Top Slots</Link>
                <Link href="/slots/classic-games" className="text-muted-foreground hover:text-primary transition-colors block">Classic Slots</Link>
                <Link href="/table-games" className="text-muted-foreground hover:text-primary transition-colors block">Table Games</Link>
              </div>
            </div>

            {/* Features and Mechanics */}
            <div>
              <h3 className="text-lg font-semibold mb-6">Features and Mechanics</h3>
              <div className="space-y-3">
                <Link href="/slots/megaways" className="text-muted-foreground hover:text-primary transition-colors block">Megaways</Link>
                <Link href="/slots/hold-and-win" className="text-muted-foreground hover:text-primary transition-colors block">Hold and Win</Link>
                <Link href="/slots/tumbling-reels" className="text-muted-foreground hover:text-primary transition-colors block">Tumbling Reels</Link>
                <Link href="/slots/play-the-feature" className="text-muted-foreground hover:text-primary transition-colors block">Play the Feature</Link>
                <Link href="/slots/epic-wins" className="text-muted-foreground hover:text-primary transition-colors block">Epic Wins</Link>
              </div>
            </div>



            {/* Quick Links */}
            <div>
              <h3 className="text-lg font-semibold mb-6">Cool Casino.com</h3>
              <div className="space-y-3">
                <Link href="/about-us" className="text-muted-foreground hover:text-primary transition-colors block">About Us</Link>
                <Link href="/terms-of-use" className="text-muted-foreground hover:text-primary transition-colors block">Terms of Use</Link>
                <Link href="/sweepstakes-rules" className="text-muted-foreground hover:text-primary transition-colors block">Sweepstakes Rules</Link>
                <Link href="/player-safety" className="text-muted-foreground hover:text-primary transition-colors block">Player Safety</Link>
                <Link href="/privacy" className="text-muted-foreground hover:text-primary transition-colors block">Privacy Policy</Link>
                <Link href="/cookie-policy" className="text-muted-foreground hover:text-primary transition-colors block">Cookie Policy</Link>
                <a href="mailto:partners@cool-casino.com" className="text-muted-foreground hover:text-primary transition-colors block">Partners</a>
                <a href="https://cool-casino.zendesk.com/hc/en-us/requests/new?" target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-primary transition-colors block">Contact Us</a>
              </div>
            </div>
          </div>

           {/* Important Notice */}
           <div className="mt-8 border-t border-border/50 pt-8">
            <div className="bg-background/50 dark:bg-foreground/5 rounded-2xl p-6 border border-border/50">
              <p className="text-xs text-muted-foreground text-left leading-relaxed">
                TikTok is not affiliated or associated with Cool Casino.com; it does not sponsor or endorse this website.
                The website does not offer real money gaming and this website is intended for entertainment purposes only.{" "}
                <strong className="text-foreground">NO PURCHASE</strong> is necessary to enjoy Cool Casino.com.
              </p>
            </div>
          </div>

          {/* Sweepstakes Notice */}
          <div className="mt-8">
            <div className="space-y-4 text-xs text-muted-foreground">
              <p>
                <strong className="text-foreground">NO PURCHASE NECESSARY</strong> to enter Sweepstakes. SWEEPSTAKES ARE VOID WHERE PROHIBITED BY LAW. For detailed rules, see{" "}
                <Link href="/sweepstakes-rules" className="text-primary hover:text-primary/80 underline">
                  Sweepstakes rules
                </Link>.
              </p>
            </div>
          </div>

          {/* Company Information */}
          <div className="mt-8">
            {/* <h3 className="text-lg font-semibold mb-6">Cool Casino.com</h3> */}
            <div className="space-y-4 text-xs text-muted-foreground">
              <p>
                Copyright © 2025 Inimitable Solutions Ltd. All rights reserved. Cool Casino.com is owned and operated by
                Inimitable Solutions Limited. The registered address of Inimitable Solutions Limited, company number 28912,
                is 4 Candy Town, Lapland, NO11 1EA, North Pole. Email support (at) Cool Casino.com or on{" "}
                <a href="https://www.coolcasino.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:text-primary/80">
                  www.imt-group.com
                </a>.
              </p>
              <p>
                Payment Related Queries (24/7):{" "}
                <a href="tel:+14243717304" className="text-primary hover:text-primary/80">
                  +1 (392) 329-4281
                </a>
              </p>
            </div>
          </div>

         
        </div>
      </div>
    </footer>
  )
}
