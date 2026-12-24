import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, beforeEach, describe, it } from 'node:test'

const scripts = path.resolve(import.meta.dirname, '..', '..', 'scripts')

let root

function add(file, text) {
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true })
  fs.writeFileSync(path.join(root, file), text)
}

function run(script) {
  const { status, stderr } = spawnSync(process.execPath, [path.join(scripts, script), root], {
    encoding: 'utf-8',
  })
  return { status, stderr }
}

const passes = { status: 0, stderr: '' }
const list = () => fs.readFileSync(path.join(root, 'COMPONENTS.md'), 'utf-8')

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'check-agents-'))
  add('.agents/workspace.md', '---\nrole: web\nsummary: A web app\n---\n')
  add('.agents/skills/web-ship/SKILL.md', '---\nname: web-ship\ndescription: Ship it\n---\n')
  fs.mkdirSync(path.join(root, '.claude'))
  fs.symlinkSync('../.agents/skills', path.join(root, '.claude', 'skills'))
})

afterEach(() => fs.rmSync(root, { recursive: true }))

describe('list-components', () => {
  it('lists each component file with its exports and its description', () => {
    add(
      'src/components/ui/card.tsx',
      '/**\n * One item of a collection.\n * Not a wrapper for a page.\n */\nimport x from "x"\n\nfunction Card() {}\nfunction CardTitle() {}\n\nexport {\n  Card,\n  CardTitle,\n  type CardProps,\n}\n',
    )
    add(
      'src/components/empty-state.tsx',
      '/** A list with nothing to show */\nexport function EmptyState() {}\nexport const emptyVariants = 1\nexport type Props = object\n',
    )
    add('src/components/theme.ts', 'export const theme = 1\n')

    assert.deepEqual(run('list-components.mjs'), passes)

    const entries = list()
      .split('\n')
      .filter((line) => line.startsWith('- '))
    assert.deepEqual(entries, [
      '- `@/components/empty-state`: A list with nothing to show. Exports `EmptyState`, `emptyVariants`.',
      '- `@/components/ui/card`: One item of a collection. Not a wrapper for a page. Exports `Card`, `CardTitle`.',
    ])
  })
})

describe('check-agents', () => {
  it('passes when the list is current', () => {
    add('src/components/a.tsx', '/** The A. */\nexport function A() {}\n')
    run('list-components.mjs')

    assert.deepEqual(run('check-agents.mjs'), passes)
  })

  it('passes without a components folder', () => {
    assert.deepEqual(run('check-agents.mjs'), passes)
  })

  it('names a component without a description, also in a subfolder', () => {
    add('src/components/a.tsx', '/** The A. */\nexport function A() {}\n')
    add('src/components/ui/b.tsx', 'export function B() {}\n\n/** Not about B. */\nconst x = 1\n')
    run('list-components.mjs')

    const { status, stderr } = run('check-agents.mjs')
    assert.equal(status, 1)
    assert.match(stderr, /src\/components\/ui\/b\.tsx: /)
    assert.doesNotMatch(stderr, /a\.tsx/)
  })

  it('names a component that is not exported by name', () => {
    add('src/components/a.tsx', '/** The A. */\nexport default function A() {}\n')
    run('list-components.mjs')

    const { status, stderr } = run('check-agents.mjs')
    assert.equal(status, 1)
    assert.match(stderr, /src\/components\/a\.tsx: export the component by name/)
  })

  it('accepts Windows line endings', () => {
    add('src/components/a.tsx', '/**\r\n * The A.\r\n */\r\nexport function A() {}\r\n')
    run('list-components.mjs')
    add('COMPONENTS.md', list().replaceAll('\n', '\r\n'))

    assert.deepEqual(run('check-agents.mjs'), passes)
  })

  it('fails when a component is missing from the list', () => {
    add('src/components/a.tsx', '/** The A. */\nexport function A() {}\n')
    run('list-components.mjs')
    add('src/components/b.tsx', '/** The B. */\nexport function B() {}\n')

    const { status, stderr } = run('check-agents.mjs')
    assert.equal(status, 1)
    assert.match(stderr, /COMPONENTS\.md: .*pnpm run list-components/)
  })
})
