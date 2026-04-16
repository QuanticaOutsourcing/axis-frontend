"use client"

import { usePathname, useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { useEffect, useState, useMemo } from "react"
import { Gamepad2, Spade, Zap, Gift, Heart, Crown, History, TrendingUp, Sparkles, User, X, Info, HomeIcon, Moon, Sun, UserPlus, Receipt, Settings, UserCircle, LogOut, HelpCircle, Cherry, Banknote, Coins, Facebook, Target, RotateCcw, Trophy, Star, LucideIcon } from "lucide-react"
import { useSidebarNavigation } from "@/hooks/use-sidebar-navigation"
import { useSpinWheels } from "@/hooks/useSpinWheels"
import { useVipData } from "@/hooks/use-vip"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger, // Added SidebarTrigger import
} from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import * as SwitchPrimitive from "@radix-ui/react-switch"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { useAuth } from "@/lib/auth-context"
import { useTheme } from "next-themes"
import { useAppSelector } from "@/lib/redux/hooks"
import { selectGCAmount, selectSCAmount } from "@/lib/redux/slices/walletSlice"

type NavigationItem = {
  name: string
  href: string
  icon: LucideIcon
  requireAuth?: boolean
  external?: boolean
}

// Static navigation items that don't come from display orders
const staticNavigationGroup2: NavigationItem[] = [
  { name: "Promotions", href: "/promotions", icon: Gift, requireAuth: true },
  { name: "Invite Friends", href: "/promotions/refer-a-friend", icon: UserPlus, requireAuth: true },
  { name: "My Account", href: "/my-account", icon: Settings, requireAuth: true },
  { name: "Transaction History", href: "/transactions", icon: Receipt, requireAuth: true },
  { name: "FAQs", href: "https://support.cool-casino.com/hc/en-us", icon: HelpCircle, external: true, requireAuth: true },
  { name: "Logout", href: "#", icon: LogOut, requireAuth: true },
]

const staticNavigationGroup3: NavigationItem[] = [
  { name: "Quests", href: "/quests", icon: Target, requireAuth: true },
  { name: "Wheel", href: "/wheel", icon: RotateCcw, requireAuth: true },
  { name: "Tournaments", href: "/tournaments", icon: Trophy, requireAuth: true },
  { name: "Sweet Spins", href: "/sweet-spin", icon: Star, requireAuth: true },
]

