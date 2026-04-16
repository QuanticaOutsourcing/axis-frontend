"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import Image from "next/image"
import Link from "next/link"

export default function LocationRestrictedPage() {
  const handleRecheckIP = () => {
    // TODO: Implement IP recheck logic
    console.log("Rechecking IP...")
  }

  return (
    <div className="space-y-6">
      <Breadcrumb className="pt-8">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/">Home</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="/location">Location</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Restricted</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className="max-w-xl mx-auto">
        <Card>
          <CardContent className=" px-6 space-y-6">
            {/* Image */}
            <div className="flex justify-center mb-0">
              <div className="relative w-[140px] h-auto">
                <Image
                  src="https://cool-casino.s3.amazonaws.com/frontend/restricted-0-0.png"
                  alt="location"
                  width={180}
                  height={150}
                  className="object-contain"
                />
              </div>
            </div>

            {/* Title */}
            <h4 className="text-2xl font-bold font-display mt-3 text-center tracking-tight">
              Access Restricted
            </h4>

            {/* Descriptions */}
            <div className="space-y-4 text-center">
              <p className="text-foreground/90">
                Sorry, our services are not available in your area due to local regulations.
              </p>

              <p className="text-foreground/90">
                If you believe this is an error, try connecting to a different network and refresh the page. Need more help? Our Support team is here for you.
              </p>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button 
                variant="default" 
                className="flex-1"
                onClick={handleRecheckIP}
              >
                Recheck IP
              </Button>
              <Button 
                variant="outline"
                className="flex-1"
                asChild
              >
                <Link href="https://cool-casino.zendesk.com/hc/en-us/requests/new?" target="_blank" rel="noopener noreferrer">
                  Customer Support
                </Link>
              </Button>
            </div>

            {/* Restricted States */}
            <div className="text-center pt-2">
              <p className="text-sm text-foreground/90">
                <span className="font-medium">The site is available in all states except: </span>
                <span className="text-red-400/80">
                  Washington, Idaho, Michigan, Montana, Nevada, Alabama, Tennessee, Connecticut, New York, West Virginia, Louisiana, Maryland
                </span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
