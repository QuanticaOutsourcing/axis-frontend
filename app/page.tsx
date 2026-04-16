import type { Metadata } from "next"
import { 
  SplashHeader,
  HeroSection,
  MainContentSection,
  FeaturedGamesSection,
  WhyChooseSection,
  TestimonialsSection,
  GoldCoinsSection,
  BenefitsSection,
  FinalCTASection,
  SplashFooter,
  CookieNotice
} from "@/components/splash"
import { SplashMobileFooterNav } from "@/components/splash-mobile-footer-nav"

export const metadata: Metadata = {
  title: "Cool Casino - #1 Social Casino Games | Play Free Slots & Win Real Prizes",
  description: "Join Cool Casino and play over 1,000 free social casino games. Win real prizes, claim daily rewards, and enjoy the best slots from top providers. No purchase necessary!",
  keywords: "social casino, free slots, casino games, gold coins, real prizes, online casino, mobile casino",
  openGraph: {
    title: "Cool Casino - #1 Social Casino Games",
    description: "Play over 1,000 free social casino games and win real prizes. Join over 1 million players!",
    type: "website",
  },
}

export default function SplashPage() {
  return (
    <div className="min-h-screen">
      <SplashHeader />
      <div className="pt-20 pb-20 md:pb-0">
        <HeroSection />
        <MainContentSection />
        <FeaturedGamesSection />
        <WhyChooseSection />
        <TestimonialsSection />
        <GoldCoinsSection />
        <BenefitsSection />
        <FinalCTASection />
        <SplashFooter />
      </div>
      <CookieNotice />
      <SplashMobileFooterNav />
    </div>
  )
}
