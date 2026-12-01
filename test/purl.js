'use strict'
var test = require('tap').test
var npa = require('..')

test('toPurl - valid', function (t) {
  // Unscoped package
  t.equal(npa.toPurl('foo@1.2.3'), 'pkg:npm/foo@1.2.3')

  // Scoped package
  t.equal(
    npa.toPurl('@foo/bar@1.2.3-alpha.1'),
    'pkg:npm/%40foo/bar@1.2.3-alpha.1')

  // Non-default registry
  t.equal(
    npa.toPurl({ name: '@foo/bar', rawSpec: '1.0.0' }, 'https://npm.pkg.github.com'),
    'pkg:npm/%40foo/bar@1.0.0?repository_url=https://npm.pkg.github.com'
  )

  // Default registry
  t.equal(
    npa.toPurl({ name: '@foo/bar', rawSpec: '1.0.0' }, 'https://registry.npmjs.org'),
    'pkg:npm/%40foo/bar@1.0.0'
  )

  t.end()
})

test('toPurl - legacy package name encoding', function (t) {
  const cases = [
    ['a!b', 'a%21b'],
    ["a'b", 'a%27b'],
    ['a(b', 'a%28b'],
    ['a)b', 'a%29b'],
    ['a*b', 'a%2Ab'],
    ["a!'()*b", 'a%21%27%28%29%2Ab'],
    ["@s!'()*/pkg", '%40s%21%27%28%29%2A/pkg'],
    ["@scope/a!'()*b", '%40scope/a%21%27%28%29%2Ab'],
    ['a-b.c_d~e', 'a-b.c_d~e'],
    ['@Scope/Package', '%40Scope/Package'],
  ]

  for (const [name, encoded] of cases) {
    const spec = `${name}@1.2.3-alpha.1`
    const expected = `pkg:npm/${encoded}@1.2.3-alpha.1`
    t.equal(npa.toPurl(spec), expected, spec)
    t.equal(npa.toPurl(npa(spec)), expected, `parsed result: ${spec}`)
  }
  t.equal(npa.toPurl({ name: "@s'cope/a*b", rawSpec: '1.0.0' }),
    'pkg:npm/%40s%27cope/a%2Ab@1.0.0', 'plain result object')
  t.end()
})

test('toPurl - invalid', function (t) {
  // Invalid version
  t.throws(() => npa.toPurl({ name: 'foo/bar', rawSpec: '1.0.0' }), {
    code: 'EINVALIDPACKAGENAME',
  })

  // Invalid version
  t.throws(() => npa.toPurl('foo@a.b.c'), {
    code: 'EINVALIDPURLTYPE',
  })

  // Invalid type
  t.throws(() => npa.toPurl('git+ssh://git@github.com/user/foo#1.2.3'), {
    code: 'EINVALIDPURLTYPE',
  })

  t.end()
})
