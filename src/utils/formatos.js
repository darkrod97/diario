// Funções auxiliares de formatação (datas, números)

export const numero = (n) => Number(n || 0).toLocaleString('pt-BR')

export function data(iso) {
  if (!iso) return ''
  const [a, m, d] = iso.slice(0, 10).split('-')
  return `${d}/${m}/${a}`
}

export function dataHora(iso) {
  return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}

export const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

export const plural = (n, um, varios) => `${numero(n)} ${n === 1 ? um : varios}`
