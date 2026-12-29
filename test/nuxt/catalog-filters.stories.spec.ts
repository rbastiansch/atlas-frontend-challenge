import { composeStories } from '@storybook/vue3'
import { fireEvent, screen, waitFor, within } from '@testing-library/vue'
import { expect, it } from 'vitest'
import * as stories from '#project/stories/CatalogFilters.stories'
import { renderStory } from '#project/test/nuxt/support/render-story'

const { Active, Default, InvalidPriceRange } = composeStories(stories)

it('accepts a search by name or profession and clears it', async () => {
  await renderStory(Default)

  const form = screen.getByRole('search', { name: 'Buscar profissionais' })
  const search = within(form).getByRole<HTMLInputElement>('searchbox', { name: 'Buscar por nome ou profissão' })
  expect(search.value).toBe('')
  expect(screen.queryByRole('button', { name: 'Limpar filtros' })).toBeNull()

  await fireEvent.update(search, 'eletricista')

  expect(search.value).toBe('eletricista')
  await fireEvent.click(await screen.findByTestId('catalog-clear-filters'))
  expect(search.value).toBe('')
  expect(screen.queryByRole('button', { name: 'Limpar filtros' })).toBeNull()
})

it('selects a price order by keyboard', async () => {
  await renderStory(Default)

  const sort = screen.getByRole('combobox', { name: 'Ordenar por' })
  await fireEvent.keyDown(sort, { key: 'ArrowDown' })
  const option = await screen.findByRole('option', { name: 'Maior preço' })
  await fireEvent.keyDown(option, { key: 'Enter' })
  await waitFor(() => expect(sort.textContent).toContain('Maior preço'))
})

it('selects the name order by keyboard', async () => {
  await renderStory(Default)

  const sort = screen.getByRole('combobox', { name: 'Ordenar por' })
  await fireEvent.keyDown(sort, { key: 'ArrowDown' })
  const option = await screen.findByRole('option', { name: 'Nome (A–Z)' })
  await fireEvent.keyDown(option, { key: 'Enter' })
  await waitFor(() => expect(sort.textContent).toContain('Nome (A–Z)'))
})

it('clears the preselected search, sort, and prices together', async () => {
  await renderStory(Active)

  await fireEvent.click(screen.getByTestId('catalog-clear-filters'))

  const search = screen.getByRole<HTMLInputElement>('searchbox', { name: 'Buscar por nome ou profissão' })
  const min = screen.getByRole<HTMLInputElement>('spinbutton', { name: 'Preço mínimo' })
  const max = screen.getByRole<HTMLInputElement>('spinbutton', { name: 'Preço máximo' })
  expect(search.value).toBe('')
  expect(min.value).toBe('')
  expect(max.value).toBe('')
  expect(screen.getByRole('combobox', { name: 'Ordenar por' }).textContent).toContain('Escolher ordenação')
})

it('associates the price range error with both fields and clears it when corrected', async () => {
  await renderStory(InvalidPriceRange)

  const alert = screen.getByRole('alert')
  expect(alert.textContent).toContain('O preço mínimo deve ser menor ou igual ao máximo.')
  const min = screen.getByRole('spinbutton', { name: 'Preço mínimo' })
  const max = screen.getByRole('spinbutton', { name: 'Preço máximo' })
  expect(min.getAttribute('aria-describedby')).toBe(alert.id)
  expect(max.getAttribute('aria-describedby')).toBe(alert.id)
  expect(min.getAttribute('aria-invalid')).toBe('true')
  expect(max.getAttribute('aria-invalid')).toBe('true')

  await fireEvent.update(min, '0')
  await fireEvent.blur(min)
  await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
  expect(max.getAttribute('aria-describedby')).toBeNull()
})
