import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { db } from '../db/banco'
import { salvarTitulo, excluirTitulo } from '../db/titulos'
import FormularioTitulo from '../componentes/FormularioTitulo'
import Topo from '../componentes/Topo'

// Edição de um título já salvo (com opção de excluir)
export default function Editar() {
  const { id } = useParams()
  const navegar = useNavigate()
  const [carregado, setCarregado] = useState(null)

  useEffect(() => {
    const n = Number(id)
    Promise.all([db.titulos.get(n), db.capas.get(n), db.rascunhos.get(`editar-${n}`)]).then(([t, c, r]) => {
      if (!t) return setCarregado({ naoExiste: true })
      // Se havia um rascunho de edição não salvo, pergunta se quer continuar
      const usarRascunho = r && confirm('Há alterações não salvas deste título. Continuar de onde parou?')
      if (r && !usarRascunho) db.rascunhos.delete(`editar-${n}`)
      setCarregado({
        dados: usarRascunho ? { ...r.dados, id: n } : t,
        capaSalva: c?.blob,
        capaNova: usarRascunho ? r.capa : undefined,
      })
    })
  }, [id])

  if (!carregado) return null
  if (carregado.naoExiste) return <p className="p-6">Título não encontrado.</p>

  const excluir = async () => {
    if (!confirm(`Excluir “${carregado.dados.titulo}” do diário? Isso não pode ser desfeito.`)) return
    await excluirTitulo(Number(id))
    await db.rascunhos.delete(`editar-${id}`)
    navegar('/', { replace: true })
  }

  return (
    <div>
      <Topo titulo="Editar" aoVoltar={() => navegar(-1)}
        direita={<button onClick={excluir} className="min-h-11 px-3 text-sm text-destaque">Excluir</button>} />
      <FormularioTitulo
        dadosIniciais={carregado.dados}
        capaInicial={carregado.capaSalva}
        capaNova={carregado.capaNova}
        chaveRascunho={`editar-${id}`}
        aoSalvar={async (dados, capa) => { await salvarTitulo(dados, capa); navegar(-1) }}
        aoCancelar={async () => { await db.rascunhos.delete(`editar-${id}`); navegar(-1) }}
      />
    </div>
  )
}
