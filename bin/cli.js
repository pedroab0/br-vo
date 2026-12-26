#!/usr/bin/env node
/**
 * @fileoverview shadcn-style CLI for br-vo.
 * Commands: add, update, status, list. Copies selected modules of the Brazilian
 * document Value Objects into the user's source tree and generates a matching `index.ts`.
 * `run(argv, io)` is exported so the CLI can be tested in-process.
 */
const childProcess = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')
const readline = require('readline')
const { DOCUMENTS, ADDONS, MODULES } = require('./lib/manifest')
const { MESSAGES, detectLang, createTranslator, printable } = require('./lib/messages')
const core = require('./lib/core')

const { CliError } = core
const DEFAULT_DIR = 'src/domain/documents'
const VERSION = require('../package.json').version

const VALUE_FLAGS = ['--dir', '--lang']
const BOOL_FLAGS = {
  '--force': 'force',
  '--yes': 'yes',
  '-y': 'yes',
  '--dry-run': 'dryRun',
  '--diff': 'diff',
  '--check': 'check',
  '--quiet': 'quiet',
  '-q': 'quiet',
  '--help': 'help',
  '-h': 'help',
  '--version': 'version',
  '-v': 'version',
}

function parseArgs(argv, t) {
  const opts = { positional: [], dir: DEFAULT_DIR, lang: undefined }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    const [, flag = arg, inline] = /^(--[^=]+)=(.*)$/s.exec(arg) || []
    if (Object.hasOwn(BOOL_FLAGS, arg)) opts[BOOL_FLAGS[arg]] = true
    else if (VALUE_FLAGS.includes(flag)) {
      const value = inline ?? argv[++i]
      if (!value || (inline === undefined && value.startsWith('-'))) {
        throw new CliError(t(flag === '--dir' ? 'err.dirRequired' : 'err.langRequired'))
      }
      if (flag === '--lang' && !Object.hasOwn(MESSAGES, value)) throw new CliError(t('err.langRequired'))
      opts[flag.slice(2)] = value
    } else if (arg.startsWith('-')) throw new CliError(t('err.unknownOption', { name: arg }))
    else opts.positional.push(arg)
  }
  return opts
}

/** Default I/O bound to the real process. `ask` resolves to null when the input ends (Ctrl+D, Ctrl+C). */
function defaultIO() {
  const ask = (q) =>
    new Promise((resolve) => {
      const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
      rl.on('close', () => resolve(null))
      rl.question(q, (a) => {
        resolve(a)
        rl.close()
      })
    })
  return {
    cwd: process.cwd(),
    env: process.env,
    isTTY: Boolean(process.stdin.isTTY && process.stdout.isTTY),
    color: Boolean(process.stdout.isTTY) && !process.env.NO_COLOR,
    log: (m) => console.log(m),
    error: (m) => console.error(m),
    ask,
  }
}

/** Returns a unified diff (local -> package), or null when `diff` is unavailable or fails. */
function unifiedDiff(localFile, packageContent, label) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'br-vo-'))
  const packageFile = path.join(tmp, 'package')
  // Same line endings as the local file, so only real changes show up.
  const crlf = fs.readFileSync(localFile, 'utf8').includes('\r\n')
  fs.writeFileSync(packageFile, crlf ? packageContent.replace(/\r?\n/g, '\r\n') : packageContent)
  try {
    const r = childProcess.spawnSync(
      'diff',
      ['-u', '--label', `local/${label}`, '--label', `package/${label}`, localFile, packageFile],
      // cwd: Windows looks for diff.exe there first, and the project may have its own.
      { encoding: 'utf8', cwd: tmp, maxBuffer: Infinity }
    )
    // 0: equal, 1: different, anything else: it failed.
    return r.status !== 0 && r.status !== 1 ? null : printable(r.stdout.replace(/\r\n/g, '\n'))
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
}

const union = (order, ...lists) => order.filter((name) => lists.some((l) => l.includes(name)))

function createContext(opts, io) {
  const t = createTranslator(detectLang(opts.lang, io.env))
  const paint = (code) => (s) => (io.color ? `\x1b[${code}m${s}\x1b[0m` : s)
  const c = { green: paint(32), yellow: paint(33), red: paint(31), dim: paint(2), bold: paint(1) }
  const say = (m = '') => {
    if (!opts.quiet) io.log(m)
  }
  return { t, c, say }
}

