import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { MotionGlobalConfig } from 'motion'
import { afterEach } from 'vitest'

MotionGlobalConfig.skipAnimations = true

// Sem `globals: true`, a Testing Library não desmonta sozinha entre os testes.
afterEach(() => {
  cleanup()
})

// jsdom não implementa window.scrollTo (usado pelo App ao trocar de página).
if (typeof window !== 'undefined') window.scrollTo = () => {}

// jsdom não implementa IntersectionObserver (usado pelo whileInView do Motion).
// O stub informa que todo elemento observado já está visível.
if (typeof window !== 'undefined' && typeof window.IntersectionObserver === 'undefined') {
  class StubIntersectionObserver {
    readonly root = null
    readonly rootMargin = '0px'
    readonly thresholds = [0]
    private readonly callback: IntersectionObserverCallback
    constructor(callback: IntersectionObserverCallback) {
      this.callback = callback
    }
    observe(target: Element) {
      const entry = { target, isIntersecting: true, intersectionRatio: 1 } as IntersectionObserverEntry
      this.callback([entry], this as unknown as IntersectionObserver)
    }
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
  }
  window.IntersectionObserver = StubIntersectionObserver as unknown as typeof IntersectionObserver
}
