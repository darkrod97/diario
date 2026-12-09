import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/banco'
import Topo from '../componentes/Topo'
import GradeCapas from '../componentes/GradeCapas'
import { Opcoes } from '../componentes/Campos'

// Favoritos em grade de capas
export default function Favoritos() {
  const [tipo, setTipo] = useState('todos')
  const titulos = useLiveQuery(async () => {
    const favs = await db.titulos.where('favorito').equals(1).toArray()
    return favs
      .filter((t) => tipo === 'todos' || t.tipo === tipo)
      .sort((a, b) => (b.atualizadoEm || '').localeCompare(a.atualizadoEm || ''))
  }, [tipo])

  return (
    <div>
      <Topo titulo="♥ Favoritos" />
      <div className="px-4 pb-4">
        <Opcoes valor={tipo} aoMudar={setTipo} permiteVazio={false}
          opcoes={[['todos', 'Todos'], ['livro', '📚 Livros'], ['filme', '🎬 Filmes']]} />
      </div>
      <GradeCapas titulos={titulos} vazio="Toque no ♡ de um título para ele aparecer aqui." />
    </div>
  )
}
