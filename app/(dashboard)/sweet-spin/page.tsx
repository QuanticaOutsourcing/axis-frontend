"use client"

import { PageHeaderSimple } from "@/app/(shared)/components/PageHeaderSimple"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { RotateCcw, Gift, Star, Zap } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { LoginRequiredScreen } from "@/components/login-required-screen"
import { LoadingScreen } from "@/components/loading-screen"

const prizes = [
  { id: 1, name: "10 Free Spins", probability: "30%", color: "bg-blue-500" },
  { id: 2, name: "$5 Bonus", probability: "25%", color: "bg-green-500" },
  { id: 3, name: "25 Free Spins", probability: "20%", color: "bg-purple-500" },
  { id: 4, name: "$10 Bonus", probability: "15%", color: "bg-orange-500" },
  { id: 5, name: "50 Free Spins", probability: "8%", color: "bg-red-500" },
  { id: 6, name: "$25 Bonus", probability: "2%", color: "bg-yellow-500" },
]

export default function SweetSpinPage() {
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
        description="You are currently logged out! To spin for sweet rewards - please login or sign up to Cool Casino.com!"
      />
    )
  }

  return (
    <div className="container max-w-4xl mx-auto px-4 py-8">
      {/* <PageHeader title="Sweet Spin" description="Spin the wheel daily for amazing rewards!" /> */}
      <h1 className="text-3xl font-bold font-display tracking-tight mb-2 text-center">Sweet Spin</h1>
      <p className="text-muted-foreground mb-3 text-center">Spin the wheel daily for amazing rewards!</p>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <Badge variant="secondary" className="text-xs px-4 py-2">
            <Gift className="h-4 w-4 mr-2" />
            Daily Sweets
          </Badge>
        </div>

        <Card className="text-center border-none shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.03)]">
          <CardHeader>
            <CardTitle className="text-2xl">Spin the Wheel</CardTitle>
            <CardDescription>Click the button below to spin and win your daily reward</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Wheel placeholder - in a real app, this would be an interactive wheel */}
            <div className="mx-auto w-80 h-80 rounded-full border-8 border-primary bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center relative">
              <div className="text-center">
                <RotateCcw className="h-16 w-16 mx-auto text-primary mb-4" />
                <p className="text-lg font-semibold">Sweet Spin Wheel</p>
              </div>

              {/* Wheel pointer */}
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-2">
                <div className="w-0 h-0 border-l-4 border-r-4 border-b-8 border-l-transparent border-r-transparent border-b-primary"></div>
              </div>
            </div>

            <Button size="lg" className="text-lg px-8 py-4">
              <Zap className="h-5 w-5 mr-2" />
              Spin Now!
            </Button>

            <div className="text-sm text-muted-foreground">Next free spin available in: 23h 45m</div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.03)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5" />
              Prize Breakdown
            </CardTitle>
            <CardDescription>Here's what you can win with each spin</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {prizes.map((prize) => (
                <div key={prize.id} className="flex items-center justify-between p-3 rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className={`w-4 h-4 rounded-full ${prize.color}`}></div>
                    <span className="font-medium">{prize.name}</span>
                  </div>
                  <Badge variant="outline">{prize.probability}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.03)]">
          <CardHeader>
            <CardTitle>Recent Winners</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm">Player123</span>
                <span className="text-sm font-medium">Won 50 Free Spins</span>
                <span className="text-xs text-muted-foreground">2 hours ago</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-sm">GamerXYZ</span>
                <span className="text-sm font-medium">Won $25 Bonus</span>
                <span className="text-xs text-muted-foreground">4 hours ago</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-sm">LuckyPlayer</span>
                <span className="text-sm font-medium">Won 25 Free Spins</span>
                <span className="text-xs text-muted-foreground">6 hours ago</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
