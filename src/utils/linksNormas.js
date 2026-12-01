// Links das normas por medida — só da base central (normas_dados, sistema
// 'links_normas' do estado); sem linha cadastrada, nenhum link. O arquivo
// data/normas/MA/links_normas.js é só a fonte do seed (migração
// 20261012200000_links_normas_por_estado.sql).
export function resolverLinksNormas(uf, sistema, remoto) {
  const links = remoto?.medidas?.[sistema] ?? []
  if (!Array.isArray(links)) return []
  const vistos = new Set()
  return links.filter(link => {
    if (!link || typeof link.titulo !== 'string' || !link.titulo.trim()) return false
    try {
      const url = new URL(link.url)
      if (url.protocol !== 'https:' || url.username || url.password || vistos.has(url.href)) return false
      vistos.add(url.href)
      return true
    } catch { return false }
  }).map(link => ({ titulo:link.titulo.trim(), url:new URL(link.url).href }))
}

// Lista completa das normas do estado (`normas` em links_normas): cada item
// com título (ex.: "NT 08"), descrição e URL https. Vazia quando o estado não
// cadastrou a lista — a tela cai nos links por medida.
export function resolverNormasGerais(remoto) {
  const lista = remoto?.normas
  if (!Array.isArray(lista)) return []
  const vistos = new Set()
  return lista.filter(n => n && typeof n.titulo === 'string' && n.titulo.trim()).flatMap(n => {
    try {
      const url = new URL(n.url)
      if (url.protocol !== 'https:' || url.username || url.password || vistos.has(url.href)) return []
      vistos.add(url.href)
      return [{ titulo: n.titulo.trim(), url: url.href, medidas: typeof n.descricao === 'string' && n.descricao.trim() ? [n.descricao.trim()] : [] }]
    } catch { return [] }
  })
}
