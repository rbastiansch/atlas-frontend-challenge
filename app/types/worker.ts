export interface Worker {
  id: string
  name: string
  profession: string
  initials: string
  profile_img: string
  price: number
  description: string
  services: readonly string[]
}
