// Pede ao Chrome para NÃO apagar os dados do app sozinho (armazenamento persistente).
// Sem isso, se o celular ficar sem espaço, o navegador pode limpar o IndexedDB.
export async function pedirArmazenamentoPersistente() {
  if (!navigator.storage?.persist) return false
  try {
    if (await navigator.storage.persisted()) return true
    return await navigator.storage.persist()
  } catch {
    return false
  }
}

// O app está aberto como app instalado (tela inicial) ou dentro do navegador?
export function estaInstalado() {
  return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
}
