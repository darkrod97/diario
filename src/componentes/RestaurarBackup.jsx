import { useState } from 'react'
import * as drive from '../servicos/drive'
import { importarDados } from '../servicos/backup'
import { dataHora } from '../utils/formatos'

// Lista os backups do Drive (com data e hora) e restaura o escolhido
export default function RestaurarBackup({ aoRestaurar }) {
  const [backups, setBackups] = useState(null)
  const [estado, setEstado] = useState('')
  const [erro, setErro] = useState('')

  if (!drive.driveConfigurado()) {
    return <p className="rounded-lg bg-grafite p-3 text-sm text-texto-suave">O backup no Google Drive ainda não foi configurado neste app (falta o Client ID — veja o README).</p>
  }

  const carregar = async () => {
    setErro('')
    setEstado('carregando')
    try {
      if (!drive.tokenValido()) await drive.conectar()
      setBackups(await drive.listarBackups())
    } catch (e) {
      setErro(e.message)
    }
    setEstado('')
  }

  const restaurar = async (b) => {
    const quando = dataHora(b.criadoEm)
    if (!confirm(`Restaurar o backup de ${quando}?\n\n⚠️ Isso SUBSTITUI todos os dados atuais deste celular.`)) return
    setEstado('restaurando')
    setErro('')
    try {
      await importarDados(await drive.baixarJson(b.json.id))
      setEstado('')
      await aoRestaurar?.()
    } catch (e) {
      setErro(e.message)
      setEstado('')
    }
  }

  if (!backups) {
    return (
      <div className="space-y-2">
        <button onClick={carregar} disabled={estado === 'carregando'}
          className="min-h-12 w-full rounded-lg bg-white font-bold text-black disabled:opacity-60">
          {estado === 'carregando' ? 'Carregando…' : '☁️ Ver backups do Google Drive'}
        </button>
        {erro && <p className="text-sm text-destaque">{erro}</p>}
      </div>
    )
  }

  const validos = backups.filter((b) => b.json)
  return (
    <div>
      {estado === 'restaurando' && <p className="py-3 text-center">Restaurando… não feche o app.</p>}
      {erro && <p className="mb-2 text-sm text-destaque">{erro}</p>}
      {validos.length === 0 && <p className="text-sm text-texto-suave">Nenhum backup encontrado na pasta “{drive.NOME_PASTA}”.</p>}
      <ul className="divide-y divide-borda rounded-xl bg-grafite">
        {validos.map((b) => (
          <li key={b.base}>
            <button onClick={() => restaurar(b)} disabled={estado === 'restaurando'}
              className="flex min-h-14 w-full items-center justify-between px-4 text-left active:bg-cartao">
              <span>
                <span className="block font-semibold">{dataHora(b.criadoEm)}</span>
                <span className="text-xs text-texto-suave">{b.json.size ? `${(Number(b.json.size) / 1024 / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} MB` : ''}</span>
              </span>
              <span className="text-sm text-destaque">Restaurar ›</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
