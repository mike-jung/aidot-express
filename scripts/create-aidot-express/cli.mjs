#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const usage = 'Usage: create-aidot-express <new-directory>'
const repo = 'https://github.com/mike-jung/aidot-express.git'
const args = process.argv.slice(2)
const [name] = args

function create() {
  if (args.length === 1 && ['--help', '-h'].includes(name)) {
    console.log(usage + '\nClones the public main branch. No packages are installed.')
    return
  }
  if (args.length !== 1 || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(name)
      || /^(con|prn|aux|nul|com[0-9]|lpt[0-9])$/i.test(name)) {
    throw new Error(usage + '\nUse 1 to 64 letters, numbers, hyphens or underscores. Start with a letter or number.')
  }
  try {
    execFileSync('git', ['--version'], { stdio: 'ignore' })
  } catch {
    throw new Error('Install Git and check that git --version works in this terminal.')
  }
  try {
    mkdirSync(name)
  } catch (error) {
    if (error.code === 'EEXIST') throw new Error('Destination exists. Choose a new directory.')
    throw error
  }
  execFileSync('git', ['clone', '--depth=1', '--single-branch', '--branch=main', '--', repo, '.'],
    { cwd: name, stdio: 'inherit', env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } })
  const info = JSON.parse(readFileSync(join(name, 'package.json'), 'utf8'))
  if (info.name !== 'aidot-express' || info.aidotEdition !== 'public') {
    throw new Error('Unexpected project or edition. Inspect the checkout before installing.')
  }
  console.log('Downloaded aidot-express Public ' + info.version + '. No dependencies were installed.')
  console.log('Required Node.js range: ' + info.engines.node)
  console.log('Review the checkout, then run these commands for a fresh SQLite project:')
  console.log('  cd ' + name + '\n  npm ci\n  npm --prefix admin-client ci\n  npm start -- --database sqlite')
  console.log('For a self-contained HTTP example, see docs/LOW_STOCK.md.')
}

try {
  create()
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
