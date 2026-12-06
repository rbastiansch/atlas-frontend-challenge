import type { Employee } from '#shared/types/employee'

const photoBaseUrl = 'https://objectstorage.sa-saopaulo-1.oraclecloud.com/n/grybxo6bwnmn/b/bucket-lingoloop/o/ai-mocks'

const firstNames = [
  'Adriana', 'Álvaro', 'Amanda', 'André', 'Beatriz', 'Bruno', 'Camila', 'Caio',
  'Carolina', 'César', 'Daniela', 'Diego', 'Elisa', 'Eduardo', 'Fernanda', 'Felipe',
  'Gabriela', 'Gustavo', 'Helena', 'Henrique', 'Isabela', 'Igor', 'Júlia', 'João',
  'Larissa', 'Leonardo', 'Letícia', 'Luís', 'Mariana', 'Marcelo', 'Natália', 'Mateus',
  'Patrícia', 'Nicolas', 'Renata', 'Rafael', 'Sofia', 'Thiago', 'Tatiana', 'Vinícius',
]

const lastNames = [
  'Almeida', 'Alves', 'Andrade', 'Araújo', 'Barbosa', 'Batista', 'Campos',
  'Correia', 'Costa', 'Dias', 'Ferreira', 'Freitas', 'Gomes', 'Lima',
  'Lopes', 'Martins', 'Mendes', 'Moura', 'Oliveira', 'Pereira', 'Rocha',
  'Silva', 'Souza', 'Teixeira', 'Vieira',
]

const professions = [
  {
    name: 'Eletricista',
    description: 'Atendo residências e comércios com instalações, revisões e reparos elétricos.',
    minPrice: 100,
    maxPrice: 320,
    services: ['Instalação de tomadas', 'Montagem de luminárias', 'Troca de disjuntores', 'Revisão de circuitos', 'Instalação de ventilador de teto'],
  },
  {
    name: 'Encanador',
    description: 'Realizo manutenção hidráulica em cozinhas, banheiros e áreas de serviço.',
    minPrice: 110,
    maxPrice: 360,
    services: ['Reparo de vazamentos', 'Troca de registros', 'Instalação de torneiras', 'Manutenção de caixas acopladas', 'Desentupimento de pias'],
  },
  {
    name: 'Pintor',
    description: 'Trabalho com preparação e pintura de paredes, tetos e outras superfícies.',
    minPrice: 140,
    maxPrice: 430,
    services: ['Pintura interna', 'Pintura externa', 'Aplicação de massa corrida', 'Pintura de portas', 'Tratamento de superfícies descascadas'],
  },
  {
    name: 'Marceneiro',
    description: 'Monto e reparo móveis de madeira, com atenção às medidas e aos acabamentos.',
    minPrice: 130,
    maxPrice: 450,
    services: ['Montagem de armários', 'Ajuste de dobradiças', 'Reparo de gavetas', 'Instalação de prateleiras', 'Restauração de móveis de madeira'],
  },
  {
    name: 'Jardineiro',
    description: 'Faço manutenção de jardins e áreas verdes em residências e pequenos comércios.',
    minPrice: 90,
    maxPrice: 290,
    services: ['Poda de arbustos', 'Corte de grama', 'Plantio de mudas', 'Adubação de canteiros', 'Manutenção de jardins verticais'],
  },
  {
    name: 'Pedreiro',
    description: 'Executo pequenos reparos e reformas em alvenaria e revestimentos.',
    minPrice: 160,
    maxPrice: 520,
    services: ['Assentamento de pisos', 'Reparo de reboco', 'Troca de azulejos', 'Construção de muretas', 'Regularização de contrapiso'],
  },
  {
    name: 'Técnico de ar-condicionado',
    description: 'Atendo aparelhos de ar-condicionado residenciais com foco em instalação e manutenção.',
    minPrice: 120,
    maxPrice: 470,
    services: ['Limpeza de aparelho split', 'Instalação de ar-condicionado', 'Diagnóstico de falhas', 'Higienização de filtros', 'Desobstrução de drenos'],
  },
  {
    name: 'Chaveiro',
    description: 'Trabalho com fechaduras, chaves e manutenção de acessos residenciais e comerciais.',
    minPrice: 75,
    maxPrice: 250,
    services: ['Troca de fechaduras', 'Cópia de chaves', 'Instalação de fechadura digital', 'Abertura de portas', 'Ajuste de cilindros'],
  },
] as const

export const employees: readonly Employee[] = firstNames
  .flatMap((fallbackName, nameIndex) => lastNames.map((lastName, lastIndex) => {
    const firstName = firstNames[(nameIndex + lastIndex * 7) % firstNames.length] ?? fallbackName
    return `${firstName} ${lastName}`
  }))
  .map((name, index) => {
    const id = String(index + 1)
    const profession = professions[index % professions.length] ?? professions[0]
    const profileIndex = Math.floor(index / professions.length)
    const priceRange = profession.maxPrice - profession.minPrice + 1
    const services = [...profession.services]
    const firstService = profileIndex % services.length

    return {
      id,
      name,
      profession: profession.name,
      price: profession.minPrice + (profileIndex * 17) % priceRange,
      description: profession.description,
      services: [...services.slice(firstService), ...services.slice(0, firstService)].slice(0, 3),
      profile_img: `${photoBaseUrl}/${id.padStart(6, '0')}.jpg`,
    }
  })
