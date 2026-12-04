export function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/u, 2)
    .map(part => Array.from(part)[0] ?? '')
    .join('')
    .toLocaleUpperCase('pt-BR')
}
