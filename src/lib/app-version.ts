// Versão do app lida do package.json — fonte única de verdade (nada hardcoded).
// resolveJsonModule não está disponível no tsconfig do projeto (config do sistema),
// então lemos o package.json como módulo de dados via Vite ?raw e extraímos a
// versão em runtime de compilação — compila sem qualquer mudança de config.
import pkgRaw from '../../package.json?raw'

function readVersion(): string {
  try {
    const parsed = JSON.parse(pkgRaw) as { version?: string }
    return typeof parsed.version === 'string' && parsed.version ? parsed.version : 'unknown'
  } catch {
    return 'unknown'
  }
}

export const APP_VERSION: string = readVersion()
