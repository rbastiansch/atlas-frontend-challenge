import { composeStories } from '@storybook/vue3'
import { fireEvent, screen } from '@testing-library/vue'
import { expect, it } from 'vitest'
import * as stories from '#project/stories/CatalogEmployeeCard.stories'
import { renderStory } from '#project/test/nuxt/support/render-story'

const { Default, InitialsFallback } = composeStories(stories)

it('offers an accessible profile link that preserves catalog filters', async () => {
  await renderStory(Default)

  const profileLink = screen.getByRole('link', {
    name: 'Ver perfil de Adriana Almeida',
    description: /^Eletricista R\$\s100 por visita$/,
  })
  const href = profileLink.getAttribute('href')
  expect(href).toBe('/employee/1?q=eletricista&minPrice=80&maxPrice=200')
})

it('uses a content-sized mobile layout with a full-width profile action', async () => {
  await renderStory(Default)

  const card = screen.getByRole('article', { name: 'Adriana Almeida' })
  const profileLink = screen.getByRole('link', { name: 'Ver perfil de Adriana Almeida' })
  expect(card.classList.contains('grid-cols-[auto_minmax(0,1fr)]')).toBe(true)
  expect(card.classList.contains('min-h-[430px]')).toBe(false)
  expect(profileLink.classList.contains('min-h-11')).toBe(true)
})

it('falls back to the employee initials when the photo fails', async () => {
  await renderStory(Default)

  await fireEvent.error(screen.getByAltText(''))
  expect(screen.getByText('AA')).toBeDefined()
  expect(screen.getByRole('heading', { name: 'Adriana Almeida' })).toBeDefined()
})

it('shows the initials when the professional has no photo', async () => {
  await renderStory(InitialsFallback)

  expect(screen.getByText('AA')).toBeDefined()
  expect(screen.queryByAltText('')).toBeNull()
})
