import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/banco'
import { criarLista, excluirLista, renomearLista, alternarNaLista } from '../db/listas'
import Topo from '../componentes/Topo'
import Capa from '../componentes/Capa'
import GradeCapas from '../componentes/GradeCapas'
import { estiloCampo } from '../componentes/Campos'

// Todas as listas personalizadas
export function Listas() {
  const listas = useLiveQuery(() => db.listas.orderBy('criadoEm').reverse().toArray(), [])
  const titulos = useLiveQuery(() => db.titulos.toArray(), [])
  const [nome, setNome] = useState('')

  const criar = async (e) => {
    e.preventDefault()
    if (nome.trim()) await criarLista(nome)
    setNome('')
  }
  const porId = Object.fromEntries((titulos || []).map((t) => [t.id, t]))

  return (
    <div>
      <Topo titulo="📋 Minhas listas" />
      <form onSubmit={criar} className="flex gap-2 px-4 pb-4">
        <input className={estiloCampo} placeholder="Ex.: Melhores de 2026" value={nome} onChange={(e) => setNome(e.target.value)} />
        <button className="rounded-lg bg-destaque px-4 font-semibold">Criar</button>
      </form>
      {listas?.length === 0 && (
        <p className="px-4 py-8 text-center text-texto-suave">
          Crie listas e adicione títulos pela página de cada livro ou filme (botão “Adicionar à lista”).
        </p>
      )}
      <ul className="space-y-3 px-4">
        {listas?.map((l) => {
          const capas = (l.tituloIds || []).map((id) => porId[id]).filter(Boolean).slice(0, 4)
          return (
            <li key={l.id}>
              <Link to={`/listas/${l.id}`} className="flex items-center gap-3 rounded-xl bg-grafite p-3 active:bg-cartao">
                <div className="grid w-20 shrink-0 grid-cols-2 gap-0.5 overflow-hidden rounded-md">
                  {[0, 1, 2, 3].map((i) =>
                    capas[i] ? <Capa key={i} titulo={capas[i]} arredondada={false} /> : <div key={i} className="aspect-[2/3] bg-cartao" />,
                  )}
                </div>
                <div>
                  <p className="font-semibold">{l.nome}</p>
                  <p className="text-sm text-texto-suave">{l.tituloIds?.length || 0} título(s)</p>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

// Uma lista aberta
export function ListaDetalhe() {
  const { id } = useParams()
  const navegar = useNavigate()
  const lista = useLiveQuery(() => db.listas.get(Number(id)).then((l) => l || null), [id])
  const titulos = useLiveQuery(
    async () => (lista ? (await db.titulos.bulkGet(lista.tituloIds || [])).filter(Boolean) : undefined),
    [lista],
  )
  if (lista === undefined) return null
  if (lista === null) return <p className="p-6">Lista não encontrada.</p>

  const renomear = async () => {
    const novo = prompt('Novo nome da lista:', lista.nome)
    if (novo?.trim()) await renomearLista(lista.id, novo)
  }
  const excluir = async () => {
    if (!confirm(`Excluir a lista “${lista.nome}”? Os títulos continuam no diário.`)) return
    await excluirLista(lista.id)
    navegar('/listas', { replace: true })
  }

  return (
    <div>
      <Topo titulo={lista.nome} direita={
        <>
          <button onClick={renomear} className="min-h-11 px-2 text-sm">Renomear</button>
          <button onClick={excluir} className="min-h-11 px-2 text-sm text-destaque">Excluir</button>
        </>
      } />
      <GradeCapas titulos={titulos} vazio="Lista vazia. Abra um título e toque em “Adicionar à lista”."
        acao={(t) => (
          <button onClick={() => alternarNaLista(lista.id, t.id)} aria-label="Tirar da lista"
            className="absolute right-1 top-1 grid size-9 place-items-center rounded-full bg-black/70 text-sm">✕</button>
        )} />
    </div>
  )
}