// Fallback navigation for when API is loading or fails
const fallbackNavigationGroup1: NavigationItem[] = [
  { name: "Home", href: "/home", icon: HomeIcon },
  { name: "Slots", href: "/slots", icon: Cherry },
  { name: "Previously Played", href: "/previously-played", icon: History, requireAuth: true },
  { name: "Favorites", href: "/favorites", icon: Heart, requireAuth: true },
  { name: "Top Games", href: "/slots/top", icon: TrendingUp },
  { name: "Table Games", href: "/table-games", icon: Spade },
]

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const { isAuthenticated, user, logout } = useAuth()
  const { theme, setTheme } = useTheme()
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
  const [showInstallButton, setShowInstallButton] = useState(false)
  
  // Get wallet balances from Redux store
  const gcAmount = useAppSelector(selectGCAmount)
  const scAmount = useAppSelector(selectSCAmount)
  
  // Get dynamic sidebar items from display orders
  const { sidebarItems, isLoading: sidebarLoading } = useSidebarNavigation()
  
  // Get available spin wheels count for sidebar badge
  const { totalAvailableSpins } = useSpinWheels()
  
  // Get VIP data for sidebar display
  const { currentVipLevelName, currentPoints, loading: vipLoading } = useVipData()
  
  // Build navigation group 1 from dynamic sidebar items or fallback
  const navigationGroup1: NavigationItem[] = useMemo(() => {
    if (sidebarLoading || sidebarItems.length === 0) {
      return fallbackNavigationGroup1
    }
    
    // Add static items that require auth (favorites, previously played) if not in dynamic items
    const dynamicNav = sidebarItems.map(item => ({
      name: item.name,
      href: item.href,
      icon: item.icon,
      requireAuth: false
    }))
    
    // Check if we need to add favorites and previously played
    const hasFavorites = dynamicNav.some(n => n.href === '/favorites')
    const hasHistory = dynamicNav.some(n => n.href === '/previously-played')
    
    if (!hasFavorites) {
      dynamicNav.push({ name: "Favorites", href: "/favorites", icon: Heart, requireAuth: true })
    }
    if (!hasHistory) {
      dynamicNav.push({ name: "Previously Played", href: "/previously-played", icon: History, requireAuth: true })
    }
    
    return dynamicNav
  }, [sidebarItems, sidebarLoading])
  
  const navigationGroup2 = staticNavigationGroup2
  const navigationGroup3 = staticNavigationGroup3

  useEffect(() => {
    const handler = (e: Event) => {
      // Prevent the mini-infobar from appearing on mobile
      e.preventDefault()
      // Save the event so it can be triggered later
      setDeferredPrompt(e)
      // Show the install button
      setShowInstallButton(true)
    }

    window.addEventListener('beforeinstallprompt', handler)

    return () => {
      window.removeEventListener('beforeinstallprompt', handler)
    }
  }, [])

  const handleInstallClick = async () => {
    if (!deferredPrompt) {
      console.log('Install prompt not available')
      return
    }

    // Show the install prompt
    deferredPrompt.prompt()

    // Wait for the user to respond to the prompt
    const { outcome } = await deferredPrompt.userChoice
    console.log(`User response to the install prompt: ${outcome}`)

    // Clear the saved prompt since it can't be used again
    setDeferredPrompt(null)
    setShowInstallButton(false)
  }

  const handleLogout = async () => {
    try {
      await logout()
    } finally {
      router.push("/home")
    }
  }

  const isActive = (href: string) => {
    if (href === "/home") {
      // Lobby should only be active on exact /home path
      return pathname === "/home"
    }

    if (href === "/slots/top") {
      // Top Games should only be active on exact /slots/top path
      return pathname === "/slots/top"
    }

    if (href === "/slots") {
      // Slots should be active on /slots but NOT on /slots/top
      return pathname === "/slots" || (pathname.startsWith("/slots/") && pathname !== "/slots/top")
    }

    if (href === "/promotions") {
      // Promotions should only be active on exact /promotions path, not sub-paths
      return pathname === "/promotions"
    }

    // For all other paths, use startsWith logic
    return pathname.startsWith(href)
  }

  const filteredNavigationGroup1 = navigationGroup1.filter(item => !item.requireAuth || isAuthenticated)
  const filteredNavigationGroup2 = navigationGroup2.filter(item => !item.requireAuth || isAuthenticated)
  const filteredNavigationGroup3 = navigationGroup3.filter(item => !item.requireAuth || isAuthenticated)
  
  const activeIndexGroup1 = filteredNavigationGroup1.findIndex((item) => isActive(item.href))
  const activeIndexGroup2 = filteredNavigationGroup2.findIndex((item) => isActive(item.href))
  const activeIndexGroup3 = filteredNavigationGroup3.findIndex((item) => isActive(item.href))

  return (
    <TooltipProvider>
      <Sidebar mobileSide="right" collapsible="icon" className="border-r-0">
        <SidebarHeader>
        <div className="flex items-center gap-1.5 px-1.5 py-0.5 group-data-[state=collapsed]:flex-col group-data-[state=collapsed]:gap-2 group-data-[state=collapsed]:py-2">
          <div className={cn(
            "flex items-center gap-1.5 w-full group-data-[state=collapsed]:flex-col group-data-[state=collapsed]:gap-2",
            !isAuthenticated && "justify-between"
          )}>
            <SidebarTrigger className="relative z-10 shrink-0 group-data-[state=collapsed]:size-8 hidden lg:flex lg:items-center lg:justify-center" />
            {isAuthenticated && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <div
                    className={cn(
                      "flex items-center gap-1.5 flex-1 min-w-0 group-data-[state=collapsed]:flex-initial rounded-lg px-1.5 py-0.5 hover:bg-accent/50 transition-colors relative z-50 cursor-pointer",
                      "group-data-[state=collapsed]:p-0 group-data-[state=collapsed]:hover:bg-transparent group-data-[state=collapsed]:order-3"
                    )}
                  >
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="flex aspect-square size-8 items-center justify-center rounded-full bg-primary/10 border-none shadow-[inset_0_0_0_1px_rgba(255,64,255,0.3)] dark:shadow-[inset_0_0_0_1px_rgba(255,64,255,0.3)] text-primary/70 shrink-0 group-data-[state=collapsed]:size-8">
                          <User className="size-3" />
                        </div>
                      </TooltipTrigger>
                      <TooltipContent side="right" className="hidden group-data-[state=collapsed]:block">
                        <p>Account Menu</p>
                      </TooltipContent>
                    </Tooltip>
                    <div className="grid text-left text-sm leading-tight min-w-0 flex-1 group-data-[state=collapsed]:hidden">
                      <span className="truncate font-semibold max-w-[100px]">{user?.firstName} {user?.lastName}</span>
                      <span className="truncate text-xs text-muted-foreground max-w-[160px]">{user?.email}</span>
                    </div>
                  </div>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  <Link href="/my-account">
                    <DropdownMenuItem className={cn("cursor-pointer", pathname === "/my-account" && "bg-primary/10")}>
                      <Settings className="h-4 w-4 mr-2" />
                      My Account
                    </DropdownMenuItem>
                  </Link>
                  <Link href="/vip">
                    <DropdownMenuItem className={cn("cursor-pointer", pathname === "/vip" && "bg-primary/10")}>
                      <Crown className="h-4 w-4 mr-2" />
                      VIP Rewards
                    </DropdownMenuItem>
                  </Link>
                  <Link href="/my-profile-details">
                    <DropdownMenuItem className={cn("cursor-pointer", pathname === "/my-profile-details" && "bg-primary/10")}>
                      <UserCircle className="h-4 w-4 mr-2" />
                      Profile Details
                    </DropdownMenuItem>
                  </Link>
                  <DropdownMenuItem className="cursor-pointer">
                    <Facebook className="h-4 w-4 mr-2" />
                    Connect Facebook
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="cursor-pointer" onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Log Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center gap-1.5 shrink-0 group-data-[state=collapsed]:order-2">
                  <SwitchPrimitive.Root
                    checked={theme === 'dark'}
                    onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                    className={cn(
                      "peer data-[state=checked]:bg-primary/70 data-[state=unchecked]:bg-input focus-visible:border-ring focus-visible:ring-ring/50 dark:data-[state=unchecked]:bg-input/80 dark:data-[state=checked]:bg-primary/60 inline-flex h-[1.36rem] w-8.5 shrink-0 items-center rounded-full border border-transparent shadow-xs transition-all outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"
                    )}
                    aria-label="Toggle dark mode"
                  >
                    <SwitchPrimitive.Thumb
                      className={cn(
                        "bg-background dark:data-[state=unchecked]:bg-foreground dark:data-[state=checked]:bg-primary-foreground pointer-events-none flex items-center justify-center size-5 rounded-full ring-0 transition-transform data-[state=checked]:translate-x-[calc(100%-8px)] border border-foreground/3 data-[state=unchecked]:translate-x-0"
                      )}
                    >
                      {theme === 'dark' ? (
                        <Moon className="h-3 w-3" />
                      ) : (
                        <Sun className="h-2.5 w-2.5" />
                      )}
                    </SwitchPrimitive.Thumb>
                  </SwitchPrimitive.Root>
                </div>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p>Switch theme</p>
              </TooltipContent>
            </Tooltip>
            <SidebarTrigger className="lg:hidden relative z-50 flex items-center justify-center size-8 rounded-lg hover:bg-accent/50 transition-colors">
              <X className="size-4" />
            </SidebarTrigger>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent className="overflow-y-auto overflow-x-hidden">
        {isAuthenticated && (
          <SidebarGroup className="group-data-[state=collapsed]:hidden">
            <SidebarGroupContent>
              <div className="mx-2 mb-0">
                <div className="rounded-lg bg-background dark:bg-foreground/3 backdrop-blur-sm p-2.5 space-y-2 border-none shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]">
                  {/* VIP Status and Points */}
                  <div className="flex items-center justify-between text-xs">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Link href="/vip" className="flex items-center gap-1.5 hover:opacity-80 transition-opacity cursor-pointer">
                          <span className="font-semibold">
                            {vipLoading ? "VIP: ..." : `VIP: ${currentVipLevelName || "Member"}`}
                          </span>
                          <Info className="size-3.5 text-muted-foreground" />
                        </Link>
                      </TooltipTrigger>
                      <TooltipContent side="right">
                        <p>VIP Loyalty Rewards</p>
                      </TooltipContent>
                    </Tooltip>
                    <span className="font-semibold">
                      {vipLoading ? "..." : `${currentPoints.toLocaleString()} VIP Points`}
                    </span>
                  </div>

                  {/* Coins Section */}
                  <div className="flex items-start justify-between text-xs pb-2 border-b border-border/50 gap-2">
                    <div className="flex flex-col gap-1.5 flex-1">
                      <span className="font-semibold">Gold Coins</span>
                      <span className="font-semibold">Sweepstakes Coins</span>
                    </div>
                    <div className="flex flex-col gap-1.5 items-center">
                      <Coins className="h-4 w-4 text-yellow-500" />
                      <Banknote className="h-4 w-4 text-green-500" />
                    </div>
                    <div className="flex flex-col gap-1.5 items-end">
                      <span className="font-bold">GC {gcAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      <span className="font-bold">SC {scAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-1.5 pt-0.5">
                    <Button 
                      asChild
                      className="flex-1 font-display font-bold bg-gradient-to-r from-pink-500 to-purple-600 hover:opacity-90 cursor-pointer border-none shadow-[inset_0_0_0_1px_rgba(0,0,0,0.12)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)] "
                    >
                      <Link href="/store" className="cursor-pointer">GET COINS</Link>
                    </Button>
                    <Button 
                      asChild
                      variant="outline"
                      className="flex-1 font-display font-bold border-none shadow-[inset_0_0_0_1px_rgba(0,0,0,0.14)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)]  cursor-pointer"
                    >
                      <Link href="/redeem" className="cursor-pointer">REDEEM</Link>
                    </Button>
                  </div>
                </div>
              </div>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
        <SidebarGroup>
          <SidebarGroupContent>
            <div className="relative mx-2 group-data-[state=collapsed]:mx-0">
              <div className="absolute -inset-x-[20px] -inset-y-[20px] bg-gradient-to-b from-transparent via-primary/5 dark:via-primary/10 to-transparent rounded-xl group-data-[state=collapsed]:hidden" />

              <div className="relative mb-2 rounded-xl bg-background dark:bg-background/60 backdrop-blur-sm p-2 group-data-[state=collapsed]:rounded-none group-data-[state=collapsed]:bg-transparent group-data-[state=collapsed]:border-0 group-data-[state=collapsed]:backdrop-blur-none group-data-[state=collapsed]:p-0 group-data-[state=collapsed]:shadow-none border-none shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]">
                <div className="relative">
                  <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary/30 rounded-full group-data-[state=collapsed]:hidden" />
                  {activeIndexGroup1 >= 0 && (
                    <div
                      className="absolute left-[-2px] w-2 h-2 bg-primary/70 rounded-full shadow-md shadow-primary/30 transition-all duration-300 group-data-[state=collapsed]:hidden animate-in zoom-in-50 duration-300"
                      style={{
                        top: `${activeIndexGroup1 * 39 + 10}px`,
                      }}
                    />
                  )}
                  <SidebarMenu className="space-y-0.5 pl-3 group-data-[state=collapsed]:pl-0">
                    {filteredNavigationGroup1.map((item) => {
                      const active = isActive(item.href)
                      return (
                        <SidebarMenuItem key={item.name}>
                          <SidebarMenuButton
                            asChild
                            tooltip={item.name}
                            className={cn(
                              "relative rounded-lg transition-all duration-200 hover:bg-accent/50",
                              active && "text-primary bg-primary/10 hover:bg-primary/10",
                            )}
                          >
                            {item.external ? (
                              <a href={item.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2">
                                <item.icon className={cn("size-4", active && "text-primary")} />
                                <span className={cn(active && "text-primary font-medium")}>{item.name}</span>
                              </a>
                            ) : (
                              <Link href={item.href} className="flex items-center gap-2">
                                <item.icon className={cn("size-4", active && "text-primary")} />
                                <span className={cn(active && "text-primary font-medium")}>{item.name}</span>
                              </Link>
                            )}
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      )
                    })}
                  </SidebarMenu>
                </div>
              </div>

              <div className={`${isAuthenticated ? 'relative' : 'hidden'} rounded-xl bg-background dark:bg-background/60 border-none shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)] backdrop-blur-sm p-2 group-data-[state=collapsed]:rounded-none group-data-[state=collapsed]:bg-transparent group-data-[state=collapsed]:border-0 group-data-[state=collapsed]:backdrop-blur-none group-data-[state=collapsed]:p-0 group-data-[state=collapsed]:shadow-none`}>
                <div className="relative">
                  <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary/30 rounded-full group-data-[state=collapsed]:hidden" />
                  {activeIndexGroup2 >= 0 && (
                    <div
                      className="absolute left-[-2px] w-2 h-2 bg-primary/70 rounded-full shadow-md shadow-primary/30 transition-all duration-300 group-data-[state=collapsed]:hidden animate-in zoom-in-50 duration-300"
                      style={{
                        top: `${activeIndexGroup2 * 39 + 10}px`,
                      }}
                    />
                  )}
                  <SidebarMenu className="space-y-0.5 pl-3 group-data-[state=collapsed]:pl-0">
                    {filteredNavigationGroup2.map((item) => {
                      const active = isActive(item.href)
                      const isInviteFriends = item.name === "Invite Friends"
                      const isLogout = item.name === "Logout"
                      return (
                        <SidebarMenuItem key={item.name}>
                          <SidebarMenuButton
                            asChild={!isLogout}
                            tooltip={item.name}
                            className={cn(
                              "relative rounded-lg transition-all duration-200 hover:bg-accent/50",
                              active && "text-primary bg-primary/10 hover:bg-primary/10",
                              // isLogout && "text-destructive hover:text-destructive hover:bg-destructive/10"
                            )}
                            onClick={isLogout ? handleLogout : undefined}
                          >
                            {isLogout ? (
                              <div className="flex items-center gap-1.5 cursor-pointer">
                                <item.icon className="size-4" />
                                <span className="flex-shrink-0">{item.name}</span>
                              </div>
                            ) : item.external ? (
                              <a href={item.href} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5">
                                <item.icon className={cn("size-4", active && "text-primary")} />
                                <span className={cn(active && "text-primary font-medium", isInviteFriends && "flex-shrink-0")}>{item.name}</span>
                                {isInviteFriends && (
                                  <span className="ml-auto hidden md:flex items-center gap-0.5 text-[11px] font-bold px-1 py-0.5 rounded dark:bg-green-700 bg-green-600 whitespace-nowrap group-data-[state=collapsed]:hidden leading-tight">
                                    <Banknote className="h-2.5 text-green-400 w-2.5 inline-block" />
                                    <span className="bg-gradient-to-r from-green-400 via-green-400 to-green-200 bg-clip-text text-transparent">FREE SC</span>
                                  </span>
                                )}
                              </a>
                            ) : (
                              <Link href={item.href} className="flex items-center gap-1.5">
                                <item.icon className={cn("size-4", active && "text-primary")} />
                                <span className={cn(active && "text-primary font-medium", isInviteFriends && "flex-shrink-0")}>{item.name}</span>
                                {isInviteFriends && (
                                  <span className="ml-auto hidden md:flex items-center gap-0.5 text-[10px] font-semibold tracking-wider px-1 py-0.5 rounded dark:bg-foreground/10 bg-green-100/50 whitespace-nowrap group-data-[state=collapsed]:hidden leading-tight">
                                    <Banknote className="h-2.5 text-green-400 w-2.5 inline-block mr-0.5" />
                                    <span className="bg-gradient-to-r from-green-800 via-green-600 to-green-600 bg-clip-text text-transparent">FREE SC</span>
                                  </span>
                                )}
                              </Link>
                            )}
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      )
                    })}
                  </SidebarMenu>
                </div>
              </div>

              <div className={`${isAuthenticated ? 'relative' : 'hidden'} rounded-xl bg-background mt-2 dark:bg-background/60 border-none shadow-[inset_0_0_0_1px_rgba(0,0,0,0.1)] dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)] backdrop-blur-sm p-2 group-data-[state=collapsed]:rounded-none group-data-[state=collapsed]:bg-transparent group-data-[state=collapsed]:border-0 group-data-[state=collapsed]:backdrop-blur-none group-data-[state=collapsed]:p-0 group-data-[state=collapsed]:shadow-none`}>
                <div className="relative">
                  <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary/30 rounded-full group-data-[state=collapsed]:hidden" />
                  {activeIndexGroup3 >= 0 && (
                    <div
                      className="absolute left-[-2px] w-2 h-2 bg-primary/70 rounded-full shadow-md shadow-primary/30 transition-all duration-300 group-data-[state=collapsed]:hidden animate-in zoom-in-50 duration-300"
                      style={{
                        top: `${activeIndexGroup3 * 39 + 10}px`,
                      }}
                    />
                  )}
                  <SidebarMenu className="space-y-0.5 pl-3 group-data-[state=collapsed]:pl-0">
                    {filteredNavigationGroup3.map((item) => {
                      const active = isActive(item.href)
                      const isWheel = item.name === "Wheel"
                      return (
                        <SidebarMenuItem key={item.name}>
                          <SidebarMenuButton
                            asChild
                            tooltip={item.name}
                            className={cn(
                              "relative rounded-lg transition-all duration-200 hover:bg-accent/50",
                              active && "text-primary bg-primary/10 hover:bg-primary/10",
                            )}
                          >
                            <Link href={item.href} className="flex items-center gap-2">
                              <item.icon className={cn("size-4", active && "text-primary")} />
                              <span className={cn(active && "text-primary font-medium", isWheel && "flex-shrink-0")}>{item.name}</span>
                              {isWheel && totalAvailableSpins > 0 && (
                                <span className="ml-auto hidden md:flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[10px] font-bold rounded-full bg-primary text-primary-foreground group-data-[state=collapsed]:hidden animate-pulse">
                                  {totalAvailableSpins}
                                </span>
                              )}
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      )
                    })}
                  </SidebarMenu>
                </div>
              </div>
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <div className="mx-2 mt-auto transition-opacity duration-200 opacity-100 group-data-[state=collapsed]:mx-0">
          {/* Install App Button */}
          <div className="flex items-center justify-center p-1 group-data-[state=collapsed]:p-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="none"
                  onClick={handleInstallClick}
                  className="w-full mb-2 flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold text-primary dark:text-primary/80 rounded-lg border-none shadow-[inset_0_0_0_1px_rgba(255,64,255,1)] dark:shadow-[inset_0_0_0_1px_rgba(255,64,255,0.3)] hover:bg-primary/10 dark:hover:bg-primary/5 transition group-data-[state=collapsed]:w-auto group-data-[state=collapsed]:h-auto group-data-[state=collapsed]:px-0 group-data-[state=collapsed]:py-0 group-data-[state=collapsed]:border-0 group-data-[state=collapsed]:hover:bg-transparent group-data-[state=collapsed]:min-h-0 relative z-10 cursor-pointer"
                >
                  <div className="relative h-6 w-6 flex-shrink-0">
                    <Image 
                      alt="PWA Icon" 
                      className="h-6 w-6 rounded-sm transition-opacity duration-500 opacity-100" 
                      src="/pwa.png"
                      width={24}
                      height={24}
                    />
                  </div>
                  <span className="group-data-[state=collapsed]:hidden">Install App</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent side="right" className="hidden group-data-[state=collapsed]:block">
                <p>Install App</p>
              </TooltipContent>
            </Tooltip>
          </div>
          
          {/* Social Media Icons */}
          <div className="flex items-center justify-center space-x-4 p-1 group-data-[state=collapsed]:flex-col group-data-[state=collapsed]:space-x-0 group-data-[state=collapsed]:space-y-2 group-data-[state=collapsed]:p-1 relative z-10">
            <Tooltip>
              <TooltipTrigger asChild>
                <Link 
                  href="https://www.facebook.com/cool-casinodotcom" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition"
                  aria-label="Facebook"
                >
                  <Image 
                    src="https://cool-casino.s3.amazonaws.com/frontend/facebook-2024-66-66.png"
                    alt="Facebook"
                    width={28}
                    height={28}
                    className="h-7 w-7 group-data-[state=collapsed]:h-4 group-data-[state=collapsed]:w-4"
                  />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right" className="hidden group-data-[state=collapsed]:block">
                <p>Facebook</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link 
                  href="https://www.instagram.com/cool-casinodotcom/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition"
                  aria-label="Instagram"
                >
                  <Image 
                    src="https://cool-casino.s3.amazonaws.com/frontend/instagram-2024-68-68.png"
                    alt="Instagram"
                    width={28}
                    height={28}
                    className="h-7 w-7 group-data-[state=collapsed]:h-4 group-data-[state=collapsed]:w-4"
                  />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right" className="hidden group-data-[state=collapsed]:block">
                <p>Instagram</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link 
                  href="https://x.com/cool-casinodotcom" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition"
                  aria-label="X (Twitter)"
                >
                  <Image 
                    src="https://cool-casino.s3.amazonaws.com/frontend/twitter-black-67-67.png"
                    alt="X (Twitter)"
                    width={28}
                    height={28}
                    className="h-7 w-7 group-data-[state=collapsed]:h-4 group-data-[state=collapsed]:w-4 dark:invert"
                  />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right" className="hidden group-data-[state=collapsed]:block">
                <p>X (Twitter)</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Link 
                  href="https://www.youtube.com/@cool-casinodotcom" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground transition"
                  aria-label="YouTube"
                >
                  <Image 
                    src="https://cool-casino.s3.amazonaws.com/frontend/youtube-2024-69-69.png"
                    alt="YouTube"
                    width={28}
                    height={28}
                    className="h-7 w-7 group-data-[state=collapsed]:h-4 group-data-[state=collapsed]:w-4"
                  />
                </Link>
              </TooltipTrigger>
              <TooltipContent side="right" className="hidden group-data-[state=collapsed]:block">
                <p>YouTube</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
    </TooltipProvider>
  )
}
