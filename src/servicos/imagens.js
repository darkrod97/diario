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
