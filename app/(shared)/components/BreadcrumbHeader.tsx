"use client"

import React from "react"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { HomeIcon } from "@/components/icons"

interface BreadcrumbHeaderProps {
  breadcrumbs: Array<{ label: string; href?: string }>
}

export function BreadcrumbHeader({ breadcrumbs }: BreadcrumbHeaderProps) {
  return (
    <div className="relative overflow-hidden pt-4 mb-1">
      <div className="relative z-10">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <Breadcrumb>
            <BreadcrumbList className="text-xs sm:text-sm flex-nowrap overflow-x-auto">
              <BreadcrumbItem>
                <BreadcrumbLink href="/home">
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
      </div>
    </div>
  )
}

export default BreadcrumbHeader
