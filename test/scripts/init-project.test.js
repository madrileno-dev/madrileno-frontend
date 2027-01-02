import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'

const ROOT = path.resolve(import.meta.dirname, '..', '..')
const COPIED = ['src', 'test', 'scripts', 'index.html', 'package.json', 'README.md', 'LICENSE']
const TEMPLATE = 'https://github.com/madrileno-dev/madrileno-frontend.git'

function copyRepo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'init-project-'))
  for (const entry of COPIED) {
    const from = path.join(ROOT, entry)
    if (fs.existsSync(from)) fs.cpSync(from, path.join(dir, entry), { recursive: true })
  }
  return dir
}

const git = (dir, ...args) =>
  execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], {
    cwd: dir,
    encoding: 'utf-8',
  }).trim()

const init = (dir) =>
  execFileSync('node', [path.join('scripts', 'init-project.mjs'), 'acme'], {
    cwd: dir,
    encoding: 'utf-8',
  })

test('init-project pins the template commit that the project starts from, once', () => {
  const dir = copyRepo()
  git(dir, 'init', '-q')
  git(dir, 'remote', 'add', 'origin', TEMPLATE)
  git(dir, 'commit', '-q', '--allow-empty', '-m', 'template')
  const pin = `repo=${TEMPLATE}\nref=${git(dir, 'rev-parse', 'HEAD')}\n`

  init(dir)
  assert.equal(fs.readFileSync(path.join(dir, '.madrileno-ref'), 'utf-8'), pin)

  git(dir, 'commit', '-q', '--allow-empty', '-m', 'our own')
  init(dir)
  assert.equal(fs.readFileSync(path.join(dir, '.madrileno-ref'), 'utf-8'), pin)
})

test('init-project outside a git clone says that the pin is missing', () => {
  const dir = copyRepo()
  assert.match(init(dir), /\.madrileno-ref/)
  assert.equal(fs.existsSync(path.join(dir, '.madrileno-ref')), false)
})
