#!/usr/bin/env node
// Write COMPONENTS.md, the list of shared components that coding agents read before they build UI.
// Usage: node scripts/list-components.mjs [repo-dir]
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const intro = `# Shared components

Look here before you write markup, then open the component's file for its props.

Generated from the comment at the top of each file in \`src/components/\`. After a
change there, run \`pnpm run list-components\`.
`

function exportsOf(source) {
  const declared = source.matchAll(/^export (?:async )?(?:function|const|class) (\w+)/gm)
  const grouped = source.matchAll(/^export \{([^}]*)\}/gm)
  return [
    ...[...declared].map(([, name]) => name),
    ...[...grouped]
      .flatMap(([, names]) => names.split(','))
      .map((name) => name.trim())
      .filter((name) => name !== '' && !name.startsWith('type '))
      .map((name) => name.split(' as ').at(-1)),
  ]
}

export function listComponents(root) {
  const dir = path.join(root, 'src', 'components')
  const files = fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { recursive: true })
        .filter((file) => file.endsWith('.tsx'))
        .map((file) => file.split(path.sep).join('/'))
        .sort()
    : []
  const components = files.map((file) => {
    const source = fs.readFileSync(path.join(dir, file), 'utf-8')
    const comment = source.match(/^\/\*\*(.*?)\*\//s)?.[1] ?? ''
    return {
      file: `src/components/${file}`,
      module: `@/components/${file.replace(/\.tsx$/, '')}`,
      exports: exportsOf(source),
      description: comment
        .replace(/^\s*\*/gm, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/[^.!?]$/, '$&.'),
    }
  })
  const lines = components.map(
    ({ module, exports, description }) =>
      `- \`${module}\`: ${description} Exports ${exports.map((name) => `\`${name}\``).join(', ')}.\n`,
  )
  return { components, text: `${intro}\n${lines.join('')}` }
}

if (
  process.argv[1] !== undefined &&
  fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const root = process.argv[2] ?? '.'
  fs.writeFileSync(path.join(root, 'COMPONENTS.md'), listComponents(root).text)
}
