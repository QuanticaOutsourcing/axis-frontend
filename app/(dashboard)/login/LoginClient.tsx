"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { SimpleLogo } from "@/components/simple-logo"
import PageHeader from "@/app/(shared)/components/PageHeader"
import Image from "next/image"
import { AppleIcon } from "@/components/apple-svg"
import { FacebookIcon } from "@/components/fb-svg"

export default function LoginClient() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Login Section */}
      <div className="flex-1 flex items-center justify-center py-12 px-0 md:px-4">
        <div className="w-full max-w-md space-y-2">
          {/* Brand Logo */}
          <div className="text-center">
            <SimpleLogo className="mx-auto mb-6" />
          </div>

          {/* Login Card */}
          <Card className="shadow-sm pb-0 border border-border/50 dark:border-border bg-card/80 backdrop-blur-sm">
            <CardContent className="space-y-6 px-8 py-8">
              {/* Social Login Buttons */}
              <div className="space-y-3">
                <Button 
                  type="button"
                  variant="default"
                  className="w-full h-12 text-base font-medium !bg-[#3b5998] hover:!bg-[#3b5998]/90 text-white relative [&]:!bg-none [&]:!bg-[#3b5998]"
                >
                  <FacebookIcon className="!w-[32px] !h-[32px] absolute left-4 top-1/2 -translate-y-1/2" />
                  <span className="w-full text-center">Login with Facebook</span>
                </Button>

                <Button 
                  type="button"
                  variant="default"
                  className="w-full h-12 text-base font-medium !bg-[#4285F4] hover:!bg-[#4285F4]/90 text-white relative [&]:!bg-none [&]:!bg-[#4285F4]"
                >
                  <img 
                    src="https://cool-casino.s3.amazonaws.com/frontend/google-2-2.svg" 
                    alt="Google logo" 
                    className="!w-[32px] !h-[32px] bg-white p-1.5 rounded-full absolute left-4 top-1/2 -translate-y-1/2 object-contain"
                  />
                  <span className="w-full text-center">Login with Google</span>
                </Button>

                <Button 
                  type="button"
                  variant="default"
                  className="w-full h-12 text-base font-medium !bg-black hover:!bg-gray-900 text-white relative [&]:!bg-none [&]:!bg-black"
                >
                  <AppleIcon className="!w-[32px] !h-[32px] absolute left-4 top-1/2 -translate-y-1/2" />
                  <span className="w-full text-center">Login with Apple</span>
                </Button>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border/50 dark:border-foreground/3 0" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">OR</span>
                </div>
              </div>

              {/* Email/Password Form */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">Email address</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    placeholder="Email address" 
                    className="h-12 text-base"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                  <Input 
                    id="password" 
                    type="password" 
                    placeholder="Password" 
                    className="h-12 text-base"
                  />
                </div>
              </div>
              
              <div className="space-y-4">
                <Button className="w-full h-12 text-base font-semibold">
                  Login now
                </Button>
                
                <div className="text-center">
                  <a href="/forgot-password" className="text-sm text-primary/80 hover:text-primary hover:underline">
                    Forgot your password?
                  </a>
                </div>
              </div>

              <div className="text-center text-sm text-muted-foreground">
                Don't have an account?{" "}
                <a href="/register" className="text-primary/80 hover:text-primary font-semibold hover:underline">
                  Sign up &gt;
                </a>
              </div>
            </CardContent>
          </Card>

          {/* Terms Notice */}
          <div className="text-center text-sm text-muted-foreground space-y-2">
            <p>By signing in, you agree to our{" "}
              <a href="/terms-of-use" className="text-primary hover:text-primary/80 hover:underline">Terms of Service</a>{" "}
              and{" "}
              <a href="/privacy" className="text-primary hover:text-primary/80 hover:underline">Privacy Policy</a>
            </p>
            <p>Must be 18+ to play. Play responsibly.</p>
          </div>
        </div>
      </div>
    </div>
  )
}
