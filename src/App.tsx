// Perf Parte 1: code-splitting — cada página vira um chunk carregado sob demanda
import { lazy, useEffect, useRef } from 'react'
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { ThemeProvider } from '@/components/ThemeProvider'
import { AppStoreProvider, useAppStore } from '@/stores/useAppStore'
import { FocusRadarProvider } from '@/components/focus-radar/focus-radar-provider'
import { useServiceWorker } from '@/hooks/use-service-worker'
import { useIdleRoutePreload } from '@/hooks/use-idle-route-preload'
import { AuthProvider, useAuth } from '@/hooks/use-auth'
import { RequireAuth } from '@/components/RequireAuth'
import { useOnlineSync } from '@/hooks/use-online-sync'
import { useSiteSettingsStore, useBrandName } from '@/stores/useSiteSettingsStore'
import { useFeatureFlagsStore } from '@/stores/useFeatureFlagsStore'
import { useIsMaster } from '@/stores/useMasterStore'
import { supabase } from '@/lib/supabase/client'
import { MasterRouteGuard } from '@/components/master/MasterRouteGuard'
import { ProfessionalRouteGuard } from '@/components/professional/ProfessionalRouteGuard'
import { FeatureGate } from '@/components/master/FeatureGate'
import { SuspendedScreen } from '@/components/master/SuspendedScreen'
import { LazyRoute } from '@/components/lazy-route'
import { toast } from 'sonner'

import Layout from './components/Layout'

// Perf Parte 2: stale-time — refetch em foco/visibilidade só se os dados têm mais de 60s
const DATA_STALE_MS = 60_000

// Perf Parte 1: rotas lazy — React.lazy + Suspense (fallback em lazy-route.tsx)
const Landing = lazy(() => import('./pages/Landing'))
const Login = lazy(() => import('./pages/Login'))
const ResetPassword = lazy(() =>
  import('./pages/ResetPassword').then((m) => ({ default: m.ResetPassword })),
)
const NotFound = lazy(() => import('./pages/NotFound'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Tasks = lazy(() => import('./pages/TasksAndHabits'))
const Studies = lazy(() => import('./pages/Studies'))
const Settings = lazy(() => import('./pages/Settings'))
const Profile = lazy(() => import('./pages/Profile'))
const Social = lazy(() => import('./pages/Social'))
const Health = lazy(() => import('./pages/Health'))
const Finance = lazy(() => import('./pages/Finance'))
const Master = lazy(() => import('./pages/Master'))
const Professional = lazy(() => import('./pages/Professional'))

function SuspendedGuard({ children }: { children: React.ReactNode }) {
  const { isSuspended } = useIsMaster()
  const location = useLocation()

  // Allow /settings even when suspended (item 7: cobrindo o app, exceto /settings para logout)
  if (isSuspended && location.pathname !== '/settings') {
    return <SuspendedScreen />
  }

  return <>{children}</>
}

function BootLoader() {
  const loadFlags = useFeatureFlagsStore((s) => s.loadFlags)
  const { user } = useAuth()
  const fetchTasks = useAppStore((s) => s.fetchTasks)
  const fetchHabits = useAppStore((s) => s.fetchHabits)
  const loadSiteData = useSiteSettingsStore((s) => s.loadSiteData)
  const { brandName } = useBrandName()
  const resetUserDataState = useAppStore((s) => s.resetUserDataState)
  const lastFetchedUserIdRef = useRef<string | null>(null)
  const lastFocusFetchTimeRef = useRef<number>(0)
  const isCheckingResetRef = useRef(false)

  // Função auxiliar para verificar account_reset_at do usuário autenticado
  const checkAccountReset = async (userId: string) => {
    if (isCheckingResetRef.current) return
    isCheckingResetRef.current = true
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('account_reset_at')
        .eq('id', userId)
        .single()

      if (error || !data) return

      const accountResetAt = (data as any)?.account_reset_at
      if (!accountResetAt) return

      const resetTimestamp = new Date(accountResetAt).getTime()
      if (isNaN(resetTimestamp)) return

      const localSeen = localStorage.getItem('vt_last_reset_seen')
      const localSeenTimestamp = localSeen ? new Date(localSeen).getTime() : 0

      // Se o carimbo do banco for mais recente que o local visto
      if (resetTimestamp > localSeenTimestamp) {
        // Limpar as chaves vt_* relacionadas a dados (preservar preferências de sessão/tema/login)
        const keysToPreserve = new Set([
          'vt_last_reset_seen',
          'theme',
          'vite-ui-theme',
          'supabase.auth.token',
          'sb-',
        ])

        const toRemove: string[] = []
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i)
          if (!key) continue
          if (keysToPreserve.has(key)) continue
          if (key.startsWith('sb-')) continue // sessao supabase
          if (key.startsWith('vt_')) {
            // Preservar tours dismissed? vt_tour_dismissed_*
            if (key.startsWith('vt_tour_dismissed_')) continue
            toRemove.push(key)
          }
        }
        toRemove.forEach((k) => localStorage.removeItem(k))

        // Resetar o estado da useAppStore para vazio
        resetUserDataState()

        // Gravar vt_last_reset_seen com o carimbo atualizado
        localStorage.setItem('vt_last_reset_seen', accountResetAt)

        // Toast de aviso
        toast.info('Sua conta foi atualizada pelo administrador')

        // Sincronizar novamente do banco
        await fetchTasks()
        await fetchHabits()
      }
    } catch (err) {
      console.warn('Erro ao verificar account_reset_at:', err)
    } finally {
      isCheckingResetRef.current = false
    }
  }

  // 0. Carregar configurações de site_settings (whitelabel) e sincronizar document.title
  useEffect(() => {
    loadSiteData()
  }, [loadSiteData])

  useEffect(() => {
    if (brandName) {
      document.title = brandName
    }
  }, [brandName])

  // 1. Plug principal: fetchTasks e fetchHabits quando usuário autenticado fica disponível + checar reset
  useEffect(() => {
    loadFlags(user?.id)

    if (user?.id) {
      if (lastFetchedUserIdRef.current !== user.id) {
        lastFetchedUserIdRef.current = user.id
        lastFocusFetchTimeRef.current = Date.now()
        checkAccountReset(user.id).then(() => {
          fetchTasks()
          fetchHabits()
        })
      }
    } else {
      lastFetchedUserIdRef.current = null
    }
  }, [loadFlags, user?.id, fetchTasks, fetchHabits])

  // 2. Frescor automático: listener de visibilitychange e focus com debounce (mínimo 15s) + checagem de reset
  useEffect(() => {
    if (!user?.id) return

    const handleFreshen = () => {
      if (document.visibilityState === 'hidden') return
      const now = Date.now()
      // Stale-time (Perf Parte 2): só refetch se a última busca tem mais de DATA_STALE_MS (60s)
      if (now - lastFocusFetchTimeRef.current < DATA_STALE_MS) return
      lastFocusFetchTimeRef.current = now
      checkAccountReset(user.id)
      fetchTasks()
      fetchHabits()
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        handleFreshen()
      }
    }

    window.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('focus', handleFreshen)

    return () => {
      window.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('focus', handleFreshen)
    }
  }, [user?.id, fetchTasks, fetchHabits])

  return null
}

