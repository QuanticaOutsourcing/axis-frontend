"use client"
// import { AuroraBackground } from "@/components/ui/shadcn-io/aurora-background"
// import { BackgroundGradientAnimation } from "@/components/ui/shadcn-io/background-gradient-animation";
import { BubbleBackground } from "@/components/ui/shadcn-io/bubble-background";


import React, { useMemo } from "react"
import Image from "next/image"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { cn } from "@/lib/utils"
import { HomeIcon } from "@/components/icons"

interface PageHeaderProps {
  title: string
  description?: string
  breadcrumbs?: Array<{ label: string; href?: string }>
  noBreadcrumbPadding?: boolean
  showAsCard?: boolean
  hideCharacter?: boolean
}

// Character images from splash sections with margin info
const characterImages = [
  // { url: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F7f714ef112c0401fb5e8437aeb7f2141?format=webp&width=2000", bottomMargin: "-bottom-4" },
  // { url: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2Fe66f572d005f42ff9a26c4afc3e4d72f?format=webp&width=2000", bottomMargin: "-bottom-4" },
  { url: "/cherries2.png", bottomMargin: "-bottom-2 sm:top-0 md:-top-[60px] right-0 sm:right-4 md:right-20 opacity-10" },
  { url: "/star.png", bottomMargin: "-bottom-2 sm:top-2 md:-top-[40px] right-0 sm:right-4 md:right-20 opacity-10" },
  { url: "/fruits.png", bottomMargin: "-bottom-2 sm:-top-[5px] md:-top-[70px] right-0 sm:right-4 md:right-20 opacity-15" },
  { url: "/gift.png", bottomMargin: "-bottom-2 sm:top-2 md:-top-[50px] right-0 sm:right-4 md:right-20 opacity-20" },
  { url: "/casino.png", bottomMargin: "-bottom-2 sm:top-4 md:-top-[35px] right-0 sm:right-4 md:right-20 opacity-15" },
  { url: "/catduck.png", bottomMargin: "-bottom-2 sm:top-2 md:-top-[50px] right-0 sm:right-4 md:right-20 dark:opacity-15 opacity-25" },
  { url: "/leppy.png", bottomMargin: "-bottom-2 sm:top-0 md:-top-[60px] right-0 sm:right-4 md:right-20 dark:opacity-15 opacity-20" },
  // { url: "/holdem2.png", bottomMargin: "bottom-2 sm:top-2 md:-top-[50px] right-8 sm:right-4 md:right-20 opacity-15" },
  { url: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F3393717dc47a4036a2205b5604a20b7a", bottomMargin: "-bottom-2 sm:bottom-0 md:-bottom-20 right-0 sm:right-4 dark:opacity-5 opacity-15" },
  // { url: "https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2Fead50645b2774c1dbe306453b8c1c532", bottomMargin: "bottom-0 opacity-10 right-8" },
  { url: "https://cool-casino.s3.amazonaws.com/frontend/source-45-45-45.png", bottomMargin: "-bottom-2 sm:top-2 md:-top-14 right-0 sm:right-4 dark:opacity-10 opacity-30" }
]

export function PageHeader({ title, description, breadcrumbs, noBreadcrumbPadding = false, showAsCard = false, hideCharacter = false }: PageHeaderProps) {
  // Pick a random image based on the title to keep it consistent per page
  const randomCharacter = useMemo(() => {
    const hash = title.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
    return characterImages[hash % characterImages.length]
  }, [title])

  // Simple header without card styling
  if (!showAsCard) {
    return (
      <div className="relative space-y-4 pt-6 overflow-hidden">
        {/* Character image on the right - only show if there's a title */}
        {title && !hideCharacter && (
          <>
            <div className={cn(
              "absolute w-auto min-w-[120px] h-[120px] sm:h-[160px] md:h-[220px] pointer-events-none z-0",
              randomCharacter.bottomMargin
            )}>
              <Image 
                src={randomCharacter.url}
                alt=""
                fill
                className="object-contain"
                style={{ 
                  filter: 'grayscale(1)' 
                }}
                unoptimized={randomCharacter.url.startsWith('http')}
                priority
              />
            </div>
            
            {/* Gradient overlay to protect text */}
            <div className="absolute top-0 left-0 right-0 bottom-0 bg-gradient-to-r from-background via-background/95 md:via-background/70 via-70% md:via-60% to-transparent pointer-events-none z-[5]"></div>
          </>
        )}
        
        <div className="relative z-10">
          {breadcrumbs && breadcrumbs.length > 0 && (
            <Breadcrumb>
              <BreadcrumbList className="text-xs sm:text-sm flex-nowrap overflow-x-auto">
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">
                    <HomeIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                  </BreadcrumbLink>
                </BreadcrumbItem>
                {breadcrumbs.map((crumb, index) => (
                  <React.Fragment key={index}>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      {crumb.href ? (
                        <BreadcrumbLink href={crumb.href} className="whitespace-nowrap">{crumb.label}</BreadcrumbLink>
                      ) : (
                        <BreadcrumbPage className="whitespace-nowrap">{crumb.label}</BreadcrumbPage>
                      )}
                    </BreadcrumbItem>
                  </React.Fragment>
                ))}
              </BreadcrumbList>
            </Breadcrumb>
          )}
          
          {title!=='' && (
            <div className="mt-6">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance font-display">{title}</h1>
              {/* {description && <p className="text-muted-foreground mt-1 text-pretty text-sm sm:text-base">{description}</p>} */}
            </div>
          )}
        </div>
      </div>
    )
  }

  // Card-styled header with background and character image
  return (
    // <AuroraBackground>

     
      // <BackgroundGradientAnimation
      //   gradientBackgroundStart="rgb(108, 0, 162)"
      //   gradientBackgroundEnd="rgb(0, 17, 82)"
      //   firstColor="18, 113, 255"
      //   secondColor="221, 74, 255"
      //   thirdColor="100, 220, 255"
      //   fourthColor="200, 50, 50"
      //   fifthColor="180, 180, 50"
      //   pointerColor="140, 100, 255"
      //   blendingValue="hard-light"
      //   interactive={true}
      // >
      <BubbleBackground>

    <div className="relative w-full shadow-none rounded-lg overflow-hidden -mt-1">
     

      {/* Character image on the right */}
      {/* {!hideCharacter && (
      <>
        <div className={cn(
          "absolute w-auto min-w-[120px] h-[120px] sm:h-[160px] md:h-[220px] pointer-events-none z-0",
          randomCharacter.bottomMargin
        )}>
          <Image 
            src={randomCharacter.url}
            alt=""
            fill
            className="object-contain"
            style={{ 
              filter: 'grayscale(1)' 
            }}
            unoptimized={randomCharacter.url.startsWith('http')}
            priority
          />
        </div>
        
        <div className="absolute top-0 left-0 right-0 bottom-0 bg-gradient-to-r from-background via-background/95 md:via-background/70 via-70% md:via-60% to-transparent pointer-events-none z-[5]"></div>
      </>
      )} */}
      
      <div className="relative z-10 p-6 space-y-4">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumb>
            <BreadcrumbList className="text-xs sm:text-sm flex-nowrap overflow-x-auto">
              <BreadcrumbItem>
                <BreadcrumbLink href="/">
                  <HomeIcon className="w-3 h-3 sm:w-4 sm:h-4" />
                </BreadcrumbLink>
              </BreadcrumbItem>
              {breadcrumbs.map((crumb, index) => (
                <React.Fragment key={index}>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    {crumb.href ? (
                      <BreadcrumbLink href={crumb.href} className="whitespace-nowrap">{crumb.label}</BreadcrumbLink>
                    ) : (
                      <BreadcrumbPage className="whitespace-nowrap">{crumb.label}</BreadcrumbPage>
                    )}
                  </BreadcrumbItem>
                </React.Fragment>
              ))}
            </BreadcrumbList>
          </Breadcrumb>
        )}
        {title?.length>0 && <div className="mt-6">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance font-display">{title}</h1>
        </div>}
        </div>
      </div>
    </BubbleBackground>

  )
}

export default PageHeader
