// exportarWord.js — salva o documento paginado (folhas do Paged.js já na
// tela) como .doc que o Word abre e edita: HTML no formato do Office, com os
// estilos calculados copiados em linha (o Word não lê as classes do app) e
// linhas em flex/grid convertidas em tabelas (o Word não conhece flexbox).
//
// O conteúdo das folhas é costurado num fluxo só: NÃO se força uma quebra de
// página a cada folha do Paged.js (o Word quebra em pontos diferentes — fontes
// e entrelinhas não são idênticas — e cada quebra forçada deixava meia página
// vazia, títulos sozinhos e tabelas cortadas em pedaços). Só as quebras
// intencionais do documento (início de cada seção) viram quebra de página; e
// as peças que o Paged.js partiu entre folhas (tabelas, parágrafos, seções)
// são juntadas de volta. As imagens vão embutidas no arquivo (MHTML), com o
// tamanho em pixels — senão o Word as busca na internet ou as exibe enormes.
// Margens da folha medidas do Paged.js.

const PROPS_TEXTO = [
  'font-family', 'font-size', 'font-weight', 'font-style', 'color', 'text-align',
  'text-decoration-line', 'line-height', 'text-indent', 'text-transform', 'vertical-align', 'white-space',
]
const PROPS_CAIXA = [
  'background-color',
  'border-top-width', 'border-top-style', 'border-top-color',
  'border-right-width', 'border-right-style', 'border-right-color',
  'border-bottom-width', 'border-bottom-style', 'border-bottom-color',
  'border-left-width', 'border-left-style', 'border-left-color',
  'padding-top', 'padding-right', 'padding-bottom', 'padding-left',
  'margin-top', 'margin-bottom',
]
const PADRAO = {
  'background-color': ['rgba(0, 0, 0, 0)', 'transparent'],
  'text-decoration-line': ['none'], 'text-transform': ['none'], 'text-indent': ['0px'],
  'font-style': ['normal'], 'vertical-align': ['baseline'], 'white-space': ['normal'],
}
const IGNORAR = new Set(['SCRIPT', 'STYLE', 'TEMPLATE', 'svg', 'SVG', 'BUTTON', 'INPUT'])

// Imagens encontradas durante a conversão em curso (o original e a cópia) — a
// cópia recebe o arquivo embutido em baixarDoc.
let imagensDoExport = null
const QUEBRA_DE_PAGINA = /^(page|always|left|right)$/

function estiloEmLinha(el, extra = '', { semCaixa = false } = {}) {
  const cs = getComputedStyle(el)
  const partes = []
  for (const p of [...PROPS_TEXTO, ...(semCaixa ? [] : PROPS_CAIXA)]) {
    const v = cs.getPropertyValue(p)
    if (!v || PADRAO[p]?.includes(v)) continue
    // Borda só do lado que tem traço.
    const lado = p.match(/^border-(top|right|bottom|left)-/)?.[1]
    if (lado && (cs.getPropertyValue(`border-${lado}-style`) === 'none' || cs.getPropertyValue(`border-${lado}-width`) === '0px')) continue
    if (/^(padding|margin)-/.test(p) && v === '0px') continue
    partes.push(`${p === 'text-decoration-line' ? 'text-decoration' : p}:${v}`)
  }
  return partes.join(';') + (extra ? `;${extra}` : '')
}

const visivel = el => getComputedStyle(el).display !== 'none' && el.getClientRects().length > 0
const filhosVisiveis = el => [...el.children].filter(c => !IGNORAR.has(c.tagName) && visivel(c))
const temTextoSolto = el => [...el.childNodes].some(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim())
const pct = (parte, todo) => `${Math.max(1, Math.round((parte / todo) * 1000) / 10)}%`

function celula(doc, conteudo, estilo, attrs = {}) {
  const td = doc.createElement('td')
  td.setAttribute('style', `vertical-align:top;${estilo}`)
  for (const [k, v] of Object.entries(attrs)) td.setAttribute(k, v)
  td.appendChild(conteudo)
  return td
}

function tabelaVazia(doc, el) {
  const t = doc.createElement('table')
  t.setAttribute('cellspacing', '0')
  t.setAttribute('cellpadding', '0')
  t.setAttribute('style', `border-collapse:collapse;width:100%;${estiloEmLinha(el)}`)
  return t
}

