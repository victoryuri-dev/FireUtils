// Campo de área (m²) com máscara XXX.XXX.XXX,XX: milhar com ponto, vírgula
// decimal, até 2 casas. O valor guardado no projeto continua sendo o número
// "puro" (ex.: "15400.5"), o mesmo de antes — só a exibição é formatada.
const soDigitos = t => t.replace(/\D/g, '')

export function formatarArea(valor) {
  const bruto = String(valor ?? '').replace(',', '.')
  if (bruto === '') return ''
  const [int = '', dec] = bruto.split('.')
  const milhar = soDigitos(int).replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  if (dec === undefined) return milhar
  return `${milhar || '0'},${soDigitos(dec).slice(0, 2)}`
}

// Texto digitado → valor puro ("15400.5"; "15400." enquanto a vírgula acabou de ser digitada).
function paraValor(texto) {
  const limpo = texto.replace(/[^\d,]/g, '')
  const i = limpo.indexOf(',')
  const int = soDigitos(i === -1 ? limpo : limpo.slice(0, i)).slice(0, 9)
  if (i === -1) return int
  return `${int || '0'}.${soDigitos(limpo.slice(i + 1)).slice(0, 2)}`
}

export default function CampoArea({ value, onChange, readOnly, className, title, placeholder, ...resto }) {
  return (
    <input
      type="text" inputMode="decimal" autoComplete="off"
      value={formatarArea(value)}
      onChange={e => onChange(paraValor(e.target.value))}
      readOnly={readOnly} className={className} title={title} placeholder={placeholder}
      {...resto}
    />
  )
}
