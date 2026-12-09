import { useEffect, useState } from 'react'
import { useLoja } from '../utils/loja'
import { lojaBackup, reconectarEFazerBackup } from '../servicos/backupAuto'

// Ícone no topo: aparece quando o backup está pendente, com erro ou sendo salvo
export function IconeBackup() {
  const { status, motivo } = useLoja(lojaBackup)
  if (status === 'salvando') {
    return <span className="grid size-11 place-items-center text-lg opacity-70" title="Salvando backup…"><span className="animate-pulse">☁️</span></span>
  }
  if (status !== 'pendente' && status !== 'erro') return null
  const tocar = async () => {
    try {
      await reconectarEFazerBackup()
    } catch (e) {
      alert(`${motivo}\n\n${e.message || ''}`)
    }
  }
  return (
    <button onClick={tocar} aria-label="Backup pendente" title={motivo}
      className="relative grid size-11 place-items-center rounded-full text-lg active:bg-white/10">
      ☁️<span className="absolute right-1.5 top-1.5 size-3 rounded-full border-2 border-fundo bg-amber-400" />
    </button>
  )
}

// Aviso discreto "✓ Backup salvo" que some sozinho
export function AvisoBackup() {
  const { avisoEm } = useLoja(lojaBackup)
  const [visivel, setVisivel] = useState(false)
  useEffect(() => {
    if (!avisoEm) return
    setVisivel(true)
    const t = setTimeout(() => setVisivel(false), 2500)
    return () => clearTimeout(t)
  }, [avisoEm])
  return (
    <div aria-live="polite"
      className={`pointer-events-none fixed inset-x-0 top-3 z-[60] flex justify-center transition-all duration-300 ${visivel ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'}`}>
      <span className="rounded-full bg-zinc-800/95 px-4 py-2 text-sm shadow-lg">✓ Backup salvo</span>
    </div>
  )
}
