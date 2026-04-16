"use client"

import Image from "next/image"
import Link from "next/link"
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb"
import { useAuth } from "@/lib/auth-context"
import { LoginRequiredScreen } from "@/components/login-required-screen"
import { LoadingScreen } from "@/components/loading-screen"

export default function CollectFreeCoinsPage() {
  const { isAuthenticated, isLoading } = useAuth()

  // Show loading state while checking authentication
  if (isLoading) {
    return <LoadingScreen />
  }

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return (
      <LoginRequiredScreen 
        title="Please Login or Register!"
        description="You are currently logged out! To view this promotion - please login or sign up to Cool Casino.com!"
      />
    )
  }

  return (
    <div className="promo-page bg-background">
      <div className="acontainer mx-auto px-0 md:px-4 py-8 max-w-4xl">
        {/* Breadcrumbs */}
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/home">Home</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/promotions">Promotions</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Collect Free Coins</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="bg-gradient-to-b from-background to-card rounded-lg border overflow-hidden">
          {/* Hero Image */}
          <div className="w-full">
            <Image
              src="https://cool-casino.s3.amazonaws.com/frontend/source-10-10.jpg"
              alt="Free Coin Giveaway"
              width={1576}
              height={472}
              className="w-full h-auto"
              sizes="(max-width: 768px) 100vw, 896px"
              priority
            />
          </div>

          {/* Content Section */}
          <div className="p-8 md:p-12 space-y-8">
            {/* Main Heading */}
            <div className="text-center">
              <h1 className="text-3xl md:text-4xl font-display font-bold tracking-tight">
                Your chance to collect free coins every week
              </h1>
            </div>

            {/* Content */}
            <div className="prose prose-lg max-w-none dark:prose-invert">
              <h2 className="text-2xl font-display font-bold tracking-tight">What's in it for me?</h2>
              <p>
                Social media isn't all about selfies! Follow Cool Casino on Facebook, Instagram, X and enter our 
                totally free giveaways every week for the chance to collect free Gold Coins (+ free Sweepstakes Coins).
              </p>

              <h2 className="text-2xl font-display font-bold tracking-tight mt-8">How do I get it?</h2>
              <p>Follow us here:</p>
            </div>

            {/* Social Media Icons */}
            <div className="flex justify-start items-center gap-6 my-12">
              <Link
                href="https://www.facebook.com/cool-casinodotcom"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-transform hover:scale-110"
              >
                <div className="w-12 h-12 relative">
                  <Image
                    src="https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2Fa5946942fc2745939508c3d15de39372"
                    alt="Follow us on Facebook"
                    width={48}
                    height={48}
                    className="w-full h-full"
                  />
                </div>
              </Link>

              <Link
                href="https://twitter.com/cool-casinodotcom"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-transform hover:scale-110"
              >
                <div className="w-12 h-12 relative">
                  <Image
                    src="https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F7ec6894aa693446d97db917b22c1d997"
                    alt="Follow us on Twitter/X"
                    width={48}
                    height={48}
                    className="w-full h-full brightness-0 dark:invert"
                  />
                </div>
              </Link>

              <Link
                href="https://www.instagram.com/cool-casinodotcom"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-transform hover:scale-110"
              >
                <div className="w-12 h-12 relative">
                  <Image
                    src="https://cdn.builder.io/api/v1/image/assets%2Fa990e2f6684a4892a18e785fc204107d%2F7953cc8f93464ccd80b9479eb160dc39"
                    alt="Follow us on Instagram"
                    width={48}
                    height={48}
                    className="w-full h-full"
                  />
                </div>
              </Link>
            </div>

            {/* Additional Instructions */}
            <div className="prose prose-lg max-w-none dark:prose-invert">
              <ul className="list-disc list-outside ml-6 space-y-2">
                <li>
                  Keep an eye out for our regular competition posts and follow the instructions provided on 
                  the post for the chance to win a free Gold Coins prize (with free Sweepstakes Coins).
                </li>
              </ul>
            </div>

            {/* Terms and Conditions */}
            <div className="space-y-6 pt-8 border-t">
              <h2 className="text-2xl font-display font-bold tracking-tight text-center">Terms and Conditions</h2>
              <div className="prose prose-sm max-w-none dark:prose-invert bg-card/50 p-6 rounded-lg">
                <p>
                  A Participant can obtain Gold Coins and Sweepstakes Coins when entering Gold Coins and 
                  Sweepstakes Coins free giveaway promotions on our Facebook, Instagram, or X pages. There are 
                  frequent giveaway promotions which Participants can enter by following the instructions provided 
                  in the contest on the relevant social media page. These giveaways may require sharing the page 
                  posts or answering various questions in the promotion to be eligible for entry. The amount of 
                  Gold Coins and Sweepstakes Coins given away will be clearly stated on the applicable Gold Coins 
                  and Sweepstakes Coins free giveaway promotion post prior to the point of entry and will be 
                  credited to each contest winner's User Account.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

