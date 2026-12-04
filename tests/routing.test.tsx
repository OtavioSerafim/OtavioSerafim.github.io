import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useNavigate, type NavigateFunction } from 'react-router'
import { afterEach, expect, test, vi } from 'vitest'
import { App } from '../src/App'

const NAME = 'Otávio Serafim de Souza Matos'
const RPG_HEADING = /RPG/

const theme = () => document.documentElement.dataset.theme

afterEach(() => {
  delete document.documentElement.dataset.theme
})

function renderAt(path: string) {
  const nav: { current: NavigateFunction | null } = { current: null }
  function CaptureNavigate() {
    nav.current = useNavigate()
    return null
  }
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <CaptureNavigate />
    </MemoryRouter>,
  )
  return nav
}

async function expectLanding() {
  expect(await screen.findByRole('heading', { level: 1, name: NAME })).toBeInTheDocument()
  await waitFor(() => expect(screen.queryByRole('heading', { name: RPG_HEADING })).not.toBeInTheDocument())
  expect(theme()).toBe('landing')
}

async function expectRpg() {
  expect(await screen.findByRole('heading', { level: 1, name: RPG_HEADING })).toBeInTheDocument()
  expect(screen.getAllByText(/provisório/i).length).toBeGreaterThan(0)
  expect(screen.queryByRole('heading', { name: NAME })).not.toBeInTheDocument()
  expect(theme()).toBe('cyberpunk')
}

test('/ mostra a landing e aplica data-theme landing', async () => {
  renderAt('/')
  await expectLanding()
})

test('/rpg mostra o esqueleto e aplica data-theme cyberpunk', async () => {
  renderAt('/rpg')
  await expectRpg()
  expect(screen.getByRole('link', { name: 'Voltar' })).toHaveAttribute('href', '/')
})

test('/rpg/ com barra final também abre o RPG', async () => {
  renderAt('/rpg/')
  await expectRpg()
})

test('rota inexistente /xyz redireciona para a landing', async () => {
  renderAt('/xyz')
  await expectLanding()
})

test('link Voltar no RPG leva à landing e troca o tema', async () => {
  const user = userEvent.setup()
  renderAt('/rpg')
  await expectRpg()
  await user.click(screen.getByRole('link', { name: 'Voltar' }))
  await expectLanding()
})

test('voltar no histórico depois de ir ao RPG restaura landing', async () => {
  const nav = renderAt('/')
  await expectLanding()
  await act(async () => {
    await nav.current!('/rpg')
  })
  await expectRpg()
  await act(async () => {
    await nav.current!(-1)
  })
  await expectLanding()
})

test('navegação rápida ida e volta termina na página certa', async () => {
  const nav = renderAt('/')
  await expectLanding()
  await act(async () => {
    await nav.current!('/rpg')
    await nav.current!('/')
  })
  await expectLanding()
})

test('rola ao topo quando a saída da página antiga termina, não ao carregar', async () => {
  const scrollTo = vi.spyOn(window, 'scrollTo')
  try {
    const nav = renderAt('/')
    await expectLanding()
    expect(scrollTo).not.toHaveBeenCalled()
    await act(async () => {
      await nav.current!('/rpg')
    })
    await expectRpg()
    await waitFor(() => expect(scrollTo).toHaveBeenCalledWith(0, 0))
    expect(scrollTo).toHaveBeenCalledTimes(1)
  } finally {
    scrollTo.mockRestore()
  }
})
