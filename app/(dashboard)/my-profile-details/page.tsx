"use client"

import Link from "next/link"
import { useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { useAuth } from "@/lib/auth-context"
import { PageHeaderSimple } from "@/app/(shared)/components/PageHeaderSimple"

export default function MyProfileDetailsPage() {
  const { user } = useAuth()

  const fullName = useMemo(() => {
    const first = user?.firstName?.trim() || ""
    const last = user?.lastName?.trim() || ""
    const name = [first, last].filter(Boolean).join(" ")
    return name || "—"
  }, [user?.firstName, user?.lastName])

  // Address/country is not yet part of the profile API; use placeholder until wired
  const country = "US"

  return (
    <div className="container py-8 pt-0">
      <PageHeaderSimple 
        title="Personal Details" 
        breadcrumbs={[
          { label: "My Account", href: "/my-account" },
          { label: "Details" }
        ]}
      />
      {/* <div className="mt-12">
        <Separator />
      </div> */}
      
      <div className="space-y-4 mt-4 md:mt-6">
        <Card className="border border-border/70 shadow-none">
          <CardContent className="p-0">
            <div className="divide-y divide-border/70">
              <InfoRow title="Personal Data">
                <span className="text-base">{fullName}</span>
              </InfoRow>

              <InfoRow title="Address Information">
                <span className="text-muted-foreground">{country}</span>
              </InfoRow>
            </div>
          </CardContent>
        </Card>

        <p className="text-sm text-muted-foreground pt-2">
          If you need to update your personal details you can{' '}
          <Link href="/contact" className="text-primary hover:underline">contact us</Link>.
        </p>
      </div>
    </div>
  )
}

function InfoRow({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="px-4 py-4">
      <div className="text-sm text-muted-foreground mb-1">{title}</div>
      <div className="text-base leading-6">{children}</div>
    </div>
  )
}


