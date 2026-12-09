import { useState } from 'react'

// Seção recolhível do formulário (toque no título para abrir/fechar)
export default function Secao({ titulo, children, abertaInicial = false }) {
  const [aberta, setAberta] = useState(abertaInicial)
  return (
    <section className="border-b border-borda">
      <button type="button" onClick={() => setAberta(!aberta)}
        className="flex min-h-14 w-full items-center justify-between px-4 text-left font-semibold">
        {titulo}
        <span className={`text-texto-suave transition-transform ${aberta ? 'rotate-180' : ''}`}>⌄</span>
      </button>
      {aberta && <div className="space-y-4 px-4 pb-5">{children}</div>}
    </section>
  )
}
