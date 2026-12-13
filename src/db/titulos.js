// Funções para criar, editar e excluir títulos (livros e filmes)
import { db, avisarMudanca } from './banco'

export const STATUS = {
  quero: { livro: 'Quero ler', filme: 'Quero assistir' },
  andamento: { livro: 'Lendo', filme: 'Assistindo' },
  concluido: { livro: 'Concluído', filme: 'Concluído' },
  abandonado: { livro: 'Abandonado', filme: 'Abandonado' },
}

export function nomeStatus(status, tipo) {
  return STATUS[status]?.[tipo] ?? status
}

export const TAGS_PADRAO = [
  'chorei', 'ri muito', 'plot twist', 'confortável', 'tenso', 'decepcionante', 'viciante',
  'reflexivo', 'assustador', 'romântico', 'inspirador',
]

// Modelo de um título vazio (todos os campos da ficha)
export function tituloVazio(tipo = 'livro') {
  return {
    tipo,
    titulo: '',
    ano: '',
    generos: [],
    sinopse: '',
    status: 'quero',
    dataInicio: '',
    dataConclusao: '',
    releituras: 0,
    nota: 0,
    criterios: {}, // { enredo, personagens, ritmo, final, escrita | fotografia }
    gostei: '',
    naoGostei: '',
    personagemFavorito: '',
    citacao: '',
    cenaMarcante: '',
    tags: [],
    deNovo: '', // 'sim' | 'nao' | 'talvez'
    recomendaria: '',
    spoilers: '',
    favorito: 0,
    // livro
    autor: '',
    paginas: '',
    paginaAtual: '',
    formato: '', // 'fisico' | 'ebook' | 'audiobook'
    // filme
    diretor: '',
    duracao: '', // em minutos
    ondeAssisti: '', // 'cinema' | 'streaming' | 'tv' | 'outro'
    plataforma: '',
    comQuem: '',
    // capa remota (usada só se não foi possível baixar a imagem)
    capaUrl: '',
    capaReservas: [], // endereços alternativos, caso o principal falhe
    origem: '', // de onde vieram os dados (tmdb, google, openlibrary, wikipedia)
  }
}

// Salva (cria ou atualiza). "capa" pode ser:
//   um Blob (nova imagem), null (remover capa) ou undefined (não mexer)
export async function salvarTitulo(dados, capa) {
  const agora = new Date().toISOString()
  const registro = { ...dados, atualizadoEm: agora }
  registro.titulo = (registro.titulo || '').trim()
  if (!registro.criadoEm) registro.criadoEm = agora
  // Se concluiu e não informou a data, usa hoje
  if (registro.status === 'concluido' && !registro.dataConclusao) {
    registro.dataConclusao = agora.slice(0, 10)
  }

  const id = await db.transaction('rw', db.titulos, db.capas, async () => {
    const novoId = await db.titulos.put(registro)
    if (capa instanceof Blob) await db.capas.put({ tituloId: novoId, blob: capa })
    else if (capa === null) await db.capas.delete(novoId)
    return novoId
  })
  avisarMudanca()
  return id
}

export async function excluirTitulo(id) {
  await db.transaction('rw', db.titulos, db.capas, db.listas, async () => {
    await db.titulos.delete(id)
    await db.capas.delete(id)
    // tira o título de todas as listas personalizadas
    await db.listas.toCollection().modify((l) => {
      l.tituloIds = (l.tituloIds || []).filter((x) => x !== id)
    })
  })
  avisarMudanca()
}

export async function alternarFavorito(id) {
  const t = await db.titulos.get(id)
  if (!t) return
  await db.titulos.update(id, { favorito: t.favorito ? 0 : 1, atualizadoEm: new Date().toISOString() })
  avisarMudanca()
}
