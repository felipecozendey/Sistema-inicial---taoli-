import { useRef, useState } from 'react'
import { supabase } from '@/lib/supabase/client'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  AlertTriangle,
  CheckCircle2,
  FileUp,
  Info,
  Loader2,
  ShieldAlert,
  TriangleAlert,
} from 'lucide-react'
import { formatBytes } from './backup-format'
import { LARGE_FILE_BYTES, verificarChecksum, type ChecksumStatus } from './backup-checksum'
import type { MetaBackup, RestoreReport } from './backup-types'

interface TabelaInfo {
  nome: string
  linhas: number
}

const VALID_CHARS = /^[a-zA-Z_][a-zA-Z0-9_]*$/

/** Lê e valida a estrutura do arquivo de backup no cliente, sem chamar o banco. */
function validateBackup(raw: string): {
  meta: Record<string, unknown>
  dados: { [tabela: string]: unknown[] }
  payload: unknown
  info: TabelaInfo[]
} {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    throw new Error('O arquivo não é um JSON válido.')
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('O arquivo não contém um objeto de backup Taoli.')
  }
  const obj = parsed as Record<string, unknown>
  const meta = obj['meta']
  if (
    typeof meta !== 'object' ||
    meta === null ||
    (meta as Record<string, unknown>)['app'] !== 'Taoli'
  ) {
    throw new Error('Este JSON não é um backup Taoli (meta.app != "Taoli").')
  }
  const metaObj = meta as MetaBackup
  const gerado = typeof metaObj['gerado_em'] === 'string' ? new Date(metaObj['gerado_em']) : null
  if (gerado && isNaN(gerado.getTime())) {
    throw new Error('Data de geração do backup ("meta.gerado_em") inválida.')
  }
  const dados = obj['dados']
  if (typeof dados !== 'object' || dados === null || Array.isArray(dados)) {
    throw new Error('O arquivo não tem a seção "dados" (linhas por tabela).')
  }
  const tables = Object.entries(dados as Record<string, unknown>)
  if (tables.length === 0) {
    throw new Error('A seção "dados" está vazia — nada a restaurar.')
  }
  const info: TabelaInfo[] = []
  for (const [nome, linhas] of tables) {
    if (!VALID_CHARS.test(nome)) {
      throw new Error(`Nome de tabela inválido no arquivo: "${nome}".`)
    }
    if (!Array.isArray(linhas)) {
      throw new Error(`Seção de dados da tabela "${nome}" não é uma lista de linhas.`)
    }
    info.push({ nome, linhas: linhas.length })
  }
  return {
    meta: meta as Record<string, unknown>,
    dados: dados as { [tabela: string]: unknown[] },
    payload: parsed,
    info,
  }
}