function AppInner() {
  // Perf Parte 1: pré-carrega Dashboard/Tasks em idle (após o primeiro paint)
  useIdleRoutePreload()
  return (
    <AppStoreProvider>
      <BootLoader />
      <OnlineSyncListener />
      <FocusRadarProvider>
        <BrowserRouter>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <Routes>
              {/* Rotas Públicas */}
              <Route
                path="/"
                element={
                  <LazyRoute>
                    <Landing />
                  </LazyRoute>
                }
              />
              <Route
                path="/login"
                element={
                  <LazyRoute>
                    <Login />
                  </LazyRoute>
                }
              />
              <Route
                path="/reset-password"
                element={
                  <LazyRoute>
                    <ResetPassword />
                  </LazyRoute>
                }
              />

              {/* Rotas Protegidas dentro do Layout e SuspendedGuard */}
              <Route
                element={
                  <RequireAuth>
                    <SuspendedGuard>
                      <Layout />
                    </SuspendedGuard>
                  </RequireAuth>
                }
              >
                <Route
                  path="/dashboard"
                  element={
                    <LazyRoute>
                      <Dashboard />
                    </LazyRoute>
                  }
                />
                <Route
                  path="/tasks"
                  element={
                    <LazyRoute>
                      <FeatureGate featureKey="tasks">
                        <Tasks />
                      </FeatureGate>
                    </LazyRoute>
                  }
                />
                <Route
                  path="/health"
                  element={
                    <LazyRoute>
                      <FeatureGate featureKey="health">
                        <Health />
                      </FeatureGate>
                    </LazyRoute>
                  }
                />
                <Route
                  path="/studies"
                  element={
                    <LazyRoute>
                      <FeatureGate featureKey="studies">
                        <Studies />
                      </FeatureGate>
                    </LazyRoute>
                  }
                />
                <Route
                  path="/finance"
                  element={
                    <LazyRoute>
                      <FeatureGate featureKey="finance">
                        <Finance />
                      </FeatureGate>
                    </LazyRoute>
                  }
                />
                <Route path="/analytics" element={<Navigate to="/dashboard" replace />} />
                <Route
                  path="/master"
                  element={
                    <LazyRoute>
                      <MasterRouteGuard>
                        <Master />
                      </MasterRouteGuard>
                    </LazyRoute>
                  }
                />
                <Route
                  path="/professional"
                  element={
                    <LazyRoute>
                      <ProfessionalRouteGuard>
                        <Professional />
                      </ProfessionalRouteGuard>
                    </LazyRoute>
                  }
                />
                <Route
                  path="/social"
                  element={
                    <LazyRoute>
                      <Social />
                    </LazyRoute>
                  }
                />
                <Route path="/profile" element={<Navigate to="/social?tab=perfil" replace />} />
                <Route
                  path="/u/:usernameParam"
                  element={
                    <LazyRoute>
                      <Profile />
                    </LazyRoute>
                  }
                />
                <Route
                  path="/settings"
                  element={
                    <LazyRoute>
                      <Settings />
                    </LazyRoute>
                  }
                />
              </Route>
              <Route
                path="*"
                element={
                  <LazyRoute>
                    <NotFound />
                  </LazyRoute>
                }
              />
            </Routes>
          </TooltipProvider>
        </BrowserRouter>
      </FocusRadarProvider>
    </AppStoreProvider>
  )
}

function OnlineSyncListener() {
  useOnlineSync()
  return null
}

const App = () => {
  useServiceWorker()
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <AuthProvider>
        <AppInner />
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
