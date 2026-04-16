import { useEffect, useRef, useState } from 'react'

export function useScrollable() {
  const [isScrollable, setIsScrollable] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const checkScrollable = () => {
      if (containerRef.current) {
        const { scrollHeight, clientHeight } = containerRef.current
        setIsScrollable(scrollHeight > clientHeight)
      }
    }

    checkScrollable()
    
    // Check on resize
    window.addEventListener('resize', checkScrollable)
    
    // Check when content changes
    const observer = new MutationObserver(checkScrollable)
    if (containerRef.current) {
      observer.observe(containerRef.current, { 
        childList: true, 
        subtree: true,
        attributes: true,
        characterData: true
      })
    }

    return () => {
      window.removeEventListener('resize', checkScrollable)
      observer.disconnect()
    }
  }, [])

  return { containerRef, isScrollable }
}
