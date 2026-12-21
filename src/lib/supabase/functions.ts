import { FunctionsHttpError, FunctionsRelayError } from '@supabase/supabase-js'

/**
 * Extrai a mensagem amigável de uma resposta de edge function.
 *
 * O `supabase.functions.invoke` lança `FunctionsHttpError` quando a função
 * responde 4xx/5xx; o `err.message` cru é a string técnica
 * "Edge Function returned a non-2xx status code", enquanto a mensagem real
 * (ex.: `{ ok: false, error: "Chave recusada pelo Google..." }`) vem no corpo
 * JSON da resposta (`err.context`).
 *
 * Nunca exibe a string técnica: se o corpo não puder ser lido ou não tiver
 * `error`, devolve um fallback genérico.
 */
export async function extractEdgeFunctionError(
  err: unknown,
  fallback = 'Erro ao comunicar com o servidor de IA',
): Promise<string> {
  if (err instanceof FunctionsHttpError) {
    try {
      const payload = await err.context.json()
      if (payload && typeof payload.error === 'string' && payload.error.trim()) {
        return payload.error
      }
    } catch {
      // corpo não-JSON ou indisponível: usa o fallback
    }
    return fallback
  }

  if (err instanceof FunctionsRelayError) {
    return err.message || fallback
  }

  if (err instanceof Error && err.message) {
    return err.message
  }

  return fallback
}
