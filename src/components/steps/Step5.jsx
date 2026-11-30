import Obrigatorio from '../ui/Obrigatorio'
import { useEffect } from 'react'
import { useProjeto } from '../../context/ProjetoContext'
import { useNorma } from '../../hooks/useNorma'
import Icon from '../ui/Icon'
import { fmtNum } from '../../utils/numero'

const getCls = q => q <= 300 ? 'low' : q <= 1200 ? 'med' : 'high'
const getLbl = q => q <= 300 ? 'Baixo — Classe I' : q <= 1200 ? 'Medio — Classe II' : 'Alto — Classe III/IV'

export function collectDivs(pavimentos) {
  const map = {}
  pavimentos.forEach(p => {
    if (!map[p.divisao]) map[p.divisao] = { pavs:[], cnae: p.cnae, cnaeDesc: p.cnaeDesc }
    if (!map[p.divisao].pavs.includes(p.label)) map[p.divisao].pavs.push(p.label)
    if (p.cnae && !map[p.divisao].cnae) map[p.divisao].cnae = p.cnae
    p.acess.forEach(a => {
      if (!a.divisao) return
      if (!map[a.divisao]) map[a.divisao] = { pavs:[], cnae: a.cnae || '', cnaeDesc: a.cnaeDesc || '' }
      const tag = p.label + ' (subsidiaria)'
      if (!map[a.divisao].pavs.includes(tag)) map[a.divisao].pavs.push(tag)
      if (a.cnae && !map[a.divisao].cnae) { map[a.divisao].cnae = a.cnae; map[a.divisao].cnaeDesc = a.cnaeDesc || '' }
    })
  })
  return map
}

// ── Controle da carga de incêndio de UMA divisão numa estrutura ────────
// Método (tabela do CNAE ou levantamento), valor em MJ/m² e classe de risco.
// Devolve também a carga resolvida via onCarga, pra quem mostra o resumo.
export function cargaDaDivisao(divMap, cargaDaEst, code, cnaesDiv) {
  const st = cargaDaEst[code]
  if (!st) return null
  if (st.metodo === 'levantamento') return parseFloat(st.valorManual) || null
  const cnae = divMap[code]?.cnae
  if (!cnae) return st.cargaIncendio
  return cnaesDiv(code)[cnae]?.cargaIncendio || st.cargaIncendio
}

export { getCls, getLbl }

export function CargaCampo({ est, code, divMap, cargaDaEst, dispatch, cnaesDiv, alinhar = 'end' }) {
  const st = cargaDaEst[code] || { metodo:'tabela', valorManual:'' }
  const cnae = divMap[code]?.cnae
  const q = cargaDaDivisao(divMap, cargaDaEst, code, cnaesDiv)
  const cls = q ? getCls(q) : null
  const porLevantamento = st.metodo === 'levantamento'

  const setMetodo = (metodo) => {
    const changes = { metodo }
    if (metodo === 'tabela') {
      const cargaCNAE = cnae ? cnaesDiv(code)[cnae]?.cargaIncendio : null
      changes.valorManual = ''
      changes.cargaIncendio = cargaCNAE || null
    }
    dispatch({ type:'SET_CARGA', estruturaId: est.id, code, changes })
  }

  return (
    <div className={`flex flex-col gap-1.5 ${alinhar === 'start' ? 'items-start' : 'items-end'}`}>
      <div className="flex items-baseline gap-1.5">
        {porLevantamento ? (
          <><Obrigatorio id={`${est.id}.carga.${code}`}/><input type="number" value={st.valorManual}
            onChange={e => dispatch({ type:'SET_CARGA', estruturaId: est.id, code, changes:{ valorManual: e.target.value } })}
            className="w-[110px] text-right text-[18px] font-bold" placeholder="0" aria-label={`Carga de incêndio de ${code}`}/></>
        ) : (
          <span className={`text-[28px] font-bold leading-none tabular-nums ${!cls ? 'text-ink-faint' : cls === 'low' ? 'text-green' : cls === 'med' ? 'text-amber' : 'text-red'} ${!cnae ? 'opacity-50' : ''}`}>{q != null ? fmtNum(q, 2, q) : '—'}</span>
        )}
        <span className="text-[11px] text-ink-faint whitespace-nowrap">MJ/m²</span>
      </div>
      {cls && <span className={`carga-class ${cls}`}>{getLbl(q || 0)}</span>}
      <div className="inline-flex p-0.5 rounded-md bg-surface-2 border border-solid border-border mt-1" role="group" aria-label="Método de determinação da carga">
        {[['tabela', 'Tabela', 'Por tabela normativa'], ['levantamento', 'Levantamento', 'Por levantamento']].map(([valor, rotulo, dica]) => (
          <button key={valor} type="button" title={dica} aria-pressed={st.metodo === valor} onClick={() => setMetodo(valor)}
            className={`py-0.5 px-2.5 rounded text-[10px] font-medium border-0 cursor-pointer transition-colors duration-150 ${st.metodo === valor ? 'bg-surface text-ink' : 'bg-transparent text-ink-faint hover:text-ink-muted'}`}
          >{rotulo}</button>
        ))}
      </div>
    </div>
  )
}

// Sincroniza a carga de incêndio com a classificação (divisões e CNAEs dos
// pavimentos) e devolve, por estrutura, o mapa de divisões. Usado pela etapa
// unificada "Classificação e carga" (Step4.jsx).
export function useCargaSync() {
  const { state, dispatch } = useProjeto()
  const { cnaesDiv } = useNorma()

  const estruturasDivs = state.estruturas.map(est => {
    const pavsEst = state.pavimentos.filter(p => p.estruturaId === est.id)
    const divMap = collectDivs(pavsEst)
    return { est, divMap, keys: Object.keys(divMap) }
  })

  const initDepsKey = estruturasDivs.map(e => `${e.est.id}:${e.keys.join('|')}`).join(';')

  useEffect(() => {
    estruturasDivs.forEach(({ est, keys }) => {
      if (keys.length) dispatch({ type:'INIT_CARGA', estruturaId: est.id, divisoes: keys })
    })
  }, [initDepsKey])

  // Mantem o cargaIncendio salvo em sincronia com o CNAE da divisao quando o
  // metodo e "tabela" — riscoDoPavimento (Extintores e Brigada) le so o valor
  // salvo, entao sem isso o risco apareceria "nao classificado" mesmo com o
  // CNAE preenchido.
  const cargaSnapshotKey = estruturasDivs.map(({ est, keys, divMap }) => keys.map(code => {
    const st = (state.cargaState[est.id] || {})[code]
    return `${est.id}.${code}=${divMap[code]?.cnae || ''}:${st?.metodo || ''}:${st?.cargaIncendio ?? ''}`
  }).join(',')).join(';')

  useEffect(() => {
    estruturasDivs.forEach(({ est, keys, divMap }) => {
      keys.forEach(code => {
        const st = (state.cargaState[est.id] || {})[code]
        if (!st || st.metodo !== 'tabela') return
        const cnae = divMap[code]?.cnae
        if (!cnae) return
        const resolvido = cnaesDiv(code)[cnae]?.cargaIncendio
        if (resolvido != null && resolvido !== st.cargaIncendio) {
          dispatch({ type: 'SET_CARGA', estruturaId: est.id, code, changes: { cargaIncendio: resolvido } })
        }
      })
    })
  }, [cargaSnapshotKey])

  return estruturasDivs
}
