# Guia da rodada de fechamento D12 — hex de apresentação → tokens

Mapa de substituição para `patch_file`, arquivo por arquivo.

## Tokens base

- `#58CC02` → `var(--brand-green)`
- `#1CB0F6` → `var(--brand-blue)`
- `#FFC800` → `var(--brand-amber)`
- `#CE82FF` → `var(--brand-purple)`
- `#FF4B4B` → `var(--brand-red)`
- `#FF9600` → `var(--accent)`
- `#0284c7` → `color-mix(in srgb, var(--brand-blue) 75%, white)` (bloco to- usa underscores)

## Classes compostas (casos repetidos)

- Alphas em classe arbitrária: `bg-[#1CB0F6]/15` → `bg-[color-mix(in_srgb,var(--brand-blue)_15%,transparent)]`; idem `/10`, `/20`, `/5`, `/30` (troque o N%). Em `border-[#x]/40` → `border-[color-mix(in_srgb,var(--brand-x)_40%,transparent)]`.
- Hover de botão cheio: `hover:bg-[#1899d6]` → `hover:bg-[color-mix(in_srgb,var(--brand-blue)_90%,black)]`; `hover:bg-[#46a302]` → idem com `--brand-green`; `hover:bg-[#DC2626]` → idem com `--brand-red`; `hover:bg-[#58CC02]/90` → `hover:bg-[color-mix(in_srgb,var(--brand-green)_90%,transparent)]`.
- Aresta 3D: `border-[#1899d6]`, `border-[#147eb0]`, `border-[#3c8c02]`, `border-[#46A302]`, `border-[#46a302]`, `border-[#CC3C3C]`, `border-[#cca000]`, `border-[#45a300]`, `border-[#a552dc]`, `border-[#a855f7]` → `border-[color-mix(in_srgb,var(--brand-<cor-do-bg>)_75%,black)]` (cor do BG do botão, não do texto).
- Texto/ícone sólido: `text-[#1CB0F6]` → `text-[var(--brand-blue)]`; `stroke-[3]` fica.
- `focus:ring-[#1CB0F6]` → `focus:ring-[var(--brand-blue)]`.
- Pares claros/escuros: `border-[#E5E5E5] dark:border-[#3B4A55]` → `border-border`; `dark:border-[#3B4A55]` sozinho → remova (border já é adaptativa).
- `text-[#8e3ec2] dark:text-[#CE82FF]` → `text-[color-mix(in_srgb,var(--brand-purple)_75%,black)] dark:text-[var(--brand-purple)]` (convenção D11c).
- `bg-white text-[#1CB0F6] border-white` → `bg-white text-[var(--brand-blue)] border-white`.
- `border-[#58CC02] border-t-transparent` (spinner) → `border-[var(--brand-green)]`.

## Casos clínicos/profissionais (sempre decidir)

- `#2DD4BF` (turquesa) → `var(--brand-teal)` se existir no main.css; senão mantém hex e anota na lista.
- `#FF6B35/#F72585/#FFB627` (paleta Sunset de Settings) → dado salvo (paleta de escolha do usuário), NÃO migrar.
- `#DC2626`, `#CC3C3C` como bg/hover/borda de botão vermelho → migrar para color-mix de `--brand-red` (hover 90% black; aresta 75% black).
- `#CCA000`/`#cca000` borda do botão âmbar → `color-mix(in srgb, var(--brand-amber) 75%, black)`.

## Preservar hex 1:1 (dado salvo / intencional)

- `CLINIC_TYPE_PRESETS`/paleta de tipos de local e `loc.color` (dado salvo do usuário).
- `MOOD_METRICS` de PatientMenteView (paleta de gráfico, dado salvo).
- `{ l: 'kcal', c: '#FF4B4B' }` e pares em ProfessionalRecipeModal — cor de série de gráfico.
- Arrays `{['#1CB0F6', '#58CC02', ...]}` de seletor de cor (ClinicConfigModal L429).
- Garden (toda a pasta), escalas clínicas de health/, google-icon.tsx.
