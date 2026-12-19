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

t.test('drive-like POSIX names retain relative save specs', t => {
  const parse = t.mock('..', { 'node:path': require('node:path').posix })
  const cases = [
    ['./C:/fixture', 'C:/fixture', 'directory'],
    ['file:./c:/fixture.tgz', 'c:/fixture.tgz', 'file'],
    ['./temporary/../D:/fixture', 'D:/fixture', 'directory'],
    ['./C:', 'C:', 'directory'],
  ]
  for (const [spec, relativePath, type] of cases) {
    for (const name of [null, 'fixture', '@scope/fixture']) {
      const input = name ? `${name}@${spec}` : spec
      const result = parse(input, '/project')
      t.has(result, {
        name, type, fetchSpec: `/project/${relativePath}`, saveSpec: `file:./${relativePath}`,
      }, input)
      t.equal(parse(result.saveSpec, '/project').fetchSpec,
        `/project/${relativePath}`, `${input} save/reparse`)
      t.equal(parse(result.toString(), '/other').fetchSpec,
        `/other/${relativePath}`, `${input} toString/reparse from another base`)
    }
  }
  for (const relativePath of ['C:fixture', 'ab:/fixture', 'C|/fixture', '../C:/fixture']) {
    const result = parse(`file:./${relativePath}`, '/project')
    t.equal(result.saveSpec, `file:${relativePath}`, `${relativePath} control`)
  }
  t.end()
})
