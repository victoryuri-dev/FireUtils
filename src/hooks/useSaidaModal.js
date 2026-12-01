import { useCallback, useRef, useState } from 'react'

// Animação de saída dos popups: `fechar` marca `saindo` (as classes
// .modal-fundo/.modal-caixa em index.css tocam a animação de saída) e só
// depois chama o `onClose` de verdade. Com "reduzir movimento" fecha na hora.
const DURACAO_MS = 200

export function useSaidaModal(onClose) {
  const [saindo, setSaindo] = useState(false)
  const fechando = useRef(false)
  const fechar = useCallback(() => {
    if (fechando.current) return
    fechando.current = true
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { onClose(); return }
    setSaindo(true)
    setTimeout(onClose, DURACAO_MS)
  }, [onClose])
  return { saindo, fechar }
}
