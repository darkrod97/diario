import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { lerConfig, salvarConfig } from '../db/banco'
import Topo from '../componentes/Topo'
import { TEMPOS_BLOQUEIO, lojaBloqueio } from '../seguranca/bloqueio'
import { definirPin, verificarPin } from '../seguranca/pin'
import { ativarBiometria, biometriaAtivada, biometriaDisponivel, desativarBiometria } from '../seguranca/biometria'
import { apagarTudo } from '../servicos/backup'
import { estiloCampo } from '../componentes/Campos'
import { estaInstalado } from '../servicos/armazenamento'

export default function Configuracoes() {
  const tempo = useLiveQuery(() => lerConfig('tempoBloqueio', 5), [])
  const [bio, setBio] = useState({ disponivel: false, ativa: false })
  const [persistente, setPersistente] = useState(null)
  const [uso, setUso] = useState(null)

  const atualizarBio = async () => setBio({ disponivel: await biometriaDisponivel(), ativa: await biometriaAtivada() })
  useEffect(() => {
    atualizarBio()
    navigator.storage?.persisted?.().then(setPersistente)
    navigator.storage?.estimate?.().then((e) => setUso(e.usage))
  }, [])

  const trocarPin = async () => {
    const atual = prompt('Digite o PIN atual:')
    if (atual === null) return
    if (!(await verificarPin(atual))) return alert('PIN incorreto.')
    const novo = prompt('Novo PIN (4 a 6 números):')
    if (novo === null) return
    if (!/^\d{4,6}$/.test(novo)) return alert('O PIN deve ter de 4 a 6 números.')
    if (prompt('Confirme o novo PIN:') !== novo) return alert('Os PINs não são iguais.')
    await definirPin(novo)
    alert('PIN alterado!')
  }

  const alternarBio = async () => {
    try {
      if (bio.ativa) await desativarBiometria()
      else await ativarBiometria()
    } catch {
      alert('Não foi possível ativar a digital agora.')
    }
    atualizarBio()
  }

  const apagar = async () => {
    const txt = prompt('Isso APAGA todo o diário deste celular (os backups no Drive continuam). Para confirmar, digite APAGAR:')
    if (txt?.trim().toUpperCase() !== 'APAGAR') return
    await apagarTudo()
    lojaBloqueio.definir({ estado: 'criar' })
  }

  return (
    <div className="pb-10">
      <Topo titulo="⚙️ Configurações" />
      <div className="space-y-6 px-4">
        <Grupo titulo="🔒 Bloqueio">
          <label className="block">
            <span className="mb-1 block text-sm text-texto-suave">Bloquear quando o app ficar em segundo plano por</span>
            <select className={estiloCampo} value={tempo ?? 5} onChange={(e) => salvarConfig('tempoBloqueio', Number(e.target.value))}>
              {TEMPOS_BLOQUEIO.map(([v, nome]) => <option key={v} value={v}>{nome}</option>)}
            </select>
          </label>
          <button onClick={trocarPin} className="min-h-12 w-full rounded-lg border border-borda">Trocar PIN</button>
          {bio.disponivel ? (
            <button onClick={alternarBio} className="min-h-12 w-full rounded-lg border border-borda">
              👆 {bio.ativa ? 'Desativar desbloqueio por digital' : 'Ativar desbloqueio por digital'}
            </button>
          ) : (
            <p className="text-sm text-texto-suave">Desbloqueio por digital não disponível neste aparelho/navegador.</p>
          )}
        </Grupo>

        <Grupo titulo="☁️ Backup">
          <Link to="/backup" className="flex min-h-12 items-center justify-between rounded-lg border border-borda px-4">
            Backup no Google Drive <span>›</span>
          </Link>
        </Grupo>

        <Grupo titulo="📱 Armazenamento">
          <p className="text-sm text-zinc-300">
            {persistente ? '✅ Armazenamento persistente ativo: o Chrome não apagará os dados sozinho.'
              : '⚠️ O Chrome ainda não garantiu o armazenamento persistente. Instalar o app na tela inicial ajuda.'}
          </p>
          {!estaInstalado() && <p className="text-sm text-texto-suave">Dica: no Chrome, toque em ⋮ → “Adicionar à tela inicial”.</p>}
          {uso != null && <p className="text-sm text-texto-suave">Espaço usado: {(uso / 1024 / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB</p>}
        </Grupo>

        <Grupo titulo="⚠️ Zona de perigo">
          <button onClick={apagar} className="min-h-12 w-full rounded-lg border border-destaque text-destaque">Apagar todo o diário</button>
        </Grupo>

        <p className="text-center text-xs text-zinc-600">Diário de Livros e Filmes · versão {__VERSAO__}</p>
      </div>
    </div>
  )
}

function Grupo({ titulo, children }) {
  return (
    <section className="space-y-3">
      <h2 className="text-sm font-bold uppercase tracking-wider text-texto-suave">{titulo}</h2>
      {children}
    </section>
  )
}
