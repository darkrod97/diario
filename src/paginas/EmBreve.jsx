// Página provisória para telas que serão construídas nas próximas etapas
export default function EmBreve({ titulo, etapa }) {
  return (
    <div className="px-4 pt-6">
      <h2 className="text-2xl font-bold">{titulo}</h2>
      <p className="mt-2 text-texto-suave">Em construção — chega na etapa {etapa}.</p>
    </div>
  )
}
