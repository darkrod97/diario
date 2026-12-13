import { useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/banco'

// Mostra a capa de um título: primeiro a imagem salva no aparelho,
// depois os endereços na internet (o principal e as reservas, um de cada vez)
// e, por último, um cartão com o nome.
// Enquanto carrega, mostra um "esqueleto" animado.
export default function Capa({ titulo, blob: blobDireto, className = '', arredondada = true }) {
  const registro = useLiveQuery(
    () => (titulo?.id && blobDireto === undefined ? db.capas.get(titulo.id) : null),
    [titulo?.id, blobDireto],
  )
  const blob = blobDireto !== undefined ? blobDireto : registro?.blob
  const [blobUrl, setBlobUrl] = useState(null)
  const [tentativa, setTentativa] = useState(0) // qual endereço da lista está sendo tentado
  const [carregada, setCarregada] = useState(false)

  useEffect(() => {
    if (!blob) return setBlobUrl(null)
    const u = URL.createObjectURL(blob)
    setBlobUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [blob])

  const enderecos = blobUrl ? [blobUrl] : enderecosDaCapa(titulo)
  const chave = enderecos.join('|')
  useEffect(() => {
    setTentativa(0)
    setCarregada(false)
  }, [chave])

  const url = enderecos[tentativa]
  const proxima = () => {
    setCarregada(false)
    setTentativa((n) => n + 1)
  }

  const cantos = arredondada ? 'rounded-md' : ''
  const semImagem = !url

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
            // imagem minúscula (ex.: 1x1 "sem capa") conta como falha
            onLoad={(e) => (e.currentTarget.naturalWidth < 50 && !blobUrl ? proxima() : setCarregada(true))}
            onError={proxima}
            className={`h-full w-full object-cover transition-opacity duration-300 ${carregada ? 'opacity-100' : 'opacity-0'}`}
          />
        </>
      )}
    </div>
  )
}

// Lista de endereços para tentar, sem repetir.
// Capas antigas do Google com "&fife=" (tamanho maior) ganham a versão normal como reserva.
function enderecosDaCapa(titulo) {
  const lista = [titulo?.capaUrl, ...(titulo?.capaReservas || [])].filter(Boolean)
  for (const u of [...lista]) if (u.includes('&fife=')) lista.push(u.replace(/&fife=[^&]*/, ''))
  return [...new Set(lista)]
}