function printUsage(ctx, io) {
  io.log(ctx.t('usage', { documents: DOCUMENTS.join(', '), addons: Object.keys(ADDONS).join(', '), dir: DEFAULT_DIR }))
}

function listModules({ t, c, say }) {
  say(`\n${c.bold(t('list.documents'))}\n`)
  DOCUMENTS.forEach((name) => say(`  ${name.padEnd(8)} ${t(`mod.${name}`)}`))
  say(`\n${c.bold(t('list.addons'))}\n`)
  for (const [name, addon] of Object.entries(ADDONS)) {
    const suffix = addon.optional ? c.dim(` (${t('list.optional')})`) : ''
    say(`  ${name.padEnd(8)} ${t(`mod.${name}`)}${suffix}`)
  }
  say()
}

/** Interactive picker used by `add` without arguments in a terminal. */
async function selectModules({ t }, io) {
  const names = MODULES
  // io.log, not say: --quiet must not hide what the question is about.
  io.log(`\n${t('select.header')}`)
  names.forEach((n, i) => io.log(`  ${i + 1}) ${n.padEnd(8)} ${t(`mod.${n}`)}`))
  const answer = await io.ask(`\n${t('select.prompt')}`)
  if (answer === null) throw new CliError(t('aborted'))
  const picked = answer
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => (/^\d+$/.test(s) ? names[Number(s) - 1] || s : s))
  if (!picked.length) throw new CliError(t('select.empty'))
  return picked
}

/** Warns about missing npm packages, using the project's package manager. */
function hintPackages(addons, ctx, io) {
  const missing = [...new Set(addons.flatMap((a) => ADDONS[a].npm))].filter(
    (pkg) => !core.isPackageInstalled(io.cwd, pkg)
  )
  if (missing.length) {
    const cmd = `${core.detectPackageManager(io.cwd)} ${missing.join(' ')}`
    ctx.say(`👉 ${ctx.t('npm.hint', { cmd })}`)
  }
}

/** Works out what `add` or `update` will do. Writes nothing. */
function planChanges(requested, opts, { t }, io, extra) {
  const targetDir = path.resolve(io.cwd, opts.dir)
  const linked = core.isLinked(targetDir, 'index.ts')
  const selected = core.resolveModules(requested, t)
  const current = core.installedModules(targetDir)
  const documents = selected.documents.length ? selected.documents : current.documents
  if (!documents.length) throw new CliError(t('err.noDocument'))
  const addons = union(Object.keys(ADDONS), current.addons, selected.addons)
  const others = current.documents.filter((d) => !documents.includes(d))
  const indexPath = path.join(targetDir, 'index.ts')
  const existing = !linked && fs.existsSync(indexPath) ? fs.readFileSync(indexPath, 'utf8') : null
  const custom = existing !== null && !existing.startsWith(core.GENERATED_MARKER)

  return {
    targetDir,
    documents,
    addons,
    // What index.ts will export, for a run that writes nothing.
    after: { ...current, documents: union(DOCUMENTS, current.documents, documents), addons },
    force: Boolean(opts.force || extra.update),
    dry: Boolean(opts.dryRun || opts.diff),
    files: [
      ...core.plan(documents, addons, targetDir, t),
      ...core.addonFiles(others, addons, selected.addons, targetDir, t),
    ],
    index: {
      rel: 'index.ts',
      dest: indexPath,
      status: linked ? 'linked' : existing === null ? 'new' : 'modified',
      custom,
      keep: custom && !opts.force, // "update" alone re-syncs the documents, not an index.ts of the user
    },
  }
}

/**
 * Asks before overwriting local edits; throws when the answer is no or there is no terminal to
 * ask in. It does not ask with --yes, or with --force outside a terminal.
 */
