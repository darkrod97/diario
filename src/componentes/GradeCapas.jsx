import { Link } from 'react-router-dom'
import Capa from './Capa'
import { nomeStatus } from '../db/titulos'

// Grade de capas (usada em Favoritos, Busca, Listas…)
export default function GradeCapas({ titulos, vazio = 'Nada por aqui ainda.', acao }) {
  if (!titulos) return <Esqueleto />
  if (!titulos.length) return <p className="px-4 py-10 text-center text-texto-suave">{vazio}</p>
  return (
    <ul className="grid grid-cols-3 gap-3 px-4">
      {titulos.map((t) => (
        <li key={t.id} className="relative">
          <Link to={`/titulo/${t.id}`} className="block">
            <Capa titulo={t} />
            <p className="mt-1 line-clamp-1 text-xs font-semibold">{t.titulo}</p>
            <p className="text-[11px] text-texto-suave">
              {nomeStatus(t.status, t.tipo)}{t.nota ? ` · ${t.nota.toLocaleString('pt-BR')}★` : ''}
            </p>
          </Link>
          {acao?.(t)}
        </li>
      ))}
    </ul>
  )
}

function Esqueleto() {
  return (
    <div className="grid grid-cols-3 gap-3 px-4">
      {Array.from({ length: 6 }, (_, i) => <div key={i} className="aspect-[2/3] animate-pulse rounded-md bg-cartao" />)}
    </div>
  )
}
