/** Tipos do arquivo de backup Taoli (gerado por master_export_backup + cliente). */
export interface MetaBackup {
  app: string
  gerado_em?: string
  gerado_por_uid?: string
  gerado_por?: string
  include_passwords?: boolean
  counts?: Record<string, number>
  [key: string]: unknown
}

/** Relatório retornado por master_restore_backup. */
export interface RestoreReport {
  resumo: {
    modo: string
    inseridas: number
    atualizadas: number
    puladas: number
    erros: number
    tabelas: number
    restaurado_em: string
  }
  tabelas: Record<
    string,
    {
      lidas: number
      inseridas: number
      atualizadas: number
      puladas: number
      erros: number
      erros_msgs?: string[]
    }
  >
}
