import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { db } from '../db/banco'
import { tituloVazio, salvarTitulo } from '../db/titulos'
import { buscarLivros, sinopseOpenLibrary } from '../servicos/livros'
import { buscarFilmes, detalhesFilme, tmdbConfigurada } from '../servicos/tmdb'
import { buscarNaWikipedia } from '../servicos/wikipedia'
import { baixarCapa } from '../servicos/imagens'
import FormularioTitulo from '../componentes/FormularioTitulo'
import Capa from '../componentes/Capa'
import { Opcoes, estiloCampo } from '../componentes/Campos'

const RASCUNHO = 'novo'

// Busca filmes: TMDB primeiro; se não tiver chave, der erro ou não achar, usa a Wikipédia
async function pesquisarFilmes(termo) {
  if (tmdbConfigurada()) {
    try {
      const r = await buscarFilmes(termo)
      if (r.length) return r
    } catch (e) {
      console.warn('TMDB falhou, tentando Wikipédia', e)
    }
  }
  return buscarNaWikipedia(termo)
}

export default function Adicionar() {
  const navegar = useNavigate()
  const [params] = useSearchParams()
  const [tipo, setTipo] = useState(params.get('tipo') === 'filme' ? 'filme' : 'livro')
  const [termo, setTermo] = useState('')
  const [resultados, setResultados] = useState(null)
  const [estado, setEstado] = useState('') // '', 'buscando', 'carregando', 'erro'
  const [formulario, setFormulario] = useState(null) // { dados, capa } quando abre a ficha
  const [rascunho, setRascunho] = useState(null)

  // Existe um rascunho não salvo de antes?
  useEffect(() => {
    db.rascunhos.get(RASCUNHO).then((r) => r?.dados?.titulo && setRascunho(r))
  }, [])

  const pesquisar = async (e) => {
    e.preventDefault()
    if (!termo.trim()) return
    setEstado('buscando')
    setResultados(null)
    try {
      const lista = tipo === 'livro' ? await buscarLivros(termo.trim()) : await pesquisarFilmes(termo.trim())
      setResultados(lista)
      setEstado('')
    } catch {
      setEstado('erro')
    }
  }

  // Usuário escolheu um resultado: completa os dados e baixa a capa
  const escolher = async (item) => {
    setEstado('carregando')
    let extra = {}
    try {
      if (item.origem === 'tmdb') extra = await detalhesFilme(item.idExterno)
      if (item.origem === 'openlibrary' && !item.sinopse) extra = { sinopse: await sinopseOpenLibrary(item.idExterno) }
    } catch {
      /* segue com os dados resumidos */
    }
    const { idExterno, tituloOriginal, ...basico } = item
    const dados = { ...tituloVazio(tipo), ...basico, ...extra }
    // Baixa a capa para guardar no aparelho; se não der, mantém a URL (o app guarda em cache)
    const capa = await baixarCapa(dados.capaUrl)
    if (capa) dados.capaUrl = ''
    setFormulario({ dados, capa: capa || undefined })
    setEstado('')
  }

  const manual = () => setFormulario({ dados: { ...tituloVazio(tipo), titulo: termo.trim() }, capa: undefined })

  const salvar = async (dados, capa) => {
    await salvarTitulo(dados, capa)
    navegar('/', { replace: true })
  }

  // ---------- Ficha (formulário) ----------
  if (formulario) {
    return (
      <div>
        <Topo titulo="Novo título" aoVoltar={() => setFormulario(null)} />
        <FormularioTitulo
          dadosIniciais={formulario.dados}
          capaNova={formulario.capa}
          chaveRascunho={RASCUNHO}
          aoSalvar={salvar}
          aoCancelar={async () => { await db.rascunhos.delete(RASCUNHO); setFormulario(null) }}
          rotuloSalvar="Adicionar ao diário"
        />
      </div>
    )
  }

  // ---------- Busca ----------
  return (
    <div>
      <Topo titulo="Adicionar" aoVoltar={() => navegar(-1)} />
      <div className="space-y-4 px-4">
        {rascunho && (
          <div className="rounded-xl border border-borda bg-grafite p-3 text-sm">
            <p>📝 Você tem um rascunho não salvo: <strong>{rascunho.dados.titulo}</strong></p>
            <div className="mt-2 flex justify-end gap-2">
              <button className="min-h-11 px-3 text-texto-suave"
                onClick={async () => { await db.rascunhos.delete(RASCUNHO); setRascunho(null) }}>Descartar</button>
              <button className="min-h-11 rounded-lg bg-destaque px-4 font-semibold"
                onClick={() => setFormulario({ dados: rascunho.dados, capa: rascunho.capa })}>Continuar</button>
            </div>
          </div>
        )}

        <Opcoes valor={tipo} permiteVazio={false} aoMudar={(t) => { setTipo(t); setResultados(null) }}
          opcoes={[['livro', '📚 Livro'], ['filme', '🎬 Filme']]} />

        <form onSubmit={pesquisar} className="flex gap-2">
          <input className={estiloCampo} type="search" enterKeyHint="search" autoFocus
            placeholder={tipo === 'livro' ? 'Nome do livro ou autor…' : 'Nome do filme…'}
            value={termo} onChange={(e) => setTermo(e.target.value)} />
          <button className="min-h-11 rounded-lg bg-destaque px-4 font-semibold">Buscar</button>
        </form>

        {estado === 'buscando' && <ListaEsqueleto />}
        {estado === 'carregando' && <p className="py-6 text-center text-texto-suave">Carregando dados e capa…</p>}
        {estado === 'erro' && (
          <p className="rounded-lg bg-destaque/10 p-3 text-sm">
            Não foi possível buscar agora (sem internet?). Você pode preencher manualmente.
          </p>
        )}

        {resultados && estado === '' && (
          <ul className="divide-y divide-borda">
            {resultados.length === 0 && <li className="py-4 text-texto-suave">Nada encontrado.</li>}
            {resultados.map((r) => (
              <li key={`${r.origem}-${r.idExterno}`}>
                <button onClick={() => escolher(r)} className="flex w-full gap-3 py-3 text-left active:bg-white/5">
                  <Capa titulo={{ ...r, tipo }} blob={null} className="w-14 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-semibold leading-tight">{r.titulo}</p>
                    <p className="text-sm text-texto-suave">
                      {[r.ano, r.autor || r.tituloOriginal].filter(Boolean).join(' · ')}
                    </p>
                    {r.sinopse && <p className="mt-1 line-clamp-2 text-xs text-zinc-500">{r.sinopse}</p>}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}

        <button onClick={manual} className="min-h-12 w-full rounded-lg border border-dashed border-borda text-texto-suave">
          ✍️ Preencher manualmente{termo.trim() ? ` “${termo.trim()}”` : ''}
        </button>
        {tipo === 'filme' && resultados?.[0]?.origem === 'wikipedia' && (
          <p className="text-xs text-zinc-500">Resultados da Wikipédia (a TMDB não respondeu ou não está configurada).</p>
        )}
      </div>
    </div>
  )
}

export function Topo({ titulo, aoVoltar, direita }) {
  return (
    <header className="pt-seguro sticky top-0 z-30 flex h-14 items-center gap-1 bg-fundo/95 px-2 backdrop-blur">
      <button onClick={aoVoltar} aria-label="Voltar" className="grid size-11 place-items-center rounded-full text-2xl active:bg-white/10">‹</button>
      <h1 className="flex-1 truncate text-lg font-bold">{titulo}</h1>
      {direita}
    </header>
  )
}

function ListaEsqueleto() {
  return (
    <ul className="space-y-3 py-2">
      {[1, 2, 3, 4].map((i) => (
        <li key={i} className="flex gap-3">
          <div className="aspect-[2/3] w-14 animate-pulse rounded-md bg-cartao" />
          <div className="flex-1 space-y-2 pt-1">
            <div className="h-4 w-3/4 animate-pulse rounded bg-cartao" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-cartao" />
          </div>
        </li>
      ))}
    </ul>
  )
}
