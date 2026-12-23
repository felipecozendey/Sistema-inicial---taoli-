import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { GroupMember } from '@/services/social'
import { useSocialStore } from '@/stores/useSocialStore'
import { Link } from 'react-router-dom'
import { Users, Check, X, UserX, Clock, Shield, Loader2, Crown, Tag } from 'lucide-react'
import { isProUser } from '@/hooks/use-pro-features'
import { AssignTagModal } from './pro/AssignTagModal'

interface ManageGroupModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  groupId: string
  groupName: string
}

export function ManageGroupModal({
  open,
  onOpenChange,
  groupId,
  groupName,
}: ManageGroupModalProps) {
  const { currentGroupMembers, respondMembershipRequest, removeMemberFromGroup } = useSocialStore()
  const [activeTab, setActiveTab] = useState<'pending' | 'members'>('pending')
  const [processingId, setProcessingId] = useState<string | null>(null)
  const [tagModalOpen, setTagModalOpen] = useState(false)
  const [selectedUserForTag, setSelectedUserForTag] = useState<{ id: string; name: string } | null>(
    null,
  )

  const isPro = isProUser({ is_professional: true })

  const handleOpenTag = (uid: string, uname: string) => {
    setSelectedUserForTag({ id: uid, name: uname })
    setTagModalOpen(true)
  }

  const pendingMembers = currentGroupMembers.filter((m) => m.status === 'pending')
  const activeMembers = currentGroupMembers.filter((m) => m.status === 'member')

  const handleRespond = async (targetUserId: string, action: 'member' | 'reject') => {
    setProcessingId(targetUserId)
    try {
      await respondMembershipRequest(groupId, targetUserId, action)
    } finally {
      setProcessingId(null)
    }
  }

  const handleRemove = async (targetUserId: string) => {
    setProcessingId(targetUserId)
    try {
      await removeMemberFromGroup(groupId, targetUserId)
    } finally {
      setProcessingId(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl border-2 sm:max-w-md max-h-[85vh] flex flex-col p-5">
        <DialogHeader className="text-left space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-2xl bg-[color-mix(in_srgb,var(--brand-green)_15%,transparent)] text-[var(--brand-green)] border-2 border-[color-mix(in_srgb,var(--brand-green)_30%,transparent)]">
              <Users className="w-5 h-5" />
            </span>
            <div>
              <DialogTitle className="text-lg font-black text-foreground truncate">
                Gerenciar {groupName}
              </DialogTitle>
              <DialogDescription className="text-xs font-semibold text-muted-foreground">
                Aprove solicitações e gerencie quem faz parte do seu grupo.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={(val) => setActiveTab(val as 'pending' | 'members')}
          className="flex-1 flex flex-col min-h-0 pt-2"
        >
          <TabsList className="grid grid-cols-2 p-1 rounded-2xl bg-muted/60 border-2">
            <TabsTrigger
              value="pending"
              className="rounded-xl text-xs font-black transition-all data-[state=active]:bg-[var(--brand-amber)] data-[state=active]:text-neutral-900 gap-1.5"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Pendentes ({pendingMembers.length})</span>
            </TabsTrigger>
            <TabsTrigger
              value="members"
              className="rounded-xl text-xs font-black transition-all data-[state=active]:bg-[var(--brand-green)] data-[state=active]:text-white gap-1.5"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Membros ({activeMembers.length})</span>
            </TabsTrigger>
          </TabsList>

          {/* Tab Pendentes */}
          <TabsContent value="pending" className="flex-1 overflow-y-auto mt-3 pr-1 space-y-2">
            {pendingMembers.length === 0 ? (
              <div className="py-8 text-center space-y-1">
                <Check className="w-8 h-8 text-[var(--brand-green)] mx-auto mb-2" />
                <p className="text-xs font-extrabold text-foreground">
                  Nenhuma solicitação pendente
                </p>
                <p className="text-[11px] text-muted-foreground font-medium">
                  Novos pedidos para entrar no grupo aparecerão aqui.
                </p>
              </div>
            ) : (
              pendingMembers.map((member) => {
                const user = member.user
                const displayName = user?.display_name || user?.username || 'Usuário'
                const isProcessing = processingId === member.user_id

                return (
                  <div
                    key={member.user_id}
                    className="p-3 rounded-2xl border-2 bg-card flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-full overflow-hidden bg-muted border shrink-0">
                        {user?.avatar_url ? (
                          <img
                            src={user.avatar_url}
                            alt={displayName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-[color-mix(in_srgb,var(--brand-green)_20%,transparent)] text-[var(--brand-green)] font-black text-xs">
                            {displayName.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <Link
                          to={`/u/@${user?.username || 'user'}`}
                          className="text-xs font-black hover:underline truncate block text-foreground"
                        >
                          {displayName}
                        </Link>
                        <span className="text-[11px] text-[var(--brand-blue)] font-bold block">
                          @{user?.username || 'user'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button
                        size="sm"
                        onClick={() => handleRespond(member.user_id, 'member')}
                        disabled={isProcessing}
                        className="rounded-xl h-8 px-2.5 font-bold text-xs bg-[var(--brand-green)] hover:bg-[color-mix(in_srgb,var(--brand-green)_90%,transparent)] border-b-2 edge-primary text-white cursor-pointer"
                      >
                        {isProcessing ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <>
                            <Check className="w-3.5 h-3.5 mr-1" /> Aprovar
                          </>
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRespond(member.user_id, 'reject')}
                        disabled={isProcessing}
                        className="rounded-xl h-8 px-2 font-bold text-xs text-destructive hover:text-destructive border-2 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                )
              })
            )}
          </TabsContent>

          {/* Tab Membros Ativos */}
          <TabsContent value="members" className="flex-1 overflow-y-auto mt-3 pr-1 space-y-2">
            {activeMembers.map((member) => {
              const user = member.user
              const displayName = user?.display_name || user?.username || 'Usuário'
              const isOwner = member.role === 'owner'
              const isProcessing = processingId === member.user_id

              return (
                <div
                  key={member.user_id}
                  className="p-3 rounded-2xl border-2 bg-card flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-full overflow-hidden bg-muted border shrink-0">
                      {user?.avatar_url ? (
                        <img
                          src={user.avatar_url}
                          alt={displayName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-[color-mix(in_srgb,var(--brand-green)_20%,transparent)] text-[var(--brand-green)] font-black text-xs">
                          {displayName.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <Link
                          to={`/u/@${user?.username || 'user'}`}
                          className="text-xs font-black hover:underline truncate text-foreground"
                        >
                          {displayName}
                        </Link>
                        {isOwner && (
                          <Badge className="bg-[var(--brand-purple)] text-white text-[9px] font-black uppercase px-1.5 py-0.2 rounded-md flex items-center gap-0.5">
                            <Crown className="w-2.5 h-2.5" /> Dono
                          </Badge>
                        )}
                      </div>
                      <span className="text-[11px] text-[var(--brand-blue)] font-bold block">
                        @{user?.username || 'user'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* Pro feature: Conceder tag */}
                    {isPro && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleOpenTag(member.user_id, user?.username || displayName)}
                        title="Conceder Tag neste grupo"
                        className="rounded-xl h-8 px-2 text-xs font-bold text-[var(--brand-purple)] hover:bg-[color-mix(in_srgb,var(--brand-purple)_10%,transparent)] gap-1 cursor-pointer"
                      >
                        <Tag className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Tag</span>
                      </Button>
                    )}

                    {!isOwner && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRemove(member.user_id)}
                        disabled={isProcessing}
                        title="Remover membro do grupo"
                        className="rounded-xl h-8 px-2.5 font-bold text-xs text-destructive hover:text-destructive border-2 gap-1 cursor-pointer"
                      >
                        {isProcessing ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <>
                            <UserX className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Remover</span>
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </TabsContent>
        </Tabs>
      </DialogContent>

      {/* Assign Tag Modal */}
      {selectedUserForTag && (
        <AssignTagModal
          open={tagModalOpen}
          onOpenChange={setTagModalOpen}
          groupId={groupId}
          targetUserId={selectedUserForTag.id}
          targetUserName={selectedUserForTag.name}
        />
      )}
    </Dialog>
  )
}
