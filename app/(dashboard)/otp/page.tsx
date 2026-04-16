"use client"

import Image from "next/image"
import { useState } from "react"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const WINNER_IMAGES = [
  "https://cool-casino.s3.amazonaws.com/frontend/1-3-3.jpg",
  "https://cool-casino.s3.amazonaws.com/frontend/2-4-4.jpg",
  "https://cool-casino.s3.amazonaws.com/frontend/3-5-5.jpg",
  "https://cool-casino.s3.amazonaws.com/frontend/4-6-6.jpg",
  "https://cool-casino.s3.amazonaws.com/frontend/5-7-7.jpg",
  "https://cool-casino.s3.amazonaws.com/frontend/6-8-8.jpg",
  "https://cool-casino.s3.amazonaws.com/frontend/7-9-9.jpg",
]

export default function OTPPage() {
  const [phoneNumber, setPhoneNumber] = useState("")

  const handleTextMessage = () => {
    console.log("Sending text message to:", phoneNumber)
  }

  const handleVoiceCall = () => {
    console.log("Initiating voice call to:", phoneNumber)
  }

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-200px)] py-8">
      <div className="max-w-xl w-full bg-card rounded-xl shadow-lg border border-border p-8">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-pink-500 via-purple-500 to-purple-600 bg-clip-text text-transparent">
            SWEEPSTAKES
          </h1>
          <h4 className="text-xl font-semibold text-foreground">
            Secure your account: play and win with Sweepstakes Coins
          </h4>
        </div>

        {/* Phone Input Form */}
        <form className="mb-6" onSubmit={(e) => e.preventDefault()}>
          <div className="mb-4">
            <div className="flex items-center gap-2 border border-input rounded-lg overflow-hidden bg-background focus-within:ring-2 focus-within:ring-ring">
              <div className="px-3 py-2 bg-muted border-r border-input">
                <span className="text-sm font-medium">+1</span>
              </div>
              <Input
                type="tel"
                inputMode="numeric"
                placeholder="0000000000"
                pattern="^[0-9]+$"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ""))}
                className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                maxLength={10}
              />
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              type="button"
              onClick={handleTextMessage}
              className="flex-1 bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-90 font-bold uppercase"
            >
              TEXT MSG
            </Button>
            <Button
              type="button"
              onClick={handleVoiceCall}
              variant="outline"
              className="flex-1 border-2 font-bold uppercase"
            >
              VOICE CALL
            </Button>
          </div>
        </form>

        {/* Feature List */}
        <ul className="space-y-3 mb-6">
          <li className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Check className="w-4 h-4 text-primary" />
            </div>
            <span className="text-sm">Only used for ID verification</span>
          </li>
          <li className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Check className="w-4 h-4 text-primary" />
            </div>
            <span className="text-sm">Fully automated process</span>
          </li>
          <li className="flex items-center gap-3">
            <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
              <Check className="w-4 h-4 text-primary" />
            </div>
            <span className="text-sm">Never shared with anyone</span>
          </li>
        </ul>

        {/* Footer Disclaimer */}
        <p className="text-xs text-muted-foreground text-center mb-6 leading-relaxed">
          Message and data rates may apply. Only legitimate phone numbers will pass verification. Single use / web numbers will be rejected. Duplicate accounts are a violation of our terms.
        </p>

        {/* Winner Images Carousel */}
        <div className="overflow-x-auto -mx-8 px-8 pb-2">
          <div className="flex gap-4 min-w-max">
            {WINNER_IMAGES.map((src, index) => (
              <div
                key={index}
                className="relative w-48 h-32 rounded-lg overflow-hidden flex-shrink-0 border border-border"
              >
                <Image
                  src={src}
                  alt={`Winner ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="192px"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

