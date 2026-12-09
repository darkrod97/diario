import { useState } from 'react'
import { estiloCampo } from './Campos'

// Seleção de várias etiquetas (tags de sensação, gêneros), com opção de criar novas.
export default function Etiquetas({ rotulo, selecionadas = [], sugestoes = [], aoMudar, aoCriar, placeholder = 'Nova…' }) {
  const [nova, setNova] = useState('')
  const todas = [...new Set([...sugestoes, ...selecionadas])]

  const alternar = (t) =>
    aoMudar(selecionadas.includes(t) ? selecionadas.filter((x) => x !== t) : [...selecionadas, t])

  const criar = () => {
    const t = nova.trim()
    if (!t) return
    if (!selecionadas.includes(t)) aoMudar([...selecionadas, t])
    aoCriar?.(t)
    setNova('')
  }

  return (
    <div>
      {rotulo && <span className="mb-1 block text-sm text-texto-suave">{rotulo}</span>}
      <div className="flex flex-wrap gap-2">
        {todas.map((t) => (
          <button key={t} type="button" onClick={() => alternar(t)}
            className={`min-h-11 rounded-full border px-3 text-sm ${
              selecionadas.includes(t) ? 'border-destaque bg-destaque/20 text-white' : 'border-borda text-zinc-400'
            }`}>
            {selecionadas.includes(t) ? '✓ ' : ''}{t}
          </button>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        <input className={estiloCampo} value={nova} placeholder={placeholder}
          onChange={(e) => setNova(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), criar())} />
        <button type="button" onClick={criar} className="min-h-11 rounded-lg border border-borda px-4">＋</button>
      </div>
    </div>
  )
}
