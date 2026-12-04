import type { Employee } from '#shared/types/employee'

const examples: Omit<Employee, 'id' | 'profile_img'>[] = [
  {
    name: 'Ana Ribeiro',
    profession: 'Eletricista',
    initials: 'AR',
    price: 120,
    description: 'Faço instalações, manutenção e reparos elétricos residenciais em São Paulo.',
    services: ['Instalação de tomadas e luminárias', 'Troca de disjuntores', 'Revisão da instalação elétrica'],
  },
  {
    name: 'Fábio Santos',
    profession: 'Encanador',
    initials: 'FS',
    price: 150,
    description: 'Faço instalações e reparos hidráulicos residenciais em São Paulo.',
    services: ['Reparo de vazamentos', 'Instalação de torneiras', 'Troca de registros'],
  },
  {
    name: 'Lucas Carvalho',
    profession: 'Pintor',
    initials: 'LC',
    price: 180,
    description: 'Faço pintura e preparo de superfícies em imóveis residenciais.',
    services: ['Pintura interna', 'Pintura externa', 'Preparação de paredes'],
  },
]

export const employees: readonly Employee[] = Array.from({ length: 8 }, () => examples)
  .flat()
  .map((employee, index) => ({
    ...employee,
    id: String(index + 1),
    profile_img: 'https://picsum.photos/id/237/200/300',
  }))
