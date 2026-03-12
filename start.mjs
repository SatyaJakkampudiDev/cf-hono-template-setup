#!/usr/bin/env zx
/**
 * CF Workers + Hono Bootstrap
 * Usage: npx zx start.mjs
 * Requires: Node 18+, npm, git
 */

import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { createInterface } from 'node:readline'

// ─── Config ───────────────────────────────────────────────────────────────────

const REPO_RAW = 'https://raw.githubusercontent.com/SatyaJakkampudiDev/cf-hono-template-setup/main/template'
const REPO_BRANCH = 'main'

$.verbose = false
$.quiet = true

// ─── Colours ──────────────────────────────────────────────────────────────────

const c = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  bgBlue: '\x1b[44m',
}

const clr = (color, text) => `${color}${text}${c.reset}`
const bold = (t) => clr(c.bold, t)
const dim = (t) => clr(c.dim, t)
const green = (t) => clr(c.green, t)
const red = (t) => clr(c.red, t)
const yellow = (t) => clr(c.yellow, t)
const cyan = (t) => clr(c.cyan, t)
const blue = (t) => clr(c.blue, t)

// ─── Spinner ──────────────────────────────────────────────────────────────────

const SPINNER_FRAMES = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏']

function createSpinner(label) {
  let i = 0
  let interval
  const spin = () => {
    process.stdout.write(`\r${cyan(SPINNER_FRAMES[i++ % SPINNER_FRAMES.length])} ${label}   `)
  }
  return {
    start() { spin(); interval = setInterval(spin, 80) },
    succeed(msg) {
      clearInterval(interval)
      process.stdout.write(`\r${green('✔')} ${msg || label}\n`)
    },
    fail(msg) {
      clearInterval(interval)
      process.stdout.write(`\r${red('✖')} ${msg || label}\n`)
    },
    update(msg) { label = msg },
  }
}

async function spin(label, fn) {
  const s = createSpinner(label)
  s.start()
  try {
    const result = await fn()
    s.succeed(label)
    return result
  } catch (err) {
    s.fail(label)
    throw err
  }
}

// ─── Utils ────────────────────────────────────────────────────────────────────

function printHeader() {
  console.log()
  console.log(bold(cyan('  ╔══════════════════════════════════════════╗')))
  console.log(bold(cyan('  ║   CF Workers + Hono Bootstrap  v2.0.0   ║')))
  console.log(bold(cyan('  ╚══════════════════════════════════════════╝')))
  console.log()
  console.log(dim('  Cloudflare Workers · Hono · Drizzle · Better Auth · Neon'))
  console.log()
}

function printStep(n, total, label) {
  console.log()
  console.log(`${dim(`[${n}/${total}]`)} ${bold(label)}`)
}

function printSuccess() {
  console.log()
  console.log(green('  ╔══════════════════════════════════════════╗'))
  console.log(green('  ║         Bootstrap complete! 🚀            ║'))
  console.log(green('  ╚══════════════════════════════════════════╝'))
  console.log()
  console.log(bold('  Next steps:'))
  console.log(`  ${dim('1.')} Copy ${cyan('.env.example')} → ${cyan('.dev.vars')} and fill in values`)
  console.log(`  ${dim('2.')} Run ${cyan('npx @better-auth/cli generate --config ./better-auth.config.ts')}`)
  console.log(`  ${dim('3.')} Run ${cyan('npm run db:push')} to apply schema to Neon`)
  console.log(`  ${dim('4.')} Run ${cyan('npm run dev')} to start local dev server`)
  console.log()
}

function die(msg) {
  console.error()
  console.error(`  ${red('✖')} ${bold(msg)}`)
  console.error()
  process.exit(1)
}

// ─── Prerequisites check ──────────────────────────────────────────────────────

async function checkPrerequisites() {
  const checks = [
    { cmd: 'node --version', name: 'Node.js 18+', validate: (v) => parseInt(v.replace('v', '')) >= 18 },
    { cmd: 'npm --version', name: 'npm', validate: () => true },
    { cmd: 'git --version', name: 'git', validate: () => true },
  ]

  for (const check of checks) {
    try {
      const result = await $`${check.cmd.split(' ')}`
      const version = result.stdout.trim()
      if (!check.validate(version)) {
        die(`${check.name} requirement not met (got ${version})`)
      }
    } catch {
      die(`${check.name} is not installed or not in PATH`)
    }
  }
}