// Item de linha flex/grid virando célula: a borda/fundo/padding do item vão
// para a célula (o Word não desenha borda em <span>); o conteúdo, dentro.
function itemEmCelula(doc, f, largura, attrs) {
  const cs = getComputedStyle(f)
  const vira = ((cs.display === 'flex' || cs.display === 'inline-flex') && cs.flexDirection.startsWith('row')) || cs.display.endsWith('grid')
  if (vira || f.tagName === 'IMG' || f.tagName === 'TABLE') return celula(doc, converter(doc, f), largura, attrs)
  const conteudo = doc.createElement('div')
  conteudo.setAttribute('style', estiloEmLinha(f, '', { semCaixa: true }))
  for (const n of f.childNodes) conteudo.appendChild(converter(doc, n))
  const centro = cs.justifyContent === 'center' || cs.alignItems === 'center' && cs.flexDirection.startsWith('column') ? ';text-align:center' : ''
  return celula(doc, conteudo, `${largura}${estiloEmLinha(f)}${centro}`, attrs)
}

// Linha em flex → tabela de uma linha, larguras proporcionais às medidas.
function flexEmTabela(doc, el, filhos) {
  const total = el.getBoundingClientRect().width || 1
  const t = tabelaVazia(doc, el)
  const tr = t.insertRow()
  for (const f of filhos) tr.appendChild(itemEmCelula(doc, f, `width:${pct(f.getBoundingClientRect().width, total)};`))
  return t
}

// Grid → tabela montada pelas posições na tela (colspan/rowspan pelas bordas).
function gridEmTabela(doc, el, filhos) {
  const r = el.getBoundingClientRect()
  const arred = v => Math.round(v)
  const rects = filhos.map(f => f.getBoundingClientRect())
  const xs = [...new Set(rects.flatMap(q => [arred(q.left), arred(q.right)]))].sort((a, b) => a - b)
  const ys = [...new Set(rects.flatMap(q => [arred(q.top), arred(q.bottom)]))].sort((a, b) => a - b)
  const ix = v => xs.indexOf(arred(v)), iy = v => ys.indexOf(arred(v))
  const ocupado = new Set()
  const inicio = new Map()
  filhos.forEach((f, i) => {
    const q = rects[i]
    const c0 = ix(q.left), c1 = ix(q.right), r0 = iy(q.top), r1 = iy(q.bottom)
    inicio.set(`${r0},${c0}`, { f, cs: c1 - c0, rs: r1 - r0 })
    for (let a = r0; a < r1; a++) for (let b = c0; b < c1; b++) ocupado.add(`${a},${b}`)
  })
  const t = tabelaVazia(doc, el)
  for (let a = 0; a < ys.length - 1; a++) {
    const tr = t.insertRow()
    for (let b = 0; b < xs.length - 1; b++) {
      const item = inicio.get(`${a},${b}`)
      if (item) {
        const attrs = {}
        if (item.cs > 1) attrs.colspan = item.cs
        if (item.rs > 1) attrs.rowspan = item.rs
        const largura = a === 0 ? `width:${pct(xs[b + item.cs] - xs[b], r.width || 1)};` : ''
        tr.appendChild(itemEmCelula(doc, item.f, largura, attrs))
      } else if (!ocupado.has(`${a},${b}`)) {
        tr.appendChild(celula(doc, doc.createTextNode(''), ''))
      }
    }
  }
  return t
}

