// Ponto de entrada do app: monta o React dentro da <div id="root">
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'

// Usamos HashRouter (endereços com #/) porque o GitHub Pages não sabe
// lidar com rotas de apps de página única. Assim nunca dá erro 404.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </StrictMode>,
)
