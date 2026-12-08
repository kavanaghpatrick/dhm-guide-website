// Owner directive: Vercel must never build this site (its builders bill by the
// minute). vercel.json's `ignoreCommand: "exit 0"` makes Vercel skip every
// git-triggered build, production and preview alike; production ships from
// this machine via scripts/vercel/deploy-prebuilt.sh. Removing either turns
// every push back into a paid cloud build.
import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(__dirname, '../../..')
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8')

describe('Vercel never builds from git', () => {
  it('vercel.json skips every git-triggered build', () => {
    expect(JSON.parse(read('vercel.json')).ignoreCommand).toBe('exit 0')
  })

  it('the prebuilt deploy script guards the project, the build and the upload format', () => {
    const script = read('scripts/vercel/deploy-prebuilt.sh')
    expect(script).toContain('prj_aYDeKmvlRqF0qOA4BLQ9HucYRi1P')
    expect(script).toContain('TZ=UTC vercel build --prod')
    expect(script).toContain('vercel deploy --prebuilt --prod --archive=tgz')
    expect(script).toContain('is-shallow-repository')
  })

  it('.vercelignore keeps agent worktrees out of the build walk', () => {
    expect(read('.vercelignore').split('\n')).toContain('.claude')
  })
})
