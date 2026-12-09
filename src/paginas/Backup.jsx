import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLoja } from '../utils/loja'
import { lerConfig } from '../db/banco'
import * as drive from '../servicos/drive'
import { lojaBackup, fazerBackup, atualizarStatusConexao } from '../servicos/backupAuto'
import Topo from '../componentes/Topo'
import RestaurarBackup from '../componentes/RestaurarBackup'
import { dataHora } from '../utils/formatos'

export default function Backup() {
  const navegar = useNavigate()
  const { status, motivo, ultimo } = useLoja(lojaBackup)
  const [conectado, setConectado] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState('')

  const atualizar = () => lerConfig('driveConectado', false).then(setConectado)
  useEffect(() => {
    atualizar()
    drive.carregarGoogle().catch(() => {})
  }, [])

  const executar = async (acao) => {
    setErro('')
    setOcupado(true)
    try {
      await acao()
    } catch (e) {
      setErro(e.message)
    }
    setOcupado(false)
    atualizar()
  }

  const conectar = () => executar(async () => {
    await drive.conectar()
    await fazerBackup({ manual: true }) // já faz o primeiro backup
  })
  const desconectar = () => executar(async () => {
    if (!confirm('Desconectar do Google Drive? Os backups já feitos continuam no seu Drive.')) return
    await drive.desconectar()
    await atualizarStatusConexao()
  })

  return (
    <div className="pb-8">
      <Topo titulo="☁️ Backup" />
      <div className="space-y-4 px-4">
        <p className="text-sm text-texto-suave">
          Seus dados ficam só neste celular. O backup guarda uma cópia na pasta
          “{drive.NOME_PASTA}” do seu Google Drive (um arquivo .json para restaurar e um .html para ler fora do app).
          O app só tem acesso aos arquivos que ele mesmo criou. Os 10 backups mais recentes são mantidos.
        </p>

        {!drive.driveConfigurado() ? (
          <p className="rounded-lg bg-grafite p-3 text-sm">⚠️ O Client ID do Google ainda não foi configurado (veja o README, passo 4).</p>
        ) : conectado === false ? (
          <button onClick={conectar} disabled={ocupado} className="min-h-12 w-full rounded-lg bg-destaque font-bold disabled:opacity-60">
            {ocupado ? 'Conectando…' : 'Conectar Google Drive'}
          </button>
        ) : conectado ? (
          <>
            <section className="rounded-xl bg-grafite p-4">
              <p className="font-semibold">
                {status === 'salvando' ? '☁️ Salvando backup…'
                  : status === 'pendente' ? '🟡 Backup pendente'
                  : status === 'erro' ? '🔴 Último backup falhou'
                  : '✅ Backup automático ligado'}
              </p>
              {motivo && <p className="mt-1 text-sm text-texto-suave">{motivo}</p>}
              <p className="mt-1 text-sm text-texto-suave">Último backup: {ultimo ? dataHora(ultimo) : 'nenhum ainda'}</p>
            </section>
            <button onClick={() => executar(() => fazerBackup({ manual: true }))} disabled={ocupado || status === 'salvando'}
              className="min-h-12 w-full rounded-lg bg-destaque font-bold disabled:opacity-60">
              {ocupado || status === 'salvando' ? 'Salvando…' : 'Fazer backup agora'}
            </button>
          </>
        ) : null}

        {erro && <p className="text-sm text-destaque">{erro}</p>}

        {drive.driveConfigurado() && (
          <section className="space-y-2 pt-4">
            <h2 className="font-bold">Restaurar backup</h2>
            <p className="text-sm text-texto-suave">Escolha um backup para substituir os dados atuais deste celular.</p>
            <RestaurarBackup aoRestaurar={() => { alert('Backup restaurado!'); navegar('/') }} />
          </section>
        )}

        {conectado && (
          <button onClick={desconectar} className="min-h-12 w-full text-sm text-texto-suave">Desconectar do Google Drive</button>
        )}
      </div>
    </div>
  )
}
