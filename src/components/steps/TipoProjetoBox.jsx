import { useProjeto } from '../../context/ProjetoContext'
import { enquadrarTipoProjeto, getTiposProjeto } from '../../data/tipoProjeto'
import Icon from '../ui/Icon'
import InfoTip from '../ui/InfoTip'
import { fmtNum } from '../../utils/numero'

// Tipo de projeto (técnico ou simplificado) — só informa o enquadramento,
// que é automático (data/tipoProjeto.js): área e altura de cada estrutura
// contra os limiares da tabela de medidas do estado. Não é um campo editável:
// o mesmo critério já decide quais medidas são exigidas (Tabela 5 x Tabela 6).
// Fica depois das Estruturas, num box solto: "Tipo de projeto" à esquerda e o
// resultado à direita.
export default function TipoProjetoBox() {
  const { state } = useProjeto()
  const tipos = getTiposProjeto(state.uf)
  const { tipo, limiares, porEstrutura } = enquadrarTipoProjeto(state.uf, state.estruturas)
  const multiplas = porEstrutura.length > 1

  if (!limiares) {
    return (
      <div className="ibox amber mb-6">
        <Icon name="warn" size={14} color="var(--color-amber)" className="shrink-0"/>
        <span>A tabela de medidas de segurança deste estado ainda não carregou — o tipo de projeto aparece assim que ela estiver disponível.</span>
      </div>
    )
  }
  if (tipo == null) {
    return (
      <div className="ibox amber mb-6">
        <Icon name="warn" size={14} color="var(--color-amber)" className="shrink-0"/>
        <span>Informe a área e a altura de {multiplas ? 'todas as estruturas' : 'a estrutura'} para enquadrar o tipo de projeto.</span>
      </div>
    )
  }

  const tecnico = tipo === 'tecnico'
  const op = limiares.inclusivo ? '≤' : '<'
  const criterioTecnico = `${limiares.inclusivo ? 'Acima de' : 'A partir de'} ${fmtNum(limiares.areaMin, 0)} m² ou de ${fmtNum(limiares.alturaMin, 0)} m de altura`
  const criterioSimplificado = `Área ${op} ${fmtNum(limiares.areaMin, 0)} m² e altura ${op} ${fmtNum(limiares.alturaMin, 0)} m`
  const explicacao = `Enquadramento automático pela área construída e pela altura de cada estrutura — o mesmo critério que define as medidas de segurança exigidas.\n${tipos.tecnico.nome} (${tipos.tecnico.sigla}): ${criterioTecnico}.\n${tipos.simplificado.nome} (${tipos.simplificado.sigla}): ${criterioSimplificado}.${multiplas ? '\nBasta uma estrutura acima do limite para o projeto ser técnico.' : ''}`
  return (
    <div className={`mb-6 border border-solid rounded-lg py-4 px-5 flex items-center justify-between gap-4 ${tecnico ? 'border-red-border bg-red-dim' : 'border-border bg-surface'}`}>
      <div className="flex items-center gap-3 min-w-0">
        <span className={`w-9 h-9 rounded-md flex items-center justify-center shrink-0 ${tecnico ? 'bg-red-dim text-red' : 'bg-surface-2 text-ink-muted'}`}>
          <Icon name="file" size={18}/>
        </span>
        <span className="text-[14px] font-semibold text-ink">Tipo de projeto</span>
        <InfoTip side="bottom" align="start" text={explicacao}/>
      </div>
      <span className={`text-[16px] font-semibold text-right ${tecnico ? 'text-red' : 'text-ink'}`}>{tipos[tipo].nome} ({tipos[tipo].sigla})</span>
    </div>
  )
}
