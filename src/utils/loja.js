// "Loja" de estado bem simples: guarda um valor e avisa os componentes quando ele muda.
import { useSyncExternalStore } from 'react'

export function criarLoja(inicial) {
  let estado = inicial
  const ouvintes = new Set()
  return {
    ler: () => estado,
    definir(parcial) {
      estado = { ...estado, ...(typeof parcial === 'function' ? parcial(estado) : parcial) }
      ouvintes.forEach((fn) => fn())
    },
    assinar(fn) {
      ouvintes.add(fn)
      return () => ouvintes.delete(fn)
    },
  }
}

// Hook para usar a loja dentro de um componente React
export function useLoja(loja) {
  return useSyncExternalStore(loja.assinar, loja.ler)
}
