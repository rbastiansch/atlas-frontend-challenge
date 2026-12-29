import { composeStories } from '@storybook/vue3'
import { fireEvent, screen, within } from '@testing-library/vue'
import { expect, it, vi } from 'vitest'
import * as stories from '#project/stories/CatalogResults.stories'
import { renderStory } from '#project/test/nuxt/support/render-story'

const { Default, Empty, Error: FirstPageError, Loading, LoadingNext, PaginationError } = composeStories(stories)

it('shows the total and exposes the returned profiles as a list', async () => {
  await renderStory(Default)

  const list = screen.getByRole('list', { name: 'Profissionais' })
  expect(within(list).getAllByRole('article')).toHaveLength(3)
  expect(screen.getByText('3 profissionais encontrados')).toBeDefined()
})

it('displays the empty state without cards or a retry button', async () => {
  await renderStory(Empty)

  expect(screen.getByText('Nenhum profissional encontrado')).toBeDefined()
  expect(screen.queryByRole('list', { name: 'Profissionais' })).toBeNull()
  expect(screen.queryByRole('button', { name: 'Tentar novamente' })).toBeNull()
})

it('announces first-page loading without exposing placeholders as employees', async () => {
  await renderStory(Loading)

  const results = screen.getByRole('region', { name: 'Resultados da busca' })
  const list = within(results).getByRole('list', { name: 'Profissionais' })
  expect(list.getAttribute('aria-busy')).toBe('true')
  expect(within(list).getAllByTestId(/^catalog-employee-skeleton-\d+$/)).toHaveLength(12)
  expect(within(list).queryAllByRole('listitem')).toHaveLength(0)
  expect(within(results).getByRole('status').textContent).toContain('Carregando profissionais')
})

it('emits the sentinel element to the observer owner', async () => {
  const sentinelChange = vi.fn()
  const rendered = await renderStory(Default, { onSentinelChange: sentinelChange })

  expect(sentinelChange).toHaveBeenCalled()
  expect(sentinelChange.mock.calls[0]?.[0]).toBeInstanceOf(HTMLElement)

  rendered.unmount()
  expect(sentinelChange).toHaveBeenLastCalledWith(null)
})

it('keeps employee cards available while the next page is pending', async () => {
  await renderStory(LoadingNext)

  const results = screen.getByRole('region', { name: 'Resultados da busca' })
  const list = within(results).getByRole('list', { name: 'Profissionais' })
  expect(within(list).queryAllByRole('article').length).toBeGreaterThan(0)
  expect(within(list).getAllByTestId(/^catalog-employee-skeleton-\d+$/)).toHaveLength(12)
  expect(within(results).getByRole('status').textContent).toContain('Carregando mais profissionais')
})

it('retries the first page when there are no results to keep', async () => {
  const retryFirstPage = vi.fn()
  await renderStory(FirstPageError, { onRetryFirstPage: retryFirstPage })

  const alert = screen.getByRole('alert')
  expect(alert.textContent).toContain('Não foi possível carregar os profissionais.')
  expect(screen.queryByRole('list', { name: 'Profissionais' })).toBeNull()
  await fireEvent.click(within(alert).getByTestId('catalog-retry-search'))
  expect(retryFirstPage).toHaveBeenCalledOnce()
})

it('retries pagination and preserves previously loaded profiles', async () => {
  const retryNextPage = vi.fn()
  await renderStory(PaginationError, { onRetryNextPage: retryNextPage })

  const alert = screen.getByRole('alert')
  expect(alert.textContent).toContain('Não foi possível carregar mais profissionais.')
  expect(screen.getAllByRole('article').length).toBeGreaterThan(0)
  await fireEvent.click(within(alert).getByTestId('catalog-retry-pagination'))
  expect(retryNextPage).toHaveBeenCalledOnce()
})
