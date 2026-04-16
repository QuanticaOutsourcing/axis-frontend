"use client"

import type React from "react"
import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { ChevronLeftIcon, ChevronRightIcon, StylizedECGIcon3 } from "./icons"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel"
// import BackgroundPulse from "./background-pulse"
import { platformConfig } from "@/lib/platform-config"

// Define the structure for a banner
interface Banner {
  id: number
  title: string
  description: string
  buttonText: string
  buttonVariant: "default" | "primary" | "destructive" | "outline" | "secondary" | "ghost" | "link"
  imageUrl: string
  imageContainerClass: string
  backgroundClass: string
  buttonAction: "link" | "external"
  buttonHref?: string
}

// Magenta orb gradient using shadcn color tokens
const magentaOrbGradient =
  "bg-[radial-gradient(circle_at_100%_100%,hsl(var(--primary))_0%,hsl(var(--primary))_4%,transparent_6%),radial-gradient(circle_at_100%_100%,hsl(var(--accent))_0%,hsl(var(--accent))_10%,transparent_12%),radial-gradient(circle_at_100%_100%,hsl(var(--primary)/0.3)_0%,hsl(var(--primary)/0.3)_16%,transparent_18%)]"

// A more subtle version of the magenta orb gradient
// const magentaOrbGradient2 =
//   "bg-[radial-gradient(circle_at_100%_100%,hsl(var(--primary)/0.4)_0%,hsl(var(--primary)/0.4)_4%,transparent_6%),radial-gradient(circle_at_100%_100%,hsl(var(--accent)/0.4)_0%,hsl(var(--accent)/0.4)_10%,transparent_12%),radial-gradient(circle_at_100%_100%,hsl(var(--primary)/0.1)_0%,hsl(var(--primary)/0.1)_16%,transparent_18%)]"
const magentaOrbGradient2 = 'bg-[radial-gradient(circle_at_100%_100%,#fe139c40_0%,#fe139c40_4%,transparent_6%),radial-gradient(circle_at_100%_100%,#c71cb840_0%,#c71cb840_10%,transparent_12%),radial-gradient(circle_at_100%_100%,#fe139c1A_0%,#fe139c1A_16%,transparent_18%)] dark:bg-[radial-gradient(circle_at_100%_100%,#fe139c50_0%,#fe139c50_4%,transparent_6%),radial-gradient(circle_at_100%_100%,#c71cb850_0%,#c71cb850_10%,transparent_12%),radial-gradient(circle_at_100%_100%,#fe139c20_0%,#fe139c20_16%,transparent_18%)]';

// Array of banner data
const banners: Banner[] = [
  {
    id: 1,
    title: "200% Coin Bonus!",
    description: "Get extra gold coins on first purchase",
    buttonText: "Visit Store",
    buttonVariant: "default",
    imageUrl: "https://cool-casino.s3.amazonaws.com/frontend/Frame-33-1-55-55-55.png",
    imageContainerClass: "h-[140px] lg:h-[140px] xl:bottom-0 -bottom-[20px] lg:-bottom-[0px] xl:-bottom-[40px]",
    backgroundClass: "",
    buttonAction: "link",
    buttonHref: "/store",
  },
  {
    id: 2,
    title: "Love Free Coins?",
    description: "Join free promos every week",
    buttonText: "Like on Facebook",
    buttonVariant: "default",
    imageUrl: "https://cool-casino.s3.amazonaws.com/frontend/7701fe53-5790-4350-990b-c640caab8221-1-56-56-56.png",
    imageContainerClass: "h-[120px] top-3 lg:top-6 -mr-3",
    // backgroundClass: magentaOrbGradient2,
    backgroundClass: '',
    buttonAction: "external",
    buttonHref: platformConfig.social?.facebook,
  },
  {
    id: 3,
    title: "Love Free Coins?",
    description: "Join free promos every week",
    buttonText: "Follow on Instagram",
    buttonVariant: "default",
    imageUrl: "https://cool-casino.s3.amazonaws.com/frontend/image-22-57-57-57.png",
    imageContainerClass: "h-[120px] top-3 lg:top-6",
    // backgroundClass: magentaOrbGradient2,
    backgroundClass: '',
    buttonAction: "external",
    buttonHref: platformConfig.social?.instagram,
  },
]

