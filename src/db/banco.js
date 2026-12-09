// Banco de dados local (IndexedDB) usando a biblioteca Dexie.
// Tudo fica guardado SOMENTE neste aparelho.
import Dexie from 'dexie'

export const db = new Dexie('diario-livros-filmes')

// Esquema: só os campos usados em buscas/índices aparecem aqui.
// Os demais campos (sinopse, comentários etc.) são guardados normalmente, sem índice.
// Obs.: "favorito" é 1 ou 0 (o IndexedDB não indexa true/false).
db.version(1).stores({
  titulos: '++id, tipo, status, favorito, nota, ano, dataConclusao, criadoEm, atualizadoEm, *generos, *tags',
  capas: 'tituloId', // { tituloId, blob } — a imagem da capa, separada para a lista carregar rápido
  listas: '++id, nome, criadoEm', // { id, nome, tituloIds: [] }
  metas: 'ano', // { ano, livros, filmes }
  config: 'chave', // { chave, valor } — configurações gerais
  rascunhos: 'chave', // rascunho automático do formulário
})

// Avisos de "os dados mudaram" (o backup automático da etapa H escuta isso)
const ouvintes = new Set()
export function aoMudarDados(fn) {
  ouvintes.add(fn)
  return () => ouvintes.delete(fn)
}
export function avisarMudanca() {
  ouvintes.forEach((fn) => fn())
}

// ---------- Configurações simples (chave/valor) ----------
export async function lerConfig(chave, padrao = null) {
  const item = await db.config.get(chave)
  return item ? item.valor : padrao
}
export async function salvarConfig(chave, valor) {
  await db.config.put({ chave, valor })
}
