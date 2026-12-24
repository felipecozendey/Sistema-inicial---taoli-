import { Component, Suspense, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'

/**
 * Perf Parte 1 (code-splitting): fallback de carregamento de rota.
 * Segue o padrão visual do app (spinner verde da marca, sem tela branca)
 * e o mesmo layout do loader de sessão em RequireAuth.
 */
export function RouteFallback() {
  return (
    <div
      className="flex min-h-[60dvh] w-full items-center justify-center"
      role="status"
      aria-label="Carregando página"
    >
      <div className="h-8 w-8 rounded-full border-4 border-[var(--brand-green)] border-t-transparent animate-spin" />
    </div>
  )
}

/**
 * Erros típicos de chunk: "Failed to fetch dynamically imported module"
 * (deploy novo com cache antigo / offline). Nesses casos recarregamos uma
 * única vez por sessão para buscar o index.html e os chunks novos.
 */
const CHUNK_ERROR_HINTS = [
  'failed to fetch dynamically imported module',
  'error loading dynamically imported module',
  'importing a module script failed',
  'dynamically imported module',
  'module script failed',
]

const isChunkError = (error: Error | null) => {
  if (!error) return false
  const message = (error.message || String(error)).toLowerCase()
  return CHUNK_ERROR_HINTS.some((hint) => message.includes(hint))
}

type BoundaryState = { error: Error | null }

export class ChunkErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error }
  }

  componentDidCatch(error: Error) {
    if (isChunkError(error) && !sessionStorage.getItem('vt_chunk_reload')) {
      sessionStorage.setItem('vt_chunk_reload', '1')
      window.location.reload()
    }
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    if (isChunkError(error)) {
      // Chunk sumido (deploy novo com cache velho): já agendamos um reload
      // em componentDidCatch; enquanto isso, spinner em vez de tela branca.
      return <RouteFallback />
    }

    return (
      <div className="flex min-h-[60dvh] w-full items-center justify-center p-6">
        <div className="space-y-3 text-center">
          <p className="text-lg font-semibold text-foreground">
            Não foi possível carregar esta página
          </p>
          <p className="text-sm text-muted-foreground">Verifique sua conexão e tente novamente.</p>
          <Button className="rounded-3xl" onClick={() => window.location.reload()}>
            Recarregar
          </Button>
        </div>
      </div>
    )
  }
}

/**
 * Envelope padrão de rota lazy: boundary de chunk + Suspense com o fallback
 * do app. Usado por rota (dentro do elemento), para que Layout, sidebar e
 * bottom-nav permaneçam montados durante o carregamento do chunk.
 */
export function LazyRoute({ children }: { children: ReactNode }) {
  return (
    <ChunkErrorBoundary>
      <Suspense fallback={<RouteFallback />}>{children}</Suspense>
    </ChunkErrorBoundary>
  )
}
