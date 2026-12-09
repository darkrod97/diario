// Desbloqueio por digital/biometria do Android usando WebAuthn.
// O celular confirma a digital e o app só aceita se a verificação do usuário foi feita.
// (Não há servidor: isto é uma "trava de conveniência", o PIN continua sendo a senha principal.)
import { lerConfig, salvarConfig, db } from '../db/banco'

const paraBase64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)))
const deBase64 = (txt) => Uint8Array.from(atob(txt), (c) => c.charCodeAt(0))

export async function biometriaDisponivel() {
  try {
    return Boolean(window.PublicKeyCredential) &&
      (await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())
  } catch {
    return false
  }
}

export async function biometriaAtivada() {
  return Boolean(await lerConfig('biometria'))
}

export async function ativarBiometria() {
  const credencial = await navigator.credentials.create({
    publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      rp: { name: 'Diário de Livros e Filmes', id: location.hostname },
      user: { id: crypto.getRandomValues(new Uint8Array(16)), name: 'diario', displayName: 'Meu Diário' },
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'discouraged' },
      timeout: 60000,
      attestation: 'none',
    },
  })
  await salvarConfig('biometria', { id: paraBase64(credencial.rawId) })
}

export async function desativarBiometria() {
  await db.config.delete('biometria')
}

// Pede a digital. Retorna true se foi confirmada.
export async function desbloquearComBiometria() {
  const salvo = await lerConfig('biometria')
  if (!salvo) return false
  try {
    const resposta = await navigator.credentials.get({
      publicKey: {
        challenge: crypto.getRandomValues(new Uint8Array(32)),
        allowCredentials: [{ type: 'public-key', id: deBase64(salvo.id), transports: ['internal'] }],
        userVerification: 'required',
        timeout: 60000,
      },
    })
    // Byte 32 dos dados do autenticador: o bit 0x04 indica que o usuário foi verificado (digital/PIN do aparelho)
    const flags = new Uint8Array(resposta.response.authenticatorData)[32]
    return Boolean(flags & 0x04)
  } catch {
    return false
  }
}
