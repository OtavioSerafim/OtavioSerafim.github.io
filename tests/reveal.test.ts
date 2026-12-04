import { renderHook } from '@testing-library/react'
import { afterEach, expect, test, vi } from 'vitest'
import { useReveal } from '../src/pages/Home/reveal'

afterEach(() => {
  vi.restoreAllMocks()
})

function delayAt(order: number, msAfterMount: number) {
  const now = vi.spyOn(performance, 'now').mockReturnValue(1000)
  const { result } = renderHook(() => useReveal(order))
  now.mockReturnValue(1000 + msAfterMount)
  return result.current.custom()
}

test('entrada inicial mantém a cascata de 0,1s por bloco', () => {
  expect(delayAt(1, 50)).toBeCloseTo(0.1)
  expect(delayAt(4, 50)).toBeCloseTo(0.4)
})

test('bloco revelado depois, ao rolar, entra sem o atraso do índice', () => {
  expect(delayAt(4, 3000)).toBe(0)
  expect(delayAt(6, 3000)).toBe(0)
})
