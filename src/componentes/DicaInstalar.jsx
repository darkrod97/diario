import { useEffect, useState } from 'react'
import { estaInstalado } from '../servicos/armazenamento'

// Dica discreta sugerindo instalar o app na tela inicial.
// O Chrome dispara o evento "beforeinstallprompt" quando o app pode ser instalado.
export default function DicaInstalar() {
  const [eventoInstalar, setEventoInstalar] = useState(null)
  const [visivel, setVisivel] = useState(false)

  useEffect(() => {
    if (estaInstalado() || localStorage.getItem('dica-instalar-fechada')) return
    const aoPoderInstalar = (e) => {
      e.preventDefault() // evita o banner padrão; mostramos o nosso
      setEventoInstalar(e)
      setVisivel(true)
    }
    window.addEventListener('beforeinstallprompt', aoPoderInstalar)
    // Mesmo sem o evento, mostra a dica depois de alguns segundos (com instrução manual)
    const t = setTimeout(() => setVisivel(true), 4000)
    return () => {
      window.removeEventListener('beforeinstallprompt', aoPoderInstalar)
      clearTimeout(t)
    }
  }, [])

  if (!visivel) return null

  const fechar = () => {
    localStorage.setItem('dica-instalar-fechada', '1')
    setVisivel(false)
  }

  const instalar = async () => {
    if (!eventoInstalar) return
    eventoInstalar.prompt()
    await eventoInstalar.userChoice
    fechar()
  }

  return (
    <div className="fixed inset-x-3 bottom-24 z-40 rounded-xl border border-borda bg-grafite/95 p-3 text-sm shadow-xl backdrop-blur">
      <p className="text-zinc-200">
        📲 <strong>Dica:</strong> instale o app na tela inicial para abrir mais rápido e deixar seus dados mais protegidos.
        {!eventoInstalar && (
          <span className="text-texto-suave"> No Chrome, toque em ⋮ → “Adicionar à tela inicial”.</span>
        )}
      </p>
      <div className="mt-2 flex justify-end gap-2">
        <button onClick={fechar} className="min-h-11 px-3 text-texto-suave">Agora não</button>
        {eventoInstalar && (
          <button onClick={instalar} className="min-h-11 rounded-lg bg-destaque px-4 font-semibold">Instalar</button>
        )}
      </div>
    </div>
  )
}
