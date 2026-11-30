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

// ── Bloco de carga de incendio de uma unica estrutura ──────────────────
export function CargaDivisoes({ est, divMap, keys, cargaDaEst, dispatch, ocupacoes, cnaesDiv }) {
  const setMetodo = (code, metodo) => {
    const changes = { metodo }
    if (metodo === 'tabela') {
      // Reseta para carga do CNAE configurado
      const cnae = divMap[code]?.cnae
      const cargaCNAE = cnae ? cnaesDiv(code)[cnae]?.cargaIncendio : null
      changes.valorManual = ''
      changes.cargaIncendio = cargaCNAE || null
    }
    dispatch({ type:'SET_CARGA', estruturaId: est.id, code, changes })
  }

  const setValor = (code, v) => {
    dispatch({ type:'SET_CARGA', estruturaId: est.id, code, changes:{ valorManual: v } })
  }

  const getCarga = (code) => {
    const st = cargaDaEst[code]
    if (!st) return null
    if (st.metodo === 'levantamento') return parseFloat(st.valorManual) || null
    const cnae = divMap[code]?.cnae
    if (!cnae) return st.cargaIncendio
    return cnaesDiv(code)[cnae]?.cargaIncendio || st.cargaIncendio
  }

  const maxQ = keys.reduce((acc, k) => Math.max(acc, getCarga(k) || 0), 0)
  const maxCls = getCls(maxQ)

  const getDivLabel = (code) => {
    const g = code?.charAt(0)
    return (ocupacoes[g]?.divisoes || {})[code] || code
  }

  return (
    <div>
      {keys.length === 0 ? (
        <div className="ibox amber"><Icon name="warn" size={14} color="var(--color-amber)" className="shrink-0"/><span>Nenhuma divisao configurada nesta estrutura.</span></div>
      ) : <>
        <div className="border border-solid border-border rounded-lg overflow-hidden">
          {keys.map((code, i) => {
            const st = cargaDaEst[code] || { metodo:'tabela', valorManual:'' }
            const cnae = divMap[code]?.cnae
            const q = getCarga(code)
            const cls = q ? getCls(q) : null
            const semCNAE = !cnae
            const porLevantamento = st.metodo === 'levantamento'
            // Algumas divisoes (ex: J-1..J-4, varias do grupo M) nao tem
            // nenhum CNAE cadastrado na base normativa — a carga ja vem
            // definida no proprio nome da divisao, e o usuario preenche por
            // levantamento. Pra essas, o aviso de "volte a etapa 4" nunca
            // seria resolvivel, entao nem aparece.
            const temCnaeDisponivel = Object.keys(cnaesDiv(code)).length > 0
            const descCnae = cnae ? (divMap[code]?.cnaeDesc || cnaesDiv(code)[cnae]?.descricao || '') : ''

            return (
              <div key={code} className={`py-4 px-5 grid grid-cols-[minmax(0,1fr)_auto] gap-x-8 gap-y-3 items-center ${i < keys.length - 1 ? 'border-b border-solid border-border-2' : ''}`}>
                {/* Identificacao: divisao (principal), CNAE e pavimentos (apoio) */}
                <div className="min-w-0">
                  <div className="text-[14px] font-semibold text-ink leading-[1.35]">
                    <span className="tabular-nums text-[12px] text-ink-faint mr-2">{code}</span>{getDivLabel(code)} <Obrigatorio id={`${est.id}.carga.${code}`}/>
                  </div>
                  {cnae ? (
                    <div className="text-[12px] text-ink-muted leading-[1.5] mt-1.5">
                      <span className="tabular-nums text-ink-faint mr-1.5">{cnae}</span>{descCnae}
                    </div>
                  ) : temCnaeDisponivel && (
                    <div className="text-[12px] text-amber mt-1.5">Sem CNAE configurado — classifique o pavimento acima</div>
                  )}
                  <div className="flex items-center gap-1.5 text-[11px] text-ink-hint mt-1.5">
                    <Icon name="stair" size={12}/>{divMap[code]?.pavs?.join(', ')}
                  </div>
                </div>

                {/* Carga: metodo, valor e classe */}
                <div className="flex flex-col items-end gap-2.5">
                  <div className="inline-flex p-0.5 rounded-md bg-surface-2 border border-solid border-border" role="group" aria-label="Método de determinação da carga">
                    {[['tabela', 'Tabela', 'Por tabela normativa'], ['levantamento', 'Levantamento', 'Por levantamento']].map(([valor, rotulo, dica]) => (
                      <button
                        key={valor}
                        type="button"
                        title={dica}
                        aria-pressed={st.metodo === valor}
                        onClick={() => setMetodo(code, valor)}
                        className={`py-1 px-3 rounded text-[11px] font-medium border-0 cursor-pointer transition-colors duration-150 ${st.metodo === valor ? 'bg-surface text-ink' : 'bg-transparent text-ink-faint hover:text-ink-muted'}`}
                      >{rotulo}</button>
                    ))}
                  </div>

                  <div className="flex items-center gap-3">
                    {cls && <span className={`carga-class ${cls}`}>{getLbl(porLevantamento ? (parseFloat(st.valorManual) || 0) : (q || 0))}</span>}
                    <div className="flex items-baseline gap-1.5">
                      {porLevantamento ? (
                        <><Obrigatorio id={`${est.id}.carga.${code}`}/><input type="number" value={st.valorManual} onChange={e => setValor(code, e.target.value)}
                          className="w-[96px] text-right" placeholder="0" aria-label={`Carga de incêndio de ${code}`}/></>
                      ) : (
                        <span className={`text-[22px] font-bold leading-none tabular-nums ${!cls ? 'text-ink-faint' : cls === 'low' ? 'text-green' : cls === 'med' ? 'text-amber' : 'text-red'} ${semCNAE ? 'opacity-50' : ''}`}>{q != null ? fmtNum(q, 2, q) : '—'}</span>
                      )}
                      <span className="text-[11px] text-ink-faint whitespace-nowrap">MJ/m²</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}

          {/* Com mais de uma divisao, destaca qual define a estrutura (o valor
              unico ja aparece na propria linha e a classe, no cabecalho). */}
          {keys.length > 1 && maxQ > 0 && (
            <div className="py-3 px-5 bg-surface-2 border-t border-solid border-border-2 flex items-center justify-between gap-4 text-[12px]">
              <span className="text-ink-muted">Maior carga da estrutura</span>
              <span className={`font-semibold ${maxCls === 'low' ? 'text-green' : maxCls === 'med' ? 'text-amber' : 'text-red'}`}>{fmtNum(maxQ)} MJ/m² — {getLbl(maxQ)}</span>
            </div>
          )}
        </div>
      </>}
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
