import { expect, test } from 'vitest'
import { shouldHydrate } from '../src/hydrate'

test('hidrata só em "/" com o #root pré-renderizado', () => {
  expect(shouldHydrate('/', true)).toBe(true)
})

test.each([
  ['/', false],
  ['/index.html', true],
  ['/index.html', false],
  ['/rpg', true],
  ['/rpg', false],
  ['/xyz', true],
])('shouldHydrate(%j, %j) é false', (pathname, hasContent) => {
  expect(shouldHydrate(pathname, hasContent)).toBe(false)
})