// ─── Internet connectivity check ──────────────────────────────────────────────

async function checkConnectivity() {
  try {
    await fetch(`https://raw.githubusercontent.com`, { method: 'HEAD', signal: AbortSignal.timeout(5000) })
  } catch {
    die('No internet connection — cannot fetch template files from GitHub.')
  }
}

// ─── Prompt helpers ───────────────────────────────────────────────────────────

function prompt(question) {
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close()
      resolve(answer.trim())
    })
  })
}

async function ask(question, defaultVal = '') {
  const hint = defaultVal ? dim(` (${defaultVal})`) : ''
  const answer = await prompt(`  ${cyan('?')} ${question}${hint}: `)
  return answer || defaultVal
}

async function select(question, options) {
  console.log(`  ${cyan('?')} ${question}`)
  options.forEach((opt, i) => {
    console.log(`    ${dim(`${i + 1})`)} ${opt.label}  ${dim(opt.desc || '')}`)
  })
  while (true) {
    const input = await prompt(`  ${cyan('›')} Enter number (1-${options.length}): `)
    const n = parseInt(input)
    if (n >= 1 && n <= options.length) return options[n - 1].value
    console.log(`  ${yellow('!')} Please enter a number between 1 and ${options.length}`)
  }
}

async function multiSelect(question, options) {
  console.log(`  ${cyan('?')} ${question}`)
  console.log(`  ${dim('Enter numbers separated by commas, or "all", or press Enter to skip')}`)
  options.forEach((opt, i) => {
    console.log(`    ${dim(`${i + 1})`)} ${opt.label}  ${dim(opt.desc || '')}`)
  })
  const input = await prompt(`  ${cyan('›')} Your choice: `)
  if (!input || input.toLowerCase() === 'skip') return []
  if (input.toLowerCase() === 'all') return options.map((o) => o.value)
  return input
    .split(',')
    .map((s) => parseInt(s.trim()) - 1)
    .filter((i) => i >= 0 && i < options.length)
    .map((i) => options[i].value)
}

async function confirm(question, defaultYes = true) {
  const hint = defaultYes ? 'Y/n' : 'y/N'
  const answer = await prompt(`  ${cyan('?')} ${question} ${dim(`(${hint})`)} `)
  if (!answer) return defaultYes
  return answer.toLowerCase().startsWith('y')
}

// ─── Fetch template file from GitHub ─────────────────────────────────────────

async function fetchTemplateFile(remotePath) {
  const url = `${REPO_RAW}/${remotePath}`
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) })
  if (!res.ok) throw new Error(`Failed to fetch ${remotePath}: HTTP ${res.status}`)
  return res.text()
}

function writeFile(destPath, content) {
  const dir = dirname(destPath)
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true })
  writeFileSync(destPath, content, 'utf8')
}

// ─── IDE settings ─────────────────────────────────────────────────────────────

const IDE_OPTIONS = [
  {
    value: 'vscode',
    label: 'VS Code / Cursor / Windsurf',
    desc: '(.vscode/)',
    files: ['.vscode/settings.json', '.vscode/extensions.json'],
  },
  {
    value: 'cursor',
    label: 'Cursor rules',
    desc: '(.cursorrules)',
    files: ['.cursorrules'],
  },
  {
    value: 'windsurf',
    label: 'Windsurf rules',
    desc: '(.windsurfrules)',
    files: ['.windsurfrules'],
  },
  {
    value: 'zed',
    label: 'Zed',
    desc: '(.zed/)',
    files: ['.zed/settings.json'],
  },
  {
    value: 'idea',
    label: 'JetBrains (WebStorm / IDEA)',
    desc: '(.idea/)',
    files: ['.idea/codeStyles.xml'],
  },
]

// ─── All template files (remote path → local path) ────────────────────────────

