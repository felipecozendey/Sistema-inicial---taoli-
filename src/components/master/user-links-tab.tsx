import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import { useMasterStore } from '@/stores/useMasterStore'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Link2, Stethoscope, UserPlus, Check, X, Unlink, RefreshCw, Loader2 } from 'lucide-react'

type LinkStatus = 'active' | 'inactive' | 'pending'
type LinkRole = 'patient' | 'professional'
type ManageAction = 'end' | 'delete' | 'approve' | 'reject'

interface UserLinkRow {
  id: string
  professional_id: string
  patient_id: string
  other_id: string
  other_name: string
  other_email: string
  role: LinkRole
  status: LinkStatus
  is_multidisciplinary: boolean
  created_at: string
  updated_at: string
}

interface ProfessionalOption {
  user_id: string
  display_name: string
  email: string
  active_patients_count: number
}

const STATUS_META: Record<
  LinkStatus,
  { label: string; dot: string; badgeClass: string; border: string }
> = {
  active: {
    label: 'Ativo',
    dot: '🟢',
    badgeClass:
      'bg-[color-mix(in_srgb,var(--brand-green)_15%,transparent)] text-[var(--brand-green)] border-[color-mix(in_srgb,var(--brand-green)_40%,transparent)]',
    border: 'border-[color-mix(in_srgb,var(--brand-green)_35%,transparent)]',
  },
  pending: {
    label: 'Pendente',
    dot: '🟡',
    badgeClass: 'bg-amber-500/15 text-amber-600 border-amber-500/40',
    border: 'border-amber-500/50',
  },
  inactive: {
    label: 'Inativo',
    dot: '⚪',
    badgeClass: 'bg-muted text-muted-foreground border-border',
    border: 'border-border',
  },
}

function otherEmailLabel(link: UserLinkRow): string {
  // Perfis offline recebem e-mail sintético @pacientes.offline — nunca exibir.
  if (link.other_email === 'offline') return 'Paciente offline'
  return link.other_email || 'Sem e-mail'
}

async function fetchLinksForUser(userId: string): Promise<UserLinkRow[]> {
  const { data, error } = await (supabase as any).rpc('master_list_links_for_user', {
    p_user_id: userId,
  })
  if (error) throw error
  return (data as UserLinkRow[]) || []
}

function useLinkActions(refresh: () => Promise<void>) {
  const [actingId, setActingId] = useState<string | null>(null)

  const runAction = useCallback(
    async (linkId: string, action: ManageAction, successMsg: string) => {
      setActingId(linkId)
      try {
        const { error } = await (supabase as any).rpc('master_manage_professional_link', {
          p_link_id: linkId,
          p_action: action,
        })
        if (error) throw error
        toast.success(successMsg)
        await refresh()
        return true
      } catch (err: any) {
        toast.error(err?.message || 'Falha ao gerenciar vínculo')
        return false
      } finally {
        setActingId(null)
      }
    },
    [refresh],
  )

  return { actingId, runAction }
}

interface LinkCardProps {
  link: UserLinkRow
  acting: boolean
  onConfirmAction: (linkId: string, action: ManageAction, label: string) => void
}

