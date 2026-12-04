import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { expect, test, vi } from 'vitest'
import { GhostTrigger } from '../src/pages/Home/GhostTrigger'

const mocks = vi.hoisted(() => ({
  reduced: true,
  captured: null as null | Record<string, Record<string, unknown>>,
}))

vi.mock('motion/react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('motion/react')>()
  return {
    ...actual,
    useReducedMotion: () => mocks.reduced,
    motion: {
      ...actual.motion,
      input: (props: Record<string, Record<string, unknown>>) => {
        mocks.captured = props
        return <input aria-label="Campo" />
      },
    },
  }
})

async function open(reduced: boolean) {
  mocks.reduced = reduced
  mocks.captured = null
  render(
    <MemoryRouter>
      <GhostTrigger />
    </MemoryRouter>,
  )
  await userEvent.setup().click(screen.getByRole('button', { name: 'Abrir' }))
  await screen.findByRole('textbox')
  return mocks.captured!
}

test('com movimento reduzido, nenhuma animação de largura', async () => {
  const p = await open(true)
  for (const key of ['initial', 'animate', 'exit']) {
    expect(p[key]).not.toHaveProperty('width')
  }
})

test('sem movimento reduzido, a largura anima', async () => {
  const p = await open(false)
  expect(p.initial).toHaveProperty('width')
  expect(p.animate).toHaveProperty('width')
})
