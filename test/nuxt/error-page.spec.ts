import { createError, useRouter } from '#app'
import { renderSuspended } from '@nuxt/test-utils/runtime'
import { fireEvent, screen, waitFor } from '@testing-library/vue'
import { expect, it } from 'vitest'
import ErrorPage from '~/error.vue'

it.each([
  { statusCode: 404, title: 'Página não encontrada', description: 'O perfil ou a página que você procura não está disponível.' },
  { statusCode: 503, title: 'Algo deu errado', description: 'Volte para a busca e tente novamente.' },
])('offers a return to search after an HTTP $statusCode error', async ({ statusCode, title, description }) => {
  await renderSuspended(ErrorPage, { props: { error: createError({ statusCode }) }, route: '/employee/501' })

  expect(screen.getByRole('heading', { name: title })).toBeDefined()
  expect(screen.getByText(description)).toBeDefined()
  await fireEvent.click(screen.getByRole('button', { name: 'Voltar para a busca' }))
  await waitFor(() => expect(useRouter().currentRoute.value.path).toBe('/'))
})