function MasterLinkCard({ link, acting, onConfirmAction }: LinkCardProps) {
  const meta = STATUS_META[link.status] ?? STATUS_META.inactive
  const emailLabel = otherEmailLabel(link)
  const isOffline = link.other_email === 'offline'

  return (
    <div
      className={`p-3.5 rounded-2xl border-2 bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        link.status === 'pending' ? meta.border : 'border-border'
      }`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          {link.role === 'patient' ? (
            <Stethoscope className="w-4 h-4 text-[var(--brand-blue)] shrink-0" />
          ) : (
            <UserPlus className="w-4 h-4 text-[var(--brand-purple)] shrink-0" />
          )}
          <span className="font-black text-xs text-foreground truncate">{link.other_name}</span>
          <Badge
            variant="outline"
            className={`text-[9px] font-black px-1.5 py-0 rounded-full ${meta.badgeClass}`}
          >
            {meta.dot} {meta.label}
          </Badge>
          {link.is_multidisciplinary && (
            <Badge
              variant="outline"
              className="text-[9px] font-black px-1.5 py-0 rounded-full bg-[color-mix(in_srgb,var(--brand-purple)_15%,transparent)] text-[var(--brand-purple)] border-[color-mix(in_srgb,var(--brand-purple)_40%,transparent)]"
            >
              Multidisciplinar
            </Badge>
          )}
        </div>
        <p
          className={`text-[11px] mt-0.5 font-semibold truncate ${
            isOffline ? 'text-muted-foreground italic' : 'text-muted-foreground'
          }`}
        >
          {emailLabel} • vinculado em {new Date(link.created_at).toLocaleDateString('pt-BR')}
        </p>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {acting && <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />}
        {link.status === 'pending' && (
          <>
            <Button
              type="button"
              size="sm"
              disabled={acting}
              onClick={() => onConfirmAction(link.id, 'approve', 'Vínculo aprovado!')}
              aria-label={`Aprovar vínculo com ${link.other_name}`}
              className="rounded-xl bg-[var(--brand-green)] hover:bg-[color-mix(in_srgb,var(--brand-green)_90%,black)] border-b-2 border-[color-mix(in_srgb,var(--brand-green)_75%,black)] text-white font-black text-[10px] h-8 px-2.5 flex items-center gap-1 active:translate-y-0.5 active:border-b-0"
            >
              <Check className="w-3 h-3" />
              <span>Aprovar</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={acting}
              onClick={() => onConfirmAction(link.id, 'reject', 'Pedido de vínculo rejeitado.')}
              aria-label={`Rejeitar vínculo com ${link.other_name}`}
              className="rounded-xl border-2 font-black text-[10px] h-8 px-2.5 flex items-center gap-1 text-red-500 hover:text-red-600 hover:bg-red-500/10"
            >
              <X className="w-3 h-3" />
              <span>Rejeitar</span>
            </Button>
          </>
        )}
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={acting}
          onClick={() =>
            onConfirmAction(link.id, 'delete', `Vínculo com ${link.other_name} removido.`)
          }
          aria-label={`Desvincular ${link.other_name}`}
          className="rounded-xl border-2 font-black text-[10px] h-8 px-2.5 flex items-center gap-1 text-red-500 hover:text-red-600 hover:bg-red-500/10"
        >
          <Unlink className="w-3 h-3" />
          <span>Desvincular</span>
        </Button>
      </div>
    </div>
  )
}

interface ConfirmState {
  linkId: string
  action: ManageAction
  label: string
  title: string
  description: string
}

interface CreateConfirmState {
  title: string
  description: string
  confirmLabel: string
  run: () => Promise<void>
}

interface LinksListProps {
  links: UserLinkRow[]
  loading: boolean
  filterRole: LinkRole
  emptyText: string
  emptyHint: string
  header: React.ReactNode
  footer?: React.ReactNode
  onRefresh: () => Promise<void>
}

function LinksList({
  links,
  loading,
  filterRole,
  emptyText,
  emptyHint,
  header,
  footer,
  onRefresh,
}: LinksListProps) {
  const { actingId, runAction } = useLinkActions(onRefresh)
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null)

  const myLinks = links.filter((l) => l.role === filterRole)

  const handleConfirmAction = (linkId: string, action: ManageAction, label: string) => {
    const link = myLinks.find((l) => l.id === linkId)
    const actionText =
      action === 'approve'
        ? 'aprovar o pedido de vínculo'
        : action === 'reject'
          ? 'rejeitar o pedido de vínculo'
          : 'desvincular'
    setConfirmState({
      linkId,
      action,
      label,
      title:
        action === 'approve'
          ? `Aprovar vínculo com ${link?.other_name}?`
          : action === 'reject'
            ? `Rejeitar pedido de ${link?.other_name}?`
            : `Desvincular ${link?.other_name}?`,
      description: `Você está prestes a ${actionText} ${
        link?.other_name ? `de ${link.other_name}` : ''
      }. Esta ação é registrada como ação administrativa.`,
    })
  }

  return (
    <div className="space-y-3">
      {header}

      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold text-muted-foreground">
          {myLinks.length} {myLinks.length === 1 ? 'vínculo' : 'vínculos'}
        </p>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          onClick={() => onRefresh()}
          className="h-7 text-[11px] font-bold gap-1 rounded-lg text-muted-foreground"
        >
          <RefreshCw className="w-3 h-3" />
          Atualizar
        </Button>
      </div>

      {loading ? (
        <div className="py-8 flex items-center justify-center gap-2 text-xs text-muted-foreground font-semibold">
          <Loader2 className="w-4 h-4 animate-spin" />
          Carregando vínculos...
        </div>
      ) : myLinks.length === 0 ? (
        <div className="py-8 text-center space-y-1">
          <Link2 className="w-8 h-8 mx-auto text-muted-foreground/40" />
          <p className="text-xs font-black text-muted-foreground">{emptyText}</p>
          <p className="text-[11px] text-muted-foreground">{emptyHint}</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
          {myLinks.map((link) => (
            <MasterLinkCard
              key={link.id}
              link={link}
              acting={actingId === link.id}
              onConfirmAction={handleConfirmAction}
            />
          ))}
        </div>
      )}

      {footer}

      <AlertDialog open={!!confirmState} onOpenChange={(o) => !o && setConfirmState(null)}>
        <AlertDialogContent className="rounded-3xl border-2 max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-center font-black text-lg">
              {confirmState?.title}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center text-xs font-semibold text-muted-foreground">
              {confirmState?.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel className="rounded-2xl border-2 font-bold flex-1">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={!!actingId}
              onClick={async () => {
                if (!confirmState) return
                const ok = await runAction(
                  confirmState.linkId,
                  confirmState.action,
                  confirmState.label,
                )
                if (ok) setConfirmState(null)
              }}
              className={`rounded-2xl font-black flex-1 text-white border-b-4 active:translate-y-0.5 active:border-b-0 ${
                confirmState?.action === 'approve'
                  ? 'bg-[var(--brand-green)] hover:bg-[color-mix(in_srgb,var(--brand-green)_90%,black)] border-[color-mix(in_srgb,var(--brand-green)_75%,black)]'
                  : 'bg-red-500 hover:bg-red-600 border-red-700'
              }`}
            >
              {confirmState?.action === 'approve' ? 'Aprovar' : 'Confirmar'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

// ============================================================================
// ABA "VÍNCULO" — vínculos onde o usuário é o PACIENTE (aba visível para todos)
// ============================================================================
export function UserPatientLinksTab({ userId }: { userId: string }) {
  const [links, setLinks] = useState<UserLinkRow[]>([])
  const [loading, setLoading] = useState(true)
  const [professionals, setProfessionals] = useState<ProfessionalOption[]>([])
  const [selectedProf, setSelectedProf] = useState('')
  const [creating, setCreating] = useState(false)
  const [createConfirm, setCreateConfirm] = useState<CreateConfirmState | null>(null)

  const loadLinks = useCallback(async () => {
    try {
      const rows = await fetchLinksForUser(userId)
      setLinks(rows)
    } catch (err: any) {
      toast.error(err?.message || 'Falha ao carregar vínculos')
    } finally {
      setLoading(false)
    }
  }, [userId])

  const loadProfessionals = useCallback(async () => {
    try {
      const { data, error } = await (supabase as any).rpc('master_list_professional_profiles')
      if (error) throw error
      setProfessionals(((data as ProfessionalOption[]) || []).filter((p) => p.user_id !== userId))
    } catch (err: any) {
      toast.error(err?.message || 'Falha ao carregar lista de profissionais')
    }
  }, [userId])

  useEffect(() => {
    setLoading(true)
    loadLinks()
    loadProfessionals()
  }, [loadLinks, loadProfessionals])

  const handleCreate = async () => {
    if (!selectedProf) return
    setCreating(true)
    try {
      const { error } = await (supabase as any).rpc('master_create_professional_link', {
        p_professional_id: selectedProf,
        p_patient_id: userId,
      })
      if (error) throw error
      toast.success('Vínculo criado com sucesso!')
      setSelectedProf('')
      await loadLinks()
    } catch (err: any) {
      toast.error(err?.message || 'Falha ao criar vínculo')
    } finally {
      setCreating(false)
      setCreateConfirm(null)
    }
  }

  const profName = professionals.find((p) => p.user_id === selectedProf)?.display_name

  return (
    <>
      <LinksList
        links={links}
        loading={loading}
        filterRole="patient"
        emptyText="Nenhum vínculo"
        emptyHint="Este usuário não está vinculado a nenhum profissional."
        header={
          <div className="p-3.5 rounded-2xl bg-muted/40 border-2 space-y-2.5">
            <h4 className="font-black text-xs text-foreground uppercase tracking-wider">
              Profissionais deste usuário
            </h4>
            <p className="text-[11px] text-muted-foreground">
              Vínculos onde este usuário é o paciente. Pendências de consultório podem ser aprovadas
              ou rejeitadas aqui.
            </p>
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <div className="flex-1 space-y-1">
                <Label htmlFor="select-professional" className="sr-only">
                  Vincular a profissional
                </Label>
                <select
                  id="select-professional"
                  value={selectedProf}
                  onChange={(e) => setSelectedProf(e.target.value)}
                  className="w-full rounded-2xl font-semibold border-2 bg-background text-xs h-10 px-3"
                >
                  <option value="">Vincular a um profissional...</option>
                  {professionals.map((p) => (
                    <option key={p.user_id} value={p.user_id}>
                      {p.display_name} ({p.email})
                    </option>
                  ))}
                </select>
              </div>
              <Button
                type="button"
                disabled={!selectedProf || creating}
                onClick={() =>
                  setCreateConfirm({
                    title: `Vincular este usuário a ${profName}?`,
                    description:
                      'O vínculo será criado como ativo imediatamente, com os dados do perfil preenchidos.',
                    confirmLabel: 'Criar vínculo',
                    run: handleCreate,
                  })
                }
                className="rounded-2xl bg-[var(--brand-blue)] hover:bg-[color-mix(in_srgb,var(--brand-blue)_90%,black)] border-b-4 border-[color-mix(in_srgb,var(--brand-blue)_75%,black)] text-white font-black text-xs h-10 px-4 flex items-center gap-1.5 active:translate-y-0.5 active:border-b-0 shrink-0"
              >
                {creating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Stethoscope className="w-4 h-4" />
                )}
                <span>Vincular</span>
              </Button>
            </div>
          </div>
        }
        onRefresh={loadLinks}
      />

      <AlertDialog open={!!createConfirm} onOpenChange={(o) => !o && setCreateConfirm(null)}>
        <AlertDialogContent className="rounded-3xl border-2 max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-center font-black text-lg">
              {createConfirm?.title}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center text-xs font-semibold text-muted-foreground">
              {createConfirm?.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel className="rounded-2xl border-2 font-bold flex-1">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={creating}
              onClick={createConfirm?.run}
              className="rounded-2xl font-black flex-1 bg-[var(--brand-blue)] hover:bg-[color-mix(in_srgb,var(--brand-blue)_90%,black)] border-b-4 border-[color-mix(in_srgb,var(--brand-blue)_75%,black)] text-white active:translate-y-0.5 active:border-b-0"
            >
              {createConfirm?.confirmLabel}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

// ============================================================================
// ABA "VÍNCULOS PRO" — vínculos onde o usuário é o PROFISSIONAL (só is_professional)
// ============================================================================
export function UserProLinksTab({ userId }: { userId: string }) {
  const profiles = useMasterStore((s) => s.profiles)
  const [links, setLinks] = useState<UserLinkRow[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState('')
  const [createConfirm, setCreateConfirm] = useState<CreateConfirmState | null>(null)

  const loadLinks = useCallback(async () => {
    try {
      const rows = await fetchLinksForUser(userId)
      setLinks(rows)
    } catch (err: any) {
      toast.error(err?.message || 'Falha ao carregar vínculos')
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    setLoading(true)
    loadLinks()
  }, [loadLinks])

  // Pacientes elegíveis: usuários reais ainda não vinculados a este profissional
  // (qualquer status — o UNIQUE(professional_id, patient_id) bloquearia recriar).
  const linkedPatientIds = new Set(links.map((l) => l.patient_id))
  const eligiblePatients = profiles.filter((p) => p.id !== userId && !linkedPatientIds.has(p.id))

  const handleCreate = async () => {
    if (!selectedPatient) return
    setCreating(true)
    try {
      const { error } = await (supabase as any).rpc('master_create_professional_link', {
        p_professional_id: userId,
        p_patient_id: selectedPatient,
      })
      if (error) throw error
      toast.success('Paciente vinculado com sucesso!')
      setSelectedPatient('')
      await loadLinks()
    } catch (err: any) {
      toast.error(err?.message || 'Falha ao criar vínculo')
    } finally {
      setCreating(false)
      setCreateConfirm(null)
    }
  }

  const patientName = eligiblePatients.find((p) => p.id === selectedPatient)

  return (
    <>
      <LinksList
        links={links}
        loading={loading}
        filterRole="professional"
        emptyText="Nenhum vínculo"
        emptyHint="Este profissional ainda não tem pacientes vinculados."
        header={
          <div className="p-3.5 rounded-2xl bg-[color-mix(in_srgb,var(--brand-blue)_10%,transparent)] border-2 border-[color-mix(in_srgb,var(--brand-blue)_30%,transparent)] space-y-2.5">
            <h4 className="font-black text-xs text-foreground uppercase tracking-wider">
              Pacientes deste profissional
            </h4>
            <p className="text-[11px] text-muted-foreground">
              Consultório deste usuário. Pedidos pendentes aparecem com destaque e podem ser
              aprovados ou rejeitados.
            </p>
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <div className="flex-1 space-y-1">
                <Label htmlFor="select-patient" className="sr-only">
                  Adicionar paciente
                </Label>
                <select
                  id="select-patient"
                  value={selectedPatient}
                  onChange={(e) => setSelectedPatient(e.target.value)}
                  className="w-full rounded-2xl font-semibold border-2 bg-background text-xs h-10 px-3"
                >
                  <option value="">Adicionar paciente...</option>
                  {eligiblePatients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.displayName || p.email} ({p.email})
                    </option>
                  ))}
                </select>
              </div>
              <Button
                type="button"
                disabled={!selectedPatient || creating}
                onClick={() =>
                  setCreateConfirm({
                    title: `Vincular ${patientName?.displayName || patientName?.email} como paciente?`,
                    description:
                      'O vínculo será criado como ativo imediatamente, com os dados do perfil preenchidos.',
                    confirmLabel: 'Adicionar paciente',
                    run: handleCreate,
                  })
                }
                className="rounded-2xl bg-[var(--brand-purple)] hover:bg-[color-mix(in_srgb,var(--brand-purple)_90%,black)] border-b-4 border-[color-mix(in_srgb,var(--brand-purple)_75%,black)] text-white font-black text-xs h-10 px-4 flex items-center gap-1.5 active:translate-y-0.5 active:border-b-0 shrink-0"
              >
                {creating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <UserPlus className="w-4 h-4" />
                )}
                <span>Adicionar</span>
              </Button>
            </div>
          </div>
        }
        onRefresh={loadLinks}
      />

      <AlertDialog open={!!createConfirm} onOpenChange={(o) => !o && setCreateConfirm(null)}>
        <AlertDialogContent className="rounded-3xl border-2 max-w-md">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-center font-black text-lg">
              {createConfirm?.title}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-center text-xs font-semibold text-muted-foreground">
              {createConfirm?.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel className="rounded-2xl border-2 font-bold flex-1">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={creating}
              onClick={createConfirm?.run}
              className="rounded-2xl font-black flex-1 bg-[var(--brand-purple)] hover:bg-[color-mix(in_srgb,var(--brand-purple)_90%,black)] border-b-4 border-[color-mix(in_srgb,var(--brand-purple)_75%,black)] text-white active:translate-y-0.5 active:border-b-0"
            >
              {createConfirm?.confirmLabel}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
