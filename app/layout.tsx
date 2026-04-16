import React from "react"
import type { Metadata } from "next"
import { Inter, Poppins } from "next/font/google"
import "./globals.css"
import { AppProviders } from "@/components/providers/AppProviders"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
})

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
})

export const metadata: Metadata = {
  title: "Cool Casino - #1 Social Casino Games | Play Free Slots & Win Real Prizes",
  description: "Join Cool Casino and play over 1,000 free social casino games. Win real prizes, claim daily rewards, and enjoy the best slots from top providers. No purchase necessary!",
  generator: "v0.app",
  manifest: "/manifest.json",
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export default function RootLayout({
  children,
  modal,
}: {
  children: React.ReactNode
  modal?: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable} antialiased`} suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans">
        <AppProviders>
          <main className="flex-1">{children}</main>
          {modal}
        </AppProviders>
      </body>
    </html>
  )
}