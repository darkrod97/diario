// Busca de livros: Google Books (principal) e Open Library (alternativa).
const CHAVE_GOOGLE = import.meta.env.VITE_GOOGLE_BOOKS_KEY || ''

// Remove tags HTML que às vezes vêm na sinopse do Google Books
const limparHtml = (txt = '') => txt.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').trim()

// ---------- Google Books ----------
async function buscarGoogle(termo) {
  const url = new URL('https://www.googleapis.com/books/v1/volumes')
  url.searchParams.set('q', termo)
  url.searchParams.set('maxResults', '15')
  url.searchParams.set('printType', 'books')
  if (CHAVE_GOOGLE) url.searchParams.set('key', CHAVE_GOOGLE)
  const r = await fetch(url)
  if (!r.ok) throw new Error(`Google Books respondeu ${r.status}`)
  const dados = await r.json()
  return (dados.items || []).map(({ id, volumeInfo: v = {} }) => {
    // Capas candidatas, em ordem de preferência (se uma falhar, o app tenta a próxima):
    // 1) capa do Google em tamanho maior  2) capa do Google normal  3) capa da Open Library pelo ISBN
    const capas = []
    const miniatura = (v.imageLinks?.thumbnail || v.imageLinks?.smallThumbnail || '')
      .replace('http://', 'https://').replace('&edge=curl', '')
    if (miniatura) capas.push(miniatura + '&fife=w600', miniatura)
    const isbn = (v.industryIdentifiers || []).find((i) => i.type === 'ISBN_13') || (v.industryIdentifiers || []).find((i) => i.type === 'ISBN_10')
    if (isbn) capas.push(`https://covers.openlibrary.org/b/isbn/${isbn.identifier}-L.jpg?default=false`)
    return {
      idExterno: id,
      origem: 'google',
      titulo: v.subtitle ? `${v.title}: ${v.subtitle}` : v.title,
      autor: (v.authors || []).join(', '),
      ano: (v.publishedDate || '').slice(0, 4),
      paginas: v.pageCount || '',
      generos: v.categories || [],
      sinopse: limparHtml(v.description),
      capaUrl: capas[0] || '',
      capaReservas: capas.slice(1),
    }
  })
}

// ---------- Open Library ----------
async function buscarOpenLibrary(termo) {
  const url = new URL('https://openlibrary.org/search.json')
  url.searchParams.set('q', termo)
  url.searchParams.set('limit', '15')
  url.searchParams.set('fields', 'key,title,author_name,first_publish_year,number_of_pages_median,subject,cover_i')
  const r = await fetch(url)
  if (!r.ok) throw new Error(`Open Library respondeu ${r.status}`)
  const dados = await r.json()
  return (dados.docs || []).map((d) => ({
    idExterno: d.key,
    origem: 'openlibrary',
    titulo: d.title,
    autor: (d.author_name || []).join(', '),
    ano: d.first_publish_year ? String(d.first_publish_year) : '',
    paginas: d.number_of_pages_median || '',
    generos: (d.subject || []).slice(0, 3),
    sinopse: '',
    capaUrl: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg` : '',
  }))
}

// Busca no Google; se falhar ou não achar nada, tenta a Open Library
export async function buscarLivros(termo) {
  try {
    const r = await buscarGoogle(termo)
    if (r.length) return r
  } catch (e) {
    console.warn('Google Books falhou, tentando Open Library', e)
  }
  return buscarOpenLibrary(termo)
}

// A Open Library guarda a sinopse em outro endereço (a "obra")
export async function sinopseOpenLibrary(chaveObra) {
  try {
    const r = await fetch(`https://openlibrary.org${chaveObra}.json`)
    const d = await r.json()
    const desc = typeof d.description === 'string' ? d.description : d.description?.value
    return desc || ''
  } catch {
    return ''
  }
}
