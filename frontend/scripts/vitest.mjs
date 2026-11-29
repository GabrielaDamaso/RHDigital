// Executa o Vitest com a letra do drive em maiúscula.
// No Windows, um cwd "c:\..." (minúsculo, comum no terminal do VS Code/Git Bash) faz o Vitest
// carregar seus módulos duas vezes e falhar com "failed to find the runner". No Linux/CI não muda nada.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cwd = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());
const vitestBin = fileURLToPath(new URL('../node_modules/vitest/vitest.mjs', import.meta.url)).replace(/^[a-z]:/, (drive) => drive.toUpperCase());
const result = spawnSync(process.execPath, [vitestBin, ...process.argv.slice(2)], { cwd, stdio: 'inherit' });
process.exit(result.status ?? 1);
