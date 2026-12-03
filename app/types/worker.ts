export interface Worker {
  id: string
  name: string
  profession: string
  initials: string
  price: number
  description: string
  services: readonly string[]
}
