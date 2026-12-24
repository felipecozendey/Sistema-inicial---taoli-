import { useEffect } from 'react'

/**
 * Perf Parte 1 — preload inteligente de chunks de rota.
 *
 * Após o primeiro paint, quando o navegador fica ocioso, pré-carrega em
 * segundo plano os chunks das páginas mais prováveis (Dashboard e Tarefas),
 * para que a primeira navegação não espere o download.
 *
 * Nada agressivo: espera idle (requestIdleCallback) com timeout máximo,
 * só começa depois do primeiro paint e dispara cada import uma única vez.
 */
const PROBABLE_ROUTES: Array<() => Promise<unknown>> = [
  () => import('@/pages/Dashboard'),
  () => import('@/pages/TasksAndHabits'),
]

export function useIdleRoutePreload() {
  useEffect(() => {
    let cancelled = false

    const preloadAll = () => {
      if (cancelled) return
      PROBABLE_ROUTES.forEach((load) => {
        load().catch(() => {
          // falha de rede/parse no preload é silenciosa: o lazy da rota
          // vai tentar de novo quando o usuário realmente navegar
        })
      })
    }

    const schedule = () => {
      if (cancelled) return
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(preloadAll, { timeout: 4000 })
      } else {
        window.setTimeout(preloadAll, 1500)
      }
    }

    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(schedule)
    } else {
      schedule()
    }

    return () => {
      cancelled = true
    }
  }, [])
}