const CORE_FILES = [
  'src/bindings.ts',
  'src/app.ts',
  'src/index.ts',
  'src/types/app.types.ts',
  'src/types/db.types.ts',
  'src/constants/http-status-codes.ts',
  'src/constants/http-status-phrases.ts',
  'src/constants/app-messages.ts',
  'src/exceptions/base.exception.ts',
  'src/exceptions/not-found.exception.ts',
  'src/exceptions/unauthorized.exception.ts',
  'src/exceptions/forbidden.exception.ts',
  'src/exceptions/unprocessable.exception.ts',
  'src/exceptions/conflict.exception.ts',
  'src/lib/db.ts',
  'src/lib/auth.ts',
  'src/lib/http-client/IHttpAdapter.ts',
  'src/lib/http-client/FetchAdapter.ts',
  'src/lib/http-client/HttpClient.ts',
  'src/middleware/error.middleware.ts',
  'src/middleware/not-found.middleware.ts',
  'src/middleware/env.middleware.ts',
  'src/config/cors.config.ts',
  'src/db/schema/index.ts',
  'src/db/repository.ts',
  'src/utils/response.util.ts',
  'src/utils/pagination.util.ts',
  'src/utils/logger.util.ts',
  'src/utils/zod-errors.util.ts',
  'src/validations/example/example.validation.ts',
  'src/repositories/example/example.repository.ts',
  'src/services/example/example.service.ts',
  'src/handlers/example/example.handlers.ts',
  'src/routes/example/example.routes.ts',
  'wrangler.toml',
  'drizzle.config.ts',
  'better-auth.config.ts',
  'tsconfig.json',
  'biome.jsonc',
  '.env.example',
  '.gitignore',
]

// ─── Merge helpers for IDE config files ───────────────────────────────────────

function deepMerge(target, source) {
  const result = { ...target }
  for (const [key, val] of Object.entries(source)) {
    if (val && typeof val === 'object' && !Array.isArray(val) && typeof result[key] === 'object') {
      result[key] = deepMerge(result[key], val)
    } else if (Array.isArray(val) && Array.isArray(result[key])) {
      result[key] = [...new Set([...result[key], ...val])]
    } else {
      result[key] = val
    }
  }
  return result
}

function mergeJsonFile(destPath, incoming) {
  if (!existsSync(destPath)) return incoming
  try {
    const existing = JSON.parse(readFileSync(destPath, 'utf8'))
    return deepMerge(existing, incoming)
  } catch {
    return incoming
  }
}

function appendRulesFile(destPath, incoming) {
  const MARKER = '# cf-hono-template rules'
  if (!existsSync(destPath)) return incoming
  const existing = readFileSync(destPath, 'utf8')
  if (existing.includes(MARKER)) {
    // Replace existing block
    return existing.replace(
      new RegExp(`${MARKER}[\\s\\S]*$`),
      incoming.includes(MARKER) ? incoming : `${MARKER}\n${incoming}`
    )
  }
  return `${existing}\n\n${incoming.includes(MARKER) ? incoming : `${MARKER}\n${incoming}`}`
}

