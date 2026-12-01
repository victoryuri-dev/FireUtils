import Obrigatorio from '../ui/Obrigatorio'
import { useState } from 'react'
import { useProjeto } from '../../context/ProjetoContext'
import { useCnpjLookup } from '../../hooks/useCnpjLookup'
import { getEstadosDisponiveis } from '../../data/normas/index'
import Icon from '../ui/Icon'
import InfoTip from '../ui/InfoTip'
import FormSection from '../ui/FormSection'
import { campoOculto } from '../../estados/fluxos'

const S = {
  section: 'max-w-[980px] mx-auto pt-8 px-10 pb-20',
  header: 'mb-8',
  stepLbl: 'text-[11px] text-red uppercase tracking-[.08em] font-semibold mb-[5px]',
  title: 'text-[22px] font-semibold text-ink mb-[5px]',
  desc: 'text-[13px] text-ink-faint leading-[1.6]',
}

function maskCNPJ(raw) {
  const d = raw.replace(/\D/g, '').slice(0, 14)
  if (d.length <= 2) return d
  if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`
  if (d.length <= 8) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`
  if (d.length <= 12) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8)}`
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`
}

export default function Step1({ step, totalSteps }) {
  const { state, dispatch } = useProjeto()
  const oculto = id => campoOculto(state.uf, id)
  const { buscar, loading, error, warning, enderecoFiscal, aplicarEndereco, qsa } = useCnpjLookup()
  // Fonte dos dados de "Proprietario do imovel", so pra destacar o botao
  // escolhido na caixa azul — 'manual' (padrao), 'responsavel' ou 'socio'.
  // Os dois preenchem os campos uma unica vez (ver escolherResponsavel/
  // escolherSocio); nenhum trava os campos depois, igual aos demais
  // inputs do formulario.
  const [proprietarioFonte, setProprietarioFonte] = useState('manual')
  const [socioIndex, setSocioIndex] = useState(null)
  const set = f => e => dispatch({ type:'SET_FIELD', field:f, value:e.target.value })
  const estadosDisponiveis = getEstadosDisponiveis()
  const setCNPJ = e => dispatch({ type:'SET_FIELD', field:'respCNPJ', value: maskCNPJ(e.target.value) })

  // Erros e avisos da busca por CNPJ aparecem logo abaixo do campo (toasts
  // ficam reservados ao retorno das importações do Revit). O endereço fiscal
  // encontrado fica na seção "Localizacao da obra".
  const mostrarEnderecoFiscal = !!enderecoFiscal

  function escolherResponsavel() {
    setProprietarioFonte('responsavel')
    setSocioIndex(null)
    dispatch({ type:'SET_FIELD', field:'propNome', value: state.respRazaoSocial })
    dispatch({ type:'SET_FIELD', field:'propDocumento', value: state.respCNPJ })
    dispatch({ type:'SET_FIELD', field:'propTelefone', value: state.respTelefone })
  }
  function escolherSocio(i) {
    const socio = qsa[i]
    if (!socio) return
    setProprietarioFonte('socio')
    setSocioIndex(i)
    dispatch({ type:'SET_FIELD', field:'propNome', value: socio.nome_socio || '' })
    dispatch({ type:'SET_FIELD', field:'propDocumento', value: socio.cnpj_cpf_do_socio || '' })
    dispatch({ type:'SET_FIELD', field:'propTelefone', value: '' })
  }

  // Botao "selecionado" (mesmo que o responsavel, ou um socio especifico)
  // fica destacado dentro da caixa azul — ajuda a ver qual fonte esta
  // em uso sem precisar de outro texto a parte.
  const btnQuadro = selecionado => `btn-ghost ${selecionado ? 'border-blue-border bg-blue-dim text-ink font-semibold' : ''}`
  const mostrarQuadroSocietario = !!state.respRazaoSocial || qsa.length > 0

  return (
    <div className={S.section}>
      <div className={S.header}>
        <div className={S.stepLbl}>Etapa {step} de {totalSteps}</div>
        <h2 className={`${S.title} flex items-center gap-2`}>Identificacao do projeto <InfoTip side="bottom" align="start" text="Comece pelo CNPJ da empresa para pre-preencher os dados — depois confirme o endereco da obra e os demais responsaveis."/></h2>
      </div>

      <div className="fg mb-6">
        <label className="text-[13px]">Nome do projeto <Obrigatorio id={'nome'}/></label>
        <input value={state.nome} onChange={set('nome')} placeholder="Ex: Edificio Comercial Centro" className="text-[15px] py-3"/>
      </div>

      <FormSection title="Responsavel pelo uso" description="Empresa ou pessoa que ocupa o imovel — pode ser diferente do proprietario.">
        <div className="ibox blue"><Icon name="info" size={14} color="var(--color-blue)" className="shrink-0"/><span>Buscar pelo CNPJ preenche os dados abaixo automaticamente.</span></div>

        <div className="fg mb-3">
          <label>CNPJ <Obrigatorio id={'respCNPJ'}/></label>
          <div className="flex gap-2 items-stretch">
            <input value={state.respCNPJ} onChange={setCNPJ} placeholder="00.000.000/0000-00" className="flex-1"/>
            <button type="button" className="btn-ghost btn-auto shrink-0 justify-center px-4" disabled={loading} onClick={() => buscar(state.respCNPJ)}>
              <Icon name="search" size={12}/> {loading ? 'Buscando...' : 'Preencher pelo CNPJ'}
            </button>
          </div>
          {error && (
            <div className="ibox red mt-2 mb-0" role="alert">
              <Icon name="warn" size={13} color="var(--color-red)" className="shrink-0"/>
              <span className="text-xs">{error}</span>
            </div>
          )}
          {!error && warning && (
            <div className="ibox amber mt-2 mb-0" role="status">
              <Icon name="warn" size={13} color="var(--color-amber)" className="shrink-0"/>
              <span className="text-xs">{warning}</span>
            </div>
          )}
        </div>

        {/* Campos que o estado não usa somem (estados/fluxos.js — PB). */}
        <div className="g2 mb-3">
          <div className="fg"><label>Razao social <Obrigatorio id={'respRazaoSocial'}/></label><input value={state.respRazaoSocial} onChange={set('respRazaoSocial')}/></div>
          {!oculto('respFantasia') && <div className="fg"><label>Nome fantasia <Obrigatorio id="respFantasia"/></label><input value={state.respFantasia} onChange={set('respFantasia')}/></div>}
        </div>
        {!oculto('respTelefone') && (
          <div className="g2 mb-3">
            <div className="fg"><label>Telefone <Obrigatorio id="respTelefone"/></label><input type="tel" value={state.respTelefone} onChange={set('respTelefone')}/></div>
            <div className="fg"><label>E-mail <Obrigatorio id="respEmail"/></label><input type="email" value={state.respEmail} onChange={set('respEmail')}/></div>
          </div>
        )}
      </FormSection>

      <FormSection title="Localizacao da obra">
        {mostrarEnderecoFiscal && (
          <div className="ibox blue mb-4 flex-col items-stretch gap-3">
            <div className="flex items-start gap-2.5">
              <Icon name="info" size={14} color="var(--color-blue)" className="shrink-0 mt-0.5"/>
              <div className="text-xs leading-[1.6]">
                <div className="font-semibold text-ink mb-0.5">Endereco fiscal encontrado pelo CNPJ</div>
                {enderecoFiscal.logradouro}, {enderecoFiscal.numero} — {enderecoFiscal.bairro}, {enderecoFiscal.cidade} — {enderecoFiscal.uf}, CEP {enderecoFiscal.cep}.
                {' '}Pode ser diferente do endereco da obra — confirme antes de usar.
              </div>
            </div>
            <div className="flex gap-2 pl-6">
              <button type="button" className="btn-ghost" onClick={aplicarEndereco}>Usar como endereco da obra</button>
            </div>
          </div>
        )}

        <div className="g3 mb-3">
          <div className="fg col-span-2"><label>Logradouro (rua, avenida...) <Obrigatorio id={'endereco'}/></label><input value={state.endereco} onChange={set('endereco')} placeholder="Rua Grande"/></div>
          <div className="fg"><label>Numero <Obrigatorio id="numero"/></label><input value={state.numero} onChange={set('numero')} placeholder="123"/></div>
        </div>
        <div className="g3 mb-3">
          <div className="fg"><label>Complemento <Obrigatorio id="complemento"/></label><input value={state.complemento} onChange={set('complemento')} placeholder="Sala, andar..."/></div>
          <div className="fg"><label>Bairro <Obrigatorio id="bairro"/></label><input value={state.bairro} onChange={set('bairro')} placeholder="Centro"/></div>
          <div className="fg"><label>CEP <Obrigatorio id="cep"/></label><input value={state.cep} onChange={set('cep')} placeholder="65000-000"/></div>
        </div>
        <div className="g3">
          <div className="fg"><label>Cidade <Obrigatorio id={'cidade'}/></label><input value={state.cidade} onChange={set('cidade')} placeholder="Sao Luis"/></div>
          <div className="fg">
            <label>Estado</label>
            {/* Escolhido na criação do projeto e travado (ver SET_FIELD 'uf'
                em ProjetoContext.jsx) — a norma e o modelo de documento
                dependem dele. */}
            <input value={estadosDisponiveis.find(e => e.uf === state.uf)?.nome || state.uf} disabled title="Definido na criação do projeto — não pode ser alterado"/>
          </div>
        </div>
      </FormSection>

      {!oculto('propNome') && <FormSection title="Proprietario do imovel">
        {mostrarQuadroSocietario && (
          <div className="ibox blue flex-col items-stretch gap-2.5">
            <div className="flex items-start gap-2.5">
              <Icon name="info" size={14} color="var(--color-blue)" className="shrink-0 mt-0.5"/>
              <div className="text-xs leading-[1.6]">
                <div className="font-semibold text-ink mb-0.5">Quadro societario encontrado pelo CNPJ</div>
                Selecione quem e o proprietario do imovel.
              </div>
            </div>
            <div className="flex flex-wrap gap-2 pl-6">
              <button type="button" onClick={escolherResponsavel} className={btnQuadro(proprietarioFonte === 'responsavel')}>
                Mesmo que o responsavel pelo uso
              </button>
              {qsa.map((s, i) => (
                <button key={i} type="button" onClick={() => escolherSocio(i)} className={btnQuadro(proprietarioFonte === 'socio' && socioIndex === i)}>
                  {s.nome_socio}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="g2 mb-3">
          <div className="fg"><label>Nome / Razao social <Obrigatorio id={'propNome'}/></label><input value={state.propNome} onChange={set('propNome')}/></div>
          <div className="fg"><label>CPF / CNPJ <Obrigatorio id={'propDocumento'}/></label><input value={state.propDocumento} onChange={set('propDocumento')}/></div>
        </div>
        <div className="g2">
          <div className="fg"><label>Telefone <Obrigatorio id="propTelefone"/></label><input type="tel" value={state.propTelefone} onChange={set('propTelefone')} placeholder="(99) 99999-9999"/></div>
          <div className="fg"><label>E-mail <Obrigatorio id="propEmail"/></label><input type="email" value={state.propEmail} onChange={set('propEmail')}/></div>
        </div>
      </FormSection>}
    </div>
  )
}
