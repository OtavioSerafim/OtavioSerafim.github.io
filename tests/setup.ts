import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { MotionGlobalConfig } from 'motion'
import { afterEach } from 'vitest'

MotionGlobalConfig.skipAnimations = true

// Sem `globals: true`, a Testing Library não desmonta sozinha entre os testes.
afterEach(() => {
  cleanup()
})

// jsdom não implementa window.scrollTo (usado por ScrollToTop).
if (typeof window !== 'undefined') window.scrollTo = () => {}
