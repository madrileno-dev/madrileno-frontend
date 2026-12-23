import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, it } from 'node:test'

const script = path.resolve(import.meta.dirname, '..', '..', 'scripts', 'check-agents.mjs')

function checkRepoWith(...components) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'check-agents-'))
  const add = (file, text = '') => {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true })
    fs.writeFileSync(path.join(root, file), text)
  }
  add('.agents/workspace.md', '---\nrole: web\nsummary: A web app\n---\n')
  add('.agents/skills/web-ship/SKILL.md', '---\nname: web-ship\ndescription: Ship it\n---\n')
  fs.mkdirSync(path.join(root, '.claude'))
  fs.symlinkSync('../.agents/skills', path.join(root, '.claude', 'skills'))
  for (const component of components) add(path.join('src/components', component))
  const { status, stderr } = spawnSync(process.execPath, [script, root], { encoding: 'utf-8' })
  fs.rmSync(root, { recursive: true })
  return { status, stderr }
}

describe('check-agents stories', () => {
  it('passes when every component has a story', () => {
    const { status, stderr } = checkRepoWith('a.tsx', 'a.stories.tsx', 'theme.ts')
    assert.equal(status, 0, stderr)
  })

  it('names a component without a story, also in a subfolder', () => {
    const { status, stderr } = checkRepoWith('a.tsx', 'a.stories.tsx', 'ui/b.tsx')
    assert.equal(status, 1)
    assert.match(stderr, /src\/components\/ui\/b\.tsx: no story/)
    assert.doesNotMatch(stderr, /a\.tsx/)
  })

  it('accepts the listed exceptions', () => {
    const { status, stderr } = checkRepoWith('usage-data-toggle.tsx')
    assert.equal(status, 0, stderr)
  })

  it('passes when the folder does not exist', () => {
    const { status, stderr } = checkRepoWith()
    assert.equal(status, 0, stderr)
  })
})
