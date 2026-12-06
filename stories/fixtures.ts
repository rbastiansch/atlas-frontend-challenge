import type { Employee } from '#shared/types/employee'

export const employee = {
  id: '1',
  name: 'Adriana Almeida',
  profession: 'Eletricista',
  profile_img: '',
  price: 100,
  description: 'Atendimento residencial para instalação e manutenção elétrica.',
  services: ['Instalação de tomadas', 'Troca de disjuntores', 'Inspeção elétrica'],
} satisfies Employee

export const catalogEmployees: Employee[] = [
  employee,
  {
    id: '2',
    name: 'Caio Alves',
    profession: 'Encanador',
    profile_img: '',
    price: 110,
    description: 'Serviços de hidráulica para imóveis residenciais.',
    services: ['Detecção de vazamentos', 'Instalação de torneiras'],
  },
  {
    id: '3',
    name: 'Fernanda Andrade',
    profession: 'Pintor',
    profile_img: '',
    price: 140,
    description: 'Preparação e pintura de paredes e tetos.',
    services: ['Pintura interna'],
  },
]
