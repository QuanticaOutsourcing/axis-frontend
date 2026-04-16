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

interface PageHeaderSimpleProps {
  title: string
  breadcrumbs?: Array<{ label: string; href?: string }>
}

export function PageHeaderSimple({ 
  title, 
  breadcrumbs
}: PageHeaderSimpleProps) {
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
          <div className="mt-3">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-balance font-display">{title}</h1>
          </div>
        )}
      </div>
    </div>
  )
}

export default PageHeaderSimple
