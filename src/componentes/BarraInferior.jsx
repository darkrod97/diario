import { NavLink } from 'react-router-dom'

// Barra de navegação inferior fixa, com o botão "Adicionar" destacado no centro
const itens = [
  { para: '/', icone: '🏠', rotulo: 'Início' },
  { para: '/buscar', icone: '🔍', rotulo: 'Buscar' },
  { para: '/adicionar', icone: '＋', rotulo: 'Adicionar', central: true },
  { para: '/favoritos', icone: '♥', rotulo: 'Favoritos' },
  { para: '/perfil', icone: '👤', rotulo: 'Perfil' },
]

export default function BarraInferior() {
  return (
    <nav className="pb-seguro fixed inset-x-0 bottom-0 z-30 border-t border-borda bg-fundo/95 backdrop-blur">
      <ul className="mx-auto flex max-w-xl items-end justify-around">
        {itens.map((item) => (
          <li key={item.para} className="flex-1">
            <NavLink
              to={item.para}
              end={item.para === '/'}
              className={({ isActive }) =>
                `flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] ${
                  isActive ? 'text-white' : 'text-texto-suave'
                }`
              }
            >
              {item.central ? (
                <span className="-mt-5 grid size-14 place-items-center rounded-full bg-destaque text-3xl font-light text-white shadow-lg shadow-destaque/40">
                  {item.icone}
                </span>
              ) : (
                <span className="text-xl leading-none">{item.icone}</span>
              )}
              <span>{item.rotulo}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
