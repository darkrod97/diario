// Listas personalizadas (ex.: "Melhores de 2026")
import { db, avisarMudanca } from './banco'

export async function criarLista(nome) {
  const id = await db.listas.add({ nome: nome.trim(), tituloIds: [], criadoEm: new Date().toISOString() })
  avisarMudanca()
  return id
}

export async function renomearLista(id, nome) {
  await db.listas.update(id, { nome: nome.trim() })
  avisarMudanca()
}

export async function excluirLista(id) {
  await db.listas.delete(id)
  avisarMudanca()
}

export async function alternarNaLista(listaId, tituloId) {
  const l = await db.listas.get(listaId)
  const ids = l.tituloIds || []
  await db.listas.update(listaId, {
    tituloIds: ids.includes(tituloId) ? ids.filter((x) => x !== tituloId) : [...ids, tituloId],
  })
  avisarMudanca()
}
