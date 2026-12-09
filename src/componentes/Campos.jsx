// Campos de formulário reutilizáveis, já no estilo do app
const base = 'w-full rounded-lg border border-borda bg-cartao px-3 py-3 text-base text-white placeholder:text-zinc-500 focus:border-destaque focus:outline-none'

export function Rotulo({ texto, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm text-texto-suave">{texto}</span>
      {children}
    </label>
  )
}

export function Texto({ rotulo, valor, aoMudar, ...resto }) {
  return (
    <Rotulo texto={rotulo}>
      <input className={base} value={valor ?? ''} onChange={(e) => aoMudar(e.target.value)} {...resto} />
    </Rotulo>
  )
}

export function AreaTexto({ rotulo, valor, aoMudar, linhas = 3, ...resto }) {
  return (
    <Rotulo texto={rotulo}>
      <textarea className={base} rows={linhas} value={valor ?? ''} onChange={(e) => aoMudar(e.target.value)} {...resto} />
    </Rotulo>
  )
}

// Grupo de botões em que só um fica selecionado (ex.: status, formato)
export function Opcoes({ rotulo, valor, aoMudar, opcoes, permiteVazio = true }) {
  return (
    <div>
      {rotulo && <span className="mb-1 block text-sm text-texto-suave">{rotulo}</span>}
      <div className="flex flex-wrap gap-2">
        {opcoes.map(([v, texto]) => (
          <button key={v} type="button"
            onClick={() => aoMudar(valor === v && permiteVazio ? '' : v)}
            className={`min-h-11 rounded-full border px-4 text-sm ${
              valor === v ? 'border-destaque bg-destaque font-semibold text-white' : 'border-borda text-zinc-300'
            }`}>
            {texto}
          </button>
        ))}
      </div>
    </div>
  )
}

export const estiloCampo = base
