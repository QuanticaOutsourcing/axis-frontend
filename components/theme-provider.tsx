'use client'

import * as React from 'react'
import {
  ThemeProvider as NextThemesProvider,
  type ThemeProviderProps,
} from 'next-themes'

type ThemeProviderWithChildrenProps = React.PropsWithChildren<ThemeProviderProps>

export const ThemeProvider: React.FC<ThemeProviderWithChildrenProps> = ({ children, ...props }) => {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}
