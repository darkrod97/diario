import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, avisarMudanca } from '../db/banco'
import { alternarFavorito, nomeStatus, excluirTitulo } from '../db/titulos'
import Capa from '../componentes/Capa'
import Estrelas from '../componentes/Estrelas'
import { data, numero } from '../utils/formatos'
import AdicionarALista from '../componentes/AdicionarALista'

const FORMATOS = { fisico: 'Físico', ebook: 'E-book', audiobook: 'Audiobook' }
const ONDE = { cinema: 'Cinema', streaming: 'Streaming', tv: 'TV', outro: 'Outro' }
const DE_NOVO = { sim: 'Sim', nao: 'Não', talvez: 'Talvez' }

// Página de detalhes de um título
export default function Detalhes() {
  const { id } = useParams()
  const navegar = useNavigate()
  const t = useLiveQuery(() => db.titulos.get(Number(id)).then((x) => x || null), [id])
  const [spoilerVisivel, setSpoilerVisivel] = useState(false)
  const [sinopseAberta, setSinopseAberta] = useState(false)
  const [listasAbertas, setListasAbertas] = useState(false)

  if (t === undefined) return null
  if (t === null) return <p className="p-6">Título não encontrado. <Link to="/" className="text-destaque">Voltar</Link></p>

  const ehLivro = t.tipo === 'livro'
  const progresso = ehLivro && t.paginas > 0 ? Math.min(100, Math.round((Number(t.paginaAtual || 0) / Number(t.paginas)) * 100)) : 0
  const criterios = [
    ['enredo', 'Enredo'], ['personagens', 'Personagens'], ['ritmo', 'Ritmo'], ['final', 'Final'],
    ehLivro ? ['escrita', 'Escrita'] : ['fotografia', 'Fotografia / Trilha'],
  ].filter(([c]) => t.criterios?.[c] > 0)

  const atualizarPagina = async () => {
    const valor = prompt(`Em que página você está? (de ${t.paginas || '?'})`, t.paginaAtual || '')
    if (valor === null) return
    const pagina = Math.max(0, parseInt(valor, 10) || 0)
    const mudancas = { paginaAtual: pagina, atualizadoEm: new Date().toISOString() }
    if (t.status === 'quero' && pagina > 0) mudancas.status = 'andamento'
    if (t.paginas && pagina >= Number(t.paginas) && confirm('Chegou ao fim! Marcar como concluído?')) {
      mudancas.status = 'concluido'
      mudancas.dataConclusao = new Date().toISOString().slice(0, 10)
    }
    await db.titulos.update(t.id, mudancas)
    avisarMudanca()
  }

  const excluir = async () => {
    if (!confirm(`Excluir “${t.titulo}” do diário? Isso não pode ser desfeito.`)) return
    await excluirTitulo(t.id)
    navegar('/', { replace: true })
  }

  return (
    <div className="pb-10">
      {/* ---------- Topo com a capa ---------- */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 scale-125 opacity-40 blur-2xl"><Capa titulo={t} arredondada={false} /></div>
        <div className="absolute inset-0 bg-gradient-to-b from-fundo/30 via-fundo/70 to-fundo" />
        <div className="pt-seguro relative flex h-14 items-center justify-between px-2">
          <button onClick={() => navegar(-1)} aria-label="Voltar" className="grid size-11 place-items-center rounded-full bg-black/40 text-2xl">‹</button>
          <div className="flex gap-2">
            <button onClick={() => alternarFavorito(t.id)} aria-label="Favorito"
              className={`grid size-11 place-items-center rounded-full bg-black/40 text-xl ${t.favorito ? 'text-destaque' : ''}`}>
              {t.favorito ? '♥' : '♡'}
            </button>
            <Link to={`/editar/${t.id}`} aria-label="Editar" className="grid size-11 place-items-center rounded-full bg-black/40 text-lg">✏️</Link>
          </div>
        </div>
        <div className="relative flex flex-col items-center px-6 pb-4 text-center">
          <Capa titulo={t} className="w-44 shadow-2xl shadow-black/70" />
          <h1 className="mt-4 text-2xl font-black leading-tight">{t.titulo}</h1>
          <p className="mt-1 text-sm text-texto-suave">
            {[t.ano, ehLivro ? t.autor : t.diretor, ehLivro && t.paginas ? `${t.paginas} págs.` : '',
              !ehLivro && t.duracao ? `${Math.floor(t.duracao / 60)}h${String(t.duracao % 60).padStart(2, '0')}` : '']
              .filter(Boolean).join(' · ')}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2 text-xs">
            <span className="rounded-full bg-destaque px-3 py-1 font-semibold">{nomeStatus(t.status, t.tipo)}</span>
            {(t.generos || []).map((g) => <span key={g} className="rounded-full border border-borda px-3 py-1">{g}</span>)}
          </div>
          {t.nota > 0 && <div className="mt-3"><Estrelas valor={t.nota} somenteLeitura /></div>}
        </div>
      </div>

      <div className="space-y-6 px-4">
        {/* ---------- Progresso de leitura ---------- */}
        {ehLivro && t.status !== 'concluido' && (
          <button onClick={atualizarPagina} className="block w-full rounded-xl bg-grafite p-4 text-left">
            <div className="flex justify-between text-sm">
              <span>📖 Página {t.paginaAtual || 0}{t.paginas ? ` de ${t.paginas}` : ''}</span>
              <span className="text-texto-suave">{progresso}% · tocar para atualizar</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-cartao">
              <div className="h-full bg-destaque" style={{ width: `${progresso}%` }} />
            </div>
          </button>
        )}

        {t.sinopse && (
          <Bloco titulo="Sinopse">
            <p className={`whitespace-pre-line text-zinc-300 ${sinopseAberta ? '' : 'line-clamp-4'}`}>{t.sinopse}</p>
            {t.sinopse.length > 220 && (
              <button onClick={() => setSinopseAberta(!sinopseAberta)} className="min-h-11 text-sm text-destaque">
                {sinopseAberta ? 'Mostrar menos' : 'Mostrar mais'}
              </button>
            )}
          </Bloco>
        )}

        {criterios.length > 0 && (
          <Bloco titulo="Notas por critério">
            {criterios.map(([c, nome]) => (
              <div key={c} className="flex items-center justify-between py-1">
                <span className="text-sm text-zinc-300">{nome}</span>
                <Estrelas valor={t.criterios[c]} somenteLeitura tamanho="text-lg" />
              </div>
            ))}
          </Bloco>
        )}

        {t.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {t.tags.map((tag) => <span key={tag} className="rounded-full bg-destaque/15 px-3 py-1 text-sm text-red-200">{tag}</span>)}
          </div>
        )}

        <Campo titulo="👍 O que eu gostei" texto={t.gostei} />
        <Campo titulo="👎 O que eu não gostei" texto={t.naoGostei} />
        <Campo titulo="💛 Personagem favorito" texto={t.personagemFavorito} />
        {t.citacao && (
          <Bloco titulo={ehLivro ? 'Citação favorita' : 'Fala favorita'}>
            <blockquote className="border-l-4 border-destaque pl-3 text-lg italic text-zinc-200">“{t.citacao}”</blockquote>
          </Bloco>
        )}
        <Campo titulo="🎬 Cena ou momento marcante" texto={t.cenaMarcante} />

        {t.spoilers && (
          <Bloco titulo="⚠️ Spoilers">
            {spoilerVisivel ? (
              <p className="whitespace-pre-line text-zinc-300">{t.spoilers}</p>
            ) : (
              <button onClick={() => setSpoilerVisivel(true)}
                className="min-h-12 w-full rounded-lg border border-dashed border-destaque/60 text-destaque">
                Mostrar spoiler
              </button>
            )}
          </Bloco>
        )}

        {/* ---------- Ficha técnica ---------- */}
        <Bloco titulo="Informações">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <Info nome="Início" valor={data(t.dataInicio)} />
            <Info nome="Conclusão" valor={data(t.dataConclusao)} />
            <Info nome={ehLivro ? 'Releituras' : 'Revisões'} valor={t.releituras ? numero(t.releituras) : ''} />
            <Info nome={ehLivro ? 'Leria de novo?' : 'Assistiria de novo?'} valor={DE_NOVO[t.deNovo]} />
            <Info nome="Recomendaria para" valor={t.recomendaria} />
            {ehLivro ? (
              <Info nome="Formato" valor={FORMATOS[t.formato]} />
            ) : (
              <>
                <Info nome="Onde assisti" valor={[ONDE[t.ondeAssisti], t.plataforma].filter(Boolean).join(' · ')} />
                <Info nome="Com quem" valor={t.comQuem} />
              </>
            )}
          </dl>
        </Bloco>

        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => setListasAbertas(true)} className="min-h-12 rounded-lg border border-borda">📋 Adicionar à lista</button>
          <Link to={`/editar/${t.id}`} className="grid min-h-12 place-items-center rounded-lg bg-white font-semibold text-black">✏️ Editar</Link>
        </div>
        <button onClick={excluir} className="min-h-12 w-full text-sm text-destaque">Excluir do diário</button>
      </div>

      {listasAbertas && <AdicionarALista tituloId={t.id} aoFechar={() => setListasAbertas(false)} />}
    </div>
  )
}

function Bloco({ titulo, children }) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-texto-suave">{titulo}</h2>
      {children}
    </section>
  )
}

function Campo({ titulo, texto }) {
  if (!texto) return null
  return <Bloco titulo={titulo}><p className="whitespace-pre-line text-zinc-200">{texto}</p></Bloco>
}

function Info({ nome, valor }) {
  if (!valor) return null
  return (
    <div>
      <dt className="text-texto-suave">{nome}</dt>
      <dd className="text-zinc-100">{valor}</dd>
    </div>
  )
}
