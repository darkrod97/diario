import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/banco'
import Cabecalho from '../componentes/Cabecalho'
import Capa from '../componentes/Capa'
import Fileira from '../componentes/Fileira'
import Estrelas from '../componentes/Estrelas'
import { useAbaAtual } from '../utils/aba'

// Tela inicial estilo Netflix: banner de destaque + fileiras horizontais
export default function Inicio({ aoAbrirMenu }) {
  const [aba, setAba] = useAbaAtual()
  const tipo = aba === 'livros' ? 'livro' : 'filme'
  const ehLivro = tipo === 'livro'
  const titulos = useLiveQuery(() => db.titulos.where('tipo').equals(tipo).toArray(), [tipo])

  // Deslizar o dedo para o lado troca entre Livros e Filmes
  const toque = useRef(null)
  const inicioToque = (e) => {
    // não troca de aba se o dedo começou numa fileira (ela rola para o lado)
    if (e.target.closest('.fileira')) return (toque.current = null)
    toque.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }
  const fimToque = (e) => {
    if (!toque.current) return
    const dx = e.changedTouches[0].clientX - toque.current.x
    const dy = e.changedTouches[0].clientY - toque.current.y
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) setAba(dx < 0 ? 'filmes' : 'livros')
    toque.current = null
  }

  if (!titulos) return <Cabecalho aba={aba} setAba={setAba} aoAbrirMenu={aoAbrirMenu} />

  // ---- Monta as fileiras ----
  const porData = (campo) => (a, b) => (b[campo] || '').localeCompare(a[campo] || '')
  const concluidos = titulos.filter((t) => t.status === 'concluido').sort(porData('dataConclusao'))
  const favoritos = titulos.filter((t) => t.favorito).sort(porData('atualizadoEm'))
  const andamento = titulos.filter((t) => t.status === 'andamento').sort(porData('atualizadoEm'))
  const quero = titulos.filter((t) => t.status === 'quero').sort(porData('criadoEm'))
  const nota5 = titulos.filter((t) => t.nota === 5).sort(porData('dataConclusao'))
  const generos = {}
  titulos.forEach((t) => (t.generos || []).forEach((g) => (generos[g] ||= []).push(t)))
  const fileirasGenero = Object.entries(generos)
    .filter(([, lista]) => lista.length >= 2)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 8)

  // Destaque: último concluído; se não houver, último favorito; senão o mais recente
  const destaque = concluidos[0] || favoritos[0] || [...titulos].sort(porData('atualizadoEm'))[0]

  return (
    <div onTouchStart={inicioToque} onTouchEnd={fimToque} className="min-h-[80dvh]">
      <Cabecalho aba={aba} setAba={setAba} aoAbrirMenu={aoAbrirMenu} />

      {destaque ? (
        <Destaque titulo={destaque} />
      ) : (
        <section className="mx-4 mt-2 rounded-2xl border border-borda bg-gradient-to-br from-destaque-escuro/60 via-grafite to-fundo p-6">
          <h2 className="text-2xl font-black">Seu diário de {ehLivro ? 'livros' : 'filmes'} está vazio</h2>
          <p className="mt-2 text-zinc-300">Tudo fica guardado só neste celular.</p>
          <Link to={`/adicionar?tipo=${tipo}`} className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-destaque px-4 font-semibold">
            ＋ Adicionar {ehLivro ? 'livro' : 'filme'}
          </Link>
        </section>
      )}

      <Fileira titulo={ehLivro ? 'Lendo agora' : 'Assistindo agora'} itens={andamento} />
      <Fileira titulo="Favoritos" itens={favoritos} verTudo="/favoritos" />
      <Fileira titulo="Nota 5 ★" itens={nota5} />
      <Fileira titulo="Concluídos recentemente" itens={concluidos.slice(0, 20)} />
      <Fileira titulo={ehLivro ? 'Quero ler' : 'Quero assistir'} itens={quero} verTudo={`/colecao/quero?tipo=${tipo}`} />
      {fileirasGenero.map(([g, lista]) => <Fileira key={g} titulo={g} itens={lista} />)}
    </div>
  )
}

// Banner grande com a capa do título em destaque
function Destaque({ titulo }) {
  return (
    <Link to={`/titulo/${titulo.id}`} className="relative mx-4 mt-1 block overflow-hidden rounded-2xl border border-borda">
      {/* fundo: a própria capa, ampliada e desfocada */}
      <div className="absolute inset-0 scale-125 opacity-50 blur-2xl">
        <Capa titulo={titulo} arredondada={false} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-fundo via-fundo/40 to-transparent" />
      <div className="relative flex flex-col items-center px-6 pb-5 pt-6 text-center">
        <Capa titulo={titulo} className="w-44 shadow-2xl shadow-black/70" />
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-destaque">
          {titulo.status === 'concluido' ? 'Último concluído' : titulo.favorito ? 'Favorito' : 'Destaque'}
        </p>
        <h2 className="mt-1 line-clamp-2 text-2xl font-black leading-tight">{titulo.titulo}</h2>
        <p className="text-sm text-texto-suave">{[titulo.ano, titulo.autor || titulo.diretor].filter(Boolean).join(' · ')}</p>
        {titulo.nota > 0 && <div className="mt-2"><Estrelas valor={titulo.nota} somenteLeitura tamanho="text-xl" /></div>}
        <span className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-white px-6 font-bold text-black">ⓘ Ver detalhes</span>
      </div>
    </Link>
  )
}
