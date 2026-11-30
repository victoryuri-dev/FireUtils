import { useProjeto } from '../../context/ProjetoContext'
import { enquadrarTipoProjeto, getTiposProjeto } from '../../data/tipoProjeto'
import { fmtNum } from '../../utils/numero'
import FormSection from '../ui/FormSection'
import Icon from '../ui/Icon'

// Tipo de projeto (técnico ou simplificado) — só informa o enquadramento,
// que é automático (data/tipoProjeto.js): área e altura de cada estrutura
// contra os limiares da tabela de medidas do estado. Não é um campo editável:
// o mesmo critério já decide quais medidas são exigidas (Tabela 5 x Tabela 6).
// Fica depois das Estruturas e é apresentado como resultado: o veredito em
// destaque e, abaixo, o enquadramento de cada estrutura.
const siglaClasse = (t, tipos) => t === 'tecnico' ? 'bg-red-dim text-red border-red-border' : 'bg-surface-2 text-ink-muted border-border'

export default function TipoProjetoBox() {
  const { state } = useProjeto()
  const tipos = getTiposProjeto(state.uf)
  const { tipo, limiares, porEstrutura } = enquadrarTipoProjeto(state.uf, state.estruturas)
  const op = limiares?.inclusivo ? '≤' : '<'
  const multiplas = porEstrutura.length > 1

  const criterio = limiares ? (
    tipo === 'simplificado'
      ? `Área ${op} ${fmtNum(limiares.areaMin, 0)} m² e altura ${op} ${fmtNum(limiares.alturaMin, 0)} m`
      : `${limiares.inclusivo ? 'Acima de' : 'A partir de'} ${fmtNum(limiares.areaMin, 0)} m² ou de ${fmtNum(limiares.alturaMin, 0)} m de altura`
  ) : ''

  return (
    <FormSection title="Tipo de projeto" description="Resultado do enquadramento automático pela área construída e pela altura de cada estrutura — o mesmo critério que define as medidas de segurança exigidas.">
      {!limiares ? (
        <div className="ibox amber mb-0">
          <Icon name="warn" size={14} color="var(--color-amber)" className="shrink-0"/>
          <span>A tabela de medidas de segurança deste estado ainda não carregou — o enquadramento aparece assim que ela estiver disponível.</span>
        </div>
      ) : tipo == null ? (
        <div className="ibox amber mb-0">
          <Icon name="warn" size={14} color="var(--color-amber)" className="shrink-0"/>
          <span>Informe a área e a altura de {multiplas ? 'todas as estruturas' : 'a estrutura'} para enquadrar o projeto.</span>
        </div>
      ) : (
        <>
          <div className={`border border-solid rounded-md py-4 px-5 flex items-center gap-4 ${tipo === 'tecnico' ? 'border-red-border bg-red-dim' : 'border-border bg-surface-2'}`}>
            <div className={`w-10 h-10 rounded-md flex items-center justify-center shrink-0 ${tipo === 'tecnico' ? 'bg-red-dim text-red' : 'bg-surface text-ink-muted'}`}>
              <Icon name="file" size={20}/>
            </div>
            <div className="min-w-0">
              <div className="text-[10px] uppercase tracking-[.06em] text-ink-faint">Resultado</div>
              <div className={`text-[16px] font-semibold leading-tight mt-0.5 ${tipo === 'tecnico' ? 'text-red' : 'text-ink'}`}>{tipos[tipo].nome} ({tipos[tipo].sigla})</div>
              <div className="text-[12px] text-ink-faint mt-1">{criterio}</div>
            </div>
            <Icon name="check" size={18} color={tipo === 'tecnico' ? 'var(--color-red)' : 'var(--color-green)'} className="ml-auto shrink-0"/>
          </div>

          {multiplas && (
            <div className="mt-3">
              <div className="text-[10px] text-ink-faint uppercase tracking-[.06em] mb-2">Enquadramento por estrutura</div>
              <div className="border border-solid border-border rounded-md divide-y divide-solid divide-border">
                {porEstrutura.map(({ estrutura, area, altura, tipo: t }) => (
                  <div key={estrutura.id} className="flex items-center gap-3 py-2.5 px-3.5 text-[12px]">
                    <span className="font-medium text-ink truncate">{estrutura.nome}</span>
                    <span className="ml-auto text-ink-faint whitespace-nowrap">
                      {t ? `${fmtNum(area, 2)} m² · ${altura === 0 ? 'térrea' : `${fmtNum(altura, 2)} m`}` : 'área ou altura não informada'}
                    </span>
                    {t && <span className={`border border-solid rounded-sm px-2 py-0.5 text-[11px] font-semibold ${siglaClasse(t, tipos)}`}>{tipos[t].sigla}</span>}
                  </div>
                ))}
              </div>
              {tipo === 'tecnico' && <div className="text-[11px] text-ink-faint mt-2">Basta uma estrutura acima do limite para o projeto ser técnico.</div>}
            </div>
          )}
        </>
      )}
    </FormSection>
  )
}
