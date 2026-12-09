import { useEffect, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import BarraInferior from './componentes/BarraInferior'
import DicaInstalar from './componentes/DicaInstalar'
import Inicio from './paginas/Inicio'
import EmBreve from './paginas/EmBreve'
import Adicionar from './paginas/Adicionar'
import Editar from './paginas/Editar'
import { pedirArmazenamentoPersistente } from './servicos/armazenamento'

export default function App() {
  const [menuAberto, setMenuAberto] = useState(false)
  const { pathname } = useLocation()
  // Nas telas de formulário a barra inferior some (o formulário tem botões próprios no rodapé)
  const telaFormulario = pathname.startsWith('/adicionar') || pathname.startsWith('/editar')

  // Ao abrir o app, pede armazenamento persistente para o Chrome não apagar os dados
  useEffect(() => {
    pedirArmazenamentoPersistente()
  }, [])

  return (
    <div className="mx-auto min-h-dvh max-w-xl pb-24">
      <Routes>
        <Route path="/" element={<Inicio aoAbrirMenu={() => setMenuAberto(true)} />} />
        <Route path="/buscar" element={<EmBreve titulo="Buscar" etapa="E" />} />
        <Route path="/adicionar" element={<Adicionar />} />
        <Route path="/editar/:id" element={<Editar />} />
        <Route path="/favoritos" element={<EmBreve titulo="Favoritos" etapa="E" />} />
        <Route path="/perfil" element={<EmBreve titulo="Perfil" etapa="F" />} />
        <Route path="*" element={<EmBreve titulo="Página não encontrada" etapa="—" />} />
      </Routes>
      {!telaFormulario && <DicaInstalar />}
      {!telaFormulario && <BarraInferior />}
      {/* O menu lateral (gaveta) chega na etapa E; menuAberto já está pronto para ele */}
      {menuAberto && (
        <div className="fixed inset-0 z-50 bg-black/60" onClick={() => setMenuAberto(false)}>
          <div className="h-full w-72 bg-grafite p-6 text-texto-suave">Menu lateral — etapa E</div>
        </div>
      )}
    </div>
  )
}
