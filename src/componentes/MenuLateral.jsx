import { Link } from 'react-router-dom'
import { bloquearAgora } from '../seguranca/bloqueio'
import { fazerBackup } from '../servicos/backupAuto'

// Gaveta lateral, aberta pelo ☰. Desliza da esquerda com animação suave.
const itens = [
  ['/estatisticas', '📊', 'Estatísticas'],
  ['/meta', '🎯', 'Meta do ano'],
  ['/listas', '📋', 'Minhas listas'],
  ['/colecao/quero', '🔖', 'Quero ler/assistir'],
  ['/colecao/abandonado', '🚫', 'Abandonados'],
  ['/backup', '☁️', 'Backup'],
  ['/configuracoes', '⚙️', 'Configurações'],
]

export default function MenuLateral({ aberto, aoFechar }) {
  const backupAgora = async () => {
    aoFechar()
    try {
      await fazerBackup({ manual: true })
    } catch (e) {
      alert(`Não foi possível fazer o backup: ${e.message}`)
    }
  }
  return (
    <div className={`fixed inset-0 z-50 ${aberto ? '' : 'pointer-events-none'}`} aria-hidden={!aberto}>
      {/* fundo escuro */}
      <div onClick={aoFechar}
        className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${aberto ? 'opacity-100' : 'opacity-0'}`} />
      {/* gaveta */}
      <nav className={`pt-seguro absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-grafite shadow-2xl transition-transform duration-300 ease-out ${
        aberto ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center justify-between px-4">
          <span className="text-xl font-black"><span className="text-destaque">MEU</span>DIÁRIO</span>
          <button onClick={aoFechar} aria-label="Fechar menu" className="grid size-11 place-items-center text-xl">✕</button>
        </div>
        <ul className="flex-1 overflow-y-auto">
          {itens.map(([para, icone, nome]) => (
            <li key={para}>
              <Link to={para} onClick={aoFechar} className="flex min-h-13 items-center gap-4 px-5 py-3 active:bg-white/5">
                <span className="w-6 text-center text-xl">{icone}</span>{nome}
              </Link>
            </li>
          ))}
        </ul>
        <button onClick={backupAgora} className="mx-4 mb-3 min-h-12 rounded-lg bg-white/10 font-semibold">☁️ Fazer backup agora</button>
        <button onClick={() => { aoFechar(); bloquearAgora() }}
          className="pb-seguro flex min-h-14 items-center gap-4 border-t border-borda px-5 text-left text-destaque">
          <span className="w-6 text-center text-xl">🔒</span>Bloquear app
        </button>
      </nav>
    </div>
  )
}
