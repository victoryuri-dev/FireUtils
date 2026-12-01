import { useAuditoria } from '../../context/AuditoriaContext'
import Icon from './Icon'

// Anel de completude do projeto do item "Auditar projeto" do menu lateral: a mesma conta do
// dashboard (campos obrigatórios preenchidos / total); 100% vira um check.
// Cor: verde a 100%, âmbar a partir de 30%, vermelho abaixo.
export function usePercentualCompletude() {
  const { campos, pendencias } = useAuditoria()
  return campos.length > 0 ? Math.round(((campos.length - pendencias.length) / campos.length) * 100) : 0
}

export default function AnelCompletude({ size = 18 }) {
  const pct = usePercentualCompletude()
  const r = 9.5, c = 2 * Math.PI * r
  const completo = pct === 100
  // Mesma regra de cores do anel dos cards de "Meus projetos".
  const cor = completo ? 'text-green' : pct >= 30 ? 'text-amber' : 'text-red'
  return (
    <span className={`relative shrink-0 ${cor}`} style={{ width: size, height: size }} title={`Completude: ${pct}%`} role="img" aria-label={`Completude do projeto ${pct}%`}>
      <svg width={size} height={size} viewBox="0 0 24 24" className="-rotate-90">
        <circle cx="12" cy="12" r={r} fill="none" stroke="currentColor" strokeOpacity=".25" strokeWidth="2.5"/>
        <circle cx="12" cy="12" r={r} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} style={{ transition: 'stroke-dashoffset .5s ease' }}/>
      </svg>
      {completo && <Icon name="check" size={9} strokeWidth={3} className="absolute inset-0 m-auto"/>}
    </span>
  )
}