// Cópia do nó para o documento do Word, com os estilos em linha.
function converter(doc, no) {
  if (no.nodeType === Node.TEXT_NODE) return doc.createTextNode(no.textContent)
  if (no.nodeType !== Node.ELEMENT_NODE || IGNORAR.has(no.tagName) || !visivel(no)) return doc.createTextNode('')
  const cs = getComputedStyle(no)
  const filhos = filhosVisiveis(no)

  if (no.tagName === 'IMG') {
    const img = doc.createElement('img')
    // Tamanho de layout (sem zoom do preview) em pixels: o Word ignora largura
    // em % e `object-fit`, então a caixa "contain" é calculada aqui.
    const caixaW = no.offsetWidth || Math.round(no.getBoundingClientRect().width)
    const caixaH = no.offsetHeight || Math.round(no.getBoundingClientRect().height)
    let w = caixaW, h = caixaH
    if (cs.objectFit === 'contain' && no.naturalWidth && no.naturalHeight && caixaW && caixaH) {
      const r = no.naturalWidth / no.naturalHeight
      if (r >= caixaW / caixaH) { w = caixaW; h = Math.round(caixaW / r) } else { h = caixaH; w = Math.round(caixaH * r) }
    }
    img.setAttribute('src', no.src)
    img.setAttribute('alt', no.alt || '')
    if (w && h) {
      img.setAttribute('width', w)
      img.setAttribute('height', h)
      img.setAttribute('style', `width:${w}px;height:${h}px`)
    }
    imagensDoExport?.push({ orig: no, el: img })
    return img
  }
  if (no.tagName === 'BR') return doc.createElement('br')

  const ehFlex = cs.display === 'flex' || cs.display === 'inline-flex'
  if (ehFlex && cs.flexDirection.startsWith('row') && filhos.length > 1 && !temTextoSolto(no)) {
    const ordenados = cs.flexDirection === 'row-reverse' ? [...filhos].reverse() : filhos
    return flexEmTabela(doc, no, ordenados)
  }
  if ((cs.display === 'grid' || cs.display === 'inline-grid') && filhos.length > 1 && !temTextoSolto(no)) {
    return gridEmTabela(doc, no, filhos)
  }

  const tag = /^(TABLE|THEAD|TBODY|TFOOT|TR|TD|TH|P|UL|OL|LI|H[1-6]|STRONG|B|EM|I|U|SPAN|A|SUB|SUP|COL|COLGROUP|CAPTION)$/.test(no.tagName)
    ? no.tagName.toLowerCase()
    : (cs.display.startsWith('inline') ? 'span' : 'div')
  const linhaDeBorda = !no.childNodes.length && parseFloat(cs.borderTopWidth) > 0 && tag === 'div'
  const el = doc.createElement(linhaDeBorda ? 'p' : tag)
  for (const a of ['colspan', 'rowspan']) if (no.hasAttribute(a)) el.setAttribute(a, no.getAttribute(a))
  // Largura de colunas vem do style em linha (o computado seria em px).
  if (tag === 'col' && no.style.width) el.setAttribute('width', no.style.width)
  let extra = ''
  // Elemento vazio que só desenha uma linha (ex.: linha de assinatura): o Word
  // ignora a borda de um <div> sem conteúdo; vira parágrafo de 1pt com borda.
  if (linhaDeBorda) extra += ';font-size:1pt;line-height:1pt;mso-line-height-rule:exactly'
  if (tag === 'table') {
    el.setAttribute('cellspacing', '0')
    const pai = no.parentElement?.getBoundingClientRect().width || 1
    extra = `border-collapse:collapse;width:${pct(no.getBoundingClientRect().width, pai)}`
  }
  // Tabela de layout fixo (ex.: Anexo B, com <colgroup>): a largura de cada
  // coluna vem do que o navegador renderizou. Sem a largura em cada célula o
  // Word redistribui as colunas pelo conteúdo e a tabela desanda.
  if (tag === 'table' && cs.tableLayout === 'fixed') extra += ';table-layout:fixed'
  if ((tag === 'td' || tag === 'th') && no.closest('table') && getComputedStyle(no.closest('table')).tableLayout === 'fixed') {
    const larguraTabela = no.closest('table').getBoundingClientRect().width || 1
    const w = pct(no.getBoundingClientRect().width, larguraTabela)
    el.setAttribute('width', w)
    extra += `;width:${w}`
  }
  // Coluna em flex centralizada (ex.: assinatura): centraliza o texto.
  if (ehFlex && cs.flexDirection.startsWith('column') && cs.alignItems === 'center') extra += ';text-align:center'
  // Quebras do documento: início de seção (marcado aqui, a quebra vira um <br>
  // depois de juntar as folhas); título/cabeçalho de tabela não ficam sozinhos
  // no fim da página; linha de tabela não se parte.
  if (QUEBRA_DE_PAGINA.test(cs.breakAfter)) el.setAttribute('data-quebra-depois', '1')
  else if (/^avoid/.test(cs.breakAfter) || /^H[1-6]$/.test(no.tagName)) extra += ';page-break-after:avoid'
  if (QUEBRA_DE_PAGINA.test(cs.breakBefore)) extra += ';page-break-before:always'
  if (tag === 'tr' && /^avoid/.test(cs.breakInside)) extra += ';page-break-inside:avoid'
  // Peças que o Paged.js partiu entre folhas — juntadas em juntarPartidos.
  for (const a of ['data-split-to', 'data-split-from']) if (no.hasAttribute(a)) el.setAttribute(a, no.getAttribute(a))
  el.setAttribute('style', estiloEmLinha(no, extra))
  for (const filho of no.childNodes) el.appendChild(converter(doc, filho))
  if (linhaDeBorda) el.appendChild(doc.createTextNode('\u00a0'))
  return el
}

