// Nota de 0 a 5 com meia estrela.
// Cada estrela tem duas metades tocáveis: a esquerda vale x,5 e a direita vale x+1.
// Tocar de novo na nota atual zera.
export default function Estrelas({ valor = 0, aoMudar, tamanho = 'text-3xl', somenteLeitura = false }) {
  const definir = (n) => aoMudar?.(n === valor ? 0 : n)

  return (
    <div className={`flex items-center ${tamanho}`} role={somenteLeitura ? 'img' : 'group'} aria-label={`Nota ${valor} de 5`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const preenchimento = valor >= i ? 100 : valor >= i - 0.5 ? 50 : 0
        return (
          <span key={i} className="relative inline-block leading-none">
            {/* estrela vazia por baixo */}
            <span className="text-zinc-600">★</span>
            {/* estrela vermelha por cima, cortada na porcentagem */}
            <span className="absolute inset-0 overflow-hidden text-destaque" style={{ width: `${preenchimento}%` }}>
              ★
            </span>
            {!somenteLeitura && (
              <>
                <button type="button" aria-label={`${i - 0.5} estrelas`} onClick={() => definir(i - 0.5)}
                  className="absolute inset-y-[-8px] left-0 w-1/2" />
                <button type="button" aria-label={`${i} estrelas`} onClick={() => definir(i)}
                  className="absolute inset-y-[-8px] right-0 w-1/2" />
              </>
            )}
          </span>
        )
      })}
      {!somenteLeitura && (
        <span className="ml-3 min-w-8 text-base font-semibold text-texto-suave">{valor ? valor.toLocaleString('pt-BR') : '—'}</span>
      )}
    </div>
  )
}
