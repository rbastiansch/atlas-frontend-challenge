import { expect, it } from 'vitest'
import { renderSuspended } from '@nuxt/test-utils/runtime'
import { screen } from '@testing-library/vue'
import App from '~/app.vue'

it('can also render an app', async () => {
    await renderSuspended(App)
  
  expect(screen.getByText('Get started')).toBeDefined()
})