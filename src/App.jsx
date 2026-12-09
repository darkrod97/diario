import { useEffect, useState } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import BarraInferior from './componentes/BarraInferior'
import MenuLateral from './componentes/MenuLateral'
import DicaInstalar from './componentes/DicaInstalar'
import { AvisoBackup } from './componentes/StatusBackup'
import TelaBloqueio from './seguranca/TelaBloqueio'
import Inicio from './paginas/Inicio'
import Buscar from './paginas/Buscar'
import Adicionar from './paginas/Adicionar'
import Editar from './paginas/Editar'
import Detalhes from './paginas/Detalhes'
import Favoritos from './paginas/Favoritos'
import Perfil from './paginas/Perfil'
import Colecao from './paginas/Colecao'
import { Listas, ListaDetalhe } from './paginas/Listas'
import Meta from './paginas/Meta'
import Estatisticas from './paginas/Estatisticas'
import Backup from './paginas/Backup'
import Configuracoes from './paginas/Configuracoes'
import EmBreve from './paginas/EmBreve'
import { pedirArmazenamentoPersistente } from './servicos/armazenamento'
import { iniciarBackupAutomatico } from './servicos/backupAuto'
import { lojaBloqueio, iniciarBloqueioAutomatico } from './seguranca/bloqueio'
import { temPin } from './seguranca/pin'
import { useLoja } from './utils/loja'

// Coisas que rodam uma vez só, quando o app abre
let iniciado = false
function iniciarApp() {
  if (iniciado) return
  iniciado = true
  pedirArmazenamentoPersistente() // pede ao Chrome para não apagar os dados
  iniciarBloqueioAutomatico() // bloqueia após um tempo em segundo plano
  iniciarBackupAutomatico() // backup no Google Drive a cada alteração
  // Primeira vez (sem PIN) → criar PIN; senão → pedir o PIN
  temPin().then((tem) => lojaBloqueio.definir({ estado: tem ? 'bloqueado' : 'criar' }))
}

export default function App() {
  const [menuAberto, setMenuAberto] = useState(false)
  const { pathname } = useLocation()
  const { estado } = useLoja(lojaBloqueio)

  useEffect(iniciarApp, [])
  useEffect(() => { window.scrollTo(0, 0) }, [pathname]) // cada tela começa do topo

  // Enquanto bloqueado, nada do diário é mostrado
  if (estado === 'carregando') return null
  if (estado !== 'liberado') return <TelaBloqueio />

  // Nas telas de formulário a barra inferior some (o formulário tem botões próprios no rodapé)
  const telaFormulario = pathname.startsWith('/adicionar') || pathname.startsWith('/editar')
  const abrirMenu = () => setMenuAberto(true)

  return (
    <div className="mx-auto min-h-dvh max-w-xl pb-24">
      <Routes>
        <Route path="/" element={<Inicio aoAbrirMenu={abrirMenu} />} />
        <Route path="/buscar" element={<Buscar />} />
        <Route path="/adicionar" element={<Adicionar />} />
        <Route path="/editar/:id" element={<Editar />} />
        <Route path="/titulo/:id" element={<Detalhes />} />
        <Route path="/favoritos" element={<Favoritos />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/colecao/:status" element={<Colecao />} />
        <Route path="/listas" element={<Listas />} />
        <Route path="/listas/:id" element={<ListaDetalhe />} />
        <Route path="/meta" element={<Meta />} />
        <Route path="/estatisticas" element={<Estatisticas />} />
        <Route path="/backup" element={<Backup />} />
        <Route path="/configuracoes" element={<Configuracoes />} />
        <Route path="*" element={<EmBreve titulo="Página não encontrada" />} />
      </Routes>
      {!telaFormulario && <DicaInstalar />}
      {!telaFormulario && <BarraInferior />}
      <MenuLateral aberto={menuAberto} aoFechar={() => setMenuAberto(false)} />
      <AvisoBackup />
    </div>
  )
}