function margensDaFolha(pagina) {
  const p = pagina.getBoundingClientRect()
  const a = pagina.querySelector('.pagedjs_page_content')?.getBoundingClientRect()
  if (!a || !p.width) return '25mm'
  const mm = px => `${Math.max(0, Math.round((px / p.width) * 210))}mm`
  return `${mm(a.top - p.top)} ${mm(p.right - a.right)} ${mm(p.bottom - a.bottom)} ${mm(a.left - p.left)}`
}

/** Nome do arquivo dos memoriais: "Memorial Descritivo PPCI - {projeto}". */
export function nomeDocumentoMemorial(nomeProjeto) {
  const nome = (nomeProjeto || '').trim() || 'Sem nome'
  return `Memorial Descritivo PPCI - ${nome}`.replace(/[\\/:*?"<>|]+/g, '-')
}

// Juntando as folhas: o Paged.js parte tabelas, parágrafos e seções entre
// folhas (a peça de baixo leva data-split-from, a de cima data-split-to). A de
// baixo volta para dentro da de cima, recursivamente; o cabeçalho que o
// Paged.js repete no topo da continuação de uma tabela é descartado.
function mesclar(anterior, seguinte) {
  for (const filho of [...seguinte.childNodes]) {
    if (filho.nodeType === 1 && anterior.tagName === 'TABLE' && filho.tagName === 'THEAD') continue
    const ultimo = anterior.lastElementChild
    if (filho.nodeType === 1 && filho.hasAttribute('data-split-from') && ultimo?.hasAttribute('data-split-to') && ultimo.tagName === filho.tagName) mesclar(ultimo, filho)
    else anterior.appendChild(filho)
  }
}

function juntarPartidos(corpo, no) {
  const ultimo = corpo.lastElementChild
  if (no.nodeType === 1 && no.hasAttribute('data-split-from') && ultimo?.hasAttribute('data-split-to') && ultimo.tagName === no.tagName) mesclar(ultimo, no)
  else corpo.appendChild(no)
}

// Depois de juntar: tira as marcas e põe a quebra de página depois de cada
// seção que a pedia (exceto a última do documento).
function finalizarQuebras(doc, corpo) {
  corpo.querySelectorAll('[data-split-to],[data-split-from]').forEach(e => { e.removeAttribute('data-split-to'); e.removeAttribute('data-split-from') })
  const marcados = [...corpo.querySelectorAll('[data-quebra-depois]')]
  for (const e of marcados) {
    e.removeAttribute('data-quebra-depois')
    if (!e.nextElementSibling && e.parentNode === corpo) continue
    const br = doc.createElement('br')
    br.setAttribute('clear', 'all')
    br.setAttribute('style', 'page-break-before:always')
    e.parentNode.insertBefore(br, e.nextSibling)
  }
}

// Imagem da tela → PNG em base64 (limitado a 600 px no maior lado, o suficiente
// para os ~40 px com que aparecem nos documentos).
function rasterizar(img) {
  try {
    const w0 = img.naturalWidth || img.offsetWidth * 2, h0 = img.naturalHeight || img.offsetHeight * 2
    if (!w0 || !h0) return null
    const f = Math.min(1, 600 / Math.max(w0, h0))
    const c = document.createElement('canvas')
    c.width = Math.max(1, Math.round(w0 * f)); c.height = Math.max(1, Math.round(h0 * f))
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    return c.toDataURL('image/png').split(',')[1]
  } catch { return null }
}

const quebrarLinhas = b64 => b64.replace(/(.{76})/g, '$1\r\n')
const utf8ParaBase64 = texto => {
  const bytes = new TextEncoder().encode(texto)
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(bin)
}

// Monta o arquivo como MHTML (multipart/related): o HTML do Word mais as
// imagens embutidas. O Word abre isso como .doc e não precisa buscar nada fora.
async function baixarDoc(corpo, nomeArquivo, margens, imagens = []) {
  const partes = []
  const porSrc = new Map()
  for (const { orig, el } of imagens) {
    let local = porSrc.get(orig.src)
    if (!local) {
      const base64 = rasterizar(orig)
      if (!base64) continue
      local = `file:///C:/fireutils/imagem${porSrc.size + 1}.png`
      porSrc.set(orig.src, local)
      partes.push({ local, base64 })
    }
    el.setAttribute('src', local)
  }
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${nomeArquivo}</title>
<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->
<style>
@page WordSection1 { size: 21cm 29.7cm; margin: ${margens}; }
div.WordSection1 { page: WordSection1; }
body { font-family: Arial, sans-serif; }
table { border-collapse: collapse; }
p { margin: 0; }
</style></head><body>${corpo.outerHTML}</body></html>`
  const limite = '----=_NextPart_FireUtils'
  let mht = `MIME-Version: 1.0\r\nContent-Type: multipart/related; boundary="${limite}"; type="text/html"\r\n\r\n`
  mht += `--${limite}\r\nContent-Location: file:///C:/fireutils/documento.htm\r\nContent-Transfer-Encoding: base64\r\nContent-Type: text/html; charset="utf-8"\r\n\r\n${quebrarLinhas(utf8ParaBase64(html))}\r\n`
  for (const { local, base64 } of partes) {
    mht += `--${limite}\r\nContent-Location: ${local}\r\nContent-Transfer-Encoding: base64\r\nContent-Type: image/png\r\n\r\n${quebrarLinhas(base64)}\r\n`
  }
  mht += `--${limite}--\r\n`
  const blob = new Blob([mht], { type: 'application/msword' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${nomeArquivo}.doc`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return true
}

/** Gera e baixa o .doc a partir da área com as folhas paginadas. */
export async function exportarWord(areaPaginada, nomeArquivo) {
  const paginas = [...(areaPaginada?.querySelectorAll('.pagedjs_page') || [])]
  if (!paginas.length) return false
  const doc = document.implementation.createHTMLDocument('')
  const corpo = doc.createElement('div')
  corpo.className = 'WordSection1'
  const imagens = imagensDoExport = []
  try {
    for (const pagina of paginas) {
      const conteudo = pagina.querySelector('.pagedjs_page_content')
      if (conteudo) for (const filho of conteudo.childNodes) juntarPartidos(corpo, converter(doc, filho))
    }
  } finally { imagensDoExport = null }
  finalizarQuebras(doc, corpo)
  return baixarDoc(corpo, nomeArquivo, margensDaFolha(paginas[0]), imagens)
}

/** Gera e baixa o .doc de um documento de uma folha só (sem Paged.js), como o
 *  Anexo B — converte o elemento na tela, com margens fixas. */
export async function exportarWordElemento(elemento, nomeArquivo, margens = '20mm') {
  if (!elemento) return false
  const doc = document.implementation.createHTMLDocument('')
  const corpo = doc.createElement('div')
  corpo.className = 'WordSection1'
  const imagens = imagensDoExport = []
  try { corpo.appendChild(converter(doc, elemento)) } finally { imagensDoExport = null }
  finalizarQuebras(doc, corpo)
  return baixarDoc(corpo, nomeArquivo, margens, imagens)
}

/** Nome do arquivo do Anexo B: "Anexo B - {projeto}". */
export function nomeDocumentoAnexoB(nomeProjeto) {
  const nome = (nomeProjeto || '').trim() || 'Sem nome'
  return `Anexo B - ${nome}`.replace(/[\\/:*?"<>|]+/g, '-')
}

/** Imprime com o título da aba trocado — o navegador usa ele como nome do PDF. */
export function imprimirComNome(nomeArquivo) {
  const anterior = document.title
  document.title = nomeArquivo
  const restaurar = () => { document.title = anterior; window.removeEventListener('afterprint', restaurar) }
  window.addEventListener('afterprint', restaurar)
  window.print()
}
