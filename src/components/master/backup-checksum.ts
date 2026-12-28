/**
 * Checksum de integridade do backup Taoli (SHA-256 da seção "dados").
 *
 * O checksum protege contra corrupção/acidente (transferência truncada,
 * edição manual, disco com defeito) — NÃO é assinatura nem proteção
 * criptográfica: quem alterar o arquivo pode recalcular o hash.
 */

/** Tamanho a partir do qual a importação pede confirmação de arquivo grande. */
export const LARGE_FILE_BYTES = 20 * 1024 * 1024 // 20 MB

/** Chave de meta onde o checksum da seção "dados" é gravado. */
export const CHECKSUM_KEY = 'checksum_dados'

/** Hex SHA-256 de uma string (UTF-8). Requer contexto seguro (https/localhost). */
export async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

/** Checksum do JSON canônico da seção "dados" (mesma serialização na export e import). */
export function checksumDadosTarget(dados: unknown): string {
  return JSON.stringify(dados ?? null)
}

export type ChecksumStatus =
  | 'ok' // checksum presente e confere
  | 'divergente' // checksum presente e NÃO confere — arquivo corrompido/alterado
  | 'ausente' // backup antigo, gerado antes do checksum
  | 'indisponivel' // crypto.subtle indisponível (contexto não seguro)

/** Calcula o SHA-256 da seção "dados" e compara com o checksum gravado em meta. */
export async function verificarChecksum(meta: unknown, dados: unknown): Promise<ChecksumStatus> {
  const checksum =
    typeof meta === 'object' && meta !== null
      ? (meta as Record<string, unknown>)[CHECKSUM_KEY]
      : undefined
  if (typeof checksum !== 'string' || checksum.length === 0) return 'ausente'
  if (typeof crypto === 'undefined' || !crypto.subtle) return 'indisponivel'
  const calculado = await sha256Hex(checksumDadosTarget(dados))
  return calculado === checksum.toLowerCase() ? 'ok' : 'divergente'
}
