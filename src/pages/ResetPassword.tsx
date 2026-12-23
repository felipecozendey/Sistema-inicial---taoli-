import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { toast } from 'sonner'
import { Loader2, KeyRound, ArrowLeft, AlertTriangle } from 'lucide-react'
import { GameButton } from '@/components/ui/game-button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase/client'

const resetSchema = z
  .object({
    password: z
      .string()
      .min(8, 'A senha deve ter pelo menos 8 caracteres')
      .max(72, 'A senha deve ter no máximo 72 caracteres'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas não coincidem',
    path: ['confirmPassword'],
  })

type ResetValues = z.infer<typeof resetSchema>

export function ResetPassword() {
  const navigate = useNavigate()
  const [checking, setChecking] = useState(true)
  const [hasSession, setHasSession] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<Partial<Record<keyof ResetValues, string>>>({})
  const [submitting, setSubmitting] = useState(false)

  // O Supabase loga o usuário automaticamente ao abrir o link (token na URL).
  // Aguardamos o onAuthStateChange/getSession refletir a sessão.
  useEffect(() => {
    let cancelled = false
    const check = async () => {
      try {
        const { data } = await supabase.auth.getSession()
        if (!cancelled) setHasSession(!!data.session)
      } catch {
        if (!cancelled) setHasSession(false)
      } finally {
        if (!cancelled) setChecking(false)
      }
    }
    // pequeno atraso para dar tempo do hash #access_token ser processado pelo SDK
    const timer = window.setTimeout(check, 400)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!cancelled && session) {
        setHasSession(true)
        setChecking(false)
      }
    })
    return () => {
      cancelled = true
      window.clearTimeout(timer)
      subscription.unsubscribe()
    }
  }, [])

  const validate = (): boolean => {
    const parsed = resetSchema.safeParse({ password, confirmPassword })
    if (!parsed.success) {
      const nextErrors: Partial<Record<keyof ResetValues, string>> = {}
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ResetValues
        if (!nextErrors[key]) nextErrors[key] = issue.message
      }
      setErrors(nextErrors)
      return false
    }
    setErrors({})
    return true
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setSubmitting(true)
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) {
        toast.error(
          'Não foi possível redefinir a senha. O link pode ter expirado — solicite um novo.',
        )
      } else {
        toast.success('Senha redefinida com sucesso! Use a nova senha para entrar.')
        navigate('/', { replace: true })
      }
    } catch {
      toast.error('Erro de conexão ao redefinir a senha. Tente novamente.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center bg-background p-4 relative">
      <div className="absolute top-6 left-6">
        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground hover:text-foreground bg-card border-2 px-3 py-2 rounded-2xl transition-all shadow-sm active:translate-y-0.5"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar para o login</span>
        </Link>
      </div>

      <div className="w-full max-w-sm space-y-6 my-auto">
        {checking ? (
          <div className="flex flex-col items-center gap-3 text-center py-10">
            <Loader2
              className="w-8 h-8 animate-spin text-[var(--brand-green)]"
              aria-hidden="true"
            />
            <p className="text-sm font-semibold text-muted-foreground">Validando seu link...</p>
          </div>
        ) : !hasSession ? (
          <div className="bg-card rounded-3xl p-6 border-2 shadow-sm space-y-4 text-center">
            <div className="w-14 h-14 rounded-3xl bg-[color-mix(in_srgb,var(--brand-red)_10%,transparent)] border-2 border-[color-mix(in_srgb,var(--brand-red)_20%,transparent)] flex items-center justify-center mx-auto">
              <AlertTriangle className="w-7 h-7 text-[var(--brand-red)]" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-black tracking-tight text-foreground">
              Link inválido ou expirado
            </h1>
            <p className="text-sm font-semibold text-muted-foreground leading-relaxed">
              Este link de recuperação não é mais válido. Solicite um novo na tela de login.
            </p>
            <GameButton
              type="button"
              variant="primary"
              size="lg"
              className="w-full text-sm font-black shadow-md"
              onClick={() => navigate('/login', { replace: true })}
            >
              Voltar ao login
            </GameButton>
          </div>
        ) : (
          <>
            <div className="text-center space-y-2">
              <div className="w-16 h-16 rounded-3xl bg-[color-mix(in_srgb,var(--brand-green)_15%,transparent)] border-2 border-[color-mix(in_srgb,var(--brand-green)_30%,transparent)] flex items-center justify-center mx-auto shadow-sm">
                <KeyRound className="w-8 h-8 text-[var(--brand-green)]" aria-hidden="true" />
              </div>
              <h1 className="text-2xl font-black tracking-tight text-foreground">
                Criar nova senha
              </h1>
              <p className="text-muted-foreground font-semibold text-xs leading-relaxed max-w-xs mx-auto">
                Defina uma nova senha para acessar sua conta.
              </p>
            </div>

            <form
              noValidate
              onSubmit={handleSubmit}
              className="space-y-4 bg-card rounded-3xl p-6 border-2 shadow-sm"
            >
              <div className="space-y-2">
                <Label
                  htmlFor="reset-password"
                  className="font-bold text-xs uppercase tracking-wider text-muted-foreground"
                >
                  Nova senha
                </Label>
                <Input
                  id="reset-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    if (errors.password) setErrors((p) => ({ ...p, password: undefined }))
                  }}
                  aria-invalid={errors.password ? true : undefined}
                  className="rounded-2xl font-semibold border-2 h-11"
                  placeholder="••••••••"
                  required
                />
                {errors.password && (
                  <p className="text-xs font-bold text-red-500" role="alert">
                    {errors.password}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="reset-confirm-password"
                  className="font-bold text-xs uppercase tracking-wider text-muted-foreground"
                >
                  Confirmar nova senha
                </Label>
                <Input
                  id="reset-confirm-password"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value)
                    if (errors.confirmPassword)
                      setErrors((p) => ({ ...p, confirmPassword: undefined }))
                  }}
                  aria-invalid={errors.confirmPassword ? true : undefined}
                  className="rounded-2xl font-semibold border-2 h-11"
                  placeholder="••••••••"
                  required
                />
                {errors.confirmPassword && (
                  <p className="text-xs font-bold text-red-500" role="alert">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>

              <GameButton
                type="submit"
                variant="primary"
                size="lg"
                className="w-full text-base font-black shadow-md"
                disabled={submitting}
                aria-disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    Salvando...
                  </>
                ) : (
                  'Redefinir senha'
                )}
              </GameButton>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
