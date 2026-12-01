// Mezanino: pavimento intermediário que NÃO conta como pavimento quando sua
// área não ultrapassa 1/3 da área do pavimento onde se situa, limitada a
// 250 m² (definição de mezanino da NT 03 CBMMA — terminologia). Acima disso,
// conta como pavimento e o responsável deve incluí-lo na quantidade de
// pavimentos da estrutura.
export const MEZANINO = { fracao: 1 / 3, areaMaxM2: 250 }

const num = v => { const n = Number(String(v ?? '').trim().replace(',', '.')); return Number.isFinite(n) ? n : 0 }

/** Situação de um mezanino frente ao limite: `limite` em m² (null sem área do
 *  pavimento onde se situa) e `excede` (true = conta como pavimento). */
export function situacaoMezanino(mez, pavimentos) {
  const hospedeiro = (pavimentos || []).find(p => p.id === mez?.hospedeiroId) || null
  const areaHosp = num(hospedeiro?.area)
  const area = num(mez?.area)
  const limite = areaHosp > 0 ? Math.min(areaHosp * MEZANINO.fracao, MEZANINO.areaMaxM2) : null
  // `motivo`: 'fracao' (passa de 1/3 do pavimento onde se situa) ou 'maximo' (passa dos 250 m²).
  const motivo = area > 0 && limite != null && area > limite ? (area > areaHosp * MEZANINO.fracao ? 'fracao' : 'maximo') : null
  return { hospedeiro, area, limite, excede: area > 0 && limite != null ? area > limite : null, motivo }
}
