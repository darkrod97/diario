import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/banco'
import Topo from '../componentes/Topo'
import GradeCapas from '../componentes/GradeCapas'
import { Opcoes, estiloCampo } from '../componentes/Campos'

// Tira acentos e deixa minúsculo, para a busca achar "acao" em "Ação"
const normalizar = (s = '') => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

// Busca no diário com filtros: nome, tipo, status, nota, gênero, tag e ano
export default function Buscar() {
  const todos = useLiveQuery(() => db.titulos.toArray(), [])
  const [texto, setTexto] = useState('')
  const [f, setF] = useState({ tipo: '', status: '', notaMin: '', genero: '', tag: '', ano: '' })
  const [filtrosAbertos, setFiltrosAbertos] = useState(false)
  const muda = (campo) => (v) => setF((x) => ({ ...x, [campo]: v }))

  // Opções dos filtros a partir do que existe no diário
  const opcoes = useMemo(() => {
    const generos = new Set(), tags = new Set(), anos = new Set()
    todos?.forEach((t) => {
      t.generos?.forEach((g) => generos.add(g))
      t.tags?.forEach((g) => tags.add(g))
      const ano = (t.dataConclusao || '').slice(0, 4)
      if (ano) anos.add(ano)
    })
    return { generos: [...generos].sort(), tags: [...tags].sort(), anos: [...anos].sort().reverse() }
  }, [todos])

  const resultado = useMemo(() => {
    if (!todos) return undefined
    const termo = normalizar(texto.trim())
    return todos
      .filter((t) => !termo || normalizar([t.titulo, t.autor, t.diretor].join(' ')).includes(termo))
      .filter((t) => !f.tipo || t.tipo === f.tipo)
      .filter((t) => !f.status || t.status === f.status)
      .filter((t) => !f.notaMin || (t.nota || 0) >= Number(f.notaMin))
      .filter((t) => !f.genero || t.generos?.includes(f.genero))
      .filter((t) => !f.tag || t.tags?.includes(f.tag))
      .filter((t) => !f.ano || (t.dataConclusao || '').startsWith(f.ano))
      .sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'))
  }, [todos, texto, f])

  const qtdFiltros = Object.values(f).filter(Boolean).length
  // (chamada como função para o React não recriar o <select> a cada letra digitada)
  const selecao = ({ campo, rotulo, lista }) => (
    <label className="block">
      <span className="mb-1 block text-sm text-texto-suave">{rotulo}</span>
      <select className={estiloCampo} value={f[campo]} onChange={(e) => muda(campo)(e.target.value)}>
        <option value="">Todos</option>
        {lista.map((x) => <option key={x} value={x}>{x}</option>)}
      </select>
    </label>
  )

  return (
    <div>
      <Topo titulo="Buscar no diário" />
      <div className="space-y-3 px-4 pb-4">
        <input className={estiloCampo} type="search" placeholder="Título, autor ou diretor…" value={texto}
          onChange={(e) => setTexto(e.target.value)} />
        <div className="flex items-center justify-between">
          <button onClick={() => setFiltrosAbertos(!filtrosAbertos)} className="min-h-11 rounded-full border border-borda px-4 text-sm">
            ⚙️ Filtros{qtdFiltros ? ` (${qtdFiltros})` : ''} {filtrosAbertos ? '▲' : '▼'}
          </button>
          {qtdFiltros > 0 && (
            <button onClick={() => setF({ tipo: '', status: '', notaMin: '', genero: '', tag: '', ano: '' })}
              className="min-h-11 px-2 text-sm text-destaque">Limpar</button>
          )}
        </div>
        {filtrosAbertos && (
          <div className="space-y-3 rounded-xl bg-grafite p-3">
            <Opcoes rotulo="Tipo" valor={f.tipo} aoMudar={muda('tipo')} opcoes={[['livro', '📚 Livros'], ['filme', '🎬 Filmes']]} />
            <Opcoes rotulo="Status" valor={f.status} aoMudar={muda('status')}
              opcoes={[['quero', 'Na fila'], ['andamento', 'Em andamento'], ['concluido', 'Concluído'], ['abandonado', 'Abandonado']]} />
            <Opcoes rotulo="Nota mínima" valor={f.notaMin} aoMudar={muda('notaMin')}
              opcoes={[['1', '1★+'], ['2', '2★+'], ['3', '3★+'], ['4', '4★+'], ['5', '5★']]} />
            <div className="grid grid-cols-2 gap-3">
              {selecao({ campo: 'genero', rotulo: 'Gênero', lista: opcoes.generos })}
              {selecao({ campo: 'tag', rotulo: 'Sensação', lista: opcoes.tags })}
            </div>
            {selecao({ campo: 'ano', rotulo: 'Ano de conclusão', lista: opcoes.anos })}
          </div>
        )}
        {resultado && <p className="text-sm text-texto-suave">{resultado.length} resultado(s)</p>}
      </div>
      <GradeCapas titulos={resultado} vazio="Nenhum título encontrado." />
    </div>
  )
}
