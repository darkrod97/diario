// Backup automático no Google Drive.
// - Sempre que algo é adicionado/editado/excluído, espera alguns segundos (para juntar
//   várias alterações seguidas) e envia o backup.
// - Sem internet ou com o acesso expirado: marca "backup pendente" e tenta depois.
import { aoMudarDados, lerConfig, salvarConfig } from '../db/banco'
import { criarLoja } from '../utils/loja'
import { exportarDados, gerarHtml } from './backup'
import * as drive from './drive'

const ATRASO = 8000 // 8 segundos depois da última alteração
const MANTER = 10 // quantos backups manter no Drive

// status: 'desligado' (Drive não conectado) | 'ok' | 'salvando' | 'pendente' | 'erro'
export const lojaBackup = criarLoja({ status: 'desligado', motivo: '', ultimo: null, avisoEm: 0 })

let temporizador = null

function nomeDoArquivo(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0')
  return `diario-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}-${p(d.getMinutes())}-${p(d.getSeconds())}-${String(d.getMilliseconds()).padStart(3, '0')}`
}

async function marcarPendente(motivo) {
  await salvarConfig('backupPendente', true)
  lojaBackup.definir({ status: 'pendente', motivo })
}

// Faz o backup agora. "manual" = o usuário tocou num botão (pode abrir a janela do Google).
export async function fazerBackup({ manual = false } = {}) {
  if (lojaBackup.ler().status === 'salvando') return
  const conectado = await lerConfig('driveConectado', false)
  if (!conectado && !manual) return
  if (!navigator.onLine) return marcarPendente('Sem internet. O backup será feito quando a conexão voltar.')

  if (!drive.tokenValido()) {
    if (!manual) return marcarPendente('O acesso ao Google expirou. Toque para reconectar.')
    await drive.conectar() // abre a janela do Google
  }

  lojaBackup.definir({ status: 'salvando', motivo: '' })
  try {
    const pastaId = await drive.garantirPasta()
    const dados = await exportarDados()
    const nome = nomeDoArquivo()
    await drive.enviarArquivo(`${nome}.json`, new Blob([JSON.stringify(dados)], { type: 'application/json' }), 'application/json', pastaId)
    await drive.enviarArquivo(`${nome}.html`, new Blob([gerarHtml(dados)], { type: 'text/html' }), 'text/html', pastaId)

    // Mantém só os 10 mais recentes
    const backups = await drive.listarBackups()
    for (const antigo of backups.slice(MANTER)) {
      for (const f of antigo.arquivos) await drive.apagarArquivo(f.id).catch(() => {})
    }

    const agora = new Date().toISOString()
    await salvarConfig('ultimoBackup', agora)
    await salvarConfig('backupPendente', false)
    lojaBackup.definir({ status: 'ok', ultimo: agora, avisoEm: Date.now(), motivo: '' })
  } catch (e) {
    console.error('Backup falhou', e)
    if (e instanceof drive.ErroAcesso) await marcarPendente('O acesso ao Google expirou. Toque para reconectar.')
    else if (!navigator.onLine) await marcarPendente('Sem internet. O backup será feito quando a conexão voltar.')
    else {
      await salvarConfig('backupPendente', true)
      lojaBackup.definir({ status: 'erro', motivo: 'O backup falhou. Toque para tentar de novo.' })
    }
    if (manual) throw e
  }
}

// Toque no ícone de "backup pendente": reconecta (se preciso) e faz o backup
export async function reconectarEFazerBackup() {
  return fazerBackup({ manual: true })
}

function agendar() {
  clearTimeout(temporizador)
  temporizador = setTimeout(() => fazerBackup(), ATRASO)
}

// Chamado uma vez quando o app abre
export async function iniciarBackupAutomatico() {
  const [conectado, ultimo, pendente] = await Promise.all([
    lerConfig('driveConectado', false), lerConfig('ultimoBackup'), lerConfig('backupPendente', false),
  ])
  lojaBackup.definir({ status: conectado ? (pendente ? 'pendente' : 'ok') : 'desligado', ultimo })
  if (conectado) {
    drive.carregarGoogle().catch(() => {}) // deixa a biblioteca do Google pronta
    if (pendente) {
      if (drive.tokenValido()) fazerBackup()
      else lojaBackup.definir({ motivo: 'Há alterações sem backup. Toque para reconectar ao Google.' })
    }
  }

  // Qualquer mudança nos dados agenda um backup
  aoMudarDados(async () => {
    if (!(await lerConfig('driveConectado', false))) return
    await salvarConfig('backupPendente', true)
    agendar()
  })
  // Internet voltou: tenta de novo
  window.addEventListener('online', async () => {
    if (await lerConfig('backupPendente', false)) agendar()
  })
}

export async function atualizarStatusConexao() {
  const conectado = await lerConfig('driveConectado', false)
  if (!conectado) lojaBackup.definir({ status: 'desligado', motivo: '' })
}
