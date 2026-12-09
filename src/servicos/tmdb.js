// Busca de filmes na TMDB (themoviedb.org).
// A chave vem do secret VITE_TMDB_KEY (fica visível no navegador — tudo bem para a TMDB).
const CHAVE = import.meta.env.VITE_TMDB_KEY || ''
const API = 'https://api.themoviedb.org/3'
const IMAGEM = 'https://image.tmdb.org/t/p/w500'

export const tmdbConfigurada = () => Boolean(CHAVE)

async function chamar(caminho, params = {}) {
  const url = new URL(API + caminho)
  Object.entries({ language: 'pt-BR', ...params }).forEach(([k, v]) => url.searchParams.set(k, v))
  const opcoes = {}
  // Aceita os dois tipos de chave: "API Key" curta (v3) ou o token longo (Bearer)
  if (CHAVE.length > 40) opcoes.headers = { Authorization: `Bearer ${CHAVE}` }
  else url.searchParams.set('api_key', CHAVE)
  const r = await fetch(url, opcoes)
  if (!r.ok) throw new Error(`TMDB respondeu ${r.status}`)
  return r.json()
}

// Lista de resultados resumidos para o usuário escolher
export async function buscarFilmes(termo) {
  const dados = await chamar('/search/movie', { query: termo, include_adult: 'false' })
  return (dados.results || []).slice(0, 15).map((f) => ({
    idExterno: f.id,
    origem: 'tmdb',
    titulo: f.title,
    tituloOriginal: f.original_title,
    ano: (f.release_date || '').slice(0, 4),
    capaUrl: f.poster_path ? IMAGEM + f.poster_path : '',
    sinopse: f.overview,
  }))
}

// Detalhes completos do filme escolhido (diretor, duração, gêneros)
export async function detalhesFilme(id) {
  const f = await chamar(`/movie/${id}`, { append_to_response: 'credits' })
  const diretores = (f.credits?.crew || []).filter((p) => p.job === 'Director').map((p) => p.name)
  let sinopse = f.overview
  // Se não houver sinopse em português, busca em inglês
  if (!sinopse) sinopse = (await chamar(`/movie/${id}`, { language: 'en-US' })).overview
  return {
    titulo: f.title,
    ano: (f.release_date || '').slice(0, 4),
    sinopse: sinopse || '',
    generos: (f.genres || []).map((g) => g.name),
    diretor: diretores.join(', '),
    duracao: f.runtime || '',
    capaUrl: f.poster_path ? IMAGEM + f.poster_path : '',
    origem: 'tmdb',
  }
}
