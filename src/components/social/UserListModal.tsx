import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { PublicProfile } from '@/services/social'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Link } from 'react-router-dom'
import { Users } from 'lucide-react'

interface UserListModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  users: PublicProfile[]
  emptyText: string
}

export function UserListModal({ open, onOpenChange, title, users, emptyText }: UserListModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px] rounded-3xl p-5 border-2 max-h-[80vh] flex flex-col">
        <DialogHeader className="pb-3 border-b">
          <DialogTitle className="text-lg font-black tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-[var(--brand-blue)]" />
            {title} ({users.length})
          </DialogTitle>
        </DialogHeader>

        <div className="overflow-y-auto flex-1 divide-y divide-border/60 py-2">
          {users.length === 0 ? (
            <div className="text-center py-8 text-sm font-semibold text-muted-foreground">
              {emptyText}
            </div>
          ) : (
            users.map((u) => (
              <Link
                key={u.id}
                to={`/u/@${u.username || 'usuario'}`}
                onClick={() => onOpenChange(false)}
                className="flex items-center gap-3 py-3 px-2 rounded-2xl hover:bg-muted/50 transition-colors"
              >
                <Avatar className="w-10 h-10 border-2 border-primary/20">
                  <AvatarImage
                    src={u.avatar_url || ''}
                    alt={u.display_name || u.username || 'usuário'}
                  />
                  <AvatarFallback className="font-black bg-[color-mix(in_srgb,var(--brand-green)_20%,transparent)] text-[var(--brand-green)]">
                    {(u.display_name || u.username || 'U').charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="font-extrabold text-sm truncate">
                    {u.display_name || u.username || 'usuário'}
                  </div>
                  <div className="text-xs font-bold text-[var(--brand-blue)] truncate">
                    @{u.username || 'usuario'}
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
