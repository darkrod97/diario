// Alternativa sem chave para filmes: busca na Wikipédia em português.
// Usada quando a TMDB não está configurada ou não encontra o filme.
const API = 'https://pt.wikipedia.org/w/api.php'

export async function buscarNaWikipedia(termo) {
  const url = new URL(API)
  Object.entries({
    action: 'query',
    format: 'json',
    origin: '*', // libera o acesso pelo navegador
    generator: 'search',
    gsrsearch: `${termo} filme`,
    gsrlimit: '10',
    prop: 'pageimages|extracts|description',
    piprop: 'original',
    exintro: '1',
    explaintext: '1',
    exsentences: '4',
  }).forEach(([k, v]) => url.searchParams.set(k, v))
  const r = await fetch(url)
  if (!r.ok) throw new Error('Wikipédia indisponível')
  const dados = await r.json()
  const paginas = Object.values(dados.query?.pages || {}).sort((a, b) => a.index - b.index)
  return paginas.map((p) => ({
    idExterno: p.pageid,
    origem: 'wikipedia',
    titulo: p.title.replace(/\s*\((filme|.*filme.*)\)$/i, ''),
    ano: (p.description || p.extract || '').match(/\b(19|20)\d{2}\b/)?.[0] || '',
    capaUrl: p.original?.source || '',
    sinopse: p.extract || '',
  }))
}
