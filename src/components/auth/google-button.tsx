import { GameButton } from '@/components/ui/game-button'
import { GoogleIcon } from '@/components/auth/google-icon'
import { supabase } from '@/lib/supabase/client'
import { toast } from 'sonner'

interface GoogleButtonProps {
  className?: string
}

export async function signInWithGoogle(): Promise<void> {
  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    })
    if (error) {
      toast.error('Não foi possível iniciar o login com o Google. Tente novamente em instantes.')
    }
    // Se der certo, o navegador é redirecionado para o Google (a tela atual sai do ar)
  } catch {
    toast.error('Erro de conexão ao iniciar o login com o Google. Verifique sua internet.')
  }
}

export function GoogleButton({ className }: GoogleButtonProps) {
  return (
    <GameButton
      type="button"
      variant="outline"
      size="lg"
      className={
        'w-full gap-3 rounded-3xl text-base font-black text-foreground bg-white dark:bg-card ' +
        (className ?? '')
      }
      aria-label="Entrar com Google"
      onClick={() => {
        void signInWithGoogle()
      }}
    >
      <GoogleIcon className="shrink-0" />
      Entrar com Google
    </GameButton>
  )
}
