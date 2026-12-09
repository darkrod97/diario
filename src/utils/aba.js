// Lembra a aba escolhida (Livros/Filmes) entre as telas, durante o uso do app
import { criarLoja, useLoja } from './loja'

const loja = criarLoja({ aba: sessionStorage.getItem('aba') || 'livros' })

export function useAbaAtual() {
  const { aba } = useLoja(loja)
  const setAba = (nova) => {
    sessionStorage.setItem('aba', nova)
    loja.definir({ aba: nova })
  }
  return [aba, setAba]
}