async function confirmOverwrite({ files, index, force, dry }, opts, { t, say }, io) {
  const overwritten = files.filter((f) => f.status === 'modified').map((f) => f.rel)
  if (index.custom && !index.keep) overwritten.push('index.ts')
  if (!force || dry || opts.yes || !overwritten.length) return
  // Without a terminal nobody can answer, so only an explicit --force or --yes overwrites.
  if (!io.isTTY && opts.force) return

  const show = io.isTTY ? io.log : say
  show(`⚠️  ${t('confirm.header')}`)
  overwritten.forEach((rel) => show(`    ${rel}`))
  if (!io.isTTY) throw new CliError(t('err.confirmRequired', { count: overwritten.length }))
  const answer = await io.ask(`\n${t('confirm.prompt')}`)
  if (!/^(y|yes|s|sim)$/i.test(answer?.trim())) throw new CliError(t('aborted'))
  say()
}

/** Prints what changes in a file, if anything does. */
function showDiff({ dest, content, rel }, { t, say }) {
  const diff = unifiedDiff(dest, content, rel)
  if (diff !== '') say(diff === null ? `    ${t('diff.missing')}` : diff.replace(/^/gm, '    '))
}

/** Writes the document files, reporting each one. Returns how many were written, unchanged and kept. */
function writeFiles({ files, force, dry }, opts, ctx) {
  const { t, c, say } = ctx
  const counts = { written: 0, unchanged: 0, kept: 0 }
  for (const f of files) {
    if (f.status === 'unchanged') {
      say(c.dim(`  = ${f.rel} ${t('file.unchanged')}`))
      counts.unchanged++
    } else if (f.status === 'linked') {
      say(c.yellow(`  ~ ${f.rel} ${t('file.linked')}`))
      counts.kept++
    } else if (f.status === 'modified' && !force) {
      say(c.yellow(`  ~ ${f.rel} ${t('file.kept')}`))
      counts.kept++
    } else if (!dry && !core.write(f)) {
      say(c.yellow(`  ~ ${f.rel} ${t('file.appeared')}`))
      counts.kept++
    } else {
      const note = f.status === 'modified' ? ` ${t(dry ? 'file.toOverwrite' : 'file.overwritten')}` : ''
      say(c.green(`  ${f.status === 'new' ? '✓' : '!'} ${f.rel}${note}`))
      counts.written++
    }
    if (opts.diff && f.status === 'modified') showDiff(f, ctx)
  }
  return counts
}

/** Regenerates index.ts for everything installed (previous + new), unless the user customized it and did not pass --force. */
function writeIndex({ targetDir, after, dry, index }, opts, ctx, io) {
  const { t, c, say } = ctx
  if (index.status === 'linked') return say(c.yellow(`  ~ index.ts ${t('file.linked')}`))
  if (index.keep) return say(c.yellow(`  ~ ${t('index.kept')}`))
  const installed = dry ? after : core.installedModules(targetDir)
  const content = core.buildIndex(installed, core.deriveImportPath(io.cwd, targetDir))
  if (!dry && !core.write({ ...index, content })) return say(c.yellow(`  ~ index.ts ${t('file.appeared')}`))
  say(c.green(`  ✓ ${t('index.generated')}`))
  if (opts.diff && index.status === 'modified') showDiff({ ...index, content }, ctx)
}

/**
 * Generates the requested documents. Add-ons apply to every installed document,
 * not only the requested ones, and those already installed are kept. Without documents, re-generates the installed ones.
 */
async function addModules(requested, opts, ctx, io, extra = {}) {
  const { t, say } = ctx
  const changes = planChanges(requested, opts, ctx, io, extra)
  const { targetDir, documents, addons, dry } = changes
  const tag = opts.diff ? t('tag.diff') : opts.dryRun ? t('tag.dry') : ''
  say(`\n📦 ${tag}${t(extra.update ? 'updating' : 'adding', { modules: [...documents, ...addons].join(', '), dir: targetDir })}\n`)

  await confirmOverwrite(changes, opts, ctx, io)
  const counts = writeFiles(changes, opts, ctx)
  writeIndex(changes, opts, ctx, io)

  const summary = t(dry ? 'summary.toWrite' : 'summary.counts', counts)
  const key = opts.diff ? 'summary.diff' : opts.dryRun ? 'summary.dry' : 'summary.done'
  say(`\n${dry ? '🔎' : '🎉'} ${t(key, { summary })}`)
  hintPackages(addons, ctx, io)
  say()
}

