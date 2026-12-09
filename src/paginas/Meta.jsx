import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, avisarMudanca } from '../db/banco'
import Topo from '../componentes/Topo'
import { concluidosNoAno } from '../utils/estatisticas'

// Meta anual (ex.: 24 livros / 50 filmes) com barra de progresso
export default function Meta() {
  const anoAtual = new Date().getFullYear()
  const [ano, setAno] = useState(anoAtual)
  const meta = useLiveQuery(() => db.metas.get(ano).then((m) => m || { ano, livros: 0, filmes: 0 }), [ano])
  const titulos = useLiveQuery(() => db.titulos.where('status').equals('concluido').toArray(), [])
  if (!meta || !titulos) return null

  const definir = async (campo) => {
    const nome = campo === 'livros' ? 'livros' : 'filmes'
    const valor = prompt(`Quantos ${nome} você quer concluir em ${ano}?`, meta[campo] || '')
    if (valor === null) return
    await db.metas.put({ ...meta, [campo]: Math.max(0, parseInt(valor, 10) || 0) })
    avisarMudanca()
  }

  return (
    <div className="pb-8">
      <Topo titulo="🎯 Meta do ano" />
      <div className="flex items-center justify-center gap-6 pb-4">
        <button onClick={() => setAno(ano - 1)} className="size-11 rounded-full border border-borda text-xl" aria-label="Ano anterior">‹</button>
        <span className="text-3xl font-black">{ano}</span>
        <button onClick={() => setAno(ano + 1)} className="size-11 rounded-full border border-borda text-xl" aria-label="Próximo ano">›</button>
      </div>
      <div className="space-y-4 px-4">
        {[['livros', 'livro', '📚 Livros'], ['filmes', 'filme', '🎬 Filmes']].map(([campo, tipo, nome]) => {
          const feitos = concluidosNoAno(titulos, ano, tipo).length
          const alvo = meta[campo] || 0
          const pct = alvo ? Math.min(100, Math.round((feitos / alvo) * 100)) : 0
          // Ritmo: quanto deveria ter feito até hoje (só no ano atual)
          const diaDoAno = Math.floor((Date.now() - new Date(ano, 0, 1)) / 864e5) + 1
          const esperado = ano === anoAtual && alvo ? Math.floor((alvo * diaDoAno) / 365) : null
          return (
            <section key={campo} className="rounded-xl bg-grafite p-4">
              <div className="flex items-start justify-between">
                <h2 className="font-bold">{nome}</h2>
                <button onClick={() => definir(campo)} className="min-h-11 pl-3 text-sm text-destaque">
                  {alvo ? 'Alterar meta' : 'Definir meta'}
                </button>
              </div>
              <p className="text-4xl font-black">{feitos}<span className="text-xl font-semibold text-texto-suave"> / {alvo || '—'}</span></p>
              {alvo > 0 && (
                <>
                  <div className="mt-3 h-3 overflow-hidden rounded-full bg-cartao">
                    <div className="h-full rounded-full bg-destaque transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-2 text-sm text-texto-suave">
                    {feitos >= alvo ? '🎉 Meta batida!' : `${pct}% · faltam ${alvo - feitos}`}
                    {esperado !== null && feitos < alvo && (feitos >= esperado ? ' · no ritmo ✓' : ` · ${esperado - feitos} atrás do ritmo`)}
                  </p>
                </>
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
