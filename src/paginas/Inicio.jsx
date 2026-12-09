import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/banco'
import { nomeStatus } from '../db/titulos'
import Cabecalho from '../componentes/Cabecalho'
import Capa from '../componentes/Capa'

// Tela inicial — versão simples da etapa B (grade com tudo que foi salvo).
// O visual Netflix completo (banner + fileiras) chega na etapa C.
export default function Inicio({ aoAbrirMenu }) {
  const [aba, setAba] = useState('livros')
  const tipo = aba === 'livros' ? 'livro' : 'filme'
  const titulos = useLiveQuery(
    () => db.titulos.where('tipo').equals(tipo).reverse().sortBy('atualizadoEm'),
    [tipo],
  )

  return (
    <>
      <Cabecalho aba={aba} setAba={setAba} aoAbrirMenu={aoAbrirMenu} />
      {titulos && titulos.length === 0 && (
        <section className="mx-4 mt-2 rounded-2xl border border-borda bg-gradient-to-br from-destaque-escuro/60 via-grafite to-fundo p-6">
          <h2 className="text-2xl font-black">Nenhum {tipo} ainda</h2>
          <p className="mt-2 text-zinc-300">Tudo fica guardado só neste celular.</p>
          <Link to={`/adicionar?tipo=${tipo}`} className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-destaque px-4 font-semibold">
            ＋ Adicionar {tipo}
          </Link>
        </section>
      )}
      <div className="grid grid-cols-3 gap-3 px-4 pt-2">
        {titulos?.map((t) => (
          <Link key={t.id} to={`/editar/${t.id}`} className="block">
            <Capa titulo={t} />
            <p className="mt-1 line-clamp-1 text-xs font-semibold">{t.favorito ? '♥ ' : ''}{t.titulo}</p>
            <p className="text-[11px] text-texto-suave">{nomeStatus(t.status, t.tipo)}{t.nota ? ` · ${t.nota.toLocaleString('pt-BR')}★` : ''}</p>
          </Link>
        ))}
      </div>
    </>
  )
}
