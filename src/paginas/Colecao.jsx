import { useParams, useSearchParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/banco'
import Topo from '../componentes/Topo'
import GradeCapas from '../componentes/GradeCapas'
import { Opcoes } from '../componentes/Campos'

const NOMES = {
  quero: 'Quero ler/assistir',
  andamento: 'Lendo/assistindo',
  concluido: 'Concluídos',
  abandonado: 'Abandonados',
}

// Grade com todos os títulos de um status (ex.: Abandonados, Quero ler/assistir)
export default function Colecao() {
  const { status } = useParams()
  const [params, setParams] = useSearchParams()
  const tipo = params.get('tipo') || 'todos'
  const titulos = useLiveQuery(async () => {
    const lista = await db.titulos.where('status').equals(status).toArray()
    return lista
      .filter((t) => tipo === 'todos' || t.tipo === tipo)
      .sort((a, b) => (b.atualizadoEm || '').localeCompare(a.atualizadoEm || ''))
  }, [status, tipo])

  return (
    <div>
      <Topo titulo={NOMES[status] || status} />
      <div className="px-4 pb-4">
        <Opcoes valor={tipo} permiteVazio={false} aoMudar={(t) => setParams({ tipo: t }, { replace: true })}
          opcoes={[['todos', 'Todos'], ['livro', '📚 Livros'], ['filme', '🎬 Filmes']]} />
      </div>
      <GradeCapas titulos={titulos} />
    </div>
  )
}
