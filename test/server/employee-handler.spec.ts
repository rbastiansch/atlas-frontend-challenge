import { createApp, toWebHandler } from 'h3'
import { expect, it } from 'vitest'
import getEmployee from '#project/server/api/employees/[id].get'

it('returns 404 when the profile handler has no employee ID', async () => {
  const app = createApp()
  app.use(getEmployee)

  const response = await toWebHandler(app)(new Request('http://localhost/api/employees'))

  expect(response.status).toBe(404)
  await expect(response.json()).resolves.toMatchObject({
    statusCode: 404,
    statusMessage: 'Employee not found',
  })
})
