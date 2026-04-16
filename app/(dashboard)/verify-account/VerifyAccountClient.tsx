"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SimpleLogo } from "@/components/simple-logo"
import { ShieldCheck } from "lucide-react"
import { useAuth } from "@/lib/auth-context"

export default function VerifyAccountClient() {
  const { user } = useAuth()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle form submission
    console.log("Submitting verification...")
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Verify Section */}
      <div className="flex-1 flex items-center justify-center py-12 px-0 md:px-4">
        <div className="w-full max-w-2xl space-y-4">
          {/* Brand Logo */}
          <div className="text-center">
            <SimpleLogo className="mx-auto mb-6" />
          </div>

          {/* Header with Shield Icon */}
          <div className="text-center space-y-2 mb-6">
            <div className="flex items-center justify-center gap-2">
              <ShieldCheck className="h-6 w-6" />
              <h1 className="text-2xl font-display font-bold">Verify Your Account</h1>
            </div>
            <p className="text-muted-foreground">
              Let us help you redeem your winnings faster - please ensure your details are correct.
            </p>
          </div>

          {/* Verification Form Card */}
          <Card className="shadow-none bg-card/80 backdrop-blur-sm">
            <CardContent className="space-y-4 pt-6 px-6 pb-0">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="firstName">First name</Label>
                    <Input id="firstName" placeholder="First name" defaultValue={user?.firstName || ""} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="lastName">Last name</Label>
                    <Input id="lastName" placeholder="Last name" defaultValue={user?.lastName || ""} />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="email@example.com" defaultValue={user?.email || ""} />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <Label htmlFor="dobMonth">Month</Label>
                    <Select>
                      <SelectTrigger id="dobMonth"><SelectValue placeholder="Month" /></SelectTrigger>
                      <SelectContent>
                        {Array.from({ length: 12 }, (_, i) => (
                          <SelectItem key={i + 1} value={`${i + 1}`}>{i + 1}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="dobDay">Day</Label>
                    <Input id="dobDay" placeholder="Day" />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="dobYear">Year</Label>
                    <Input id="dobYear" placeholder="Year" />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label htmlFor="addr1">Address line 1</Label>
                  <Input id="addr1" placeholder="Address line 1" />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="addr2">Address line 2 (optional)</Label>
                  <Input id="addr2" placeholder="Address line 2 (optional)" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Country</Label>
                    <Select defaultValue="US">
                      <SelectTrigger><SelectValue placeholder="Select country" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="US">United States</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="city">City</Label>
                    <Input id="city" placeholder="City" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>State</Label>
                    <Select>
                      <SelectTrigger><SelectValue placeholder="Select state" /></SelectTrigger>
                      <SelectContent>
                        {/* Minimal list for placeholder */}
                        <SelectItem value="CA">California</SelectItem>
                        <SelectItem value="NY">New York</SelectItem>
                        <SelectItem value="TX">Texas</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="zip">ZIP</Label>
                    <Input id="zip" placeholder="ZIP" />
                  </div>
                </div>

                <p className="text-sm text-muted-foreground">
                  Please confirm your details. These details should match your official ID document.
                </p>

                <Button type="submit" className="w-full h-12 text-base font-display font-bold bg-primary-gradient hover:opacity-90">
                  Submit Verification
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Terms Notice */}
          <div className="text-center text-sm text-muted-foreground space-y-2 pt-4">
            <p>
              For questions about verification, please{" "}
              <a href="https://cool-casino.zendesk.com/hc/en-us/requests/new?" target="_blank" rel="noreferrer" className="text-primary hover:text-primary/80 hover:underline">
                contact support
              </a>
            </p>
            <p>Must be 18+ to play. Play responsibly.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

