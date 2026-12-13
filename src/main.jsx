// Ponto de entrada do app: monta o React dentro da <div id="root">
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'
import { registerSW } from 'virtual:pwa-register'

// Atualização automática do app: quando uma versão nova é publicada, o app
// baixa em segundo plano e se recarrega sozinho (sem ficar preso na versão antiga).
registerSW({
  immediate: true,
  onRegisteredSW(_url, registro) {
    if (!registro) return
    // Procura versão nova ao voltar para o app e a cada hora
    const verificar = () => navigator.onLine && registro.update().catch(() => {})
    document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && verificar())
    setInterval(verificar, 60 * 60 * 1000)
  },
})

// Usamos HashRouter (endereços com #/) porque o GitHub Pages não sabe
// lidar com rotas de apps de página única. Assim nunca dá erro 404.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
