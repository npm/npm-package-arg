// redefine process.platform before any requires so that we don't cache a require that got the non-redefined value
const { platform } = process
Object.defineProperty(process, 'platform', { value: 'win32' })

const t = require('tap')
const npa = require('..')

t.teardown(() => {
  Object.defineProperty(process, 'platform', { value: platform })
})

t.test('home paths retain their base before resolving parent segments', t => {
  const parse = t.mock('..', {
    'node:os': { homedir: () => 'C:\\Users\\account' },
  })
  for (const [spec, expected] of [
    ['file:~/../fixture', 'C:\\Users\\fixture'],
    ['~\\nested\\..\\..\\fixture', 'C:\\Users\\fixture'],
    ['file:/~/../fixture.tgz', 'C:\\Users\\fixture.tgz'],
    ['file:///~/../fixture', 'C:\\Users\\fixture'],
    ['file:~/nested/../fixture', 'C:\\Users\\account\\fixture'],
    ['file:~/fixture', 'C:\\Users\\account\\fixture'],
    ['file:~', 'C:\\Users\\account'],
    ['file:~/', 'C:\\Users\\account'],
  ]) {
    const result = parse(spec, 'D:\\project\\workspace')
    t.equal(result.fetchSpec, expected, spec)
    t.match(result.saveSpec, /^file:~(?:\/|$)/, `home-relative save ${spec}`)
    t.equal(parse(result.saveSpec, 'E:\\other').fetchSpec, expected, `save ${spec}`)
  }
  for (const [spec, expected, saveSpec] of [
    ['./~/fixture', 'D:\\project\\workspace\\~\\fixture', 'file:./~/fixture'],
    ['file:./~/fixture', 'D:\\project\\workspace\\~\\fixture', 'file:./~/fixture'],
    ['./~', 'D:\\project\\workspace\\~', 'file:./~'],
    ['fixture@./nested/../~/fixture.tgz', 'D:\\project\\workspace\\~\\fixture.tgz', 'file:./~/fixture.tgz'],
    ['.\\~\\fixture', 'D:\\project\\workspace\\~\\fixture', 'file:./~/fixture'],
    ['../~/fixture', 'D:\\project\\~\\fixture', 'file:../~/fixture'],
    ['./~other/fixture', 'D:\\project\\workspace\\~other\\fixture', 'file:~other/fixture'],
  ]) {
    const result = parse(spec, 'D:\\project\\workspace')
    t.equal(result.fetchSpec, expected, `literal ${spec}`)
    t.equal(result.saveSpec, saveSpec, `literal save ${spec}`)
    t.equal(parse(result.saveSpec, 'D:\\project\\workspace').fetchSpec, expected, `reparse ${spec}`)
  }
  t.end()
})

const cases = {
  'C:\\x\\y\\z': {
    raw: 'C:\\x\\y\\z',
    scope: null,
    name: null,
    escapedName: null,
    rawSpec: 'C:\\x\\y\\z',
    fetchSpec: 'C:\\x\\y\\z',
    type: 'directory',
  },

  'foo@C:\\x\\y\\z': {
    raw: 'foo@C:\\x\\y\\z',
    scope: null,
    name: 'foo',
    escapedName: 'foo',
    rawSpec: 'C:\\x\\y\\z',
    fetchSpec: 'C:\\x\\y\\z',
    type: 'directory',
  },

  'foo@file:///C:\\x\\y\\z': {
    raw: 'foo@file:///C:\\x\\y\\z',
    scope: null,
    name: 'foo',
    escapedName: 'foo',
    rawSpec: 'file:///C:\\x\\y\\z',
    fetchSpec: 'C:\\x\\y\\z',
    type: 'directory',
  },

  'foo@file://C:\\x\\y\\z': {
    raw: 'foo@file://C:\\x\\y\\z',
    scope: null,
    name: 'foo',
    escapedName: 'foo',
    rawSpec: 'file://C:\\x\\y\\z',
    fetchSpec: 'C:\\x\\y\\z',
    type: 'directory',
  },

  'file:///C:\\x\\y\\z': {
    raw: 'file:///C:\\x\\y\\z',
    scope: null,
    name: null,
    escapedName: null,
    rawSpec: 'file:///C:\\x\\y\\z',
    fetchSpec: 'C:\\x\\y\\z',
    type: 'directory',
  },

  'file://C:\\x\\y\\z': {
    raw: 'file://C:\\x\\y\\z',
    scope: null,
    name: null,
    escapedName: null,
    rawSpec: 'file://C:\\x\\y\\z',
    fetchSpec: 'C:\\x\\y\\z',
    type: 'directory',
  },

  'foo@/foo/bar/baz': {
    raw: 'foo@/foo/bar/baz',
    scope: null,
    name: 'foo',
    escapedName: 'foo',
    rawSpec: '/foo/bar/baz',
    fetchSpec: 'C:\\foo\\bar\\baz',
    type: 'directory',
  },

  'foo@git+file://C:\\x\\y\\z': {
    type: 'git',
    registry: null,
    where: null,
    raw: 'foo@git+file://C:\\x\\y\\z',
    name: 'foo',
    escapedName: 'foo',
    scope: null,
    rawSpec: 'git+file://C:\\x\\y\\z',
    saveSpec: 'git+file://C:\\x\\y\\z',
    fetchSpec: 'file://c:/x/y/z',
    gitRange: null,
    gitCommittish: null,
    hosted: null,
  },
}

t.test('parse a windows path', function (t) {
  Object.keys(cases).forEach(function (c) {
    t.test(c, t => {
      const expect = cases[c]
      const actual = npa(c, 'C:\\test\\path')
      t.has(actual, expect, c)
      t.end()
    })
  })
  t.end()
})
