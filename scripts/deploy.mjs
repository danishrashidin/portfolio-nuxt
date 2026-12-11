import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const id = process.env.PORTFOLIO_D1_ID
if (!id || !/^[\da-f]{8}-[\da-f]{4}-[1-8][\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(id)) {
  throw new Error('Refusing deployment: set PORTFOLIO_D1_ID to the real production database UUID before building.')
}

const pointer = resolve(root, '.wrangler/deploy/config.json')
const readJson = path => JSON.parse(readFileSync(path, 'utf8'))
const configPath = resolve(dirname(pointer), readJson(pointer).configPath)
const { d1_databases: bindings } = readJson(configPath)
if (bindings?.length !== 1 || bindings[0].binding !== 'DB' || bindings[0].database_id !== id) {
  throw new Error('Refusing deployment: rebuild with the production PORTFOLIO_D1_ID. The packaged DB binding does not match.')
}

// Deploy precisely the file checked above, with the executable from the lockfile.
const pkg = fileURLToPath(import.meta.resolve('wrangler/package.json'))
const cli = resolve(dirname(pkg), readJson(pkg).bin.wrangler)
const result = spawnSync(process.execPath, [cli, 'deploy', '--config', configPath], { cwd: root, stdio: 'inherit' })
if (result.error) throw result.error
process.exitCode = result.status ?? 1
