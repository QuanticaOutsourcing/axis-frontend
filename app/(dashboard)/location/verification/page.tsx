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

export default function LocationVerificationPage() {
  const handleRecheckIP = () => {
    // TODO: Implement IP recheck logic
    console.log("Rechecking IP...")
  }

  const handleEnableLocation = () => {
    // TODO: Implement location access request
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log("Location enabled:", position)
        },
        (error) => {
          console.error("Location error:", error)
        }
      )
    }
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
            <BreadcrumbPage>Verification</BreadcrumbPage>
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
                  src="https://cool-casino.s3.amazonaws.com/frontend/verification-1-1.png"
                  alt="location"
                  width={180}
                  height={150}
                  className="object-contain"
                />
              </div>
            </div>

            {/* Title */}
            <h4 className="text-2xl font-bold font-display mt-3 text-center tracking-tight">
              Location Access Required
            </h4>

            {/* Descriptions */}
            <div className="space-y-4 text-center">
              <p className="text-foreground/90">
                To ensure our services are available in your location and to comply with local regulations, we will need to verify your location. Please enable location services on your device so we can verify.
              </p>

              <p className="text-foreground/90">
                The site is available in all states except:
              </p>

              <p className="text-sm font-medium text-red-400/80">
                Washington, Idaho, Michigan, Montana, Nevada, Alabama, Tennessee, Connecticut, New York, West Virginia, Louisiana, Maryland
              </p>
            </div>

            {/* Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={handleRecheckIP}
              >
                Recheck IP
              </Button>
              <Button 
                className="flex-1"
                onClick={handleEnableLocation}
              >
                Enable Location
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

