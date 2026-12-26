import { useState } from 'react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase/client'
import { useAuth } from '@/hooks/use-auth'
import { buildInstrucoesReconstrucao, APP_VERSION } from '@/lib/backup-instructions'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Download, DatabaseBackup, ShieldAlert, Info } from 'lucide-react'

const LAST_BACKUP_KEY = 'vt_last_backup_at'

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function formatDateTime(iso: string): string {
  const d = new Date(iso)
  if (isNaN(d.getTime())) return iso
  return d.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}

export function MasterBackupTab() {
  const { user } = useAuth()
  const [includePasswords, setIncludePasswords] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [lastResult, setLastResult] = useState<{ size: number; at: string } | null>(null)
  const [lastBackupAt, setLastBackupAt] = useState<string | null>(() =>
    localStorage.getItem(LAST_BACKUP_KEY),
  )

  const handleGenerate = async () => {
    setGenerating(true)
    setLastResult(null)
    try {
      // RPC criado em migração (fora do types.ts gerado) — convenção do projeto:
      // chamada via cast (ver use-professional-patient-write.ts).
      const rpcFn = supabase.rpc.bind(supabase) as (
        fn: string,
        args?: Record<string, unknown>,
      ) => ReturnType<typeof supabase.rpc<'get_group_poll_results'>>
      const { data, error } = await rpcFn('master_export_backup', {
        p_include_passwords: includePasswords,
      })
      if (error) throw error

      const backup = data as unknown as Record<string, unknown>
      // Instruções de reconstrução são montadas no cliente (texto do código-fonte).
      const finalPayload = {
        meta: { ...(backup.meta as object), versao: APP_VERSION },
        instrucoes_reconstrucao: buildInstrucoesReconstrucao(
          'repositório GitHub do projeto (branch main) — ver seção codigo_fonte',
        ),
        schema: backup.schema,
        dados: backup.dados,
      }

      const json = JSON.stringify(finalPayload, null, 2)
      const now = new Date()
      const pad = (n: number) => String(n).padStart(2, '0')
      const fileName = `taoli-backup-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(
        now.getDate(),
      )}-${pad(now.getHours())}${pad(now.getMinutes())}.json`

      const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = fileName
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)

      const iso = now.toISOString()
      localStorage.setItem(LAST_BACKUP_KEY, iso)
      setLastBackupAt(iso)
      setLastResult({ size: blob.size, at: iso })
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Falha ao gerar o backup. Tente novamente.'
      console.error('[master/backup] erro ao gerar backup:', err)
      toast.error(`Erro ao gerar backup: ${message}`)
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Como funciona — seção fixa */}
      <Card className="rounded-3xl border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg font-bold text-[var(--brand-green)]">
            <Info className="size-5" aria-hidden="true" />
            Como funciona
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p>
            O botão <strong className="text-foreground">Gerar backup</strong> exporta{' '}
            <strong className="text-foreground">todos os dados do sistema</strong> num único arquivo{' '}
            <code className="rounded bg-muted px-1 py-0.5 text-xs">
              taoli-backup-AAAA-MM-DD-HHmm.json
            </code>{' '}
            autocontido, com quatro seções: <strong className="text-foreground">meta</strong> (app,
            versão, data, quem gerou e contagem de linhas por tabela),{' '}
            <strong className="text-foreground">instrucoes_reconstrucao</strong> (guia em PT-BR para
            outra IA/dev refazer o programa: stack, rotas, fórmulas matemáticas e passo a passo de
            restauração), <strong className="text-foreground">schema</strong> (tabelas e colunas
            essenciais) e <strong className="text-foreground">dados</strong> (todas as linhas de
            todas as tabelas de domínio).
          </p>
          <div className="rounded-2xl border border-[var(--brand-red)]/30 bg-[color-mix(in_srgb,var(--brand-red)_8%,transparent)] p-3">
            <p className="flex items-start gap-2 text-sm text-foreground">
              <ShieldAlert
                className="mt-0.5 size-4 shrink-0 text-[var(--brand-red)]"
                aria-hidden="true"
              />
              <span>
                O backup <strong>NÃO contém</strong>: senhas de login (são hash bcrypt no Supabase
                Auth — cada usuário redefine via "Esqueci minha senha"), chaves de API (colunas{' '}
                <code className="text-xs">*_encrypted</code> /{' '}
                <code className="text-xs">api_key</code> nunca são exportadas) nem arquivos de mídia
                do Storage. O <strong>código-fonte mora no GitHub</strong> — este arquivo é só de
                dados.
              </span>
            </p>
          </div>
          <div>
            <p className="mb-1 font-semibold text-foreground">Reconstrução resumida</p>
            <ol className="list-decimal space-y-1 pl-5">
              <li>Criar projeto Supabase novo (URL + anon key).</li>
              <li>Clonar o repositório do código-fonte (branch main).</li>
              <li>Aplicar as migrações de supabase/migrations/ em ordem de timestamp.</li>
              <li>Apontar as env vars VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.</li>
              <li>
                Reimportar os dados do JSON (upsert preservando UUIDs; tabelas pai antes das
                filhas).
              </li>
              <li>Recriar os buckets do Storage e reenviar as mídias.</li>
              <li>Usuários redefinem a senha via "Esqueci minha senha".</li>
            </ol>
          </div>
        </CardContent>
      </Card>

      {/* Gerar backup */}
      <Card className="rounded-3xl border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg font-bold text-[var(--brand-green)]">
            <DatabaseBackup className="size-5" aria-hidden="true" />
            Gerar backup
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border border-border p-3">
            <Checkbox
              id="include-passwords"
              checked={includePasswords}
              onCheckedChange={(v) => setIncludePasswords(v === true)}
              className="mt-0.5"
            />
            <div className="space-y-1">
              <Label
                htmlFor="include-passwords"
                className="cursor-pointer text-sm font-medium leading-snug text-foreground"
              >
                Incluir cofre de senhas (sensível — texto puro)
              </Label>
              <p className="text-xs text-muted-foreground">
                A tabela <code className="text-xs">passwords</code> guarda as senhas do cofre
                pessoal em texto plano. Desmarcado por padrão: só exporte em ambiente confiável.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Button
              onClick={handleGenerate}
              disabled={generating}
              className="rounded-3xl border-b-4 border-[color-mix(in_srgb,var(--brand-green)_75%,black)] bg-[var(--brand-green)] px-6 py-6 text-base font-bold text-white transition-transform hover:brightness-105 active:translate-y-[2px] active:border-b-2 disabled:opacity-60"
            >
              <Download className="mr-2 size-5" aria-hidden="true" />
              {generating ? 'Gerando…' : 'Gerar backup'}
            </Button>

            <div className="text-sm text-muted-foreground">
              {generating ? (
                <span className="font-medium text-foreground">
                  Gerando backup… isso pode levar alguns segundos (exporta todas as tabelas).
                </span>
              ) : lastResult ? (
                <span>
                  <span className="font-medium text-[var(--brand-green)]">Pronto ✓</span> — arquivo
                  baixado ({formatBytes(lastResult.size)}).
                </span>
              ) : (
                <span>Nenhum backup gerado nesta sessão ainda.</span>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-muted/50 p-3 text-sm">
            {lastBackupAt ? (
              <p>
                Último backup gerado:{' '}
                <strong className="text-foreground">{formatDateTime(lastBackupAt)}</strong>{' '}
                {user?.email ? <span className="text-muted-foreground">({user.email})</span> : null}
              </p>
            ) : (
              <p>Nenhum backup registrado neste navegador ainda.</p>
            )}
            {lastResult && (
              <p className="mt-1 text-xs text-muted-foreground">
                Download iniciado automaticamente. Guarde o arquivo em local seguro
                {includePasswords ? ' — ele contém senhas em texto puro.' : '.'}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
