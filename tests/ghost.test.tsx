import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, expect, test } from 'vitest'
import { App } from '../src/App'
import { matchesSecret } from '../src/pages/Home/secret'

const NAME = 'Otávio Serafim de Souza Matos'

afterEach(() => {
  delete document.documentElement.dataset.theme
})

async function renderLanding() {
  const view = render(
    <MemoryRouter initialEntries={['/']}>
      <App />
    </MemoryRouter>,
  )
  await screen.findByRole('heading', { level: 1, name: NAME })
  return view
}

async function openBox(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Abrir' }))
  return screen.findByRole('textbox')
}

async function expectRpg() {
  expect(await screen.findByRole('heading', { level: 1, name: /RPG/ })).toBeInTheDocument()
  expect(document.documentElement.dataset.theme).toBe('cyberpunk')
}

test.each(['Fantasma', 'fantasma', ' FANTASMA '])('matchesSecret(%j) é true', (v) => {
  expect(matchesSecret(v)).toBe(true)
})

test.each(['Fantasmas', 'fantasm', '', 'rpg'])('matchesSecret(%j) é false', (v) => {
  expect(matchesSecret(v)).toBe(false)
})

test('a caixa começa fechada e abre ao clicar no botão', async () => {
  const user = userEvent.setup()
  await renderLanding()
  expect(screen.queryByRole('textbox')).toBeNull()
  const input = await openBox(user)
  expect(input).toHaveFocus()
})

test('digitar Fantasma navega para /rpg sem Enter', async () => {
  const user = userEvent.setup()
  await renderLanding()
  await openBox(user)
  await user.keyboard('Fantasma')
  await expectRpg()
})

test('colar fantasma navega', async () => {
  const user = userEvent.setup()
  await renderLanding()
  await openBox(user)
  await user.paste('fantasma')
  await expectRpg()
})

test('texto errado não navega nem mostra mensagem', async () => {
  const user = userEvent.setup()
  const { container } = await renderLanding()
  const before = document.body.textContent
  await openBox(user)
  await user.keyboard('Fantasm')
  expect(screen.getByRole('textbox')).toHaveValue('Fantasm')
  expect(screen.getByRole('heading', { level: 1, name: NAME })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: /RPG/ })).toBeNull()
  expect(document.body.textContent).toBe(before)
  expect(container).toBeTruthy()
})

test('Esc fecha e limpa', async () => {
  const user = userEvent.setup()
  await renderLanding()
  await openBox(user)
  await user.keyboard('abc{Escape}')
  await waitFor(() => expect(screen.queryByRole('textbox')).toBeNull())
  expect(await openBox(user)).toHaveValue('')
})

test('clique fora fecha e limpa', async () => {
  const user = userEvent.setup()
  await renderLanding()
  await openBox(user)
  await user.keyboard('abc')
  await user.click(document.body)
  await waitFor(() => expect(screen.queryByRole('textbox')).toBeNull())
  expect(await openBox(user)).toHaveValue('')
})

test('o botão e a caixa não revelam o segredo', async () => {
  const user = userEvent.setup()
  await renderLanding()
  const button = screen.getByRole('button', { name: 'Abrir' })
  const input = await openBox(user)
  for (const el of [button, input]) {
    for (const attr of Array.from(el.attributes)) {
      expect(`${attr.name}=${attr.value}`).not.toMatch(/rpg|fantasma/i)
    }
  }
})

test('Esc devolve o foco ao botão', async () => {
  const user = userEvent.setup()
  await renderLanding()
  await openBox(user)
  await user.keyboard('{Escape}')
  expect(screen.getByRole('button', { name: 'Abrir' })).toHaveFocus()
})