export function BackupImportSection() {
  const fileRef = useRef<HTMLInputElement>(null)
  const [openConfirm, setOpenConfirm] = useState(false)
  const [replaceChecked, setReplaceChecked] = useState(false)
  const [mode, setMode] = useState<'merge' | 'replace'>('merge')
  const [fileName, setFileName] = useState<string | null>(null)
  const [fileSize, setFileSize] = useState(0)
  const [meta, setMeta] = useState<MetaBackup | null>(null)
  const [tables, setTables] = useState<TabelaInfo[]>([])
  const [payload, setPayload] = useState<unknown>(null)
  const [totalRows, setTotalRows] = useState(0)
  const [importing, setImporting] = useState(false)
  const [report, setReport] = useState<RestoreReport | null>(null)
  const [importError, setImportError] = useState<string | null>(null)
  const [checksumStatus, setChecksumStatus] = useState<ChecksumStatus | null>(null)
  const [riskChecked, setRiskChecked] = useState(false)

  const reset = () => {
    setPayload(null)
    setMeta(null)
    setTables([])
    setTotalRows(0)
    setFileName(null)
    setFileSize(0)
    setReport(null)
    setImportError(null)
    setChecksumStatus(null)
    setRiskChecked(false)
    setMode('merge')
    setReplaceChecked(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setImportError(null)
    setReport(null)
    setPayload(null)
    setMeta(null)
    setTables([])
    setFileName(null)
    setFileSize(0)
    setChecksumStatus(null)
    setRiskChecked(false)
    try {
      const raw = await file.text()
      const parsed = validateBackup(raw)
      setPayload(parsed.payload)
      setMeta(parsed.meta as MetaBackup)
      setTables(parsed.info)
      setTotalRows(parsed.info.reduce((acc, t) => acc + t.linhas, 0))
      setFileName(file.name)
      setFileSize(file.size)
      setMode('merge')
      // Integridade: recalcula o SHA-256 da seção "dados" e compara com meta.
      setChecksumStatus(await verificarChecksum(parsed.meta, parsed.dados))
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Falha ao ler o arquivo.')
    }
  }

  const handleConfirm = async () => {
    if (!payload) return
    setImporting(true)
    setImportError(null)
    try {
      // RPC criada em migração (fora do types.ts gerado) — convenção do projeto:
      // chamada via cast (ver use-professional-patient-write.ts).
      const rpcFn = supabase.rpc.bind(supabase) as (
        fn: string,
        args?: Record<string, unknown>,
      ) => ReturnType<typeof supabase.rpc<'get_group_poll_results'>>
      const { data, error } = await rpcFn('master_restore_backup', {
        p_payload: payload,
        p_mode: mode,
      })
      if (error) throw error
      setReport(data as unknown as RestoreReport)
      setOpenConfirm(false)
      setReplaceChecked(false)
    } catch (err) {
      setImportError(err instanceof Error ? err.message : 'Falha ao importar o backup.')
    } finally {
      setImporting(false)
    }
  }

  const geradoEm =
    meta && typeof meta['gerado_em'] === 'string' ? (meta['gerado_em'] as string) : null

  return (
    <div className="space-y-4">
      {/* Seleção de arquivo */}
      <div className="space-y-2">
        <Label htmlFor="backup-import-file" className="text-sm font-medium text-foreground">
          Arquivo de backup (.json gerado pela aba Backup)
        </Label>
        <Input
          ref={fileRef}
          id="backup-import-file"
          type="file"
          accept=".json,application/json"
          onChange={handleFile}
          aria-describedby="backup-import-hint"
          className="cursor-pointer file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-muted file:px-4 file:py-1.5 file:text-sm file:font-semibold file:text-foreground"
        />
        <p id="backup-import-hint" className="text-xs text-muted-foreground">
          O resumo do conteúdo é exibido antes de qualquer confirmação.
        </p>
        {fileName && (
          <p className="text-xs text-muted-foreground">
            Selecionado: {fileName} ({formatBytes(fileSize)})
          </p>
        )}
      </div>

      {importError && (
        <div
          role="alert"
          className="rounded-2xl border border-[var(--brand-red)]/40 bg-[color-mix(in_srgb,var(--brand-red)_8%,transparent)] p-3 text-sm text-foreground"
        >
          {importError}
        </div>
      )}

      {/* Aviso de arquivo grande (> 20 MB) — antes de prosseguir */}
      {fileSize > LARGE_FILE_BYTES && (
        <div
          role="alert"
          className="rounded-2xl border border-[var(--brand-amber)]/40 bg-[color-mix(in_srgb,var(--brand-amber)_10%,transparent)] p-3 text-sm text-foreground"
        >
          <p className="flex items-start gap-2">
            <TriangleAlert
              className="mt-0.5 size-4 shrink-0 text-[var(--brand-amber)]"
              aria-hidden="true"
            />
            <span>
              <strong>Arquivo grande</strong> ({formatBytes(fileSize)}): o navegador pode demorar
              para ler e o banco pode levar vários minutos para restaurar. Mantenha a aba aberta
              durante todo o processo.
            </span>
          </p>
        </div>
      )}

      {/* Aviso informativo: backup antigo, gerado antes do checksum existir */}
      {checksumStatus === 'ausente' && (
        <div
          role="status"
          className="rounded-2xl border border-border bg-muted/50 p-3 text-sm text-foreground"
        >
          <p className="flex items-start gap-2">
            <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span>
              Este arquivo é de um backup <strong>anterior ao checksum de integridade</strong> — não
              há como confirmar que ele não foi alterado. Se veio de fonte confiável, pode seguir.
            </span>
          </p>
        </div>
      )}

      {/* Aviso informativo: contexto não seguro, sem crypto.subtle */}
      {checksumStatus === 'indisponivel' && (
        <div
          role="status"
          className="rounded-2xl border border-border bg-muted/50 p-3 text-sm text-foreground"
        >
          <p className="flex items-start gap-2">
            <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span>
              Não foi possível verificar a integridade deste arquivo (contexto não seguro — abra a
              aplicação em https ou localhost para o checksum funcionar).
            </span>
          </p>
        </div>
      )}

      {/* Confirmação de risco: arquivo corrompido ou alterado */}
      {checksumStatus === 'divergente' && (
        <div
          role="alert"
          className="space-y-2 rounded-2xl border border-[var(--brand-red)]/40 bg-[color-mix(in_srgb,var(--brand-red)_8%,transparent)] p-3 text-sm text-foreground"
        >
          <p className="flex items-start gap-2 font-bold">
            <ShieldAlert
              className="mt-0.5 size-4 shrink-0 text-[var(--brand-red)]"
              aria-hidden="true"
            />
            <span>Arquivo corrompido ou alterado!</span>
          </p>
          <p>
            O checksum de integridade não confere: a seção <code className="text-xs">dados</code>{' '}
            foi modificada depois que o backup foi gerado (edição manual, transferência incompleta
            ou corrupção). A importação está <strong>bloqueada</strong> — se você entende a causa e{' '}
            <strong>quer importar por conta e risco</strong>, marque a caixa abaixo.
          </p>
          <Label
            htmlFor="confirm-checksum-risk"
            className="flex cursor-pointer items-start gap-2 font-medium leading-snug"
          >
            <Checkbox
              id="confirm-checksum-risk"
              checked={riskChecked}
              onCheckedChange={(v) => setRiskChecked(v === true)}
              className="mt-0.5"
            />
            <span>Entendi os riscos, quero importar assim mesmo.</span>
          </Label>
        </div>
      )}

      {/* Resumo do arquivo validado */}
      {meta && tables.length > 0 && (
        <div className="space-y-3 rounded-2xl border border-border p-3">
          <p className="text-sm text-foreground">
            <strong>Resumo do backup</strong>
            {geradoEm ? <> — gerado em {new Date(geradoEm).toLocaleString('pt-BR')}</> : null},{' '}
            {totalRows.toLocaleString('pt-BR')} linhas em {tables.length} tabelas.
          </p>
          {checksumStatus === 'ok' && (
            <p className="flex items-center gap-1.5 text-sm font-medium text-[var(--brand-green)]">
              <CheckCircle2 className="size-4" aria-hidden="true" />
              Checksum de integridade conferido ✓
            </p>
          )}
          <div className="max-h-48 overflow-y-auto rounded-xl border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col" className="h-8">
                    Tabela
                  </TableHead>
                  <TableHead scope="col" className="h-8 text-right">
                    Linhas (esperado → encontrado)
                  </TableHead>
                  <TableHead scope="col" className="h-8 text-right">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tables.map((t) => {
                  const counts = meta?.counts
                  const esperado =
                    counts && typeof counts[t.nome] === 'number' ? (counts[t.nome] as number) : null
                  const divergente = esperado !== null && esperado !== t.linhas
                  return (
                    <TableRow key={t.nome}>
                      <TableCell className="py-1.5 font-mono text-xs">{t.nome}</TableCell>
                      <TableCell className="py-1.5 text-right font-mono text-xs">
                        {esperado !== null
                          ? `${esperado.toLocaleString('pt-BR')} → ${t.linhas.toLocaleString('pt-BR')}`
                          : t.linhas.toLocaleString('pt-BR')}
                      </TableCell>
                      <TableCell className="py-1.5 text-right font-mono text-xs">
                        {esperado === null ? (
                          <span className="text-muted-foreground">—</span>
                        ) : divergente ? (
                          <span
                            className="font-bold text-[var(--brand-amber)]"
                            title={`Esperado ${esperado}, encontrado ${t.linhas}`}
                          >
                            ⚠ divergente
                          </span>
                        ) : (
                          <span className="font-bold text-[var(--brand-green)]">✓ conferido</span>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
          {(() => {
            const counts = meta?.counts
            if (!counts || typeof counts !== 'object') return null
            const countsObj = counts as Record<string, unknown>
            const nomes = new Set(tables.map((t) => t.nome))
            const faltando = Object.keys(countsObj).filter((n) => !nomes.has(n))
            if (faltando.length === 0) return null
            return (
              <p className="text-xs text-muted-foreground">
                Tabelas no meta.counts sem seção de dados no arquivo: {faltando.join(', ')}.
              </p>
            )
          })()}

          {/* Modo de restauração */}
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-foreground">Modo de restauração</legend>
            <RadioGroup
              value={mode}
              onValueChange={(v) => setMode(v === 'replace' ? 'replace' : 'merge')}
              className="gap-2"
            >
              <Label
                htmlFor="mode-merge"
                className="flex cursor-pointer items-start gap-2 rounded-2xl border border-border p-3 text-sm font-normal leading-snug text-foreground has-[[data-state=checked]]:border-[var(--brand-blue)]"
              >
                <RadioGroupItem id="mode-merge" value="merge" className="mt-0.5" />
                <span>
                  <strong>Merge (recomendado)</strong> — upsert por chave primária: linhas com o
                  mesmo ID são atualizadas, nada é duplicado e dados fora do backup são preservados.
                </span>
              </Label>
              <Label
                htmlFor="mode-replace"
                className="flex cursor-pointer items-start gap-2 rounded-2xl border border-[var(--brand-red)]/40 p-3 text-sm font-normal leading-snug text-foreground has-[[data-state=checked]]:border-[var(--brand-red)]"
              >
                <RadioGroupItem id="mode-replace" value="replace" className="mt-0.5" />
                <span>
                  <strong>Replace (destrutivo)</strong> — apaga as linhas existentes das tabelas do
                  backup antes de reinserir. Use só para reconstruir um servidor vazio.
                </span>
              </Label>
            </RadioGroup>
          </fieldset>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              onClick={() => setOpenConfirm(true)}
              disabled={checksumStatus === 'divergente' && !riskChecked}
              title={
                checksumStatus === 'divergente' && !riskChecked
                  ? 'Checksum de integridade divergente — marque a confirmação de risco acima para liberar.'
                  : undefined
              }
              className="rounded-3xl border-b-4 border-[color-mix(in_srgb,var(--brand-blue)_75%,black)] bg-[var(--brand-blue)] px-5 py-5 text-sm font-bold text-white transition-transform hover:brightness-105 active:translate-y-[2px] active:border-b-2"
            >
              <FileUp className="mr-2 size-4" aria-hidden="true" />
              Restaurar estes dados
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={reset}
              className="rounded-3xl px-5 py-5 text-sm font-medium"
            >
              Escolher outro arquivo
            </Button>
          </div>
        </div>
      )}

      {/* Diálogo de confirmação — dupla no modo replace */}
      <Dialog
        open={openConfirm}
        onOpenChange={(o) => {
          setOpenConfirm(o)
          if (!o) setReplaceChecked(false)
        }}
      >
        <DialogContent className="rounded-3xl">
          <DialogHeader>
            <DialogTitle>
              Confirmar restauração ({mode === 'replace' ? 'replace' : 'merge'})
            </DialogTitle>
            <DialogDescription>
              {mode === 'replace' ? (
                <>
                  <strong>Atenção: modo REPLACE é destrutivo.</strong> Todas as linhas existentes
                  das tabelas do backup serão apagadas antes de reinserir. Confirme abaixo para
                  habilitar o botão final.
                </>
              ) : (
                <>
                  Restauração em modo <strong>merge</strong>: os dados do backup são upsertados por
                  chave primária — linhas existentes com o mesmo ID são atualizadas, nada é
                  duplicado e linhas do banco fora do backup são preservadas.
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          {mode === 'replace' && (
            <div className="space-y-2 rounded-2xl border border-[var(--brand-red)]/40 bg-[color-mix(in_srgb,var(--brand-red)_8%,transparent)] p-3">
              <Label
                htmlFor="confirm-replace"
                className="flex cursor-pointer items-start gap-2 text-sm font-medium leading-snug text-foreground"
              >
                <Checkbox
                  id="confirm-replace"
                  checked={replaceChecked}
                  onCheckedChange={(v) => setReplaceChecked(v === true)}
                  className="mt-0.5"
                />
                <span>
                  Segunda confirmação: entendo que todas as linhas atuais das tabelas do backup
                  serão apagadas e substituídas.
                </span>
              </Label>
            </div>
          )}

          {checksumStatus === 'divergente' && (
            <div className="rounded-2xl border border-[var(--brand-red)]/40 bg-[color-mix(in_srgb,var(--brand-red)_8%,transparent)] p-3 text-sm text-foreground">
              <p className="flex items-start gap-2">
                <ShieldAlert
                  className="mt-0.5 size-4 shrink-0 text-[var(--brand-red)]"
                  aria-hidden="true"
                />
                <span>
                  O checksum de integridade deste arquivo <strong>não confere</strong> — o JSON foi
                  alterado depois de gerado. Você optou por importar por conta e risco.
                </span>
              </p>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => setOpenConfirm(false)}>
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={handleConfirm}
              disabled={importing || (mode === 'replace' && !replaceChecked)}
              className={
                mode === 'replace'
                  ? 'rounded-3xl border-b-4 border-[color-mix(in_srgb,var(--brand-red)_75%,black)] bg-[var(--brand-red)] px-5 font-bold text-white'
                  : 'rounded-3xl border-b-4 border-[color-mix(in_srgb,var(--brand-blue)_75%,black)] bg-[var(--brand-blue)] px-5 font-bold text-white'
              }
            >
              {importing ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                  Restaurando…
                </>
              ) : (
                <>
                  <AlertTriangle className="mr-2 size-4" aria-hidden="true" />
                  {mode === 'replace' ? 'Apagar e reinserir' : 'Upsert (merge)'}
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Relatório pós-importação */}
      {report && (
        <div className="space-y-3 rounded-2xl border border-[var(--brand-green)]/40 bg-[color-mix(in_srgb,var(--brand-green)_8%,transparent)] p-3">
          <p className="text-sm font-bold text-foreground">Relatório da importação</p>
          <p className="text-sm text-foreground">
            Modo <strong>{report.resumo.modo}</strong> — {report.resumo.inseridas} linha(s)
            inserida(s), {report.resumo.atualizadas} atualizada(s), {report.resumo.puladas}{' '}
            pulada(s)
            {report.resumo.erros > 0 ? (
              <strong className="text-[var(--brand-red)]"> {report.resumo.erros} erro(s)</strong>
            ) : (
              ', 0 erro(s)'
            )}
            {' — em '}
            {report.resumo.tabelas} tabela(s), às{' '}
            {new Date(report.resumo.restaurado_em).toLocaleString('pt-BR')}.
          </p>
          {Object.keys(report.tabelas).length > 0 && (
            <div className="max-h-64 overflow-y-auto rounded-xl border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead scope="col" className="h-8">
                      Tabela
                    </TableHead>
                    <TableHead scope="col" className="h-8 text-right">
                      Lidas
                    </TableHead>
                    <TableHead scope="col" className="h-8 text-right">
                      Inseridas
                    </TableHead>
                    <TableHead scope="col" className="h-8 text-right">
                      Atualizadas
                    </TableHead>
                    <TableHead scope="col" className="h-8 text-right">
                      Puladas
                    </TableHead>
                    <TableHead scope="col" className="h-8 text-right">
                      Erros
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Object.entries(report.tabelas).map(([nome, r]) => (
                    <TableRow
                      key={nome}
                      className={
                        r.erros > 0
                          ? 'bg-[color-mix(in_srgb,var(--brand-red)_10%,transparent)]'
                          : undefined
                      }
                    >
                      <TableCell className="py-1.5 font-mono text-xs">{nome}</TableCell>
                      <TableCell className="py-1.5 text-right font-mono text-xs">
                        {r.lidas}
                      </TableCell>
                      <TableCell className="py-1.5 text-right font-mono text-xs">
                        {r.inseridas}
                      </TableCell>
                      <TableCell className="py-1.5 text-right font-mono text-xs">
                        {r.atualizadas}
                      </TableCell>
                      <TableCell className="py-1.5 text-right font-mono text-xs">
                        {r.puladas}
                      </TableCell>
                      <TableCell className="py-1.5 text-right font-mono text-xs">
                        {r.erros > 0 ? (
                          <span className="font-bold text-[var(--brand-red)]">{r.erros}</span>
                        ) : (
                          '0'
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          {Object.entries(report.tabelas).some(([, r]) => (r.erros_msgs ?? []).length > 0) && (
            <details className="rounded-xl border border-border p-2 text-xs">
              <summary className="cursor-pointer font-semibold text-foreground">
                Detalhes dos erros
              </summary>
              <ul role="list" className="mt-2 list-disc space-y-1 pl-5">
                {Object.entries(report.tabelas).flatMap(([nome, r]) =>
                  (r.erros_msgs ?? []).map((m, i) => (
                    <li key={`${nome}-${i}`}>
                      <span className="font-mono">{nome}</span>: {m}
                    </li>
                  )),
                )}
              </ul>
            </details>
          )}
        </div>
      )}
    </div>
  )
}
