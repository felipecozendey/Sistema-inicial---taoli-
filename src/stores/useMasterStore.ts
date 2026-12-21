import { create } from './create-store'
import { supabase } from '@/lib/supabase/client'
import { extractEdgeFunctionError } from '@/lib/supabase/functions'
import { toast } from 'sonner'
import { useEffect, useState, useCallback, useRef } from 'react'
import { useAuth } from '@/hooks/use-auth'
import { useSiteSettingsStore } from './useSiteSettingsStore'
import type { Tables } from '@/lib/supabase/types'

export type ProfileRow = Tables<'profiles'>

// Tabelas `billings`/`feature_flags`/`admin_audit_logs` não existem no schema
// reconstruído; tipos locais mantêm o contrato de mapeamento e os acessos usam
// cast no cliente (convenção do projeto, ver use-professional-patient-write.ts).
export interface BillingRow {
  id: string
  user_id: string
  description: string
  amount: number
  due_date: string
  status: string | null
  paid_at: string | null
  created_by: string | null
  created_at: string
  [key: string]: unknown
}

export interface FeatureFlagRow {
  id: string
  key: string
  label: string
  description: string | null
  enabled: boolean
  updated_at: string
  [key: string]: unknown
}

export interface AdminAuditLogRow {
  id: string
  actor_id: string | null
  actor_email: string | null
  action: string
  target_user_id: string | null
  target_email: string | null
  details: Record<string, unknown> | null
  created_at: string
  [key: string]: unknown
}

export interface Profile {
  id: string
  email: string
  displayName: string | null
  role: 'master' | 'user'
  status: 'active' | 'suspended'
  is_professional?: boolean
  createdAt: string
  updatedAt: string
}

export interface Billing {
  id: string
  userId: string
  description: string
  amount: number
  dueDate: string
  status: 'pending' | 'paid' | 'overdue'
  paidAt: string | null
  createdBy: string | null
  createdAt: string
  userName?: string
  userEmail?: string
}

export interface FeatureFlag {
  id: string
  key: string
  label: string
  description: string | null
  enabled: boolean
  updatedAt: string
}

export interface AdminAuditLog {
  id: string
  actorId: string | null
  actorEmail: string | null
  action: string
  targetUserId: string | null
  targetEmail: string | null
  details: Record<string, unknown>
  createdAt: string
}

export interface MasterStats {
  totalUsers: number
  totalMasters: number
  totalActive: number
  totalSuspended: number
  newUsers7d: number
  newUsers30d: number
}

export interface CreateUserData {
  email: string
  displayName?: string
  password?: string | null
  sendEmail: boolean
}

export interface CreateUserResult {
  user: Profile
  passwordGenerated: boolean
  generatedPassword: string | null
  emailSent: boolean
  hasEmailProvider: boolean
}

interface MasterState {
  profiles: Profile[]
  billings: Billing[]
  featureFlags: FeatureFlag[]
  auditLogs: AuditLogRecord[]
  loading: boolean
  error: string | null

  // Fetch
  loadMasterData: () => Promise<void>

  // User management
  createUser: (data: CreateUserData) => Promise<CreateUserResult | null>
  setRole: (userId: string, newRole: 'master' | 'user') => Promise<boolean>
  setProfessional: (userId: string, isProf: boolean) => Promise<boolean>
  suspendUser: (userId: string) => Promise<boolean>
  reactivateUser: (userId: string) => Promise<boolean>
  deleteUser: (userId: string) => Promise<boolean>
  updateUserProfile: (
    id: string,
    data: {
      display_name?: string
      email?: string
      role?: 'master' | 'user'
      status?: 'active' | 'suspended'
    },
  ) => Promise<{ ok: boolean; error?: string }>
  resetUserPassword: (
    id: string,
    password?: string,
  ) => Promise<{ ok: boolean; password?: string; error?: string; has_email_provider?: boolean }>
  sendPasswordEmail: (
    id: string,
    password: string,
  ) => Promise<{ ok: boolean; error?: string; has_email_provider?: boolean }>
  resendConfirmationEmail: (
    id: string,
  ) => Promise<{ ok: boolean; action_link?: string; error?: string; has_email_provider?: boolean }>
  getUserDetails: (id: string) => Promise<{
    ok: boolean
    overrides?: Record<string, boolean>
    audit_logs?: AdminAuditLog[]
    has_email_provider?: boolean
    error?: string
  }>
  setUserOverride: (
    id: string,
    featureKey: string,
    enabled: boolean,
  ) => Promise<{ ok: boolean; error?: string }>
  checkEmailProvider: () => Promise<boolean>

