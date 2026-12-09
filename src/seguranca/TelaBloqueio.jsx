import { useEffect, useRef, useState } from 'react'
import { useLoja } from '../utils/loja'
import { lojaBloqueio, liberar } from './bloqueio'
import { definirPin, verificarPin, tamanhoPin, removerPin } from './pin'
import { biometriaAtivada, biometriaDisponivel, desbloquearComBiometria, ativarBiometria } from './biometria'
import { apagarTudo } from '../servicos/backup'
import RestaurarBackup from '../componentes/RestaurarBackup'

// Tela que cobre o app: criar PIN (primeira vez) ou desbloquear
export default function TelaBloqueio() {
  const { estado } = useLoja(lojaBloqueio)
  if (estado === 'criar') return <CriarPin />
  if (estado === 'bloqueado') return <Desbloquear />
  return null
}

function Moldura({ children }) {
  return (
    <div className="pt-seguro pb-seguro fixed inset-0 z-[100] flex flex-col items-center overflow-y-auto bg-fundo px-6">
      <p className="mt-10 text-2xl font-black"><span className="text-destaque">MEU</span>DIÁRIO</p>
      {children}
    </div>
  )
}

// Bolinhas que mostram quantos dígitos foram digitados
function Bolinhas({ quantidade, total, erro }) {
  return (
    <div className={`my-6 flex gap-4 ${erro ? 'animate-[tremer_0.3s]' : ''}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`size-4 rounded-full border-2 ${erro ? 'border-destaque bg-destaque' : i < quantidade ? 'border-white bg-white' : 'border-zinc-600'}`} />
      ))}
    </div>
  )
}

// Teclado numérico grande
function Teclado({ aoDigitar, aoApagar, extra }) {
  return (
    <div className="grid w-full max-w-72 grid-cols-3 gap-4">
      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
        <button key={n} onClick={() => aoDigitar(String(n))}
          className="aspect-square rounded-full bg-grafite text-3xl font-semibold active:bg-cartao">{n}</button>
      ))}
      <div className="grid place-items-center">{extra}</div>
      <button onClick={() => aoDigitar('0')} className="aspect-square rounded-full bg-grafite text-3xl font-semibold active:bg-cartao">0</button>
      <button onClick={aoApagar} aria-label="Apagar" className="aspect-square rounded-full text-2xl text-texto-suave active:bg-grafite">⌫</button>
    </div>
  )
}

// ---------- Primeira vez: criar o PIN ----------
function CriarPin() {
  const [etapa, setEtapa] = useState('primeiro') // primeiro | confirmar | biometria
  const [primeiro, setPrimeiro] = useState('')
  const [pin, setPin] = useState('')
  const [erro, setErro] = useState('')
  const [podeBiometria, setPodeBiometria] = useState(false)

  useEffect(() => { biometriaDisponivel().then(setPodeBiometria) }, [])

  const continuar = async () => {
    if (etapa === 'primeiro') {
      if (pin.length < 4) return setErro('Use pelo menos 4 números.')
      setPrimeiro(pin); setPin(''); setErro(''); setEtapa('confirmar')
    } else if (pin !== primeiro) {
      setErro('Os PINs não são iguais. Tente de novo.'); setPin(''); setPrimeiro(''); setEtapa('primeiro')
    } else {
      await definirPin(pin)
      if (podeBiometria) setEtapa('biometria')
      else liberar()
    }
  }

  if (etapa === 'biometria') {
    return (
      <Moldura>
        <p className="mt-16 text-6xl">👆</p>
        <h1 className="mt-4 text-center text-xl font-bold">Usar a digital para desbloquear?</h1>
        <p className="mt-2 text-center text-texto-suave">O PIN continua funcionando sempre.</p>
        <button onClick={async () => { try { await ativarBiometria() } catch { alert('Não foi possível ativar agora. Você pode tentar em Configurações.') } liberar() }}
          className="mt-8 min-h-12 w-full max-w-72 rounded-lg bg-destaque font-bold">Ativar digital</button>
        <button onClick={liberar} className="mt-2 min-h-12 w-full max-w-72 text-texto-suave">Agora não</button>
      </Moldura>
    )
  }

  return (
    <Moldura>
      <h1 className="mt-6 text-center text-xl font-bold">
        {etapa === 'primeiro' ? 'Crie um PIN de 4 a 6 números' : 'Digite o PIN de novo para confirmar'}
      </h1>
      <p className="mt-1 text-center text-sm text-texto-suave">Ele protege o seu diário neste celular.</p>
      <Bolinhas quantidade={pin.length} total={6} />
      <p className="mb-3 h-5 text-sm text-destaque">{erro}</p>
      <Teclado
        aoDigitar={(n) => pin.length < 6 && setPin(pin + n)}
        aoApagar={() => setPin(pin.slice(0, -1))}
        extra={<button onClick={continuar} disabled={pin.length < 4}
          className="aspect-square w-full rounded-full bg-destaque text-xl font-bold disabled:opacity-30" aria-label="Continuar">OK</button>} />
    </Moldura>
  )
}

// ---------- App bloqueado: pedir o PIN ----------
function Desbloquear() {
  const [pin, setPin] = useState('')
  const [tamanho, setTamanho] = useState(6)
  const [erro, setErro] = useState(false)
  const [tentativas, setTentativas] = useState(0)
  const [esperaAte, setEsperaAte] = useState(0)
  const [comBiometria, setComBiometria] = useState(false)
  const [esqueci, setEsqueci] = useState(false)
  const verificando = useRef(false)

  const tentarBiometria = async () => {
    if (await desbloquearComBiometria()) liberar()
  }

  useEffect(() => {
    tamanhoPin().then(setTamanho)
    biometriaAtivada().then((sim) => {
      setComBiometria(sim)
      if (sim) tentarBiometria() // já abre a digital automaticamente
    })
  }, [])

  // Confere o PIN quando atingir o tamanho certo
  useEffect(() => {
    if (pin.length !== tamanho || verificando.current) return
    verificando.current = true
    verificarPin(pin).then((ok) => {
      verificando.current = false
      if (ok) return liberar()
      // PIN errado: limpa na hora (as bolinhas ficam vermelhas por um instante)
      setPin('')
      setErro(true)
      setTimeout(() => setErro(false), 500)
      setTentativas((n) => {
        // depois de 5 erros, espera 30 segundos a cada nova tentativa errada
        if (n + 1 >= 5) setEsperaAte(Date.now() + 30000)
        return n + 1
      })
    })
  }, [pin, tamanho])

  const digitar = (n) => {
    if (Date.now() < esperaAte) return alert('Muitas tentativas erradas. Aguarde 30 segundos.')
    if (pin.length < tamanho) setPin(pin + n)
  }

  if (esqueci) return <EsqueciPin aoVoltar={() => setEsqueci(false)} />

  return (
    <Moldura>
      <p className="mt-8 text-4xl">🔒</p>
      <h1 className="mt-2 text-xl font-bold">Digite seu PIN</h1>
      <Bolinhas quantidade={erro ? tamanho : pin.length} total={tamanho} erro={erro} />
      <p className="mb-3 h-5 text-sm text-destaque">{tentativas > 0 ? `PIN incorreto (${tentativas})` : ''}</p>
      <Teclado aoDigitar={digitar} aoApagar={() => setPin(pin.slice(0, -1))}
        extra={comBiometria && (
          <button onClick={tentarBiometria} aria-label="Usar digital"
            className="aspect-square w-full rounded-full text-3xl active:bg-grafite">👆</button>
        )} />
      <button onClick={() => setEsqueci(true)} className="mt-6 min-h-12 px-4 text-sm text-texto-suave underline">Esqueci o PIN</button>
    </Moldura>
  )
}

// ---------- Esqueci o PIN ----------
function EsqueciPin({ aoVoltar }) {
  const [modo, setModo] = useState('') // '' | 'restaurar'

  const recomecar = async () => {
    const txt = prompt('Isso APAGA todo o diário deste celular. Para confirmar, digite APAGAR:')
    if (txt?.trim().toUpperCase() !== 'APAGAR') return
    await apagarTudo()
    lojaBloqueio.definir({ estado: 'criar' })
  }

  const aposRestaurar = async () => {
    await removerPin()
    alert('Backup restaurado! Agora crie um PIN novo.')
    lojaBloqueio.definir({ estado: 'criar' })
  }

  return (
    <Moldura>
      <h1 className="mt-8 text-xl font-bold">Esqueci o PIN</h1>
      {modo === 'restaurar' ? (
        <div className="mt-4 w-full max-w-md">
          <RestaurarBackup aoRestaurar={aposRestaurar} />
        </div>
      ) : (
        <div className="mt-6 w-full max-w-md space-y-3">
          <p className="text-sm text-texto-suave">
            Por segurança, o PIN não pode ser recuperado. Você pode restaurar o diário de um backup do Google Drive
            (e criar um PIN novo) ou apagar tudo e recomeçar.
          </p>
          <button onClick={() => setModo('restaurar')} className="min-h-12 w-full rounded-lg bg-white font-bold text-black">
            ☁️ Restaurar do Google Drive
          </button>
          <button onClick={recomecar} className="min-h-12 w-full rounded-lg border border-destaque text-destaque">
            🗑️ Apagar o diário e recomeçar
          </button>
        </div>
      )}
      <button onClick={aoVoltar} className="mt-4 min-h-12 text-texto-suave">‹ Voltar</button>
    </Moldura>
  )
}
