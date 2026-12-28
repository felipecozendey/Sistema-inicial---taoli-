import { useState } from 'react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase/client'
import { useAuth } from '@/hooks/use-auth'
import {
  buildInstrucoesReconstrucao,
  buildLogicaDeNegocio,
  buildDicionarioDeDados,
  buildPromptProntoParaIA,
  APP_VERSION,
} from '@/lib/backup-instructions'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Download, DatabaseBackup, ShieldAlert, Info, Upload } from 'lucide-react'
import { BackupImportSection } from './backup-import-section'
import { formatBytes } from './backup-format'
import { CHECKSUM_KEY, checksumDadosTarget, LARGE_FILE_BYTES, sha256Hex } from './backup-checksum'

const LAST_BACKUP_KEY = 'vt_last_backup_at'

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

      // Publica no servidor (best-effort) a versão real do package.json e as
      // instruções completas geradas no cliente — a RPC master_export_backup
      // (v3) lê app_config e embute no JSON; se as RPCs ainda não existirem
      // (migração não aplicada) seguimos com o fallback client-side.
      try {
        await rpcFn('master_set_app_version', { p_version: APP_VERSION })
        await rpcFn('master_set_backup_instructions', {
          p_logica_de_negocio: buildLogicaDeNegocio(),
          p_dicionario_de_dados: buildDicionarioDeDados(),
          p_prompt_pronto_para_ia: buildPromptProntoParaIA(),
        })
      } catch (pubErr) {
        console.warn('[master/backup] publicação de instruções/versão ignorada:', pubErr)
      }

      const { data, error } = await rpcFn('master_export_backup', {
        p_include_passwords: includePasswords,
      })
      if (error) throw error

      const backup = data as unknown as Record<string, unknown>
      // Instruções de reconstrução: prefere as publicadas no servidor (completas);
      // cai para as geradas no cliente se o servidor devolveu o fallback simples.
      const serverInstr = backup.instrucoes_reconstrucao as Record<string, unknown> | null
      const instrucoes =
        serverInstr && serverInstr.logica_de_negocio
          ? serverInstr
          : buildInstrucoesReconstrucao(
              'repositório GitHub do projeto (branch main) — ver seção codigo_fonte',
            )
      // Payload inicial (sem checksum) só para medir o tamanho bruto — o
      // checksum entra na meta antes da serialização final.
      const finalPayload: {
        meta: Record<string, unknown>
        instrucoes_reconstrucao: unknown
        schema: unknown
        dados: unknown
      } = {
        meta: {
          ...(backup.meta as Record<string, unknown>),
          versao: APP_VERSION,
          versao_app: APP_VERSION,
        },
        instrucoes_reconstrucao: instrucoes,
        schema: backup.schema,
        dados: backup.dados,
      }

      const sizeSemChecksum = JSON.stringify(finalPayload).length
      if (sizeSemChecksum > LARGE_FILE_BYTES) {
        toast.warning(
          `Backup grande (~${formatBytes(sizeSemChecksum)}): a geração e o download podem demorar. Mantenha a aba aberta.`,
          { duration: 8000 },
        )
      }

      // Checksum de integridade: SHA-256 (hex) da seção "dados" gravado na meta.
      const checksum = await sha256Hex(checksumDadosTarget(backup.dados))
      finalPayload.meta = {
        ...finalPayload.meta,
        [CHECKSUM_KEY]: checksum,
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
            autocontido, em PT-BR, com <strong className="text-foreground">quatro seções</strong>:
          </p>
          <dl className="space-y-2">
            <div>
              <dt className="font-semibold text-foreground">meta</dt>
              <dd>
                Identificação do arquivo: app ("Taoli"), versão do formato (3), versão do app, data
                de geração, quem gerou, contagem de linhas por tabela ({' '}
                <code className="text-xs">meta.counts</code>), a lista de migrações aplicadas, os
                usuários do Auth e os buckets do Storage. Também carrega o{' '}
                <strong className="text-foreground">
                  <code className="text-xs">checksum_dados</code>
                </strong>{' '}
                — a impressão digital das seções de dados (abaixo).
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">instrucoes_reconstrucao</dt>
              <dd>
                Guia em PT-BR para outra IA/dev refazer o programa:{' '}
                <code className="text-xs">logica_de_negocio</code> (regras, fórmulas e fluxos de
                cada domínio), <code className="text-xs">dicionario_de_dados</code> (tabela a
                tabela, o que cada campo guarda) e{' '}
                <code className="text-xs">prompt_pronto_para_ia</code> (o prompt copiar-e-colar para
                uma IA reconstruir o app).
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">schema</dt>
              <dd>
                Estrutura do banco: tabelas e colunas detalhadas,{' '}
                <code className="text-xs">enums</code>, políticas{' '}
                <code className="text-xs">RLS</code>, <code className="text-xs">funções</code>,{' '}
                <code className="text-xs">triggers</code> e <code className="text-xs">índices</code>
                .
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-foreground">dados</dt>
              <dd>
                Todas as linhas de todas as tabelas de domínio — a parte restaurada pelo import,
                protegida pelo checksum.
              </dd>
            </div>
          </dl>
          <div className="rounded-2xl border border-[var(--brand-blue)]/30 bg-[color-mix(in_srgb,var(--brand-blue)_8%,transparent)] p-3">
            <p className="text-sm text-foreground">
              <strong>
                O que o checksum <code className="text-xs">checksum_dados</code> protege
              </strong>{' '}
              — na geração, o app calcula o SHA-256 de tudo que está em{' '}
              <code className="text-xs">dados</code> e grava o resultado na{' '}
              <code className="text-xs">meta</code>. Na importação, o mesmo cálculo é refeito e
              comparado: se <strong className="text-foreground">conferir</strong> (✓), o arquivo
              chegou intacto; se <strong className="text-foreground">divergir</strong>, o JSON foi
              alterado depois de gerado (edição manual, transferência incompleta ou corrupção de
              disco). Nesse caso a importação é{' '}
              <strong className="text-foreground">bloqueada</strong> e só prossegue com o checkbox
              "Entendi os riscos, quero importar assim mesmo" — use apenas se você mesmo editou o
              arquivo de propósito; do contrário, baixe o backup original de novo. É uma checagem de
              integridade (detecta acidente), não uma assinatura criptográfica: quem alterar o
              arquivo de propósito pode recalcular o hash. Backups antigos, gerados antes do
              checksum existir, importam com apenas um aviso informativo.
            </p>
          </div>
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
                Restaurar os dados: <strong className="text-foreground">Importar backup</strong>{' '}
                abaixo seleciona o JSON, valida <code className="text-xs">meta.app = "Taoli"</code>,
                mostra o resumo (data de geração e linhas por tabela) e chama a RPC{' '}
                <code className="text-xs">master_restore_backup</code>, que insere as tabelas pai
                antes das filhas respeitando as FKs. Modo <strong>merge</strong> (padrão) faz upsert
                por chave primária — nada duplica e nada do banco fora do backup é perdido. Modo{' '}
                <strong>replace</strong> é destrutivo (apaga as linhas existentes antes de
                reinserir) e pede confirmação dupla. Colunas de segredo (
                <code className="text-xs">api_key*</code>,{' '}
                <code className="text-xs">*_encrypted</code>,{' '}
                <code className="text-xs">*secret*</code>,{' '}
                <code className="text-xs">*password*</code>) nunca são importadas, nem no cofre.
              </li>
              <li>Recriar os buckets do Storage e reenviar as mídias.</li>
              <li>Usuários redefinem a senha via "Esqueci minha senha".</li>
            </ol>
            <p className="mt-2 text-xs text-muted-foreground">
              O relatório pós-importação na tela mostra, tabela a tabela, linhas lidas, inseridas,
              atualizadas, puladas e erros (com detalhe da mensagem quando houver). Se algo falhar,
              corrija a causa e reimporte: o merge é idempotente — rodar de novo não duplica nada.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Importar backup (restauração / recuperação de desastre) */}
      <Card className="rounded-3xl border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg font-bold text-[var(--brand-blue)]">
            <Upload className="size-5" aria-hidden="true" />
            Importar backup
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Restaura um arquivo <code className="text-xs">taoli-backup-*.json</code> gerado por esta
            aba (neste servidor ou em outro, modo recuperação de desastre). O resumo do arquivo é
            exibido antes da confirmação; segredos nunca são importados; senhas de login{' '}
            <strong className="text-foreground">não</strong> são restauráveis por design (bcrypt no
            Supabase Auth) — cada usuário redefine via "Esqueci minha senha".
          </p>
          <BackupImportSection />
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
