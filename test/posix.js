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

t.test('home paths retain their base before resolving parent segments', t => {
  const parse = t.mock('..', {
    'node:path': require('node:path/posix'),
    'node:os': { homedir: () => '/home/account' },
  })
  for (const [spec, expected] of [
    ['file:~/../fixture', '/home/fixture'],
    ['~/nested/../../fixture', '/home/fixture'],
    ['file:/~/../fixture.tgz', '/home/fixture.tgz'],
    ['file:///~/../fixture', '/home/fixture'],
    ['file:~/nested/../fixture', '/home/account/fixture'],
    ['file:~/fixture', '/home/account/fixture'],
    ['file:~', '/home/account'],
    ['file:~/', '/home/account'],
  ]) {
    const result = parse(spec, '/project/workspace')
    t.equal(result.fetchSpec, expected, spec)
    t.match(result.saveSpec, /^file:~(?:\/|$)/, `home-relative save ${spec}`)
    t.equal(parse(result.saveSpec, '/other/workspace').fetchSpec, expected, `save ${spec}`)
  }
  for (const [spec, expected, saveSpec] of [
    ['./~/fixture', '/project/workspace/~/fixture', 'file:./~/fixture'],
    ['file:./~/fixture', '/project/workspace/~/fixture', 'file:./~/fixture'],
    ['./~', '/project/workspace/~', 'file:./~'],
    ['fixture@./nested/../~/fixture.tgz', '/project/workspace/~/fixture.tgz', 'file:./~/fixture.tgz'],
    ['@scope/fixture@file:./~/fixture', '/project/workspace/~/fixture', 'file:./~/fixture'],
    ['../~/fixture', '/project/~/fixture', 'file:../~/fixture'],
    ['./~other/fixture', '/project/workspace/~other/fixture', 'file:~other/fixture'],
  ]) {
    const result = parse(spec, '/project/workspace')
    t.equal(result.fetchSpec, expected, `literal ${spec}`)
    t.equal(result.saveSpec, saveSpec, `literal save ${spec}`)
    t.equal(parse(result.saveSpec, '/project/workspace').fetchSpec, expected, `reparse ${spec}`)
  }
  t.end()
})