/** Reports per-module state; returns false when nothing is installed or files diverge. */
function showStatus(opts, ctx, io) {
  const { t, c, say } = ctx
  const targetDir = path.resolve(io.cwd, opts.dir)
  say(`\n${c.bold(t('status.header', { dir: targetDir }))}\n`)
  const { documents, addons } = core.installedModules(targetDir)
  const anyInstalled = documents.length > 0
  let diverged = false
  for (const name of DOCUMENTS) {
    const files = core.plan([name], addons, targetDir, t)
    const present = files.filter((f) => f.status !== 'new')
    const state = !documents.includes(name) ? 'none' : present.length === files.length ? 'installed' : 'partial'
    const label = t(`status.${state}`)
    say(`  ${name.padEnd(8)} ${state === 'installed' ? c.green(label) : state === 'none' ? c.dim(label) : c.yellow(label)}`)
    if (state === 'none') continue
    for (const f of files) {
      if (f.status === 'modified') say(c.yellow(`    ~ ${f.rel} (${t('status.modified')})`))
      if (f.status === 'linked') say(c.yellow(`    ~ ${f.rel} (${t('status.linked')})`))
      if (f.status === 'new') say(c.red(`    - ${f.rel} (${t('status.missing')})`))
      if (f.status !== 'unchanged') diverged = true
    }
  }
  if (anyInstalled) {
    const linked = core.isLinked(targetDir, 'index.ts')
    if (linked || core.isIndexStale(targetDir)) {
      say(c.yellow(`  ~ index.ts (${t(linked ? 'status.linked' : 'status.indexStale')})`))
      diverged = true
    }
    Object.keys(ADDONS).forEach((a) =>
      say(`  ${a.padEnd(8)} ${addons.includes(a) ? c.green(t('status.installed')) : c.dim(t('status.none'))}`)
    )
  }
  say()
  if (!anyInstalled) say(t('status.nothing'))
  else say(diverged ? c.yellow(t('status.diverged')) : c.green(t('status.clean')))
  say()
  return anyInstalled && !diverged
}

/** Runs the CLI; resolves to the process exit code. */
async function run(argv, io = defaultIO()) {
  let ctx = createContext({}, io)
  try {
    const opts = parseArgs(argv, ctx.t)
    ctx = createContext(opts, io)
    const { t } = ctx
    const [command, ...rest] = opts.positional

    if (opts.version) {
      io.log(t('version', { version: VERSION }))
      return 0
    }
    if (opts.help || !command) {
      printUsage(ctx, io)
      return opts.help || !argv.length ? 0 : 1
    }

    switch (command) {
      case 'list':
        listModules(ctx)
        return 0
      case 'status': {
        const clean = showStatus(opts, ctx, io)
        return opts.check && !clean ? 1 : 0
      }
      case 'update': {
        const targetDir = path.resolve(io.cwd, opts.dir)
        const installed = core.installedModules(targetDir).documents
        if (!installed.length) throw new CliError(t('update.none', { dir: targetDir }))
        const requested = rest.filter((name) => name.toLowerCase() !== 'all') // "all" = everything installed
        const absent = core.resolveModules(requested, t).documents.filter((d) => !installed.includes(d))
        if (absent.length) throw new CliError(t('update.notInstalled', { modules: absent.join(', ') }))
        await addModules(requested, opts, ctx, io, { update: true })
        return 0
      }
      case 'add': {
        let requested = rest
        if (!requested.length) {
          if (!io.isTTY) {
            printUsage(ctx, io)
            return 1
          }
          requested = await selectModules(ctx, io)
        }
        await addModules(requested, opts, ctx, io)
        return 0
      }
      default:
        throw new CliError(t('err.unknownCommand', { name: command }))
    }
  } catch (error) {
    const known = error instanceof CliError
    const message = known ? error.message : ctx.t('err.unexpected', { message: error.message })
    io.error(`\n❌ ${message}\n`)
    return known ? error.code : 1
  }
}

if (require.main === module) {
  // Not process.exit(): it would cut off output still being written to a pipe.
  run(process.argv.slice(2)).then((code) => {
    process.exitCode = code
  })
}

module.exports = { run, parseArgs, defaultIO, DEFAULT_DIR }
