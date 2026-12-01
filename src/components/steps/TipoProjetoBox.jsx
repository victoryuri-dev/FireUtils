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
  const Linha = ({ sigla, nome, regra, ativo }) => (
    <div className={`flex flex-col gap-0.5 rounded-md border border-solid py-1.5 px-2.5 ${ativo ? 'border-red-border bg-red-dim' : 'border-border'}`}>
      <span className="font-semibold"><span className={ativo ? 'text-red' : ''}>{sigla}</span> · {nome}</span>
      <span className="text-ink-muted">{regra}</span>
    </div>
  )
  const explicacao = (
    <div className="flex flex-col gap-2 whitespace-normal">
      <div>
        <div className="font-semibold">Enquadramento automático</div>
        <div className="text-ink-muted">Definido pela área construída e pela altura de cada estrutura — o mesmo critério das medidas de segurança exigidas.</div>
      </div>
      <Linha sigla={tipos.tecnico.sigla} nome={tipos.tecnico.nome} regra={criterioTecnico} ativo={tecnico}/>
      <Linha sigla={tipos.simplificado.sigla} nome={tipos.simplificado.nome} regra={criterioSimplificado} ativo={!tecnico}/>
      {multiplas && <div className="text-ink-muted">Basta uma estrutura acima do limite para o projeto ser técnico.</div>}
    </div>
  )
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
