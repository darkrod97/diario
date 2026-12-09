// Controle de bloqueio do app: bloqueado/desbloqueado e bloqueio automático em segundo plano.
import { criarLoja } from '../utils/loja'
import { lerConfig } from '../db/banco'

// estado: 'carregando' | 'criar' (primeira vez, sem PIN) | 'bloqueado' | 'liberado'
export const lojaBloqueio = criarLoja({ estado: 'carregando' })

export const bloquearAgora = () => lojaBloqueio.definir({ estado: 'bloqueado' })
export const liberar = () => lojaBloqueio.definir({ estado: 'liberado' })

// Quando o app abre uma janela do Google (login do Drive), ele vai para segundo plano
// por alguns segundos. Isto evita que ele se bloqueie por causa disso.
let ignorarAte = 0
export const ignorarBloqueioPor = (ms = 120000) => (ignorarAte = Date.now() + ms)

export const TEMPOS_BLOQUEIO = [
  [0, 'Imediatamente'],
  [1, '1 minuto'],
  [5, '5 minutos'],
  [15, '15 minutos'],
  [30, '30 minutos'],
  [-1, 'Nunca (só ao abrir o app)'],
]

let escondidoEm = null
export function iniciarBloqueioAutomatico() {
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState === 'hidden') {
      escondidoEm = Date.now()
      return
    }
    if (!escondidoEm || lojaBloqueio.ler().estado !== 'liberado') return
    const minutos = await lerConfig('tempoBloqueio', 5)
    const passou = Date.now() - escondidoEm
    escondidoEm = null
    if (Date.now() < ignorarAte) return
    if (minutos >= 0 && passou >= minutos * 60000) bloquearAgora()
  })
}
