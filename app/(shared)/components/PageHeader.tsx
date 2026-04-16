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

export function PageHeader({ title, description, breadcrumbs, noBreadcrumbPadding = false, showAsCard = false, hideCharacter = false }: PageHeaderProps) {

  // Simple header without card styling
  if (!showAsCard) {
    return (
      <div className="relative space-y-4 pt-6 overflow-hidden">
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
          {title && (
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


    <div className="relative w-full shadow-none rounded-lg overflow-hidden -mt-1">
      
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
        <div className="mt-6">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance font-display">{title}</h1>
        </div>
        </div>
      </div>

  )
}

export default PageHeader
