"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { PageHeader } from "@/app/(shared)/components/PageHeader"
import { useAuth } from "@/lib/auth-context"
import { toast } from "sonner"

export default function NotificationsPage() {
  const { user, updateNotificationPreferences } = useAuth()
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false,
    calls: false,
  })

  // Initialize notifications from user data
  useEffect(() => {
    if (user?.notifications) {
      setNotifications({
        email: user.notifications.email,
        push: user.notifications.push,
        sms: user.notifications.sms,
        calls: user.notifications.calls,
      })
    }
  }, [user])

  const handleNotificationChange = async (type: keyof typeof notifications, checked: boolean) => {
    const newNotifications = {
      ...notifications,
      [type]: checked
    }
    
    setNotifications(newNotifications)
    
    try {
      await updateNotificationPreferences(newNotifications)
      toast.success("Notification preferences saved")
    } catch (error) {
      // Revert on error
      setNotifications(notifications)
      toast.error("Failed to save notification preferences")
    }
  }

  return (
    <div className="container mx-auto px-0 md:px-4 max-w-5xl">
      <PageHeader 
        title="Notifications" 
        description="Control your marketing communications preferences"
        breadcrumbs={[{ label: "My Account", href: "/my-account" }, { label: "Notifications" }]}
        hideCharacter={true}
      />
      {/* <div className="mt-6"> 
      <Separator />
      </div> */}
      <div className="space-y-6 mt-6">
        <SectionCard>
          <NotificationRow 
            title="E-mail"
            description="Receive promotional emails and updates"
            checked={notifications.email}
            onCheckedChange={(checked) => handleNotificationChange('email', checked)}
          />
          <Separator className="my-1 opacity-50" />
          <NotificationRow 
            title="Push"
            description="Receive push notifications on your device"
            checked={notifications.push}
            onCheckedChange={(checked) => handleNotificationChange('push', checked)}
          />
          <Separator className="my-1 opacity-50" />
          <NotificationRow 
            title="SMS"
            description="Receive text messages with promotions and updates"
            checked={notifications.sms}
            onCheckedChange={(checked) => handleNotificationChange('sms', checked)}
          />
          <Separator className="my-1 opacity-50" />
          <NotificationRow 
            title="Calls"
            description="Receive promotional calls from our team"
            checked={notifications.calls}
            onCheckedChange={(checked) => handleNotificationChange('calls', checked)}
          />
        </SectionCard>
        
        <div className="pt-6">
          <p className="text-sm text-muted-foreground">
            Please note that system e-mails are always sent. These include important e-mails (e.g. password reset messages) and you cannot unsubscribe from them.
          </p>
        </div>
      </div>
    </div>
  )
}

function NotificationRow({ 
  title, 
  description, 
  checked, 
  onCheckedChange 
}: { 
  title: string
  description: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 py-5 first:pt-0">
      <div className="space-y-1.5 flex-1">
        <Label htmlFor={title.toLowerCase()} className="text-sm font-medium">
          {title}
        </Label>
        <p className="text-sm text-muted-foreground">
          {description}
        </p>
      </div>
      <Switch
        id={title.toLowerCase()}
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="data-[state=checked]:bg-pink-500 shrink-0"
      />
    </div>
  )
}

function SectionCard({
  title,
  description,
  children,
}: {
  title?: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <Card className="border-border/70 bg-muted/20 !pt-0 shadow-none">
      {title ? (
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
      ) : (
        <CardContent className="p-6">
          <div>{children}</div>
        </CardContent>
      )}
    </Card>
  )
}