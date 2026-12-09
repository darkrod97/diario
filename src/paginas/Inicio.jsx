import { useState } from 'react'
import Cabecalho from '../componentes/Cabecalho'

// Tela inicial (versão provisória da etapa A). O visual Netflix completo vem na etapa C.
export default function Inicio({ aoAbrirMenu }) {
  const [aba, setAba] = useState('livros')
  const ehLivro = aba === 'livros'

  return (
    <>
      <Cabecalho aba={aba} setAba={setAba} aoAbrirMenu={aoAbrirMenu} />
      <section className="relative mx-4 mt-2 overflow-hidden rounded-2xl border border-borda bg-gradient-to-br from-destaque-escuro/60 via-grafite to-fundo p-6">
        <p className="text-sm uppercase tracking-widest text-texto-suave">Bem-vindo(a)</p>
        <h2 className="mt-1 text-3xl font-black leading-tight">
          Seu diário de {ehLivro ? 'livros' : 'filmes'}
        </h2>
        <p className="mt-3 text-zinc-300">
          Tudo fica guardado só neste celular. Toque em <strong className="text-destaque">＋</strong> para adicionar
          seu primeiro {ehLivro ? 'livro' : 'filme'}.
        </p>
      </section>
      <p className="mt-6 px-4 text-xs text-texto-suave">Versão de teste · etapa A (estrutura e publicação)</p>
    </>
  )
}