  // Billings
  createBilling: (data: {
    userId: string
    description: string
    amount: number
    dueDate: string
  }) => Promise<boolean>
  markBillingPaid: (id: string) => Promise<boolean>

  // Feature flags
  toggleFeature: (key: string, enabled: boolean) => Promise<boolean>
}

export type AuditLogRecord = AdminAuditLog

function mapProfile(
  data:
    | ProfileRow
    | {
        id: string
        email: string
        display_name?: string | null
        role?: string
        status?: string
        is_professional?: boolean | null
        created_at: string
        updated_at: string
      },
): Profile {
  return {
    id: data.id,
    email: data.email,
    // O schema reconstruído usa `name` (sem display_name); mantém fallback.
    displayName: (data as any).display_name ?? (data as any).name ?? null,
    role: data.role === 'master' ? 'master' : 'user',
    status: data.status === 'suspended' ? 'suspended' : 'active',
    is_professional: Boolean((data as any).is_professional),
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  }
}

function mapBilling(data: BillingRow): Billing {
  return {
    id: data.id,
    userId: data.user_id,
    description: data.description,
    amount: Number(data.amount || 0),
    dueDate: data.due_date,
    status: (data.status as Billing['status']) || 'pending',
    paidAt: data.paid_at ?? null,
    createdBy: data.created_by ?? null,
    createdAt: data.created_at,
  }
}

function mapFeatureFlag(data: FeatureFlagRow): FeatureFlag {
  return {
    id: data.id,
    key: data.key,
    label: data.label,
    description: data.description ?? null,
    enabled: Boolean(data.enabled),
    updatedAt: data.updated_at,
  }
}

function mapAuditLog(data: AdminAuditLogRow): AdminAuditLog {
  return {
    id: data.id,
    actorId: data.actor_id ?? null,
    actorEmail: data.actor_email ?? null,
    action: data.action,
    targetUserId: data.target_user_id ?? null,
    targetEmail: data.target_email ?? null,
    details:
      typeof data.details === 'object' && data.details !== null
        ? (data.details as Record<string, unknown>)
        : {},
    createdAt: data.created_at,
  }
}

