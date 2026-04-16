"use client"

import { useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'

declare global {
  interface Window {
    zE?: (...args: any[]) => void
    zESettings?: Record<string, any>
  }
}

interface ZendeskWidgetProps {
  zendeskKey?: string
}

export function ZendeskWidget({ zendeskKey }: ZendeskWidgetProps) {
  const { user, isAuthenticated } = useAuth()
  
  // Get Zendesk key from props or environment variable
  const key = zendeskKey || process.env.NEXT_PUBLIC_ZENDESK_KEY

  useEffect(() => {
    if (!key) {
      console.warn('[Zendesk] No Zendesk key provided. Set NEXT_PUBLIC_ZENDESK_KEY in .env')
      return
    }

    // Check if script is already loaded
    if (document.getElementById('ze-snippet')) {
      return
    }

    // Configure Zendesk settings before loading
    window.zESettings = {
      webWidget: {
        color: {
          theme: '#7c3aed', // Primary purple color
          launcher: '#7c3aed',
          launcherText: '#ffffff',
        },
        launcher: {
          chatLabel: {
            'en-US': 'Need Help?',
          },
        },
        contactForm: {
          title: {
            'en-US': 'Contact Support',
          },
        },
        chat: {
          title: {
            'en-US': 'Live Chat',
          },
          departments: {
            enabled: [],
          },
        },
        helpCenter: {
          title: {
            'en-US': 'Help Center',
          },
        },
        position: {
          horizontal: 'right',
          vertical: 'bottom',
        },
        offset: {
          horizontal: '20px',
          vertical: '20px',
          mobile: {
            horizontal: '10px',
            vertical: '70px', // Account for mobile footer nav
          },
        },
      },
    }

    // Create and load Zendesk script
    const script = document.createElement('script')
    script.id = 'ze-snippet'
    script.src = `https://static.zdassets.com/ekr/snippet.js?key=${key}`
    script.async = true
    
    script.onload = () => {
      console.log('[Zendesk] Widget loaded successfully')
      
      // Hide widget by default until page is ready
      if (window.zE) {
        window.zE('webWidget', 'hide')
        
        // Show after short delay to ensure smooth loading
        setTimeout(() => {
          window.zE?.('webWidget', 'show')
        }, 1000)
      }
    }
    
    script.onerror = () => {
      console.error('[Zendesk] Failed to load widget script')
    }

    document.head.appendChild(script)

    // Cleanup on unmount
    return () => {
      const existingScript = document.getElementById('ze-snippet')
      if (existingScript) {
        existingScript.remove()
      }
      // Clean up global objects
      delete window.zE
      delete window.zESettings
    }
  }, [key])

  // Update user identity when authenticated
  useEffect(() => {
    if (!window.zE || !isAuthenticated || !user) return

    // Identify the user to Zendesk
    window.zE('webWidget', 'identify', {
      name: user.firstName && user.lastName 
        ? `${user.firstName} ${user.lastName}` 
        : user.username || 'User',
      email: user.email || undefined,
    })

    // Prefill contact form if available
    window.zE('webWidget', 'prefill', {
      name: {
        value: user.firstName && user.lastName 
          ? `${user.firstName} ${user.lastName}` 
          : user.username || '',
        readOnly: false,
      },
      email: {
        value: user.email || '',
        readOnly: false,
      },
    })

    console.log('[Zendesk] User identified:', user.email)
  }, [isAuthenticated, user])

  // Don't render anything visible
  return null
}

// Utility functions to control Zendesk widget programmatically
export const ZendeskUtils = {
  /**
   * Open the Zendesk widget
   */
  open: () => {
    if (window.zE) {
      window.zE('webWidget', 'open')
    }
  },

  /**
   * Close the Zendesk widget
   */
  close: () => {
    if (window.zE) {
      window.zE('webWidget', 'close')
    }
  },

  /**
   * Show the Zendesk launcher
   */
  show: () => {
    if (window.zE) {
      window.zE('webWidget', 'show')
    }
  },

  /**
   * Hide the Zendesk launcher
   */
  hide: () => {
    if (window.zE) {
      window.zE('webWidget', 'hide')
    }
  },

  /**
   * Toggle the Zendesk widget
   */
  toggle: () => {
    if (window.zE) {
      window.zE('webWidget', 'toggle')
    }
  },

  /**
   * Reset the widget (clear user identity)
   */
  reset: () => {
    if (window.zE) {
      window.zE('webWidget', 'reset')
    }
  },

  /**
   * Update widget locale
   */
  setLocale: (locale: string) => {
    if (window.zE) {
      window.zE('webWidget', 'setLocale', locale)
    }
  },

  /**
   * Add tags to the current session (useful for routing)
   */
  addTags: (tags: string[]) => {
    if (window.zE) {
      window.zE('webWidget', 'chat:addTags', tags)
    }
  },

  /**
   * Remove tags from the current session
   */
  removeTags: (tags: string[]) => {
    if (window.zE) {
      window.zE('webWidget', 'chat:removeTags', tags)
    }
  },
}

export default ZendeskWidget
