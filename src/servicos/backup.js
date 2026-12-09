// Exportar / importar todos os dados do diário (usado pelo backup do Google Drive)
import { db } from '../db/banco'
import { nomeStatus } from '../db/titulos'
import { calcularEstatisticas } from '../utils/estatisticas'
import { data as formatarData } from '../utils/formatos'

const VERSAO = 1
// Configurações que vão para o backup (PIN, digital e acesso ao Google NÃO vão)
const CONFIGS_NO_BACKUP = ['tagsPersonalizadas', 'tempoBloqueio']

const blobParaDataUrl = (blob) =>
  new Promise((ok, erro) => {
    const leitor = new FileReader()
    leitor.onload = () => ok(leitor.result)
    leitor.onerror = erro
    leitor.readAsDataURL(blob)
  })

const dataUrlParaBlob = (url) => fetch(url).then((r) => r.blob())

// Junta tudo num objeto só (as capas viram texto base64)
export async function exportarDados() {
  const [titulos, capas, listas, metas, configs] = await Promise.all([
    db.titulos.toArray(), db.capas.toArray(), db.listas.toArray(), db.metas.toArray(),
    db.config.where('chave').anyOf(CONFIGS_NO_BACKUP).toArray(),
  ])
  const capaPorId = {}
  for (const c of capas) capaPorId[c.tituloId] = await blobParaDataUrl(c.blob)
  return {
    app: 'diario-livros-filmes',
    versao: VERSAO,
    geradoEm: new Date().toISOString(),
    titulos: titulos.map((t) => ({ ...t, capa: capaPorId[t.id] || null })),
    listas,
    metas,
    config: configs,
  }
}

// Substitui TODOS os dados atuais pelos do backup
export async function importarDados(backup) {
  if (backup?.app !== 'diario-livros-filmes' || !Array.isArray(backup.titulos)) {
    throw new Error('Este arquivo não é um backup do Diário.')
  }
  // Converte as capas antes de abrir a transação (o banco não pode esperar por outras tarefas)
  const capas = []
  const titulos = []
  for (const { capa, ...t } of backup.titulos) {
    titulos.push(t)
    if (capa) capas.push({ tituloId: t.id, blob: await dataUrlParaBlob(capa) })
  }
  await db.transaction('rw', [db.titulos, db.capas, db.listas, db.metas, db.config, db.rascunhos], async () => {
    await Promise.all([db.titulos.clear(), db.capas.clear(), db.listas.clear(), db.metas.clear(), db.rascunhos.clear()])
    await db.titulos.bulkPut(titulos)
    await db.capas.bulkPut(capas)
    await db.listas.bulkPut(backup.listas || [])
    await db.metas.bulkPut(backup.metas || [])
    for (const c of backup.config || []) if (CONFIGS_NO_BACKUP.includes(c.chave)) await db.config.put(c)
  })
}

// Apaga o diário inteiro deste aparelho
export async function apagarTudo() {
  await db.delete()
  await db.open()
  Object.keys(localStorage).filter((k) => k.startsWith('drive-')).forEach((k) => localStorage.removeItem(k))
}

// ---------- Versão HTML, bonita e legível fora do app ----------
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const estrelas = (n = 0) => '★'.repeat(Math.floor(n)) + (n % 1 ? '½' : '') + '☆'.repeat(5 - Math.ceil(n))

export function gerarHtml(backup) {
  const e = calcularEstatisticas(backup.titulos, {})
  const ordenar = (lista) => [...lista].sort((a, b) => (b.dataConclusao || b.atualizadoEm || '').localeCompare(a.dataConclusao || a.atualizadoEm || ''))
  const cartao = (t) => {
    const campos = [
      ['O que eu gostei', t.gostei], ['O que eu não gostei', t.naoGostei], ['Personagem favorito', t.personagemFavorito],
      [t.tipo === 'livro' ? 'Citação favorita' : 'Fala favorita', t.citacao], ['Momento marcante', t.cenaMarcante],
      ['Recomendaria para', t.recomendaria],
    ].filter(([, v]) => v)
    return `<article class="t">
  ${t.capa ? `<img src="${t.capa}" alt="">` : '<div class="sem"></div>'}
  <div>
    <h3>${t.favorito ? '<span class="c">♥</span> ' : ''}${esc(t.titulo)}</h3>
    <p class="m">${esc([t.ano, t.autor || t.diretor, nomeStatus(t.status, t.tipo), t.dataConclusao && 'concluído em ' + formatarData(t.dataConclusao)].filter(Boolean).join(' · '))}</p>
    ${t.nota ? `<p class="n">${estrelas(t.nota)} <small>${String(t.nota).replace('.', ',')}</small></p>` : ''}
    ${t.tags?.length ? `<p class="g">${t.tags.map((x) => `<span>${esc(x)}</span>`).join('')}</p>` : ''}
    ${campos.map(([k, v]) => `<p><b>${k}:</b> ${esc(v)}</p>`).join('')}
    ${t.spoilers ? `<details><summary>Mostrar spoiler</summary><p>${esc(t.spoilers)}</p></details>` : ''}
  </div>
</article>`
  }
  const secao = (nome, lista) => (lista.length ? `<h2>${nome} (${lista.length})</h2>${ordenar(lista).map(cartao).join('\n')}` : '')

  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Meu Diário de Livros e Filmes — backup de ${esc(new Date(backup.geradoEm).toLocaleString('pt-BR'))}</title>
<style>
body{margin:0;background:#0b0b0d;color:#eee;font:16px/1.5 system-ui,sans-serif;padding:16px;max-width:820px;margin:auto}
h1{font-size:26px;margin:8px 0}h1 span,.c{color:#e50914}h2{border-bottom:2px solid #e50914;padding-bottom:4px;margin-top:32px}
.r{color:#aaa}.t{display:flex;gap:14px;background:#18181b;border-radius:12px;padding:12px;margin:12px 0}
.t img,.sem{width:96px;aspect-ratio:2/3;object-fit:cover;border-radius:6px;flex-shrink:0;background:#2a2a2e}
h3{margin:0;font-size:18px}.m{color:#aaa;font-size:14px;margin:2px 0}.n{color:#e50914;font-size:18px;margin:4px 0}.n small{color:#aaa}
.g span{display:inline-block;background:#3a1215;color:#fcc;border-radius:99px;padding:1px 10px;margin:2px;font-size:13px}
p{margin:4px 0}details{margin-top:6px;color:#ccc}summary{color:#e50914;cursor:pointer}
</style></head><body>
<h1><span>MEU</span>DIÁRIO · Livros e Filmes</h1>
<p class="r">Backup gerado em ${esc(new Date(backup.geradoEm).toLocaleString('pt-BR'))} · ${e.livros} livros e ${e.filmes} filmes concluídos · média ${e.media ? e.media.toFixed(1).replace('.', ',') : '—'}★</p>
${secao('📚 Livros', backup.titulos.filter((t) => t.tipo === 'livro'))}
${secao('🎬 Filmes', backup.titulos.filter((t) => t.tipo === 'filme'))}
</body></html>`
}
