import { useState } from 'react'
import { z } from 'zod'
import { toast } from 'sonner'
import { Loader2, Mail } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { GameButton } from '@/components/ui/game-button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase/client'

const emailSchema = z.string().email('Informe um e-mail válido, como nome@exemplo.com')

interface ForgotPasswordModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultEmail?: string
}

export function ForgotPasswordModal({
  open,
  onOpenChange,
  defaultEmail = '',
}: ForgotPasswordModalProps) {
  const [email, setEmail] = useState(defaultEmail)
  const [emailError, setEmailError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)

  // Sincroniza com o e-mail digitado no form de login sempre que o modal abre
  const handleOpenChange = (next: boolean) => {
    if (next) {
      setEmail(defaultEmail)
      setEmailError(null)
    }
    onOpenChange(next)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const parsed = emailSchema.safeParse(email.trim())
    if (!parsed.success) {
      setEmailError(parsed.error.issues[0]?.message ?? 'Informe um e-mail válido')
      return
    }
    setEmailError(null)
    setSending(true)
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
        redirectTo: window.location.origin + '/reset-password',
      })
      if (error) {
        toast.error(
          'Não foi possível enviar o link agora. Verifique sua conexão e tente novamente.',
        )
      } else {
        toast.success(
          'Se este e-mail estiver cadastrado, você receberá o link de recuperação em instantes.',
        )
        onOpenChange(false)
      }
    } catch {
      toast.error('Erro de conexão ao enviar o link. Verifique sua internet e tente novamente.')
    } finally {
      setSending(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-[calc(100vw-2rem)] w-full sm:max-w-sm rounded-3xl border-2 p-6 gap-4">
        <DialogHeader className="space-y-1.5 text-center sm:text-center">
          <div className="w-14 h-14 rounded-3xl bg-[color-mix(in_srgb,var(--brand-amber)_15%,transparent)] border-2 border-[color-mix(in_srgb,var(--brand-amber)_30%,transparent)] flex items-center justify-center mx-auto">
            <Mail className="w-7 h-7 text-[var(--brand-amber)]" aria-hidden="true" />
          </div>
          <DialogTitle className="text-xl font-black tracking-tight text-foreground">
            Recuperar senha
          </DialogTitle>
          <DialogDescription className="text-xs font-semibold text-muted-foreground leading-relaxed">
            Informe seu e-mail e enviaremos um link para você criar uma nova senha.
          </DialogDescription>
        </DialogHeader>

        <form noValidate onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label
              htmlFor="forgot-password-email"
              className="font-bold text-xs uppercase tracking-wider text-muted-foreground"
            >
              Email
            </Label>
            <Input
              id="forgot-password-email"
              name="email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              enterKeyHint="go"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (emailError) setEmailError(null)
              }}
              aria-invalid={emailError ? true : undefined}
              className="rounded-2xl font-semibold border-2 h-11 text-base"
              placeholder="seu@email.com"
              required
            />
            {emailError && (
              <p className="text-xs font-bold text-red-500" role="alert">
                {emailError}
              </p>
            )}
          </div>

          <GameButton
            type="submit"
            variant="primary"
            size="lg"
            className="w-full text-sm font-black shadow-md"
            disabled={sending}
            aria-disabled={sending}
          >
            {sending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                Enviando...
              </>
            ) : (
              'Enviar link de recuperação'
            )}
          </GameButton>
        </form>
      </DialogContent>
    </Dialog>
  )
}
