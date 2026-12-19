// redefine process.platform before any requires so that we don't cache a require that got the non-redefined value
const { platform } = process
Object.defineProperty(process, 'platform', { value: 'linux' })

const t = require('tap')
const npa = require('..')

t.teardown(() => {
  Object.defineProperty(process, 'platform', { value: platform })
})

// These are purely for coverage
// We need tests that act like linux so that code paths are covered both ways when testing in windows itself.
//
t.test('file spec', t => {
  const actual = npa('./local')
  t.equal(actual.type, 'directory')
  t.equal(actual.raw, './local')
  t.end()
})

t.test('encoded path', t => {
  const actual = npa('./path\\backslash')
  t.equal(actual.rawSpec, './path\\backslash')
  t.end()
})

t.test('local paths resembling SCP specifiers', t => {
  const parse = t.mock('..', { 'node:path': require('node:path').posix })
  const where = '/test/a/b'
  const cases = [
    ['./fixture@host.example:repo', '/test/a/b/fixture@host.example:repo', 'directory'],
    ['../fixture@host.example:repo', '/test/a/fixture@host.example:repo', 'directory'],
    ['/fixture@host.example:repo', '/fixture@host.example:repo', 'directory'],
    ['nested/fixture@host.example:repo', '/test/a/b/nested/fixture@host.example:repo', 'directory'],
    ['./fixture@github.com:owner/repo', '/test/a/b/fixture@github.com:owner/repo', 'directory'],
    ['./fixture@host.example:archive.tgz', '/test/a/b/fixture@host.example:archive.tgz', 'file'],
  ]
  for (const [rawSpec, fetchSpec, type] of cases) {
    const result = parse(rawSpec, where)
    t.has(result, { type, name: null, rawSpec, fetchSpec }, rawSpec)
    t.equal(parse(result.saveSpec, where).fetchSpec, fetchSpec, `${rawSpec} save/reparse`)
  }
  for (const rawSpec of [
    'git@host.example:owner/repo.git',
    '.git@host.example:owner/repo.git',
    'git+ssh://git@host.example:owner/repo.git',
  ]) {
    t.equal(parse(rawSpec).type, 'git', rawSpec)
  }
  t.has(parse('file:./fixture@host.example:repo', where), {
    type: 'directory',
    fetchSpec: '/test/a/b/fixture@host.example:repo',
  }, 'explicit file protocol')
  t.end()
})
