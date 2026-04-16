"use client"

import React, { useState } from 'react'
import { Home, Sparkles, Shield, Gamepad2, Spade } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const categories = [
  { name: 'Home', icon: Home, href: '/' },
  { name: 'New Releases', icon: Sparkles, href: '/new' },
  { name: 'Cool Casino Exclusives', icon: Shield, href: '/exclusives' },
  { name: 'Slot Games', icon: Gamepad2, href: '/slots' },
  { name: 'Table Games', icon: Spade, href: '/table-games' },
]

interface CategoryNavProps {
  className?: string
}

export function CategoryNav({ className }: CategoryNavProps) {
  const [activeCategory, setActiveCategory] = useState('Home')

  return (
    <div className={cn(
      "bg-muted/50 backdrop-blur-sm border border-border/50 p-1.5 rounded-full flex items-center justify-start space-x-1 my-6 w-fit overflow-x-auto scrollbar-hide",
      className
    )}>
      {categories.map(({ name, icon: Icon, href }) => (
        <Button
          key={name}
          variant="ghost"
          size="sm"
          onClick={() => setActiveCategory(name)}
          className={cn(
            "flex items-center space-x-2.5 text-sm font-semibold px-5 py-2.5 rounded-full transition-all duration-300 whitespace-nowrap h-auto",
            activeCategory === name
              ? 'bg-background text-foreground shadow-sm border border-border/50'
              : 'text-muted-foreground hover:bg-background/50 hover:text-foreground'
          )}
        >
          <Icon className="w-5 h-5" />
          <span>{name}</span>
        </Button>
      ))}
    </div>
  )
}