const PromoBanners: React.FC = () => {
  const [api, setApi] = useState<CarouselApi>()
  const [canScrollPrev, setCanScrollPrev] = useState(false)
  const [canScrollNext, setCanScrollNext] = useState(false)
  const [visibleBanners, setVisibleBanners] = useState(1)

  // Update visible banners based on screen size
  useEffect(() => {
    const updateVisibleBanners = () => {
      const width = window.innerWidth
      if (width >= 1206) {
        setVisibleBanners(2) // Show 2 at 1206px and above
      } else if (width >= 1024) {
        setVisibleBanners(1) // Show 1 between 1024px and 1205px
      } else if (width >= 571) {
        setVisibleBanners(2) // Show 2 between 571px and 1023px
      } else {
        setVisibleBanners(1) // Show 1 at 570px and below
      }
    }

    updateVisibleBanners()
    window.addEventListener('resize', updateVisibleBanners)
    return () => window.removeEventListener('resize', updateVisibleBanners)
  }, [])

  // Update scroll button states
  useEffect(() => {
    if (!api) return

    const updateScrollButtons = () => {
      setCanScrollPrev(api.canScrollPrev())
      setCanScrollNext(api.canScrollNext())
    }

    updateScrollButtons()
    api.on("select", updateScrollButtons)
    api.on("reInit", updateScrollButtons)

    return () => {
      api.off("select", updateScrollButtons)
      api.off("reInit", updateScrollButtons)
    }
  }, [api])

  // Auto-play functionality
  useEffect(() => {
    if (!api) return

    const autoplay = setInterval(() => {
      if (api.canScrollNext()) {
        api.scrollNext()
      } else {
        api.scrollTo(0)
      }
    }, 5000)

    return () => clearInterval(autoplay)
  }, [api])

  const canScroll = banners.length > visibleBanners

  return (
    <div className="relative -mx-2">
      {/* <BackgroundPulse width={800} height={600} className="top-[120px] rounded-full left-1/2 opacity-50 dark:opacity-40 -translate-y-1/2" /> */}
      <div className={`relative w-full mt-1 md:mt-4 group/banner`}>
        <Carousel
          setApi={setApi}
          opts={{
            align: "start",
            loop: true,
            dragFree: false,
            duration: 25,
            watchDrag: true,
            slidesToScroll: 1,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-2 cursor-grab active:cursor-grabbing">
            {banners.map((banner) => (
              <CarouselItem key={banner.id} className={`${visibleBanners === 1 ? 'basis-full' : 'basis-1/2'} pl-2`}>
                {banner.buttonAction === "link" ? (
                  <Link href={banner.buttonHref || "#"} className="block h-full py-1">
                    <Card className={`bg-card/75 backdrop-blur-sm relative w-full h-full p-2 md:p-6 lg:p-8 flex flex-col border border-1 border-primary/10 ${banner.id === 1 ? 'group/card1' : banner.id === 2 ? 'group/card2' : 'group/card3'} hover:shadow-lg hover:scale-101 transition-all duration-300 ${banner.id === 1 ? 'hover:shadow-primary/20' : 'hover:shadow-primary/7'} overflow-hidden`}>
                    <CardContent className={`p-0 h-full flex flex-col gap-3 md:gap-6 ${visibleBanners === 1 ? 'justify-start' : 'justify-between'}`}>
                  <div
                    className={`absolute inset-0 pointer-events-none ${banner.backgroundClass}`}
                    aria-hidden="true"
                  ></div>

                  {/* Image positioned to avoid text overlap */}
                  <div className={`absolute z-10 ${banner.id === 1 ? 'right-0 md:-right-12 lg:-right-8 xl:-right-4' : 'right-0 sm:right-10 md:right-4 xl:right-12'} ${banner.imageContainerClass}`}>
                    <img
                      src={banner.imageUrl || "/placeholder.svg"}
                      className={`h-full object-contain ${banner.id === 1 ? 'max-w-[180px] md:max-w-[200px] lg:max-w-[220px] xl:max-w-none' : 'max-w-[120px] md:max-w-[140px] lg:max-w-none'}`}
                      alt=""
                    />
                  </div>

                  <div
                    className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_100%_100%,hsl(var(--primary)/0.1)_0%,transparent_50%)] pointer-events-none"
                    aria-hidden="true"
                  ></div>

                  {/* Text content with responsive margins to avoid image overlap */}
                  <div className={`relative z-10 ${visibleBanners === 1 ? 'pr-36 md:pr-48 lg:pr-56' : 'pr-20 md:pr-32 lg:pr-40'}`}>
                    <h2 className={`font-bold font-display tracking-tight text-foreground leading-tight ${visibleBanners === 1 ? 'text-lg md:text-3xl lg:text-4xl' : 'text-base md:text-xl lg:text-2xl xl:text-3xl'}`}>
                      {banner.title}
                    </h2>
                    <p className={`text-muted-foreground font-medium mt-1 leading-relaxed ${visibleBanners === 1 ? 'text-sm md:text-lg lg:text-xl' : 'text-xs md:text-base'}`}>
                      {banner.description}
                    </p>
                  </div>

                  <div className={`relative z-10 ${visibleBanners === 1 ? 'mt-auto' : ''}`}>
                    <Button
                      variant={banner.buttonVariant}
                      size="sm"
                      className={`${banner.id === 1 ? 'group-hover/card1:scale-105' : banner.id === 2 ? 'group-hover/card2:scale-105' : 'group-hover/card3:scale-105'} transition-transform duration-300 cursor-pointer hover:opacity-100 border-none shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.22)] text-xs px-2 py-1 md:text-lg md:px-8 md:py-3 md:h-12`}
                      style={banner.id === 1 ? { background: 'var(--special)' } : banner.id === 2 ? { background: 'var(--primary-gradient)' } : {}}
                    >
                      {banner.buttonText}
                    </Button>
                  </div>

                  {banner.id === 1 && (
                    <div
                      className="absolute hidden md:block -top-[30px] -right-[24px] flex items-center justify-center pointer-events-none"
                      aria-hidden="true"
                    >
                      {/* <StylizedECGIcon3 className="h-[260px] text-primary opacity-50" /> */}
                    </div>
                  )}
                    </CardContent>
                    </Card>
                  </Link>
                ) : (
                  <div className="h-full py-1">
                    <Card 
                      className={`shadow-none bg-card/75 backdrop-blur-sm border border-1 border-primary/10 relative w-full h-full overflow-hidden p-2 md:p-6 lg:p-8 flex flex-col ${banner.id === 1 ? 'group/card1' : banner.id === 2 ? 'group/card2' : 'group/card3'} hover:shadow-lg hover:scale-101 transition-all duration-300 cursor-pointer ${banner.id === 1 ? 'hover:shadow-primary/20' : 'hover:shadow-primary/7'}`}
                      onClick={() => window.open(banner.buttonHref, '_blank', 'noopener,noreferrer')}
                    >
                  <CardContent className={`p-0 h-full flex flex-col gap-3 md:gap-6 ${visibleBanners === 1 ? 'justify-start' : 'justify-between'}`}>
                  <div
                    className={`absolute inset-0 pointer-events-none ${banner.backgroundClass}`}
                    aria-hidden="true"
                  ></div>

                  {/* Image positioned to avoid text overlap */}
                  <div className={`absolute z-10 ${banner.id === 1 ? 'right-0 md:-right-12 lg:-right-8 xl:-right-4' : 'right-0 sm:right-10 md:right-4 xl:right-12'} ${banner.imageContainerClass}`}>
                    <img
                      src={banner.imageUrl || "/placeholder.svg"}
                      className={`h-full object-contain ${banner.id === 1 ? 'max-w-[180px] md:max-w-[200px] lg:max-w-[220px] xl:max-w-none' : 'max-w-[120px] md:max-w-[140px] lg:max-w-none'}`}
                      alt=""
                    />
                  </div>

                  <div
                    className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_100%_100%,hsl(var(--primary)/0.1)_0%,transparent_50%)] pointer-events-none"
                    aria-hidden="true"
                  ></div>

                  {/* Text content with responsive margins to avoid image overlap */}
                  <div className={`relative z-10 ${visibleBanners === 1 ? 'pr-36 md:pr-48 lg:pr-56' : 'pr-20 md:pr-32 lg:pr-40'}`}>
                    <h2 className={`font-bold font-display tracking-tight text-foreground leading-tight ${visibleBanners === 1 ? 'text-lg md:text-3xl lg:text-4xl' : 'text-base md:text-xl lg:text-2xl xl:text-3xl'}`}>
                      {banner.title}
                    </h2>
                    <p className={`text-muted-foreground font-medium mt-1 leading-relaxed ${visibleBanners === 1 ? 'text-sm md:text-lg lg:text-xl' : 'text-xs md:text-base'}`}>
                      {banner.description}
                    </p>
                  </div>

                  <div className={`relative z-10 ${visibleBanners === 1 ? 'mt-auto' : ''}`}>
                    <Button
                      variant={banner.buttonVariant}
                      size="sm"
                      className={`${banner.id === 1 ? 'group-hover/card1:scale-105' : banner.id === 2 ? 'group-hover/card2:scale-105' : 'group-hover/card3:scale-105'} transition-transform duration-300 cursor-pointer hover:opacity-100 border border-1 border-primary/10 bg-card/75 backdrop-blur-sm text-xs px-2 py-1 md:text-lg md:px-8 md:py-3 md:h-12`}
                      style={banner.id === 1 ? { background: 'var(--special)' } : banner.id === 2 ? { background: 'var(--primary-gradient)' } : {}}
                    >
                      {banner.buttonText}
                    </Button>
                  </div>

                  {banner.id === 1 && (
                    <div
                      className="absolute hidden md:block -top-[30px] -right-[24px] flex items-center justify-center pointer-events-none"
                      aria-hidden="true"
                    >
                      <StylizedECGIcon3 className="h-[260px] text-primary opacity-50" />
                    </div>
                  )}
                    </CardContent>
                    </Card>
                  </div>
                )}
              </CarouselItem>
            ))}
          </CarouselContent>

          {canScrollPrev && (
            <Button
              onClick={() => api?.scrollPrev()}
              aria-label="Previous slide"
              variant="outline"
              size="icon"
              className="absolute top-1/2 left-2 md:left-4 -translate-y-1/2 z-20 bg-background/90 backdrop-blur-sm hover:bg-background transition-all duration-300 hover:text-primary hover:border-foreground/50 h-9 w-9 md:h-10 md:w-10 shadow-lg"
            >
              <ChevronLeftIcon className="w-4 h-4 md:w-5 md:h-5" />
            </Button>
          )}
          
          {canScrollNext && (
            <Button
              onClick={() => api?.scrollNext()}
              aria-label="Next slide"
              variant="outline"
              size="icon"
              className="absolute top-1/2 right-2 md:right-4 -translate-y-1/2 z-20 bg-background/90 backdrop-blur-sm hover:bg-background transition-all duration-300 hover:text-primary hover:border-foreground/50 h-9 w-9 md:h-10 md:w-10 shadow-lg"
            >
              <ChevronRightIcon className="w-4 h-4 md:w-5 md:h-5" />
            </Button>
          )}
        </Carousel>
      </div>
    </div>
  )
}

export default PromoBanners
