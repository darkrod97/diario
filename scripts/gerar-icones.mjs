// Gera os ícones PNG do app a partir de public/favicon.svg
// Uso: npm run icones   (precisa do Playwright instalado: npm i -D playwright)
import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'

const svg = await readFile(new URL('../public/favicon.svg', import.meta.url), 'utf8')
const browser = await chromium.launch()
const page = await browser.newPage()

async function gerar(arquivo, tamanho, margem = 0, fundo = 'transparent') {
  await page.setViewportSize({ width: tamanho, height: tamanho })
  const interno = tamanho - margem * 2
  await page.setContent(`<html><body style="margin:0;background:${fundo}">
    <div style="width:${tamanho}px;height:${tamanho}px;display:grid;place-items:center">
      <div style="width:${interno}px;height:${interno}px">${svg.replace('<svg', '<svg width="100%" height="100%"')}</div>
    </div></body></html>`)
  await page.screenshot({ path: `public/${arquivo}`, omitBackground: fundo === 'transparent' })
  console.log('✓', arquivo)
}

await gerar('pwa-192.png', 192)
await gerar('pwa-512.png', 512)
// Ícone "maskable": o Android pode cortar em círculo, por isso deixamos margem
await gerar('pwa-maskable-512.png', 512, 60, '#0b0b0d')
await gerar('apple-touch-icon.png', 180, 0, '#0b0b0d')
await browser.close()
