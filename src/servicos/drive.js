// Integração com o Google Drive (somente para backup).
// Usa o Google Identity Services com o escopo "drive.file":
// o app só enxerga os arquivos que ele mesmo criou no seu Drive.
import { lerConfig, salvarConfig } from '../db/banco'
import { ignorarBloqueioPor } from '../seguranca/bloqueio'

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || ''
const ESCOPO = 'https://www.googleapis.com/auth/drive.file'
const API = 'https://www.googleapis.com/drive/v3'
const UPLOAD = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id'
export const NOME_PASTA = 'Backup Diário de Livros e Filmes'
const CHAVE_TOKEN = 'drive-token'

export const driveConfigurado = () => Boolean(CLIENT_ID)

export class ErroAcesso extends Error {} // acesso expirou: precisa reconectar

// ---------- Token de acesso (vale ~1 hora) ----------
function lerToken() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_TOKEN))
  } catch {
    return null
  }
}
export function tokenValido() {
  const t = lerToken()
  return Boolean(t && t.expira > Date.now() + 60000)
}

// ---------- Carrega a biblioteca do Google (uma vez só) ----------
let carregando = null
export function carregarGoogle() {
  if (window.google?.accounts?.oauth2) return Promise.resolve()
  carregando ||= new Promise((ok, erro) => {
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'
    s.async = true
    s.onload = ok
    s.onerror = () => { carregando = null; erro(new Error('Não foi possível carregar o Google (sem internet?).')) }
    document.head.appendChild(s)
  })
  return carregando
}

// Abre a janela do Google para autorizar. Precisa ser chamado a partir de um toque do usuário.
export async function conectar() {
  if (!CLIENT_ID) throw new Error('O Client ID do Google não foi configurado (veja o README).')
  await carregarGoogle()
  const jaConectou = await lerConfig('driveConectado', false)
  ignorarBloqueioPor()
  return new Promise((ok, erro) => {
    const cliente = window.google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: ESCOPO,
      callback: async (resposta) => {
        if (resposta.error || !resposta.access_token) return erro(new Error('Autorização não concedida.'))
        localStorage.setItem(CHAVE_TOKEN, JSON.stringify({
          access_token: resposta.access_token,
          expira: Date.now() + Number(resposta.expires_in || 3600) * 1000,
        }))
        await salvarConfig('driveConectado', true)
        ok()
      },
      error_callback: (e) => erro(new Error(e?.type === 'popup_closed' ? 'Janela do Google fechada.' : 'Não foi possível conectar ao Google.')),
    })
    cliente.requestAccessToken({ prompt: jaConectou ? '' : 'consent' })
  })
}

export async function desconectar() {
  const t = lerToken()
  if (t && window.google?.accounts?.oauth2) window.google.accounts.oauth2.revoke(t.access_token, () => {})
  localStorage.removeItem(CHAVE_TOKEN)
  await salvarConfig('driveConectado', false)
  await salvarConfig('drivePastaId', null)
}

// ---------- Chamadas à API do Drive ----------
async function chamar(url, opcoes = {}) {
  const t = lerToken()
  if (!t || !tokenValido()) throw new ErroAcesso('Acesso ao Google expirou.')
  const r = await fetch(url, { ...opcoes, headers: { ...opcoes.headers, Authorization: `Bearer ${t.access_token}` } })
  if (r.status === 401 || r.status === 403) {
    localStorage.removeItem(CHAVE_TOKEN)
    throw new ErroAcesso('Acesso ao Google expirou.')
  }
  if (!r.ok) throw new Error(`Google Drive respondeu ${r.status}`)
  return r
}

// Encontra (ou cria) a pasta de backup
export async function garantirPasta() {
  const salva = await lerConfig('drivePastaId')
  if (salva) {
    try {
      const r = await (await chamar(`${API}/files/${salva}?fields=id,trashed`)).json()
      if (!r.trashed) return salva
    } catch (e) {
      if (e instanceof ErroAcesso) throw e
    }
  }
  const q = encodeURIComponent(`name='${NOME_PASTA}' and mimeType='application/vnd.google-apps.folder' and trashed=false`)
  const busca = await (await chamar(`${API}/files?q=${q}&fields=files(id)&spaces=drive`)).json()
  let id = busca.files?.[0]?.id
  if (!id) {
    const criada = await (await chamar(`${API}/files?fields=id`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: NOME_PASTA, mimeType: 'application/vnd.google-apps.folder' }),
    })).json()
    id = criada.id
  }
  await salvarConfig('drivePastaId', id)
  return id
}

// Envia um arquivo para a pasta (formato "multipart": dados do arquivo + conteúdo)
export async function enviarArquivo(nome, conteudo, tipo, pastaId) {
  const limite = 'limite' + Math.random().toString(36).slice(2)
  const corpo = new Blob([
    `--${limite}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n`,
    JSON.stringify({ name: nome, parents: [pastaId], mimeType: tipo }),
    `\r\n--${limite}\r\nContent-Type: ${tipo}\r\n\r\n`,
    conteudo,
    `\r\n--${limite}--`,
  ])
  return (await chamar(UPLOAD, {
    method: 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${limite}` },
    body: corpo,
  })).json()
}

// Lista os backups, agrupando o par .json + .html pelo nome
export async function listarBackups() {
  const pastaId = await garantirPasta()
  const q = encodeURIComponent(`'${pastaId}' in parents and trashed=false`)
  const r = await (await chamar(`${API}/files?q=${q}&fields=files(id,name,createdTime,size)&orderBy=createdTime desc&pageSize=200`)).json()
  const grupos = {}
  for (const f of r.files || []) {
    const base = f.name.replace(/\.(json|html)$/, '')
    const g = (grupos[base] ||= { base, criadoEm: f.createdTime, arquivos: [] })
    g.arquivos.push(f) // todos os arquivos deste backup (para apagar tudo depois)
    if (f.name.endsWith('.json') && (!g.json || f.createdTime > g.json.createdTime)) g.json = f
    else if (f.name.endsWith('.html')) g.html = f
    if (f.createdTime > g.criadoEm) g.criadoEm = f.createdTime
  }
  return Object.values(grupos).sort((a, b) => b.criadoEm.localeCompare(a.criadoEm))
}

export async function baixarJson(id) {
  return (await chamar(`${API}/files/${id}?alt=media`)).json()
}

export async function apagarArquivo(id) {
  await chamar(`${API}/files/${id}`, { method: 'DELETE' })
}
