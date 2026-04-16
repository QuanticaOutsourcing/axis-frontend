"use client"

import Link from "next/link"
import { useMemo, useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { AuthApi, ProfileApi } from "corebridge"
import { Separator } from "@/components/ui/separator"
import { PageHeader } from "@/app/(shared)/components/PageHeader"
import { CheckCircle2, XCircle, Clock, FileCheck } from "lucide-react"
import { LoginRequiredScreen } from "@/components/login-required-screen"
import { LoadingScreen } from "@/components/loading-screen"
import { FacebookIcon } from "@/components/fb-svg"

export default function MyAccountPage() {
  const { user, isAuthenticated, isLoading } = useAuth()

  // Show loading state while checking authentication
  if (isLoading) {
    return <LoadingScreen />
  }

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return (
      <LoginRequiredScreen 
        title="Please Login or Register!"
        description="You are currently logged out! To view your account details - please login or sign up to Cool Casino.com!"
      />
    )
  }
  const [verificationDetails, setVerificationDetails] = useState<any>(null)

  const emailMasked = useMemo(() => {
    const email = user?.email || ""
    if (!email || !email.includes("@")) return email || ""
    const [name, domain] = email.split("@")
    if (name.length <= 2) return `**@${domain}`
    const head = name[0]
    const tail = name[name.length - 1]
    return `${head}${"*".repeat(Math.max(3, name.length - 2))}${tail}@${domain}`
  }, [user?.email])

  const customerId = useMemo(() => String(user?.id ?? "—"), [user?.id])

  // Fetch verification details
  useEffect(() => {
    const fetchVerificationDetails = async () => {
      if (!user) return

      try {
        const data = await ProfileApi.getMyVerification()
        setVerificationDetails(data)
      } catch (error) {
        console.error('Failed to fetch verification details:', error)
      }
    }

    fetchVerificationDetails()
  }, [user])

  return (
    <div className="container mx-auto px-0 md:px-4 max-w-5xl">
      <PageHeader 
        title="My Account" 
        description="Manage your account settings and preferences"
        breadcrumbs={[{ label: "My Account" }]}
        hideCharacter={true}
      />
      {/* <div className="mt-6"> 
      
      </div> */}
      <div className="space-y-4 mt-6">
        <SectionCard title="Account Information" description="Manage your account details and profile">
          <InfoRow title="Account E-mail">
            <span data-test="my-account-email" className="text-muted-foreground">
              {emailMasked || "—"}
            </span>
          </InfoRow>
          <InfoRow title="Customer ID">
            <span data-test="my-account-id" className="font-mono text-sm">
              {customerId}
            </span>
          </InfoRow>
          <InfoRow title="Profile">
            <RowLink href="/my-profile-details" dataTest="my-account-profile-details">
              View account details <span aria-hidden>›</span>
            </RowLink>
          </InfoRow>
          <InfoRow title="Change Password">
            <RowLink href="/change-password" dataTest="my-account-change-password">
              Change password <span aria-hidden>›</span>
            </RowLink>
          </InfoRow>
          <InfoRow title="Connect Accounts">
            <Button
              variant="default"
              className="min-w-[220px] !bg-[#3b5998] hover:!bg-[#3b5998]/90 text-white relative [&]:!bg-none [&]:!bg-[#3b5998]"
              data-testid="connect-facebook"
              onClick={() => window.location.href = AuthApi.getFacebookAuthUrl()}
            >
              <FacebookIcon className="!w-[24px] !h-[24px] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <div className="w-full text-center pl-6">Connect with Facebook</div>
            </Button>
          </InfoRow>
        </SectionCard>
        
        <SectionCard title="Verification & documents" description="Verify your identity and upload documents">
          <div className="space-y-1">
            {/* Overall Status */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 py-5 border-b border-border/50">
              <span className="text-sm font-medium">Overall Status</span>
              <div className="flex items-center gap-2">
                {user?.isVerified ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    <span className="text-sm font-semibold text-green-600 dark:text-green-400">Verified</span>
                  </>
                ) : (
                  <>
                    <Clock className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm font-semibold text-yellow-600 dark:text-yellow-400">Pending</span>
                  </>
                )}
              </div>
            </div>

            {/* Verification */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 py-5 border-b border-border/50">
              <div className="flex-1 min-w-0">
                <span className="text-sm font-medium">Verification</span>
                {verificationDetails?.details && (
                  <div className="text-xs text-muted-foreground mt-1.5">
                    DOB: **/**/****  •  {verificationDetails.details.city}, {verificationDetails.details.state}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {verificationDetails?.details?.complete ? (
                  <>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      <span className="text-sm text-green-600 dark:text-green-400">Submitted</span>
                    </div>
                    <RowLink href="/verify-account" dataTest="my-account-verify-edit">
                      Edit <span aria-hidden>›</span>
                    </RowLink>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-1.5">
                      <XCircle className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Not started</span>
                    </div>
                    <RowLink href="/verify-account" dataTest="my-account-verify">
                      Verify your account <span aria-hidden>›</span>
                    </RowLink>
                  </>
                )}
              </div>
            </div>

            {/* KYC Documents Section */}
            <div className="py-2 pt-4">
              <h3 className="text-sm font-semibold text-foreground mb-0">Documents</h3>
            </div>

            {/* ID Verification */}
            <div className={`flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 py-2 ${!verificationDetails?.details?.complete ? 'opacity-50' : ''}`}>
              <div className="flex-1 min-w-0">
                <span className="text-sm font-medium">ID Verification</span>
                {user?.isVerified && (
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <FileCheck className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Document verified</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {!verificationDetails?.details?.complete ? (
                  <>
                    <div className="flex items-center gap-1.5">
                      <XCircle className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Complete verification first</span>
                    </div>
                  </>
                ) : user?.isVerified ? (
                  <>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      <span className="text-sm text-green-600 dark:text-green-400">Verified</span>
                    </div>
                    <RowLink href="/account-verification" dataTest="my-account-kyc-view">
                      View <span aria-hidden>›</span>
                    </RowLink>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm text-yellow-600 dark:text-yellow-400">Pending</span>
                    </div>
                    <RowLink href="/account-verification" dataTest="my-account-kyc">
                      Complete <span aria-hidden>›</span>
                    </RowLink>
                  </>
                )}
              </div>
            </div>

            {/* Proof of Address */}
            <div className={`flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 py-2 ${!verificationDetails?.details?.complete ? 'opacity-50' : ''}`}>
              <div className="flex-1 min-w-0">
                <span className="text-sm font-medium">Proof of Address</span>
                {user?.isVerified && (
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <FileCheck className="h-3 w-3 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Document verified</span>
                  </div>
                )}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {!verificationDetails?.details?.complete ? (
                  <>
                    <div className="flex items-center gap-1.5">
                      <XCircle className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Complete verification first</span>
                    </div>
                  </>
                ) : user?.isVerified ? (
                  <>
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                      <span className="text-sm text-green-600 dark:text-green-400">Verified</span>
                    </div>
                    <RowLink href="/account-verification" dataTest="my-account-address-view">
                      View <span aria-hidden>›</span>
                    </RowLink>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm text-yellow-600 dark:text-yellow-400">Pending</span>
                    </div>
                    <RowLink href="/account-verification" dataTest="my-account-address">
                      Complete <span aria-hidden>›</span>
                    </RowLink>
                  </>
                )}
              </div>
            </div>

            {/* Divider */}
            <div className="my-4">
              <Separator className="border-border/60 dark:border-border/80" />
            </div>

            {/* Document Upload */}
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4 py-5">
              <div className="flex-1 min-w-0">
                <span className="text-sm font-medium">Document Upload</span>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <RowLink href="/document-upload" dataTest="my-account-document-upload">
                  Upload <span aria-hidden>›</span>
                </RowLink>
              </div>
            </div>
          </div>
        </SectionCard>
        
        <SectionCard title="Service" description="Notifications and preferences">
          <InfoRow title="Notifications">
            <RowLink href="/notifications">Manage notifications <span aria-hidden>›</span></RowLink>
          </InfoRow>
        </SectionCard>
        
        <SectionCard title="Legal" description="Terms and policies">
          <div className="pt-2">
            <LegalLinks />
          </div>
        </SectionCard>
        {/*  */}
      </div>
    </div>
  )
}

function InfoRow({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="py-3 border-b border-border/30 last:border-0">
      <div className="text-sm text-muted-foreground mb-2">{title}</div>
      <div className="w-full text-base leading-6">{children}</div>
    </div>
  )
}

function SectionCard({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <Card className="border-border/70 bg-muted/20 shadow-none pt-0">
      <div className="md:grid md:grid-cols-3 md:gap-8">
        <div className="py-6 px-6 md:pb-6 md:pr-0">
          <div className="space-y-1">
            <CardTitle className="text-xl">{title}</CardTitle>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
        </div>
        <CardContent className="p-6 pt-2 md:col-span-2 md:pl-0 md:py-6">
          <div>{children}</div>
        </CardContent>
      </div>
    </Card>
  )
}

function RowLink({
  href,
  children,
  target,
  dataTest,
}: {
  href: string
  children: React.ReactNode
  target?: string
  dataTest?: string
}) {
  return (
    <Link
      href={href}
      target={target}
      data-test={dataTest}
      className="group inline-flex items-center gap-2 rounded-lg px-3 py-2 transition bg-muted/40 hover:bg-muted/70 border border-border/70 font-medium text-sm"
    >
      <span className="underline-offset-4 group-hover:underline">{children}</span>
    </Link>
  )
}

function LegalLinks() {
  return (
    <div className="w-full">
      <ul className="divide-y divide-border/60 overflow-hidden rounded-lg border border-border/70 bg-muted/30">
        <LegalItem href="/terms-of-use" label="Terms of Use" />
        <LegalItem href="/sweepstakes-rules" label="Sweepstakes Rules" />
        <LegalItem href="/privacy" label="Privacy Policy" />
        <LegalItem
          href="https://coolcasino-privacy.my.onetrust.com/webform/0f6cd6c2-0c77-4b66-b884-2d6d9b20263b/05d9ccbb-a6e2-43a8-a216-7875f77ae607"
          label="Data Privacy Request Form"
          external
        />
        <LegalItem href="/player-safety" label="Player Safety" />
      </ul>
    </div>
  )
}

function LegalItem({ href, label, external }: { href: string; label: string; external?: boolean }) {
  return (
    <li>
      <Link
        href={href}
        target={external ? "_blank" : undefined}
        className="flex items-center justify-between px-4 py-3 transition hover:bg-muted/60 bg-muted/20"
      >
        <span className="font-medium text-sm">{label}</span>
        <span aria-hidden className="text-muted-foreground">›</span>
      </Link>
    </li>
  )
}
