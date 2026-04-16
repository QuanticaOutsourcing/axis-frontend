"use client"

import { useState } from "react"
import Image from "next/image"

interface ProviderImageProps {
  src: string
  alt: string
  title: string
  size?: "default" | "small" | "large"
}

export default function ProviderImage({ src, alt, title, size = "default" }: ProviderImageProps) {
  const [hasError, setHasError] = useState(false)

  if (hasError) {
    return (
      <div className="text-3xl font-bold text-muted-foreground opacity-50 flex items-center justify-center">
        {title.charAt(0)}
      </div>
    )
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={200}
      height={100}
      className="max-h-16 w-auto object-contain"
      onError={() => setHasError(true)}
    />
  )
}