export const useMasterStore = create<MasterState>((set, get) => ({
  profiles: [],
  billings: [],
  featureFlags: [],
  auditLogs: [],
  loading: false,
  error: null,

  loadMasterData: async () => {
    set({ loading: true, error: null })
    try {
      const [profilesRes, billingsRes, flagsRes, logsRes] = await Promise.all([
        supabase.from('profiles').select('*').order('created_at', { ascending: false }),
        (supabase as any).from('billings').select('*').order('due_date', { ascending: false }),
        (supabase as any).from('feature_flags').select('*').order('label', { ascending: true }),
        (supabase as any)
          .from('admin_audit_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100),
      ])

      // Also trigger loading of site_settings and content_flags for the Master panel
      useSiteSettingsStore.getState().loadSiteData()

      // Perfis falham apenas com erro real (toast); billings/feature_flags/admin_audit_logs
      // não existem no banco atual — erro nelas vira lista vazia, sem derrubar o painel.
      if (profilesRes.error) throw profilesRes.error

      const mappedProfiles = (profilesRes.data || []).map(mapProfile)
      const profileMap = new Map<string, Profile>(mappedProfiles.map((p) => [p.id, p]))

      const mappedBillings = (billingsRes.data || []).map((b) => {
        const item = mapBilling(b)
        const user = profileMap.get(item.userId)
        item.userName = user?.displayName || user?.email || 'Usuário'
        item.userEmail = user?.email || ''
        return item
      })

      const mappedFlags = (flagsRes.data || []).map(mapFeatureFlag)
      const mappedLogs = (logsRes.data || []).map(mapAuditLog)

      set({
        profiles: mappedProfiles,
        billings: mappedBillings,
        featureFlags: mappedFlags,
        auditLogs: mappedLogs,
        loading: false,
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro ao carregar dados do painel Master'
      set({ error: message, loading: false })
      toast.error('Erro ao carregar dados do painel Master')
    }
  },

  createUser: async (data: CreateUserData) => {
    try {
      const { data: resData, error } = await supabase.functions.invoke('manage-users', {
        body: {
          action: 'create_user',
          email: data.email,
          display_name: data.displayName,
          password: data.password,
          send_email: data.sendEmail,
        },
      })

      if (error || !resData?.ok) {
        const errorMsg = await extractEdgeFunctionError(
          error ?? new Error(resData?.error || 'Falha ao criar usuário'),
          'Falha ao criar usuário',
        )
        toast.error(errorMsg)
        return null
      }

      const createdUser = mapProfile(resData.data.user)

      // Optimistic/immediate add to state
      set((state) => ({
        profiles: [createdUser, ...state.profiles.filter((p) => p.id !== createdUser.id)],
        auditLogs: [
          {
            id: 'temp-' + Date.now(),
            actorId: null,
            actorEmail: 'Você (Master)',
            action: 'create_user',
            targetUserId: createdUser.id,
            targetEmail: createdUser.email,
            details: {
              email_sent: resData.data.email_sent,
              password_generated: resData.data.password_generated,
            },
            createdAt: new Date().toISOString(),
          },
          ...state.auditLogs,
        ],
      }))

      toast.success(`Usuário ${createdUser.email} criado com sucesso!`)
      return {
        user: createdUser,
        passwordGenerated: Boolean(resData.data.password_generated),
        generatedPassword: resData.data.generated_password || null,
        emailSent: Boolean(resData.data.email_sent),
        hasEmailProvider: Boolean(resData.data.has_email_provider),
      }
    } catch (err) {
      const message = await extractEdgeFunctionError(err, 'Erro inesperado ao criar usuário')
      toast.error(message)
      return null
    }
  },

  setProfessional: async (userId: string, isProf: boolean) => {
    const prevProfiles = get().profiles
    const target = prevProfiles.find((p) => p.id === userId)
    if (!target) return false

    // Optimistic update
    set({
      profiles: prevProfiles.map((p) => (p.id === userId ? { ...p, is_professional: isProf } : p)),
    })

    try {
      // RPC `set_user_professional` não existe no banco reconstruído; cast no
      // cliente segue a convenção do projeto.
      const { error } = await (supabase as any).rpc('set_user_professional', {
        target: userId,
        is_prof: isProf,
      })

      if (error) throw error

      toast.success(`Perfil profissional ${isProf ? 'concedido' : 'revogado'} com sucesso!`)
      return true
    } catch (err) {
      // Rollback
      set({ profiles: prevProfiles })
      const message = err instanceof Error ? err.message : 'Falha ao alterar perfil profissional'
      toast.error(message)
      return false
    }
  },

  setRole: async (userId: string, newRole: 'master' | 'user') => {
    const prevProfiles = get().profiles
    const target = prevProfiles.find((p) => p.id === userId)
    if (!target) return false

    // Optimistic update
    set({
      profiles: prevProfiles.map((p) => (p.id === userId ? { ...p, role: newRole } : p)),
    })

    try {
      const { data, error } = await supabase.functions.invoke('manage-users', {
        body: { action: 'set_role', user_id: userId, role: newRole },
      })

      if (error || !data?.ok) {
        throw error ?? new Error(data?.error || 'Erro ao alterar papel')
      }

      toast.success(`Papel do usuário alterado para ${newRole === 'master' ? 'Master' : 'Comum'}`)
      return true
    } catch (err) {
      // Rollback
      set({ profiles: prevProfiles })
      const message = await extractEdgeFunctionError(err, 'Falha ao alterar papel do usuário')
      toast.error(message)
      return false
    }
  },

  suspendUser: async (userId: string) => {
    const prevProfiles = get().profiles
    set({
      profiles: prevProfiles.map((p) => (p.id === userId ? { ...p, status: 'suspended' } : p)),
    })

    try {
      const { data, error } = await supabase.functions.invoke('manage-users', {
        body: { action: 'suspend_user', user_id: userId },
      })

      if (error || !data?.ok) {
        throw error ?? new Error(data?.error || 'Erro ao suspender usuário')
      }

      toast.success('Usuário suspenso com sucesso!')
      return true
    } catch (err) {
      set({ profiles: prevProfiles })
      const message = await extractEdgeFunctionError(err, 'Falha ao suspender usuário')
      toast.error(message)
      return false
    }
  },

  reactivateUser: async (userId: string) => {
    const prevProfiles = get().profiles
    set({
      profiles: prevProfiles.map((p) => (p.id === userId ? { ...p, status: 'active' } : p)),
    })

    try {
      const { data, error } = await supabase.functions.invoke('manage-users', {
        body: { action: 'reactivate_user', user_id: userId },
      })

      if (error || !data?.ok) {
        throw error ?? new Error(data?.error || 'Erro ao reativar usuário')
      }

      toast.success('Usuário reativado com sucesso!')
      return true
    } catch (err) {
      set({ profiles: prevProfiles })
      const message = await extractEdgeFunctionError(err, 'Falha ao reativar usuário')
      toast.error(message)
      return false
    }
  },

  deleteUser: async (userId: string) => {
    const prevProfiles = get().profiles
    const target = prevProfiles.find((p) => p.id === userId)
    if (!target) return false

    // Optimistic removal
    set({
      profiles: prevProfiles.filter((p) => p.id !== userId),
      billings: get().billings.filter((b) => b.userId !== userId),
    })

    try {
      const { data, error } = await supabase.functions.invoke('manage-users', {
        body: { action: 'delete_user', user_id: userId },
      })

      if (error || !data?.ok) {
        throw error ?? new Error(data?.error || 'Erro ao excluir usuário')
      }

      toast.success(`Usuário ${target.email} excluído permanentemente`)
      get().loadMasterData()
      return true
    } catch (err) {
      set({ profiles: prevProfiles })
      const message = await extractEdgeFunctionError(err, 'Falha ao excluir usuário')
      toast.error(message)
      return false
    }
  },

  updateUserProfile: async (id, data) => {
    const prevProfiles = get().profiles
    set({
      profiles: prevProfiles.map((p) =>
        p.id === id
          ? {
              ...p,
              displayName: data.display_name !== undefined ? data.display_name : p.displayName,
              email: data.email || p.email,
              role: data.role || p.role,
              status: data.status || p.status,
            }
          : p,
      ),
    })

    try {
      const { data: resData, error } = await supabase.functions.invoke('manage-users', {
        body: {
          action: 'update_user',
          target_user_id: id,
          ...data,
        },
      })

      if (error || !resData?.ok) {
        throw error ?? new Error(resData?.error || 'Falha ao atualizar usuário')
      }

      toast.success('Perfil atualizado com sucesso!')
      get().loadMasterData()
      return { ok: true }
    } catch (err: any) {
      set({ profiles: prevProfiles })
      const message = await extractEdgeFunctionError(err, 'Erro ao atualizar usuário')
      toast.error(message)
      return { ok: false, error: message }
    }
  },

  resetUserPassword: async (id, password) => {
    try {
      const { data: resData, error } = await supabase.functions.invoke('manage-users', {
        body: {
          action: 'reset_password',
          target_user_id: id,
          password: password || undefined,
        },
      })

      if (error || !resData?.ok) {
        throw error ?? new Error(resData?.error || 'Falha ao redefinir senha')
      }

      toast.success('Senha redefinida com sucesso!')
      return {
        ok: true,
        password: resData?.data?.password,
        has_email_provider: resData?.data?.has_email_provider,
      }
    } catch (err) {
      const message = await extractEdgeFunctionError(err, 'Erro ao redefinir senha')
      toast.error(message)
      return { ok: false, error: message }
    }
  },

  sendPasswordEmail: async (id, password) => {
    try {
      const { data: resData, error } = await supabase.functions.invoke('manage-users', {
        body: {
          action: 'send_password_email',
          target_user_id: id,
          password,
        },
      })

      if (resData?.code === 'EMAIL_PROVIDER_NOT_CONFIGURED') {
        return {
          ok: false,
          has_email_provider: false,
          error: 'Envio de e-mail não configurado — copie a senha/link e envie manualmente.',
        }
      }

      if (error || !resData?.ok) {
        throw error ?? new Error(resData?.error || 'Falha ao enviar e-mail')
      }

      toast.success('Senha enviada por e-mail!')
      return { ok: true, has_email_provider: true }
    } catch (err) {
      const message = await extractEdgeFunctionError(err, 'Erro ao enviar e-mail')
      toast.error(message)
      return { ok: false, error: message }
    }
  },

  resendConfirmationEmail: async (id) => {
    try {
      const { data: resData, error } = await supabase.functions.invoke('manage-users', {
        body: {
          action: 'resend_confirmation',
          target_user_id: id,
        },
      })

      if (error || !resData?.ok) {
        throw error ?? new Error(resData?.error || 'Falha ao processar confirmação')
      }

      const hasEmail = resData?.data?.has_email_provider
      const actionLink = resData?.data?.action_link

      if (hasEmail) {
        toast.success('Link de confirmação enviado!')
      } else {
        toast.info('Envio de e-mail não configurado — copie o link e envie manualmente.')
      }

      return {
        ok: true,
        action_link: actionLink,
        has_email_provider: hasEmail,
      }
    } catch (err) {
      const message = await extractEdgeFunctionError(err, 'Erro ao reenviar confirmação')
      toast.error(message)
      return { ok: false, error: message }
    }
  },

  getUserDetails: async (id) => {
    try {
      const { data: resData, error } = await supabase.functions.invoke('manage-users', {
        body: {
          action: 'get_user_details',
          target_user_id: id,
        },
      })

      if (error || !resData?.ok) {
        throw error ?? new Error(resData?.error || 'Falha ao carregar detalhes')
      }

      const overridesList: Array<{ feature_key: string; enabled: boolean }> =
        resData?.data?.overrides || []
      const overrideMap: Record<string, boolean> = {}
      overridesList.forEach((o) => {
        overrideMap[o.feature_key] = o.enabled
      })

      const rawLogs = resData?.data?.audit_logs || []
      const mappedLogs = rawLogs.map(mapAuditLog)

      return {
        ok: true,
        overrides: overrideMap,
        audit_logs: mappedLogs,
        has_email_provider: resData?.data?.has_email_provider,
      }
    } catch (err) {
      const message = await extractEdgeFunctionError(err, 'Erro ao buscar detalhes')
      toast.error(message)
      return { ok: false, error: message }
    }
  },

  setUserOverride: async (id, featureKey, enabled) => {
    try {
      const { data: resData, error } = await supabase.functions.invoke('manage-users', {
        body: {
          action: 'set_user_override',
          target_user_id: id,
          feature_key: featureKey,
          enabled,
        },
      })

      if (error || !resData?.ok) {
        throw error ?? new Error(resData?.error || 'Falha ao salvar permissão')
      }

      toast.success('Permissão do usuário atualizada!')
      return { ok: true }
    } catch (err) {
      const message = await extractEdgeFunctionError(err, 'Erro ao atualizar permissão')
      toast.error(message)
      return { ok: false, error: message }
    }
  },

  checkEmailProvider: async () => {
    try {
      const { data: resData } = await supabase.functions.invoke('manage-users', {
        body: { action: 'check_email_provider' },
      })
      return Boolean(resData?.data?.has_email_provider)
    } catch {
      return false
    }
  },
  createBilling: async ({ userId, description, amount, dueDate }) => {
    const tempId = 'temp-' + Date.now()
    const targetProfile = get().profiles.find((p) => p.id === userId)

    const optimisticBilling: Billing = {
      id: tempId,
      userId,
      description,
      amount,
      dueDate,
      status: 'pending',
      paidAt: null,
      createdBy: null,
      createdAt: new Date().toISOString(),
      userName: targetProfile?.displayName || targetProfile?.email || 'Usuário',
      userEmail: targetProfile?.email || '',
    }

    set((state) => ({ billings: [optimisticBilling, ...state.billings] }))

    try {
      const { data, error } = await (supabase as any)
        .from('billings')
        .insert({
          user_id: userId,
          description,
          amount,
          due_date: dueDate,
          status: 'pending',
        })
        .select()
        .single()

      if (error) throw error

      // Swap tempId
      const realBilling = mapBilling(data)
      realBilling.userName = optimisticBilling.userName
      realBilling.userEmail = optimisticBilling.userEmail

      set((state) => ({
        billings: state.billings.map((b) => (b.id === tempId ? realBilling : b)),
      }))

      toast.success('Cobrança gerada com sucesso!')
      return true
    } catch (err) {
      // Rollback
      set((state) => ({ billings: state.billings.filter((b) => b.id !== tempId) }))
      const message = err instanceof Error ? err.message : 'Erro ao gerar cobrança'
      toast.error(message)
      return false
    }
  },

  markBillingPaid: async (id: string) => {
    const prevBillings = get().billings
    const target = prevBillings.find((b) => b.id === id)
    if (!target) return false

    const nowIso = new Date().toISOString()
    set({
      billings: prevBillings.map((b) =>
        b.id === id ? { ...b, status: 'paid', paidAt: nowIso } : b,
      ),
    })

    try {
      const { error } = await (supabase as any)
        .from('billings')
        .update({ status: 'paid', paid_at: nowIso })
        .eq('id', id)

      if (error) throw error
      toast.success('Cobrança marcada como paga!')
      return true
    } catch (err) {
      set({ billings: prevBillings })
      const message = err instanceof Error ? err.message : 'Erro ao atualizar cobrança'
      toast.error(message)
      return false
    }
  },

  toggleFeature: async (key: string, enabled: boolean) => {
    const prevFlags = get().featureFlags
    set({
      featureFlags: prevFlags.map((f) => (f.key === key ? { ...f, enabled } : f)),
    })

    try {
      // RPC `set_feature_flag` não existe no banco reconstruído; cast no cliente
      // segue a convenção do projeto.
      const { error } = await (supabase as any).rpc('set_feature_flag', {
        p_key: key,
        p_enabled: enabled,
      })

      if (error) throw error
      toast.success(`Módulo ${enabled ? 'ativado' : 'desativado'} com sucesso!`)
      return true
    } catch (err) {
      set({ featureFlags: prevFlags })
      const message = err instanceof Error ? err.message : 'Erro ao alternar feature flag'
      toast.error(message)
      return false
    }
  },
}))

export type MasterAuthStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface UseIsMasterResult {
  isMaster: boolean
  isSuspended: boolean
  isProfessional: boolean
  loading: boolean
  status: MasterAuthStatus
  errorMessage: string | null
  userProfile: Profile | null
  refetch: () => Promise<void>
}

// In-memory session cache for master status check to avoid re-fetching on every re-render/nav
let cachedUserId: string | null = null
let cachedProfile: Profile | null = null
let cacheTimestamp = 0
const CACHE_TTL_MS = 60000 // 1 minute in memory cache

export function clearMasterProfileCache(): void {
  cachedUserId = null
  cachedProfile = null
  cacheTimestamp = 0
}

const TIMEOUT_MS = 6000
const RETRY_DELAY_MS = 800

function timeoutPromise<T>(ms: number, message: string): Promise<T> {
  return new Promise<T>((_, reject) => {
    const id = setTimeout(() => {
      clearTimeout(id)
      reject(new Error(message))
    }, ms)
  })
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function fetchValidatedMasterProfile(uid: string): Promise<Profile> {
  // 1. Validar sessão (tenta getSession primeiro que é síncrono/rápido de cache, cai em getUser)
  let validUid = uid
  try {
    const { data: sessionData } = await supabase.auth.getSession()
    if (sessionData?.session?.user) {
      validUid = sessionData.session.user.id
    }
  } catch {
    // segue com uid fornecido pelo hook
  }

  // 2. Buscar perfil na tabela profiles com timeout protegido
  const profilePromise = (async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', validUid)
      .maybeSingle()

    if (error) throw error
    if (!data) throw new Error('Perfil não encontrado no sistema.')
    return mapProfile(data)
  })()

  return await Promise.race([
    profilePromise,
    timeoutPromise<never>(TIMEOUT_MS, 'Tempo limite esgotado ao verificar permissões.'),
  ])
}

// Hook useIsMaster: reads current user's profile role with neutral initial state to prevent flash
export function useIsMaster(): UseIsMasterResult {
  const { user } = useAuth()
  const [profile, setProfile] = useState<Profile | null>(() => {
    if (
      user &&
      cachedUserId === user.id &&
      cachedProfile &&
      Date.now() - cacheTimestamp < CACHE_TTL_MS
    ) {
      return cachedProfile
    }
    return null
  })
  const [status, setStatus] = useState<MasterAuthStatus>(() => {
    if (!user) return 'idle'
    if (cachedUserId === user.id && cachedProfile && Date.now() - cacheTimestamp < CACHE_TTL_MS) {
      return 'ready'
    }
    return 'loading'
  })
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const activeFetchId = useRef(0)

  const loadProfile = useCallback(
    async (forceRefresh = false) => {
      const fetchId = ++activeFetchId.current

      if (!user) {
        clearMasterProfileCache()
        setProfile(null)
        setStatus('idle')
        setErrorMessage(null)
        return
      }

      // Check cache
      const now = Date.now()
      if (
        !forceRefresh &&
        cachedUserId === user.id &&
        cachedProfile &&
        now - cacheTimestamp < CACHE_TTL_MS
      ) {
        setProfile(cachedProfile)
        setStatus('ready')
        setErrorMessage(null)
        return
      }

      setStatus('loading')
      setErrorMessage(null)

      let lastError: Error | null = null

      // Attempt 1 + 1 retry (max 2 attempts)
      for (let attempt = 1; attempt <= 2; attempt++) {
        if (activeFetchId.current !== fetchId) return

        try {
          const loaded = await fetchValidatedMasterProfile(user.id)
          if (activeFetchId.current !== fetchId) return

          cachedUserId = user.id
          cachedProfile = loaded
          cacheTimestamp = Date.now()

          setProfile(loaded)
          setStatus('ready')
          setErrorMessage(null)
          return
        } catch (err) {
          lastError = err instanceof Error ? err : new Error(String(err))

          // If attempt 1 fails, wait before retry
          if (attempt === 1) {
            await wait(RETRY_DELAY_MS)
          }
        }
      }

      if (activeFetchId.current !== fetchId) return

      // Definitive error after retry
      clearMasterProfileCache()
      setStatus('error')
      setErrorMessage(
        lastError?.message ||
          'Falha na comunicação com o servidor. Verifique sua conexão e tente novamente.',
      )
    },
    [user],
  )

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  const refetch = useCallback(async () => {
    await loadProfile(true)
  }, [loadProfile])

  const isLoading = status === 'loading'
  // When ready, check role; never assume false silently if status is error
  const isMaster = status === 'ready' && profile?.role === 'master'
  const isSuspended = status === 'ready' && profile?.status === 'suspended'
  const isProfessional = status === 'ready' && Boolean(profile?.is_professional)

  return {
    isMaster,
    isSuspended,
    isProfessional,
    loading: isLoading,
    status,
    errorMessage,
    userProfile: profile,
    refetch,
  }
}
