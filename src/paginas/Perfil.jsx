import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/banco'
import Topo from '../componentes/Topo'
import { calcularEstatisticas } from '../utils/estatisticas'
import { numero } from '../utils/formatos'

// Perfil: resumo do diário e atalhos
export default function Perfil() {
  const titulos = useLiveQuery(() => db.titulos.toArray(), [])
  const listas = useLiveQuery(() => db.listas.count(), [])
  if (!titulos) return null
  const e = calcularEstatisticas(titulos, {})
  const ano = new Date().getFullYear()
  const doAno = calcularEstatisticas(titulos, { ano })

  return (
    <div className="pb-8">
      <Topo titulo="👤 Meu perfil" />
      <div className="mx-4 rounded-2xl bg-gradient-to-br from-destaque-escuro/70 via-grafite to-grafite p-5">
        <p className="text-sm text-zinc-300">No total você já concluiu</p>
        <p className="text-4xl font-black">{numero(e.total)} <span className="text-lg font-semibold">títulos</span></p>
        <p className="mt-1 text-sm text-zinc-300">
          📚 {e.livros} livros · 🎬 {e.filmes} filmes · {numero(e.paginas)} páginas · {numero(e.horas)} h
        </p>
        <p className="mt-3 text-sm">Em {ano}: <strong>{doAno.livros}</strong> livros e <strong>{doAno.filmes}</strong> filmes</p>
      </div>
      <ul className="mt-4 divide-y divide-borda">
        {[
          ['/estatisticas', '📊 Estatísticas'],
          ['/meta', '🎯 Meta do ano'],
          ['/listas', `📋 Minhas listas (${listas ?? 0})`],
          ['/favoritos', '♥ Favoritos'],
          ['/colecao/quero', '🔖 Quero ler/assistir'],
          ['/colecao/abandonado', '🚫 Abandonados'],
          ['/backup', '☁️ Backup no Google Drive'],
          ['/configuracoes', '⚙️ Configurações'],
        ].map(([para, nome]) => (
          <li key={para}>
            <Link to={para} className="flex min-h-14 items-center justify-between px-4 active:bg-white/5">
              {nome}<span className="text-texto-suave">›</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
