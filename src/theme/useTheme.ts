import { useLayoutEffect } from 'react'
import type { ThemeName } from '../routes'

export function useTheme(theme: ThemeName): void {
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])
}
