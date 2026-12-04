import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { beforeEach, expect, test, vi } from 'vitest'
import { PageTransition } from '../src/components/PageTransition'

type Captured = { variants: Record<string, { opacity?: unknown }> }

const mocks = vi.hoisted(() => ({
  reduced: false as boolean | null,
  captured: null as Captured | null,
}))

vi.mock('motion/react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('motion/react')>()
  function Main(props: Captured & { children?: ReactNode }) {
    mocks.captured = props
    return <main>{props.children}</main>
  }
  return {
    ...actual,
    useReducedMotion: () => mocks.reduced,
    motion: { ...actual.motion, main: Main },
  }
})

const opacityOf = (v: Captured, key: string) => v.variants[key]!.opacity

beforeEach(() => {
  mocks.captured = null
})

test('glitch sem reduced motion usa keyframes de opacidade em vários passos', () => {
  mocks.reduced = false
  render(<PageTransition theme="cyberpunk" variant="glitch">x</PageTransition>)
  expect(Array.isArray(opacityOf(mocks.captured!, 'animate'))).toBe(true)
})

test('glitch com reduced motion cai no fade simples, sem piscar a opacidade', () => {
  mocks.reduced = true
  render(<PageTransition theme="cyberpunk" variant="glitch">x</PageTransition>)
  const glitchUnderReduce = mocks.captured!.variants

  mocks.captured = null
  render(<PageTransition theme="landing" variant="fade">x</PageTransition>)
  expect(glitchUnderReduce).toEqual(mocks.captured!.variants)

  for (const key of ['initial', 'animate', 'exit']) {
    expect(Array.isArray(glitchUnderReduce[key]!.opacity), key).toBe(false)
  }
})
