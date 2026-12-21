# ai-proxy — status de deploy (Rodada 2)

## Deploy

- **Commit do código:** v0.0.185 (Rodada 1, 2026-12-21) — nenhuma mudança de código nesta rodada.
- **Deploy:** reexecutado nesta rodada via `deploy_backend` → "Backend functions deployed" (idempotente).
- **Prova de listagem (contexto live do backend):**
  `ai-proxy - https://lfwkretfkfnovnswcfnz.supabase.co/functions/v1/ai-proxy (no JWT verification)`
- **Prova de runtime:** `GET /functions/v1/ai-proxy` sem header de autorização retorna
  `{"ok":false,"error":"Autenticação necessária para acessar a IA."}` (HTTP 401) —
  resposta emitida pelo próprio handler da função (bloco de auth em `Deno.serve`).
  Uma função inexistente ou com BOOT_ERROR retornaria 404/erro de boot, não este JSON.

## Secrets consumidos (verificados via `list_secrets`)

| Secret | Uso no código | Status |
|---|---|---|
| `SUPABASE_URL` | linha 74 — clients auth/admin | ✅ presente no runtime |
| `SUPABASE_SERVICE_ROLE_KEY` | linha 75 — leitura de `ai_provider_settings` e gravação em `ai_usage_logs` | ✅ presente no runtime |
| `SUPABASE_ANON_KEY` | linha 76 — client do usuário chamador (`auth.getUser`) | ✅ presente no runtime |

Nenhum secret adicional precisa ser configurado pelo dono.

## Verificações de dados (banco live)

- Tabelas `ai_config`, `ai_provider_settings`, `ai_usage_logs` e `ai_pricing` existem.
- `ai_usage_logs` com 0 linhas (sem consumo registrado até o momento da verificação).
- Usuário dono `felipecozendey@gmail.com` com `role = 'master'` em `profiles`.

## Não verificado aqui (pendência para o dono)

Smoke test E2E **autenticado**: chamada real com JWT de usuário válido
(feature habilitada em `ai_config.features_enabled`, chave de provedor ativa,
quota disponível). O ambiente deste run não fornece credenciais de usuário —
testar pelo app na aba IA do Master ("testar chave").
