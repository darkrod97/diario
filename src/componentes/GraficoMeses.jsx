import { useState } from 'react'
import { MESES } from '../utils/formatos'

// Gráfico de barras: títulos concluídos por mês.
// Uma série só (sem legenda). Toque numa barra para ver o valor; há também a visão em tabela.
export default function GraficoMeses({ valores, titulo }) {
  const [selecionado, setSelecionado] = useState(null)
  const [tabela, setTabela] = useState(false)
  const maximo = Math.max(1, ...valores)
  const melhorMes = valores.indexOf(Math.max(...valores))
  const total = valores.reduce((a, b) => a + b, 0)

  // Marcas das linhas de grade (0, metade, máximo) em números inteiros
  const linhas = [...new Set([0, Math.round(maximo / 2), maximo])]

  return (
    <section className="rounded-xl bg-grafite p-4">
      <div className="flex items-baseline justify-between">
        <h2 className="font-bold">{titulo}</h2>
        <button onClick={() => setTabela(!tabela)} className="min-h-11 pl-3 text-sm text-texto-suave">
          {tabela ? '📊 Gráfico' : '📋 Tabela'}
        </button>
      </div>

      {tabela ? (
        <table className="mt-2 w-full text-sm">
          <thead><tr className="text-left text-texto-suave"><th className="py-1 font-normal">Mês</th><th className="py-1 text-right font-normal">Concluídos</th></tr></thead>
          <tbody>
            {valores.map((v, i) => (
              <tr key={i} className="border-t border-borda"><td className="py-1.5 capitalize">{MESES[i]}</td><td className="py-1.5 text-right tabular-nums">{v}</td></tr>
            ))}
            <tr className="border-t border-borda font-bold"><td className="py-1.5">Total</td><td className="py-1.5 text-right tabular-nums">{total}</td></tr>
          </tbody>
        </table>
      ) : (
        <div className="relative mt-3">
          {/* Dica do valor ao tocar numa barra */}
          <p className="mb-4 h-5 text-sm text-zinc-200" aria-live="polite">
            {selecionado !== null
              ? <><span className="capitalize">{MESES[selecionado]}</span>: <strong>{valores[selecionado]}</strong> concluído(s)</>
              : <span className="text-texto-suave">Toque numa barra para ver o valor</span>}
          </p>
          <div className="relative h-40">
            {/* linhas de grade discretas */}
            {linhas.map((l) => (
              <div key={l} className="absolute inset-x-0 flex items-center gap-1" style={{ bottom: `${(l / maximo) * 100}%` }}>
                <span className="w-5 -translate-y-px text-right text-[10px] leading-none text-zinc-500 tabular-nums">{l}</span>
                <div className={`h-px flex-1 ${l === 0 ? 'bg-zinc-600' : 'bg-zinc-800'}`} />
              </div>
            ))}
            <div className="absolute inset-y-0 left-6 right-0 flex items-end gap-[2px]">
              {valores.map((v, i) => (
                // área de toque = coluna inteira (maior que a barra)
                <button key={i} onClick={() => setSelecionado(selecionado === i ? null : i)}
                  aria-label={`${MESES[i]}: ${v}`}
                  className="relative flex h-full flex-1 items-end justify-center">
                  {i === melhorMes && v > 0 && selecionado === null && (
                    <span className="absolute text-[10px] font-semibold text-zinc-200" style={{ bottom: `calc(${(v / maximo) * 100}% + 2px)` }}>{v}</span>
                  )}
                  <span className={`block w-3/5 max-w-4 rounded-t-[4px] transition-opacity ${
                      selecionado !== null && selecionado !== i ? 'bg-destaque/40' : 'bg-destaque'}`}
                    style={{ height: v ? `${(v / maximo) * 100}%` : 0 }} />
                </button>
              ))}
            </div>
          </div>
          <div className="ml-6 mt-1 flex gap-[2px]">
            {MESES.map((m) => <span key={m} className="flex-1 text-center text-[10px] text-zinc-500">{m[0].toUpperCase()}</span>)}
          </div>
        </div>
      )}
    </section>
  )
}
