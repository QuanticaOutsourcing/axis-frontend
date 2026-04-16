"use client"

import { CustomPageClientContent } from "@/components/custom-page-client-content"
import PromoBanners from "@/components/promo-banners"
import DynamicCategoryTabs from "@/components/dynamic-category-tabs"
import HomeSEO from "@/components/home-seo"
import { BubbleBackground } from "@/components/ui/shadcn-io/bubble-background/bubble-background2"

export default function HomePageClient() {
  return (
    <div className="space-y-2 md:space-y-2">
      <div className="-mx-6 mb-3 md:mb-4.5">
        <BubbleBackground>
          <div className="space-y-8 md:space-y-8 px-6">
            <PromoBanners />
            <div className="pt-0 -mx-3 md:-mx-0 -mt-7 pb-0 md:-mt-4">
              <DynamicCategoryTabs active="home" />
            </div>
          </div>
        </BubbleBackground>
      </div>

      {/* Game sections loaded from custom page "home" */}
      <CustomPageClientContent
        currentPath="home"
        hasCustomHero={false}
      />

      <HomeSEO />
    </div>
  )
}
