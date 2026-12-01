import { useLayoutEffect, useRef } from 'react'

// Campo numérico com máscara comercial: só reformata o que é digitado —
// ponto como separador de milhar e vírgula como separador decimal (ex.:
// 1.234.567,89). Sem limite de dígitos nem de casas decimais. O valor
// entregue ao projeto continua sendo o número "puro" (ex.: "1234567.89"), o
// mesmo dos antigos <input type="number">, então nada que lê esses valores
// muda. Substitui `<input type="number">` em todo o site; `min` negativo habilita o
// sinal de menos; `max` e `step` são ignorados.
const soDigitos = t => t.replace(/\D/g, '')

export function formatarNumero(valor) {
  const bruto = String(valor ?? '').replace(',', '.')
  if (bruto === '') return ''
  const neg = bruto.startsWith('-') ? '-' : ''
  const [int = '', dec] = bruto.replace('-', '').split('.')
  const milhar = soDigitos(int).replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  if (dec === undefined) return `${neg}${milhar}`
  return `${neg}${milhar || '0'},${soDigitos(dec)}`
}

// Texto digitado → valor puro ("15400.5"; "15400." logo após digitar a vírgula).
function paraValor(texto, { decimais, negativo }) {
  const neg = negativo && texto.trim().startsWith('-') ? '-' : ''
  const limpo = texto.replace(/[^\d,]/g, '')
  const i = limpo.indexOf(',')
  if (!decimais || i === -1) return `${neg}${soDigitos(limpo)}`
  return `${neg}${soDigitos(limpo.slice(0, i)) || '0'}.${soDigitos(limpo.slice(i + 1))}`
}

// Quantos caracteres "significativos" (dígitos, vírgula, sinal) há antes da posição.
const significativos = (texto, pos) => texto.slice(0, pos).replace(/[^\d,-]/g, '').length

export default function InputNumero({ value, onChange, min, max, step, className, inputMode, unidade, wrapperClassName = '', style, ...resto }) {
  const ref = useRef(null)
  const caret = useRef(null)
  const decimais = true
  const negativo = min !== undefined && Number(min) < 0
  const texto = formatarNumero(value)

  // Reposiciona o cursor depois da reformatação (os pontos de milhar mudam o texto).
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || caret.current == null || document.activeElement !== el) return
    let alvo = caret.current, pos = 0
    while (pos < el.value.length && alvo > 0) { if (/[\d,-]/.test(el.value[pos])) alvo--; pos++ }
    el.setSelectionRange(pos, pos)
    caret.current = null
  })

  const aoDigitar = e => {
    const el = e.target
    caret.current = significativos(el.value, el.selectionStart ?? el.value.length)
    const v = paraValor(el.value, { decimais, negativo })
    onChange?.({ target: { value: v, name: el.name }, currentTarget: { value: v, name: el.name }, persist() {} })
  }

  const campo = (
    <input ref={ref} type="text" inputMode={inputMode || (decimais ? 'decimal' : 'numeric')} autoComplete="off"
      className={unidade ? `${className || ''} text-right` : className} value={texto} onChange={aoDigitar}
      style={unidade ? { ...style, paddingRight: `${Math.max(2.4, 1.1 + unidade.length * 0.55)}rem` } : style} {...resto}/>
  )
  if (!unidade) return campo
  // Unidade de medida (m, m², MJ/m²…) no fim do campo, dentro dele.
  return (
    <div className={`relative ${wrapperClassName}`}>
      {campo}
      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-ink-faint pointer-events-none select-none">{unidade}</span>
    </div>
  )
}
