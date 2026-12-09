import { Link } from 'react-router-dom'

// Página para endereços que não existem
export default function EmBreve({ titulo }) {
  return (
    <div className="px-4 pt-10 text-center">
      <h2 className="text-2xl font-bold">{titulo}</h2>
      <Link to="/" className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-destaque px-4 font-semibold">Ir para o início</Link>
    </div>
  )
}
