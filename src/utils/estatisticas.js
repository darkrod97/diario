// Cálculos das estatísticas e metas (feitos no próprio celular)

export const anoDe = (t) => (t.dataConclusao || '').slice(0, 4)

// Títulos concluídos em um ano (opcionalmente de um tipo)
export function concluidosNoAno(titulos, ano, tipo) {
  return titulos.filter((t) => t.status === 'concluido' && anoDe(t) === String(ano) && (!tipo || t.tipo === tipo))
}

export function calcularEstatisticas(titulos, { tipo, ano }) {
  const doTipo = titulos.filter((t) => !tipo || t.tipo === tipo)
  const concluidos = doTipo.filter((t) => t.status === 'concluido' && (!ano || anoDe(t) === String(ano)))

  // Concluídos por mês (só quando um ano está escolhido)
  const porMes = Array(12).fill(0)
  concluidos.forEach((t) => {
    const m = Number((t.dataConclusao || '').slice(5, 7))
    if (m) porMes[m - 1]++
  })

  const avaliados = concluidos.filter((t) => t.nota > 0)
  const media = avaliados.length ? avaliados.reduce((s, t) => s + t.nota, 0) / avaliados.length : 0

  // Nota mais dada
  const contagemNotas = {}
  avaliados.forEach((t) => (contagemNotas[t.nota] = (contagemNotas[t.nota] || 0) + 1))
  const notaMaisDada = Object.entries(contagemNotas).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0]

  // Gênero favorito: o mais frequente entre os concluídos
  const contagemGeneros = {}
  concluidos.forEach((t) => (t.generos || []).forEach((g) => (contagemGeneros[g] = (contagemGeneros[g] || 0) + 1)))
  const generoFavorito = Object.entries(contagemGeneros).sort((a, b) => b[1] - a[1])[0]

  // Páginas lidas (conta releituras) e horas assistidas (conta revisões)
  const paginas = concluidos
    .filter((t) => t.tipo === 'livro')
    .reduce((s, t) => s + (Number(t.paginas) || 0) * (1 + (Number(t.releituras) || 0)), 0)
  const minutos = concluidos
    .filter((t) => t.tipo === 'filme')
    .reduce((s, t) => s + (Number(t.duracao) || 0) * (1 + (Number(t.releituras) || 0)), 0)

  return {
    total: concluidos.length,
    livros: concluidos.filter((t) => t.tipo === 'livro').length,
    filmes: concluidos.filter((t) => t.tipo === 'filme').length,
    porMes,
    media,
    notaMaisDada: notaMaisDada ? { nota: Number(notaMaisDada[0]), vezes: notaMaisDada[1] } : null,
    generoFavorito: generoFavorito ? { nome: generoFavorito[0], vezes: generoFavorito[1] } : null,
    paginas,
    horas: Math.round(minutos / 60),
    abandonados: doTipo.filter((t) => t.status === 'abandonado').length,
  }
}
