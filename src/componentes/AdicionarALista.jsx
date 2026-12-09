import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/banco'
import { alternarNaLista, criarLista } from '../db/listas'
import { estiloCampo } from './Campos'

// Painel que sobe da parte de baixo da tela para colocar/tirar o título das listas
export default function AdicionarALista({ tituloId, aoFechar }) {
  const listas = useLiveQuery(() => db.listas.orderBy('criadoEm').toArray(), []) || []
  const [nova, setNova] = useState('')

  const criar = async (e) => {
    e.preventDefault()
    if (!nova.trim()) return
    const id = await criarLista(nova)
    await alternarNaLista(id, tituloId)
    setNova('')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/60" onClick={aoFechar}>
      <div onClick={(e) => e.stopPropagation()}
        className="pb-seguro mx-auto max-h-[80dvh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-grafite p-4">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-zinc-600" />
        <h2 className="mb-3 text-lg font-bold">Minhas listas</h2>
        <ul className="divide-y divide-borda">
          {listas.map((l) => {
            const dentro = l.tituloIds?.includes(tituloId)
            return (
              <li key={l.id}>
                <button onClick={() => alternarNaLista(l.id, tituloId)} className="flex min-h-12 w-full items-center justify-between">
                  <span>{l.nome}</span>
                  <span className={dentro ? 'text-destaque' : 'text-zinc-600'}>{dentro ? '✓' : '＋'}</span>
                </button>
              </li>
            )
          })}
        </ul>
        <form onSubmit={criar} className="mt-3 flex gap-2">
          <input className={estiloCampo} placeholder="Nova lista…" value={nova} onChange={(e) => setNova(e.target.value)} />
          <button className="rounded-lg bg-destaque px-4 font-semibold">Criar</button>
        </form>
        <button onClick={aoFechar} className="mt-3 min-h-12 w-full rounded-lg border border-borda">Pronto</button>
      </div>
    </div>
  )
}
