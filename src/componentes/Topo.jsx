import { useNavigate } from 'react-router-dom'

// Barra de topo simples com botão "voltar" (usada nas telas internas)
export default function Topo({ titulo, aoVoltar, direita }) {
  const navegar = useNavigate()
  const voltar = aoVoltar || (() => (window.history.length > 1 ? navegar(-1) : navegar('/')))
  return (
    <header className="pt-seguro sticky top-0 z-30 flex h-14 items-center gap-1 bg-fundo/95 px-2 backdrop-blur">
      <button onClick={voltar} aria-label="Voltar" className="grid size-11 place-items-center rounded-full text-2xl active:bg-white/10">‹</button>
      <h1 className="flex-1 truncate text-lg font-bold">{titulo}</h1>
      {direita}
    </header>
  )
}