async function writeIdeFile(filePath, content) {
  const isJson = filePath.endsWith('.json')
  const isRules = filePath.endsWith('rules')

  if (isJson) {
    const merged = mergeJsonFile(filePath, JSON.parse(content))
    writeFile(filePath, JSON.stringify(merged, null, 2) + '\n')
  } else if (isRules) {
    writeFile(filePath, appendRulesFile(filePath, content))
  } else {
    writeFile(filePath, content)
  }
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  printHeader()

  // ── Step 0: Prerequisites ──
  await spin('Checking prerequisites…', async () => {
    await checkPrerequisites()
    await checkConnectivity()
  })

  // ── Step 1: Project name ──
  console.log()
  const projectName = await ask('Project name', 'my-hono-app')

  if (!/^[a-z0-9-]+$/.test(projectName)) {
    die('Project name must be lowercase letters, numbers, and hyphens only.')
  }

  const projectDir = join(process.cwd(), projectName)
  if (existsSync(projectDir)) {
    const overwrite = await confirm(
      `Directory ${yellow(projectName)} already exists. Continue inside it?`,
      false,
    )
    if (!overwrite) die('Aborted.')
  }

  // ── Step 2: IDE selection ──
  console.log()
  const selectedIdes = await multiSelect(
    'Which IDE settings do you want?',
    IDE_OPTIONS,
  )

  // ── Step 3: Scaffold with Hono ──
  printStep(1, 5, 'Creating Hono project')

  if (!existsSync(projectDir)) {
    await spin('Running npm create hono…', async () => {
      try {
        await $`npm create hono@latest ${projectName} -- --template cloudflare-workers --pm npm --install`
      } catch (err) {
        // hono create exits non-zero sometimes even on success — check if dir was created
        if (!existsSync(projectDir)) throw err
      }
    })
  }

  process.chdir(projectDir)

  // ── Step 4: Install dependencies ──
  printStep(2, 5, 'Installing dependencies')

  await spin('Installing production dependencies…', async () => {
    await $`npm install hono @hono/zod-validator zod drizzle-orm @neondatabase/serverless better-auth nanoid`
  })

  await spin('Installing dev dependencies…', async () => {
    await $`npm install --save-dev wrangler @cloudflare/workers-types drizzle-kit typescript ultracite @biomejs/biome`
  })

  // ── Step 5: Add npm scripts ──
  await spin('Updating package.json scripts…', async () => {
    const pkgPath = join(process.cwd(), 'package.json')
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
    pkg.name = projectName
    pkg.scripts = {
      ...pkg.scripts,
      dev: 'wrangler dev',
      deploy: 'wrangler deploy',
      'deploy:staging': 'wrangler deploy --env staging',
      typecheck: 'tsc --noEmit',
      lint: 'biome lint .',
      'lint:fix': 'biome lint --write .',
      format: 'biome format --write .',
      'cf:types': 'wrangler types',
      'db:generate': 'drizzle-kit generate',
      'db:migrate': 'drizzle-kit migrate',
      'db:studio': 'drizzle-kit studio',
      'db:push': 'drizzle-kit push',
    }
    writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n')
  })

  // ── Step 6: Fetch + write template files ──
  printStep(3, 5, 'Downloading template files')

  const errors = []

  await spin(`Fetching ${CORE_FILES.length} core files…`, async () => {
    for (const file of CORE_FILES) {
      try {
        const content = await fetchTemplateFile(file)
        // Patch project name into wrangler.toml
        const final = file === 'wrangler.toml'
          ? content.replace('cf-hono-app', projectName)
          : content
        writeFile(file, final)
      } catch (err) {
        errors.push({ file, err: err.message })
      }
    }
    if (errors.length > 0) {
      throw new Error(`${errors.length} file(s) failed to download`)
    }
  })

  // ── Step 7: IDE files ──
  if (selectedIdes.length > 0) {
    printStep(4, 5, 'Writing IDE settings')

    const ideFiles = IDE_OPTIONS
      .filter((o) => selectedIdes.includes(o.value))
      .flatMap((o) => o.files)

    const ideErrors = []

    await spin(`Writing ${ideFiles.length} IDE file(s)…`, async () => {
      for (const file of ideFiles) {
        try {
          const content = await fetchTemplateFile(file)
          await writeIdeFile(file, content)
        } catch (err) {
          ideErrors.push({ file, err: err.message })
        }
      }
      if (ideErrors.length > 0) {
        throw new Error(`${ideErrors.length} IDE file(s) failed`)
      }
    })
  } else {
    printStep(4, 5, 'Skipping IDE settings')
    console.log(`  ${dim('No IDE settings selected')}`)
  }

  // ── Step 8: Lint + typecheck ──
  printStep(5, 5, 'Lint & typecheck')

  await spin('Running biome lint --write…', async () => {
    await $`npx biome lint --write . --unsafe`.catch(() => {})
  })

  await spin('Running tsc --noEmit…', async () => {
    await $`npx tsc --noEmit`.catch(() => {})
  })

  // ── Step 9: Git init ──
  await spin('Initialising git repository…', async () => {
    try {
      await $`git rev-parse --git-dir`
    } catch {
      await $`git init`
      await $`git add -A`
      await $`git commit -m "chore: initial scaffold via cf-hono-template"`
    }
  })

  // ── Done ──
  printSuccess()
}

main().catch((err) => {
  console.error()
  console.error(`  ${red('✖')} ${bold('Bootstrap failed:')} ${err.message}`)
  console.error()
  process.exit(1)
})
