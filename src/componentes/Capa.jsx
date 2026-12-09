import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/banco'

// Mostra a capa de um título: primeiro a imagem salva no aparelho,
// depois a URL remota (se houver) e, por último, um cartão com o nome.
// Enquanto carrega, mostra um "esqueleto" animado.
export default function Capa({ titulo, blob: blobDireto, className = '', arredondada = true }) {
  const registro = useLiveQuery(
    () => (titulo?.id && blobDireto === undefined ? db.capas.get(titulo.id) : null),
    [titulo?.id, blobDireto],
  )
  const blob = blobDireto !== undefined ? blobDireto : registro?.blob
  const [url, setUrl] = useState(null)
  const [carregada, setCarregada] = useState(false)
  const [erro, setErro] = useState(false)

  useEffect(() => {
    setCarregada(false)
    setErro(false)
    if (blob) {
      const u = URL.createObjectURL(blob)
      setUrl(u)
      return () => URL.revokeObjectURL(u)
    }
    setUrl(titulo?.capaUrl || null)
  }, [blob, titulo?.capaUrl])

  const cantos = arredondada ? 'rounded-md' : ''
  const semImagem = !url || erro

  return (
    <div className={`relative aspect-[2/3] overflow-hidden bg-cartao ${cantos} ${className}`}>
      {semImagem ? (
        // Capa genérica com o nome do título
        <div className="flex h-full flex-col justify-between bg-gradient-to-br from-zinc-700 to-zinc-900 p-2">
          <span className="text-lg">{titulo?.tipo === 'filme' ? '🎬' : '📚'}</span>
          <span className="line-clamp-4 text-xs font-bold leading-tight">{titulo?.titulo || 'Sem capa'}</span>
        </div>
      ) : (
        <>
          {!carregada && <div className="absolute inset-0 animate-pulse bg-zinc-800" />}
          <img
            src={url}
            alt={titulo?.titulo || 'Capa'}
            loading="lazy"
            decoding="async"
            onLoad={() => setCarregada(true)}
            onError={() => setErro(true)}
            className={`h-full w-full object-cover transition-opacity duration-300 ${carregada ? 'opacity-100' : 'opacity-0'}`}
          />
        </>
      )}
    </div>
  )
}
