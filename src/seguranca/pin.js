// PIN do app. Guardamos SOMENTE um "hash" (impressão digital matemática) do PIN,
// nunca o PIN em si. Usamos PBKDF2 com "sal" aleatório, do próprio navegador (Web Crypto).
import { lerConfig, salvarConfig, db } from '../db/banco'

const ITERACOES = 150000

const paraBase64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)))
const deBase64 = (txt) => Uint8Array.from(atob(txt), (c) => c.charCodeAt(0))

async function calcularHash(pin, sal) {
  const chave = await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: ITERACOES }, chave, 256)
  return paraBase64(bits)
}

export async function temPin() {
  return Boolean(await lerConfig('pin'))
}

export async function definirPin(pin) {
  if (!/^\d{4,6}$/.test(pin)) throw new Error('O PIN deve ter de 4 a 6 números.')
  const sal = crypto.getRandomValues(new Uint8Array(16))
  await salvarConfig('pin', { sal: paraBase64(sal), hash: await calcularHash(pin, sal), tamanho: pin.length })
}

export async function verificarPin(pin) {
  const salvo = await lerConfig('pin')
  if (!salvo) return false
  return (await calcularHash(pin, deBase64(salvo.sal))) === salvo.hash
}

export async function tamanhoPin() {
  return (await lerConfig('pin'))?.tamanho || 6
}

export async function removerPin() {
  await db.config.bulkDelete(['pin', 'biometria'])
}
