import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/banco'
import Topo from '../componentes/Topo'
import GraficoMeses from '../componentes/GraficoMeses'
import { Opcoes } from '../componentes/Campos'
import { calcularEstatisticas } from '../utils/estatisticas'
import { numero } from '../utils/formatos'

export default function Estatisticas() {
  const titulos = useLiveQuery(() => db.titulos.toArray(), [])
  const anoAtual = new Date().getFullYear()
  const [ano, setAno] = useState(String(anoAtual))
  const [tipo, setTipo] = useState('')
  if (!titulos) return null

  // anos que aparecem no diário + ano atual
  const anos = [...new Set([String(anoAtual), ...titulos.map((t) => (t.dataConclusao || '').slice(0, 4)).filter(Boolean)])].sort().reverse()
  const e = calcularEstatisticas(titulos, { tipo, ano })

  return (
    <div className="pb-8">
      <Topo titulo="📊 Estatísticas" />
      <div className="space-y-3 px-4">
        <Opcoes valor={tipo} aoMudar={setTipo} permiteVazio={false}
          opcoes={[['', 'Tudo'], ['livro', '📚 Livros'], ['filme', '🎬 Filmes']]} />
        <div className="sem-barra -mx-4 flex gap-2 overflow-x-auto px-4">
          {[...anos, ''].map((a) => (
            <button key={a || 'todos'} onClick={() => setAno(a)}
              className={`min-h-11 shrink-0 rounded-full border px-4 text-sm ${ano === a ? 'border-white bg-white text-black' : 'border-borda'}`}>
              {a || 'Todos os anos'}
            </button>
          ))}
        </div>

        {/* Números principais */}
        <div className="grid grid-cols-2 gap-3">
          <Numero rotulo="Concluídos" valor={numero(e.total)}
            detalhe={!tipo ? `${e.livros} livro(s) · ${e.filmes} filme(s)` : ''} />
          <Numero rotulo="Média das notas" valor={e.media ? e.media.toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' ★' : '—'} />
          {tipo !== 'filme' && <Numero rotulo="Páginas lidas" valor={numero(e.paginas)} />}
          {tipo !== 'livro' && <Numero rotulo="Horas assistidas" valor={numero(e.horas)} />}
          <Numero rotulo="Gênero favorito" valor={e.generoFavorito?.nome || '—'} pequeno
            detalhe={e.generoFavorito ? `${e.generoFavorito.vezes} título(s)` : ''} />
          <Numero rotulo="Nota mais dada" valor={e.notaMaisDada ? `${e.notaMaisDada.nota.toLocaleString('pt-BR')} ★` : '—'}
            detalhe={e.notaMaisDada ? `${e.notaMaisDada.vezes} vez(es)` : ''} />
        </div>

        {ano ? (
          <GraficoMeses valores={e.porMes} titulo={`Concluídos por mês em ${ano}`} />
        ) : (
          <p className="text-sm text-texto-suave">Escolha um ano para ver o gráfico por mês.</p>
        )}
        {e.abandonados > 0 && <p className="text-sm text-texto-suave">🚫 {e.abandonados} abandonado(s) no total.</p>}
      </div>
    </div>
  )
}

function Numero({ rotulo, valor, detalhe, pequeno }) {
  return (
    <div className="rounded-xl bg-grafite p-4">
      <p className="text-xs text-texto-suave">{rotulo}</p>
      <p className={`mt-1 truncate font-black ${pequeno ? 'text-xl' : 'text-3xl'}`}>{valor}</p>
      {detalhe && <p className="mt-0.5 text-xs text-zinc-500">{detalhe}</p>}
    </div>
  )
}
