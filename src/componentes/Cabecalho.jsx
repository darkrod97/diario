import { IconeBackup } from './StatusBackup'

// Topo do app: botão do menu (☰), logo, ícone de backup pendente e abas Livros / Filmes
export default function Cabecalho({ aba, setAba, aoAbrirMenu }) {
  return (
    <header className="pt-seguro sticky top-0 z-30 bg-gradient-to-b from-fundo via-fundo/95 to-fundo/0">
      <div className="flex h-14 items-center gap-2 px-2">
        <button aria-label="Abrir menu" onClick={aoAbrirMenu} className="grid size-11 place-items-center rounded-full text-2xl active:bg-white/10">
          ☰
        </button>
        <h1 className="text-xl font-black tracking-tight">
          <span className="text-destaque">MEU</span>DIÁRIO
        </h1>
        <div className="ml-auto"><IconeBackup /></div>
      </div>
      {setAba && (
        <nav className="flex gap-2 px-4 pb-2">
          {[['livros', '📚 Livros'], ['filmes', '🎬 Filmes']].map(([valor, rotulo]) => (
            <button
              key={valor}
              onClick={() => setAba(valor)}
              className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition ${
                aba === valor ? 'border-white bg-white text-black' : 'border-borda text-zinc-300'
              }`}
            >
              {rotulo}
            </button>
          ))}
        </nav>
      )}
    </header>
  )
}
