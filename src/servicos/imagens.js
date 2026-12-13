// Funções para baixar e comprimir imagens de capa.
// As capas são salvas no IndexedDB para aparecerem mesmo sem internet.

const LARGURA_MAX = 600 // pixels — suficiente para o banner e mantém o arquivo pequeno
const QUALIDADE = 0.82

// Redimensiona e comprime uma imagem (Blob/File) para JPEG/WebP.
export async function comprimirImagem(arquivo, larguraMax = LARGURA_MAX) {
  const bitmap = await createImageBitmap(arquivo)
  const escala = Math.min(1, larguraMax / bitmap.width)
  const largura = Math.round(bitmap.width * escala)
  const altura = Math.round(bitmap.height * escala)

  const canvas = document.createElement('canvas')
  canvas.width = largura
  canvas.height = altura
  canvas.getContext('2d').drawImage(bitmap, 0, 0, largura, altura)
  bitmap.close?.()

  // WebP é menor; se o navegador não suportar, cai para JPEG
  const tentar = (tipo) => new Promise((ok) => canvas.toBlob(ok, tipo, QUALIDADE))
  const webp = await tentar('image/webp')
  if (webp && webp.type === 'image/webp') return webp
  return tentar('image/jpeg')
}

// Tenta baixar a imagem de uma URL e comprimir.
// Retorna null se o site não permitir o download (bloqueio de CORS) ou sem internet.
export async function baixarCapa(url) {
  if (!url) return null
  try {
    const resposta = await fetch(url, { mode: 'cors' })
    if (!resposta.ok) return null
    const blob = await resposta.blob()
    if (!blob.type.startsWith('image/') || blob.size < 1000) return null // imagem vazia/"sem capa"
    return await comprimirImagem(blob)
  } catch {
    return null
  }
}

// Confere se uma imagem abre no navegador (mesmo quando o site não deixa baixar).
// Imagens minúsculas (ex.: 1x1 "sem capa") contam como falha.
export function imagemCarrega(url, limiteMs = 10000) {
  return new Promise((ok) => {
    const img = new Image()
    const t = setTimeout(() => ok(false), limiteMs)
    img.onload = () => { clearTimeout(t); ok(img.naturalWidth >= 50) }
    img.onerror = () => { clearTimeout(t); ok(false) }
    img.src = url
  })
}

// Escolhe a capa a partir de uma lista de candidatas, na ordem:
// - se der para baixar, guarda a imagem no aparelho ({ blob })
// - se só der para exibir, guarda o endereço e as reservas seguintes ({ url, reservas })
export async function obterCapa(candidatas = []) {
  for (let i = 0; i < candidatas.length; i++) {
    const blob = await baixarCapa(candidatas[i])
    if (blob) return { blob }
    if (await imagemCarrega(candidatas[i])) return { url: candidatas[i], reservas: candidatas.slice(i + 1) }
  }
  return {}
}
