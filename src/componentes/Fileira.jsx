import { Link } from 'react-router-dom'
import Capa from './Capa'

// Fileira horizontal de capas (estilo Netflix), com rolagem lateral
export default function Fileira({ titulo, itens, verTudo }) {
  if (!itens?.length) return null
  return (
    <section className="mt-6">
      <div className="mb-2 flex items-baseline justify-between px-4">
        <h3 className="text-lg font-bold">{titulo}</h3>
        {verTudo && <Link to={verTudo} className="min-h-11 py-2 pl-4 text-sm text-texto-suave">Ver tudo ›</Link>}
      </div>
      <ul className="fileira sem-barra flex snap-x gap-3 overflow-x-auto scroll-px-4 px-4 pb-1">
        {itens.map((t) => (
          <li key={t.id} className="w-[34%] max-w-40 shrink-0 snap-start">
            <Link to={`/titulo/${t.id}`} className="block active:scale-95 transition-transform">
              <Capa titulo={t} />
              {/* nome do título em uma linha; se não couber, termina com "…" */}
              <p className="mt-1 truncate text-xs font-semibold text-zinc-200">{t.titulo}</p>
              {t.status === 'andamento' && t.tipo === 'livro' && t.paginas > 0 && (
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-cartao">
                  <div className="h-full bg-destaque"
                    style={{ width: `${Math.min(100, (Number(t.paginaAtual) / Number(t.paginas)) * 100)}%` }} />
                </div>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
