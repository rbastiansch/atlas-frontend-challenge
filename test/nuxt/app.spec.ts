import { describe, expect, it } from 'vitest'
import { renderSuspended } from '@nuxt/test-utils/runtime'
import { screen } from '@testing-library/vue'
import App from '~/app.vue'

describe('worker catalog routes', () => {
  it('shows the first batch of workers on the home page', async () => {
    await renderSuspended(App, { route: '/' })

    expect(screen.getByRole('link', { name: 'Mão Local' })).toBeDefined()
    expect(screen.getAllByRole('article')).toHaveLength(12)
  })

  it('opens a worker profile and keeps catalog query parameters in the return link', async () => {
    await renderSuspended(App, { route: '/worker/1?q=eletricista&sort=price-desc' })

    expect(screen.getByText('Ana Ribeiro')).toBeDefined()
    expect(screen.getByRole('link', { name: /voltar para os resultados/i }).getAttribute('href'))
      .toBe('/?q=eletricista&sort=price-desc')
  })
})
