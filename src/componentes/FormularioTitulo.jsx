import { useEffect, useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, lerConfig, salvarConfig } from '../db/banco'
import { TAGS_PADRAO, nomeStatus } from '../db/titulos'
import { comprimirImagem } from '../servicos/imagens'
import Capa from './Capa'
import Estrelas from './Estrelas'
import Secao from './Secao'
import Etiquetas from './Etiquetas'
import { Texto, AreaTexto, Opcoes } from './Campos'

const GENEROS_SUGERIDOS = {
  livro: ['Romance', 'Fantasia', 'Ficção científica', 'Suspense', 'Terror', 'Biografia', 'Não ficção', 'Clássico', 'Autoajuda', 'HQ / Mangá'],
  filme: ['Drama', 'Comédia', 'Ação', 'Aventura', 'Terror', 'Ficção científica', 'Animação', 'Romance', 'Suspense', 'Documentário'],
}

// Formulário completo de um título (usado para adicionar e para editar).
// - dadosIniciais: objeto do título
// - capaInicial: Blob da capa já salva (ou undefined)
// - capaNova: capa ainda não salva (vinda da busca ou de um rascunho)
// - chaveRascunho: onde o rascunho automático é guardado
// - aoSalvar(dados, capa): capa = Blob novo, null (remover) ou undefined (sem mudança)
export default function FormularioTitulo({ dadosIniciais, capaInicial, capaNova, chaveRascunho, aoSalvar, aoCancelar, rotuloSalvar = 'Salvar' }) {
  const [dados, setDados] = useState(dadosIniciais)
  const [capa, setCapa] = useState(capaNova)
  const [salvando, setSalvando] = useState(false)
  const inputGaleria = useRef(null)
  const tagsPersonalizadas = useLiveQuery(() => lerConfig('tagsPersonalizadas', []), []) || []

  const ehLivro = dados.tipo === 'livro'
  const muda = (campo) => (valor) => setDados((d) => ({ ...d, [campo]: valor }))
  const mudaCriterio = (campo) => (valor) => setDados((d) => ({ ...d, criterios: { ...d.criterios, [campo]: valor } }))

  // ---- Rascunho automático: salva 0,8 s depois da última alteração ----
  const primeiraVez = useRef(true)
  useEffect(() => {
    if (primeiraVez.current) { primeiraVez.current = false; return }
    const t = setTimeout(() => {
      db.rascunhos.put({ chave: chaveRascunho, dados, capa, salvoEm: Date.now() })
    }, 800)
    return () => clearTimeout(t)
  }, [dados, capa, chaveRascunho])

  const escolherDaGaleria = async (e) => {
    const arquivo = e.target.files?.[0]
    e.target.value = ''
    if (!arquivo) return
    try {
      setCapa(await comprimirImagem(arquivo))
    } catch {
      alert('Não foi possível abrir essa imagem.')
    }
  }

  const criarTag = async (t) => {
    if (TAGS_PADRAO.includes(t) || tagsPersonalizadas.includes(t)) return
    await salvarConfig('tagsPersonalizadas', [...tagsPersonalizadas, t])
  }

  const enviar = async (e) => {
    e.preventDefault()
    if (!dados.titulo.trim()) {
      alert('Preencha o título.')
      return
    }
    setSalvando(true)
    try {
      await aoSalvar(dados, capa)
      await db.rascunhos.delete(chaveRascunho)
    } finally {
      setSalvando(false)
    }
  }

  const capaVisivel = capa !== undefined ? capa : capaInicial
  const progresso = dados.paginas && dados.paginaAtual
    ? Math.min(100, Math.round((Number(dados.paginaAtual) / Number(dados.paginas)) * 100)) : 0

  return (
    <form onSubmit={enviar} className="pb-28">
      {/* ---------- Básico (sempre aberto) ---------- */}
      <div className="space-y-4 px-4 pb-5">
        <div className="flex gap-4">
          <div className="w-28 shrink-0">
            <Capa titulo={{ ...dados, capaUrl: capa === null ? '' : dados.capaUrl, capaReservas: capa === null ? [] : dados.capaReservas }} blob={capaVisivel ?? null} />
            <button type="button" onClick={() => inputGaleria.current.click()}
              className="mt-2 min-h-11 w-full rounded-lg border border-borda text-xs">🖼️ Da galeria</button>
            {(capaVisivel || dados.capaUrl) && capa !== null && (
              <button type="button" onClick={() => { setCapa(null); setDados((d) => ({ ...d, capaUrl: '', capaReservas: [] })) }}
                className="min-h-11 w-full text-xs text-texto-suave">Remover capa</button>
            )}
            <input ref={inputGaleria} type="file" accept="image/*" hidden onChange={escolherDaGaleria} />
          </div>
          <div className="flex-1 space-y-3">
            <Opcoes valor={dados.tipo} aoMudar={muda('tipo')} permiteVazio={false}
              opcoes={[['livro', '📚 Livro'], ['filme', '🎬 Filme']]} />
            <Texto rotulo="Título *" valor={dados.titulo} aoMudar={muda('titulo')} required />
            <Texto rotulo="Ano" valor={dados.ano} aoMudar={muda('ano')} inputMode="numeric" maxLength={4} />
          </div>
        </div>

        <Opcoes rotulo="Status" valor={dados.status} aoMudar={muda('status')} permiteVazio={false}
          opcoes={['quero', 'andamento', 'concluido', 'abandonado'].map((s) => [s, nomeStatus(s, dados.tipo)])} />

        <div>
          <span className="mb-1 block text-sm text-texto-suave">Nota geral</span>
          <Estrelas valor={dados.nota} aoMudar={muda('nota')} />
        </div>

        <button type="button" onClick={() => muda('favorito')(dados.favorito ? 0 : 1)}
          className={`min-h-11 rounded-full border px-4 ${dados.favorito ? 'border-destaque text-destaque' : 'border-borda text-zinc-300'}`}>
          {dados.favorito ? '♥ Favorito' : '♡ Marcar como favorito'}
        </button>
      </div>

      {/* ---------- Seções recolhíveis ---------- */}
      <Secao titulo={ehLivro ? '📖 Dados do livro' : '🎞️ Dados do filme'}>
        {ehLivro ? (
          <>
            <Texto rotulo="Autor(a)" valor={dados.autor} aoMudar={muda('autor')} />
            <div className="grid grid-cols-2 gap-3">
              <Texto rotulo="Nº de páginas" valor={dados.paginas} aoMudar={muda('paginas')} inputMode="numeric" />
              <Texto rotulo="Página atual" valor={dados.paginaAtual} aoMudar={muda('paginaAtual')} inputMode="numeric" />
            </div>
            {progresso > 0 && (
              <div>
                <div className="h-2 overflow-hidden rounded-full bg-cartao">
                  <div className="h-full bg-destaque" style={{ width: `${progresso}%` }} />
                </div>
                <p className="mt-1 text-xs text-texto-suave">{progresso}% lido</p>
              </div>
            )}
            <Opcoes rotulo="Formato" valor={dados.formato} aoMudar={muda('formato')}
              opcoes={[['fisico', 'Físico'], ['ebook', 'E-book'], ['audiobook', 'Audiobook']]} />
          </>
        ) : (
          <>
            <Texto rotulo="Direção" valor={dados.diretor} aoMudar={muda('diretor')} />
            <Texto rotulo="Duração (minutos)" valor={dados.duracao} aoMudar={muda('duracao')} inputMode="numeric" />
            <Opcoes rotulo="Onde assisti" valor={dados.ondeAssisti} aoMudar={muda('ondeAssisti')}
              opcoes={[['cinema', 'Cinema'], ['streaming', 'Streaming'], ['tv', 'TV'], ['outro', 'Outro']]} />
            {dados.ondeAssisti === 'streaming' && (
              <Texto rotulo="Qual plataforma?" valor={dados.plataforma} aoMudar={muda('plataforma')} placeholder="Netflix, Prime Video…" />
            )}
            <Texto rotulo="Com quem assisti" valor={dados.comQuem} aoMudar={muda('comQuem')} />
          </>
        )}
        <Etiquetas rotulo="Gênero(s)" selecionadas={dados.generos} aoMudar={muda('generos')}
          sugestoes={GENEROS_SUGERIDOS[dados.tipo]} placeholder="Outro gênero…" />
        <AreaTexto rotulo="Sinopse" valor={dados.sinopse} aoMudar={muda('sinopse')} linhas={5} />
      </Secao>

      <Secao titulo="📅 Datas e releituras">
        <div className="grid grid-cols-2 gap-3">
          <Texto rotulo="Início" type="date" valor={dados.dataInicio} aoMudar={muda('dataInicio')} />
          <Texto rotulo="Conclusão" type="date" valor={dados.dataConclusao} aoMudar={muda('dataConclusao')} />
        </div>
        <div>
          <span className="mb-1 block text-sm text-texto-suave">{ehLivro ? 'Releituras' : 'Revisões'}</span>
          <div className="flex items-center gap-3">
            <button type="button" className="size-11 rounded-full border border-borda text-xl"
              onClick={() => muda('releituras')(Math.max(0, (dados.releituras || 0) - 1))}>−</button>
            <span className="w-8 text-center text-xl font-bold">{dados.releituras || 0}</span>
            <button type="button" className="size-11 rounded-full border border-borda text-xl"
              onClick={() => muda('releituras')((dados.releituras || 0) + 1)}>+</button>
          </div>
        </div>
      </Secao>

      <Secao titulo="⭐ Notas por critério">
        {[
          ['enredo', 'Enredo'], ['personagens', 'Personagens'], ['ritmo', 'Ritmo'], ['final', 'Final'],
          ehLivro ? ['escrita', 'Escrita'] : ['fotografia', 'Fotografia / Trilha'],
        ].map(([campo, nome]) => (
          <div key={campo} className="flex items-center justify-between gap-2">
            <span className="text-sm">{nome}</span>
            <Estrelas valor={dados.criterios?.[campo] || 0} aoMudar={mudaCriterio(campo)} tamanho="text-2xl" />
          </div>
        ))}
      </Secao>

      <Secao titulo="💬 Minhas impressões">
        <AreaTexto rotulo="O que eu gostei" valor={dados.gostei} aoMudar={muda('gostei')} />
        <AreaTexto rotulo="O que eu não gostei" valor={dados.naoGostei} aoMudar={muda('naoGostei')} />
        <Texto rotulo="Personagem favorito" valor={dados.personagemFavorito} aoMudar={muda('personagemFavorito')} />
        <AreaTexto rotulo={ehLivro ? 'Citação favorita' : 'Fala favorita'} valor={dados.citacao} aoMudar={muda('citacao')} linhas={2} />
        <AreaTexto rotulo="Cena ou momento marcante" valor={dados.cenaMarcante} aoMudar={muda('cenaMarcante')} linhas={2} />
        <Etiquetas rotulo="Sensações" selecionadas={dados.tags} aoMudar={muda('tags')}
          sugestoes={[...TAGS_PADRAO, ...tagsPersonalizadas]} aoCriar={criarTag} placeholder="Criar sensação…" />
        <Opcoes rotulo={ehLivro ? 'Leria de novo?' : 'Assistiria de novo?'} valor={dados.deNovo} aoMudar={muda('deNovo')}
          opcoes={[['sim', 'Sim'], ['talvez', 'Talvez'], ['nao', 'Não']]} />
        <Texto rotulo="Recomendaria para quem?" valor={dados.recomendaria} aoMudar={muda('recomendaria')} />
      </Secao>

      <Secao titulo="🙈 Spoilers">
        <p className="text-xs text-texto-suave">Este texto fica escondido na página do título até você tocar em “mostrar spoiler”.</p>
        <AreaTexto rotulo="Spoilers" valor={dados.spoilers} aoMudar={muda('spoilers')} linhas={4} />
      </Secao>

      {/* ---------- Botões fixos no rodapé ---------- */}
      <div className="pb-seguro fixed inset-x-0 bottom-0 z-40 border-t border-borda bg-fundo/95 backdrop-blur">
        <div className="mx-auto flex max-w-xl gap-3 p-3">
          {aoCancelar && (
            <button type="button" onClick={aoCancelar} className="min-h-12 flex-1 rounded-lg border border-borda">Cancelar</button>
          )}
          <button type="submit" disabled={salvando}
            className="min-h-12 flex-[2] rounded-lg bg-destaque font-bold disabled:opacity-60">
            {salvando ? 'Salvando…' : rotuloSalvar}
          </button>
        </div>
      </div>
    </form>
  )
}
