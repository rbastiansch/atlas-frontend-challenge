import { createApp, createRouter, toWebHandler } from 'h3'
import { expect, it, vi } from 'vitest'
import employeeHandler from '#project/server/api/employees/[id].get'
import { getEmployee } from '#project/server/utils/employees'

vi.mock('#project/server/utils/employees', () => ({ getEmployee: vi.fn() }))

it('returns 404 when the profile handler has no employee ID', async () => {
  const app = createApp()
  app.use(employeeHandler)

  const response = await toWebHandler(app)(new Request('http://localhost/api/employees'))

  expect(response.status).toBe(404)
  await expect(response.json()).resolves.toMatchObject({
    statusCode: 404,
    statusMessage: 'Employee not found',
  })
})

it('looks up the decoded employee ID and returns the public profile', async () => {
  const employee = {
    id: '123',
    name: 'Ana Ribeiro',
    profession: 'Eletricista',
    profile_img: '',
    price: 120,
    description: 'Atendimento profissional.',
    services: ['Instalação'],
  }
  const storedEmployee = { ...employee, catalogOrder: 1 }
  vi.mocked(getEmployee).mockResolvedValueOnce(storedEmployee)
  const app = createApp()
  app.use(createRouter().get('/api/employees/:id', employeeHandler))

  const response = await toWebHandler(app)(new Request('http://localhost/api/employees/%31%32%33'))

  expect(getEmployee).toHaveBeenCalledExactlyOnceWith('123')
  expect(response.status).toBe(200)
  await expect(response.json()).resolves.toEqual(employee)
})
