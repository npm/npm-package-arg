const path = require('node:path').posix
const os = require('node:os')

const normalizePath = p => p && p.replace(/^[a-zA-Z]:/, '').replace(/\\/g, '/')

const cwd = normalizePath(process.cwd())
process.cwd = () => cwd
const normalizePaths = spec => {
  spec.fetchSpec = normalizePath(spec.fetchSpec)
  return spec
}

const t = require('tap')
const npa = t.mock('..', { path })

t.test('basic', function (t) {
  const tests = {
    'foo@1.2': {
      name: 'foo',
      escapedName: 'foo',
      type: 'range',
      saveSpec: null,
      fetchSpec: '1.2',
      raw: 'foo@1.2',
      rawSpec: '1.2',
    },

    'foo@~1.2': {
      name: 'foo',
      escapedName: 'foo',
      type: 'range',
      saveSpec: null,
      fetchSpec: '~1.2',
      raw: 'foo@~1.2',
      rawSpec: '~1.2',
    },

    '@foo/bar': {
      raw: '@foo/bar',
      name: '@foo/bar',
      escapedName: '@foo%2fbar',
      scope: '@foo',
      rawSpec: '*',
      saveSpec: null,
      fetchSpec: '*',
      type: 'range',
    },

    '@foo/bar@': {
      raw: '@foo/bar@',
      name: '@foo/bar',
      escapedName: '@foo%2fbar',
      scope: '@foo',
      rawSpec: '*',
      saveSpec: null,
      fetchSpec: '*',
      type: 'range',
    },

    '@foo/bar@baz': {
      raw: '@foo/bar@baz',
      name: '@foo/bar',
      escapedName: '@foo%2fbar',
      scope: '@foo',
      rawSpec: 'baz',
      saveSpec: null,
      fetchSpec: 'baz',
      type: 'tag',
    },

    '@f fo o al/ a d s ;f': {
      raw: '@f fo o al/ a d s ;f',
      name: null,
      escapedName: null,
      rawSpec: '@f fo o al/ a d s ;f',
      saveSpec: 'file:@f fo o al/ a d s ;f',
      fetchSpec: '/test/a/b/@f fo o al/ a d s ;f',
      type: 'directory',
    },

    'foo@1.2.3': {
      name: 'foo',
      escapedName: 'foo',
      type: 'version',
      saveSpec: null,
      fetchSpec: '1.2.3',
      raw: 'foo@1.2.3',
    },

    'foo@=v1.2.3': {
      name: 'foo',
      escapedName: 'foo',
      type: 'version',
      saveSpec: null,
      fetchSpec: '=v1.2.3',
      raw: 'foo@=v1.2.3',
      rawSpec: '=v1.2.3',
    },

    'foo@npm:bar': {
      name: 'foo',
      escapedName: 'foo',
      type: 'alias',
      saveSpec: null,
      fetchSpec: null,
      raw: 'foo@npm:bar',
      rawSpec: 'npm:bar',
      subSpec: {
        registry: true,
        name: 'bar',
        escapedName: 'bar',
        type: 'range',
        raw: 'bar',
        rawSpec: '*',
        saveSpec: null,
        fetchSpec: '*',
      },
    },

    // sha-1
    'git+ssh://git@notgithub.com/user/foo#0d7bd85a85fa2571fa532d2fc842ed099b236ad2': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'git+ssh://git@notgithub.com/user/foo#0d7bd85a85fa2571fa532d2fc842ed099b236ad2',
      fetchSpec: 'ssh://git@notgithub.com/user/foo',
      gitCommittish: '0d7bd85a85fa2571fa532d2fc842ed099b236ad2',
      raw: 'git+ssh://git@notgithub.com/user/foo#0d7bd85a85fa2571fa532d2fc842ed099b236ad2',
    },

    // sha-256
    'git+ssh://git@notgithub.com/user/foo#8e3a9b3579ab330238c06b761e7f1b5dc5b4ac6e5a96da4dd2fb3b7411009df8': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'git+ssh://git@notgithub.com/user/foo#8e3a9b3579ab330238c06b761e7f1b5dc5b4ac6e5a96da4dd2fb3b7411009df8',
      fetchSpec: 'ssh://git@notgithub.com/user/foo',
      gitCommittish: '8e3a9b3579ab330238c06b761e7f1b5dc5b4ac6e5a96da4dd2fb3b7411009df8',
      raw: 'git+ssh://git@notgithub.com/user/foo#8e3a9b3579ab330238c06b761e7f1b5dc5b4ac6e5a96da4dd2fb3b7411009df8',
    },

    'git+ssh://git@notgithub.com/user/foo#1.2.3': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'git+ssh://git@notgithub.com/user/foo#1.2.3',
      fetchSpec: 'ssh://git@notgithub.com/user/foo',
      gitCommittish: '1.2.3',
      raw: 'git+ssh://git@notgithub.com/user/foo#1.2.3',
    },

    'git+ssh://git@notgithub.com/user/foo': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'git+ssh://git@notgithub.com/user/foo',
      fetchSpec: 'ssh://git@notgithub.com/user/foo',
      gitCommittish: null,
      raw: 'git+ssh://git@notgithub.com/user/foo',
    },

    'git+ssh://git@notgithub.com:user/foo': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'git+ssh://git@notgithub.com:user/foo',
      fetchSpec: 'git@notgithub.com:user/foo',
      gitCommittish: null,
      raw: 'git+ssh://git@notgithub.com:user/foo',
    },

    'git+ssh://mydomain.com:foo': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'git+ssh://mydomain.com:foo',
      fetchSpec: 'mydomain.com:foo',
      gitCommittish: null,
      raw: 'git+ssh://mydomain.com:foo',
    },

    'git+ssh://git@notgithub.com:user/foo#1.2.3': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'git+ssh://git@notgithub.com:user/foo#1.2.3',
      fetchSpec: 'git@notgithub.com:user/foo',
      gitCommittish: '1.2.3',
      raw: 'git+ssh://git@notgithub.com:user/foo#1.2.3',
    },

    'git+ssh://mydomain.com:foo#1.2.3': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'git+ssh://mydomain.com:foo#1.2.3',
      fetchSpec: 'mydomain.com:foo',
      gitCommittish: '1.2.3',
      raw: 'git+ssh://mydomain.com:foo#1.2.3',
    },

    'git+ssh://mydomain.com:foo/bar#1.2.3': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'git+ssh://mydomain.com:foo/bar#1.2.3',
      fetchSpec: 'mydomain.com:foo/bar',
      gitCommittish: '1.2.3',
      raw: 'git+ssh://mydomain.com:foo/bar#1.2.3',
    },

    'git+ssh://mydomain.com:1234#1.2.3': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'git+ssh://mydomain.com:1234#1.2.3',
      fetchSpec: 'ssh://mydomain.com:1234',
      gitCommittish: '1.2.3',
      raw: 'git+ssh://mydomain.com:1234#1.2.3',
    },

    'git+ssh://mydomain.com:1234/hey#1.2.3': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'git+ssh://mydomain.com:1234/hey#1.2.3',
      fetchSpec: 'ssh://mydomain.com:1234/hey',
      gitCommittish: '1.2.3',
      raw: 'git+ssh://mydomain.com:1234/hey#1.2.3',
    },

    'git+ssh://mydomain.com:1234/hey': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'git+ssh://mydomain.com:1234/hey',
      fetchSpec: 'ssh://mydomain.com:1234/hey',
      gitCommittish: null,
      raw: 'git+ssh://mydomain.com:1234/hey',
    },

    'git+ssh://username:password@mydomain.com:1234/hey#1.2.3': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'git+ssh://username:password@mydomain.com:1234/hey#1.2.3',
      fetchSpec: 'ssh://username:password@mydomain.com:1234/hey',
      gitCommittish: '1.2.3',
      raw: 'git+ssh://username:password@mydomain.com:1234/hey#1.2.3',
    },

    'git+ssh://git@github.com/user/foo#1.2.3': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'git+ssh://git@github.com/user/foo.git#1.2.3',
      fetchSpec: 'ssh://git@github.com/user/foo.git',
      gitCommittish: '1.2.3',
      raw: 'git+ssh://git@github.com/user/foo#1.2.3',
    },

    'git+ssh://git@notgithub.com/user/foo#semver:^1.2.3': {
      name: null,
      escapedName: null,
      type: 'git',
      hosted: null,
      saveSpec: 'git+ssh://git@notgithub.com/user/foo#semver:^1.2.3',
      fetchSpec: 'ssh://git@notgithub.com/user/foo',
      gitCommittish: null,
      gitRange: '^1.2.3',
      raw: 'git+ssh://git@notgithub.com/user/foo#semver:^1.2.3',
    },

    'git+ssh://git@notgithub.com:user/foo#semver:^1.2.3': {
      name: null,
      escapedName: null,
      type: 'git',
      hosted: null,
      saveSpec: 'git+ssh://git@notgithub.com:user/foo#semver:^1.2.3',
      fetchSpec: 'git@notgithub.com:user/foo',
      gitCommittish: null,
      gitRange: '^1.2.3',
      raw: 'git+ssh://git@notgithub.com:user/foo#semver:^1.2.3',
    },

    'git+ssh://git@github.com/user/foo#semver:^1.2.3': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'git+ssh://git@github.com/user/foo.git#semver:^1.2.3',
      fetchSpec: 'ssh://git@github.com/user/foo.git',
      gitCommittish: null,
      gitRange: '^1.2.3',
      raw: 'git+ssh://git@github.com/user/foo#semver:^1.2.3',
    },

    'git+ssh://git@github.com:user/foo#semver:^1.2.3': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'git+ssh://git@github.com/user/foo.git#semver:^1.2.3',
      fetchSpec: 'ssh://git@github.com/user/foo.git',
      gitCommittish: null,
      gitRange: '^1.2.3',
      raw: 'git+ssh://git@github.com:user/foo#semver:^1.2.3',
    },

    'user/foo#semver:^1.2.3': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'github:user/foo#semver:^1.2.3',
      fetchSpec: null,
      gitCommittish: null,
      gitRange: '^1.2.3',
      raw: 'user/foo#semver:^1.2.3',
    },

    'user/foo#path:dist': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'github:user/foo#path:dist',
      fetchSpec: null,
      gitCommittish: null,
      gitSubdir: '/dist',
      raw: 'user/foo#path:dist',
    },

    'user/foo#1234::path:dist': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'github:user/foo#1234::path:dist',
      fetchSpec: null,
      gitCommittish: '1234',
      gitRange: null,
      gitSubdir: '/dist',
      raw: 'user/foo#1234::path:dist',
    },

    'user/foo#notimplemented:value': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'github:user/foo#notimplemented:value',
      fetchSpec: null,
      gitCommittish: null,
      gitRange: null,
      gitSubdir: null,
      raw: 'user/foo#notimplemented:value',
    },

    'git+file://path/to/repo#1.2.3': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'git+file://path/to/repo#1.2.3',
      fetchSpec: 'file://path/to/repo',
      gitCommittish: '1.2.3',
      raw: 'git+file://path/to/repo#1.2.3',
    },

    'git://notgithub.com/user/foo': {
      name: null,
      escapedName: null,
      type: 'git',
      saveSpec: 'git://notgithub.com/user/foo',
      fetchSpec: 'git://notgithub.com/user/foo',
      raw: 'git://notgithub.com/user/foo',
    },

    '@foo/bar@git+ssh://notgithub.com/user/foo': {
      name: '@foo/bar',
      escapedName: '@foo%2fbar',
      scope: '@foo',
      saveSpec: 'git+ssh://notgithub.com/user/foo',
      fetchSpec: 'ssh://notgithub.com/user/foo',
      rawSpec: 'git+ssh://notgithub.com/user/foo',
      raw: '@foo/bar@git+ssh://notgithub.com/user/foo',
    },

    'git@npm:not-git': {
      name: 'git',
      type: 'alias',
      subSpec: {
        type: 'range',
        registry: true,
        name: 'not-git',
        fetchSpec: '*',
      },
      raw: 'git@npm:not-git',
    },

    'not-git@hostname.com:some/repo': {
      name: null,
      type: 'git',
      saveSpec: 'git+ssh://not-git@hostname.com:some/repo',
      fetchSpec: 'not-git@hostname.com:some/repo',
      raw: 'not-git@hostname.com:some/repo',
    },

    '/path/to/foo': {
      name: null,
      escapedName: null,
      type: 'directory',
      saveSpec: 'file:/path/to/foo',
      fetchSpec: '/path/to/foo',
      raw: '/path/to/foo',
    },

    '/path/to/foo.tar': {
      name: null,
      escapedName: null,
      type: 'file',
      saveSpec: 'file:/path/to/foo.tar',
      fetchSpec: '/path/to/foo.tar',
      raw: '/path/to/foo.tar',
    },

    '/path/to/foo.tgz': {
      name: null,
      escapedName: null,
      type: 'file',
      saveSpec: 'file:/path/to/foo.tgz',
      fetchSpec: '/path/to/foo.tgz',
      raw: '/path/to/foo.tgz',
    },
    'file:path/to/foo': {
      name: null,
      escapedName: null,
      type: 'directory',
      saveSpec: 'file:path/to/foo',
      fetchSpec: '/test/a/b/path/to/foo',
      raw: 'file:path/to/foo',
    },
    'file:path/to/foo.tar.gz': {
      name: null,
      escapedName: null,
      type: 'file',
      saveSpec: 'file:path/to/foo',
      fetchSpec: '/test/a/b/path/to/foo.tar.gz',
      raw: 'file:path/to/foo.tar.gz',
    },

    'file:~/path/to/foo': {
      name: null,
      escapedName: null,
      type: 'directory',
      saveSpec: 'file:~/path/to/foo',
      fetchSpec: normalizePath(path.join(os.homedir(), '/path/to/foo')),
      raw: 'file:~/path/to/foo',
    },

    'file:/~/path/to/foo': {
      name: null,
      escapedName: null,
      type: 'directory',
      saveSpec: 'file:~/path/to/foo',
      fetchSpec: normalizePath(path.join(os.homedir(), '/path/to/foo')),
      raw: 'file:/~/path/to/foo',
    },

    'file:/~path/to/foo': {
      name: null,
      escapedName: null,
      type: 'directory',
      saveSpec: 'file:/~path/to/foo',
      fetchSpec: '/~path/to/foo',
      raw: 'file:/~path/to/foo',
    },

    'file:/.path/to/foo': {
      name: null,
      escapedName: null,
      type: 'directory',
      saveSpec: 'file:/.path/to/foo',
      fetchSpec: '/.path/to/foo',
      raw: 'file:/.path/to/foo',
    },

    'file:./path/to/foo': {
      name: null,
      escapedName: null,
      type: 'directory',
      saveSpec: 'file:path/to/foo',
      fetchSpec: '/test/a/b/path/to/foo',
      raw: 'file:./path/to/foo',
    },

    'file:/./path/to/foo': {
      name: null,
      escapedName: null,
      type: 'directory',
      saveSpec: 'file:path/to/foo',
      fetchSpec: '/test/a/b/path/to/foo',
      raw: 'file:/./path/to/foo',
    },

    'file://./path/to/foo': {
      name: null,
      escapedName: null,
      type: 'directory',
      saveSpec: 'file:path/to/foo',
      fetchSpec: '/test/a/b/path/to/foo',
      raw: 'file://./path/to/foo',
    },

    'file:../path/to/foo': {
      name: null,
      escapedName: null,
      type: 'directory',
      saveSpec: 'file:../path/to/foo',
      fetchSpec: '/test/a/path/to/foo',
      raw: 'file:../path/to/foo',
    },

    'file:/../path/to/foo': {
      name: null,
      escapedName: null,
      type: 'directory',
      saveSpec: 'file:../path/to/foo',
      fetchSpec: '/test/a/path/to/foo',
      raw: 'file:/../path/to/foo',
    },

    'file://../path/to/foo': {
      name: null,
      escapedName: null,
      type: 'directory',
      saveSpec: 'file:../path/to/foo',
      fetchSpec: '/test/a/path/to/foo',
      raw: 'file://../path/to/foo',
    },

    'file:///path/to/foo': {
      name: null,
      escapedName: null,
      type: 'directory',
      saveSpec: 'file:/path/to/foo',
      fetchSpec: '/path/to/foo',
      raw: 'file:///path/to/foo',
    },
    'file:/path/to/foo': {
      name: null,
      escapedName: null,
      type: 'directory',
      saveSpec: 'file:/path/to/foo',
      fetchSpec: '/path/to/foo',
      raw: 'file:/path/to/foo',
    },
    'file://path/to/foo': {
      name: null,
      escapedName: null,
      type: 'directory',
      saveSpec: 'file:/path/to/foo',
      fetchSpec: '/path/to/foo',
      raw: 'file://path/to/foo',
    },
    'file:////path/to/foo': {
      name: null,
      escapedName: null,
      type: 'directory',
      saveSpec: 'file:/path/to/foo',
      fetchSpec: '/path/to/foo',
      raw: 'file:////path/to/foo',
    },

    'file://.': {
      name: null,
      escapedName: null,
      type: 'directory',
      saveSpec: 'file:',
      fetchSpec: '/test/a/b',
      raw: 'file://.',
    },

    'http://insecure.com/foo.tgz': {
      name: null,
      escapedName: null,
      type: 'remote',
      saveSpec: 'http://insecure.com/foo.tgz',
      fetchSpec: 'http://insecure.com/foo.tgz',
      raw: 'http://insecure.com/foo.tgz',
    },

    'https://server.com/foo.tgz': {
      name: null,
      escapedName: null,
      type: 'remote',
      saveSpec: 'https://server.com/foo.tgz',
      fetchSpec: 'https://server.com/foo.tgz',
      raw: 'https://server.com/foo.tgz',
    },

    'foo@latest': {
      name: 'foo',
      escapedName: 'foo',
      type: 'tag',
      saveSpec: null,
      fetchSpec: 'latest',
      raw: 'foo@latest',
    },

    foo: {
      name: 'foo',
      escapedName: 'foo',
      type: 'range',
      saveSpec: null,
      fetchSpec: '*',
      raw: 'foo',
    },

    'foo@ 1.2 ': {
      name: 'foo',
      escapedName: 'foo',
      type: 'range',
      saveSpec: null,
      fetchSpec: '1.2',
      raw: 'foo@ 1.2 ',
      rawSpec: ' 1.2 ',
    },

    'foo@ 1.2.3 ': {
      name: 'foo',
      escapedName: 'foo',
      type: 'version',
      saveSpec: null,
      fetchSpec: '1.2.3',
      raw: 'foo@ 1.2.3 ',
      rawSpec: ' 1.2.3 ',
    },

    'foo@1.2.3 ': {
      name: 'foo',
      escapedName: 'foo',
      type: 'version',
      saveSpec: null,
      fetchSpec: '1.2.3',
      raw: 'foo@1.2.3 ',
      rawSpec: '1.2.3 ',
    },

    'foo@ 1.2.3': {
      name: 'foo',
      escapedName: 'foo',
      type: 'version',
      saveSpec: null,
      fetchSpec: '1.2.3',
      raw: 'foo@ 1.2.3',
      rawSpec: ' 1.2.3',
    },
  }

  Object.keys(tests).forEach(function (arg) {
    t.test(arg, t => {
      const res = normalizePaths(npa(arg, '/test/a/b'))
      t.ok(res instanceof npa.Result, arg + ' is a result')
      Object.keys(tests[arg]).forEach(function (key) {
        t.match(res[key], tests[arg][key], arg + ' [' + key + ']')
      })
      t.end()
    })
  })

  let objSpec = { name: 'foo', rawSpec: '1.2.3' }
  t.equal(npa(objSpec, '/whatnot').toString(), 'foo@1.2.3', 'parsed object')

  objSpec.where = '/whatnot'
  t.equal(npa(objSpec).toString(), 'foo@1.2.3', 'parsed object w/o where arg')

  t.equal(npa('git+http://foo.com/bar').toString(),
    'git+http://foo.com/bar', 'parsed git toString')

  objSpec = { raw: './foo/bar', where: '/here' }
  t.equal(normalizePath(npa(objSpec).fetchSpec), '/here/foo/bar', '`where` is reused')

  let res = new npa.Result({ name: 'bar', rawSpec: './foo/bar' })
  t.equal(res.toString(), 'bar@./foo/bar', 'toString with only rawSpec')
  res = new npa.Result({ rawSpec: './x/y' })
  t.equal(normalizePath(res.toString()), './x/y', 'toString with only rawSpec, no name')
  res = new npa.Result({ rawSpec: '' })
  t.equal(res.toString(), '', 'toString with nothing')

  objSpec = { raw: './foo/bar', where: '/here' }
  t.equal(
    normalizePath(npa(objSpec, '/whatnot').fetchSpec),
    '/whatnot/foo/bar',
    '`where` arg overrides the one in the spec object'
  )

  t.equal(npa(npa('foo@1.2.3')).toString(), 'foo@1.2.3', 'spec is passthrough')

  const parsedSpec = npa('./foo', './here')
  t.equal(npa(parsedSpec), parsedSpec, 'reused if no where')
  t.equal(npa(parsedSpec, './here'), parsedSpec, 'reused if where matches')
  t.not(npa(parsedSpec, './there'), parsedSpec, 'new instance if where does not match')
  t.not(npa(parsedSpec, './there').fetchSpec, '/there/foo', 'new instance has new where')
  // Completely unreasonable invalid garbage throws an error
  t.throws(function () {
    t.comment(npa('this is not a \0 valid package name or url'))
  })

  t.throws(function () {
    npa('gopher://yea right')
  }, 'Unsupported URL Type: gopher://yea right')

  t.throws(function () {
    npa.resolve('invalid/name', '1.0.0')
  }, 'Invalid names throw errrors')

  t.throws(() => {
    npa('foo@npm:bar@npm:baz')
  }, 'nested aliases not supported')

  t.throws(() => {
    npa('foo@npm:')
  }, 'aliases must have a name')

  t.throws(() => {
    npa('foo@npm:foo/bar')
  }, 'aliases only work for registry deps')

  t.has(npa.resolve('foo', '^1.2.3', '/test/a/b'), {
    type: 'range',
  }, 'npa.resolve')
  t.has(normalizePaths(npa.resolve('foo', 'file:foo', '/test/a/b')), {
    type: 'directory',
    fetchSpec: '/test/a/b/foo',
  }, 'npa.resolve file:')
  t.has(npa.resolve('foo', '../foo/bar', '/test/a/b'), {
    type: 'directory',
  }, 'npa.resolve no protocol')
  t.has(npa.resolve('foo', 'file:../foo/bar', '/test/a/b'), {
    type: 'directory',
  }, 'npa.resolve file protocol')
  t.has(npa.resolve('foo', 'file:../foo/bar.tgz', '/test/a/b'), {
    type: 'file',
  }, 'npa.resolve file protocol w/ tgz')
  t.has(npa.resolve(null, '4.0.0', '/test/a/b'), {
    type: 'version',
    name: null,
  }, 'npa.resolve with no name')
  t.has(npa.resolve('foo', 'file:abc'), {
    type: 'directory',
    raw: 'foo@file:abc',
  }, 'npa.resolve sets raw right')
  t.has(npa('./path/to/thing/package@1.2.3/'), {
    name: null,
    type: 'directory',
  }, 'npa with path in @ in it')
  t.has(npa('path/to/thing/package@1.2.3'), {
    name: null,
    type: 'directory',
  }, 'npa w/o leading or trailing slash')
  t.end()
})

t.test('directory with non URI compatible components', t => {
  t.has(normalizePaths(npa('/test%dir')), {
    type: 'directory',
    name: null,
    rawSpec: '/test%dir',
    fetchSpec: '/test%dir',
    saveSpec: 'file:/test%dir',
  })
  t.end()
})

t.test('file: spec with non URI compatible components', t => {
  t.has(normalizePaths(npa('file:/test%dir')), {
    type: 'directory',
    name: null,
    rawSpec: 'file:/test%dir',
    fetchSpec: '/test%dir',
    saveSpec: 'file:/test%dir',
  })
  t.end()
})

t.test('directory cwd has non URI compatible components', t => {
  // eslint-disable-next-line max-len
  const where = '/tmp/ !"$%&\'()*+,-.0123456789:;<=>@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~'
  const originalCwd = process.cwd
  t.teardown(() => {
    process.cwd = originalCwd
  })
  process.cwd = () => where
  t.has(normalizePaths(npa('./')), {
    type: 'directory',
    where,
    name: null,
    rawSpec: './',
    fetchSpec: normalizePath(where),
  })
  t.end()
})

t.test('invalid url', t => {
  const broken = t.mock('..', {
    'node:url': {
      URL: class {
        constructor () {
          throw new Error('something went wrong')
        }
      },
    },
  })
  t.throws(() => broken('file:./test'),
    { message: 'Invalid file: URL' }
  )
  t.end()
})

t.test('error message', t => {
  t.throws(() => npa('lodash.has@>=^4'), {
    // eslint-disable-next-line max-len
    message: 'Invalid tag name ">=^4" of package "lodash.has@>=^4": Tags may not have any characters that encodeURIComponent encodes.',
  })

  t.throws(() => npa('lodash.has @^4'), {
    // eslint-disable-next-line max-len
    message: 'Invalid package name "lodash.has " of package "lodash.has @^4": name cannot contain leading or trailing spaces; name can only contain URL-friendly characters.',
  })

  t.throws(() => npa('user/foo#1234::semver:^1.2.3'), {
    message: 'cannot override existing committish with a semver range',
  })

  t.throws(() => npa('user/foo#semver:^1.2.3::1234'), {
    message: 'cannot override existing semver range with a committish',
  })

  t.throws(() => npa('user/foo#path:skipped::path:dist'), {
    message: 'cannot override existing path with a second path',
  })

  t.throws(() => npa('user/foo#1234::5678'), {
    message: 'cannot override existing committish with a second committish',
  })

  t.throws(() => npa('user/foo#semver:^1.0.0::semver:^2.0.0'), {
    message: 'cannot override existing semver range with a second semver range',
  })

  t.end()
})

t.test('tarball regex should only match literal dots', t => {
  // Valid tarball extensions - should match
  t.has(normalizePaths(npa('/path/to/package.tar.gz')), {
    type: 'file',
    name: null,
  }, '.tar.gz should match as file')

  t.has(normalizePaths(npa('/path/to/package.tgz')), {
    type: 'file',
    name: null,
  }, '.tgz should match as file')

  t.has(normalizePaths(npa('/path/to/package.tar')), {
    type: 'file',
    name: null,
  }, '.tar should match as file')

  t.has(normalizePaths(npa('/path/to/package.tar.zst')), {
    type: 'file',
    name: null,
  }, '.tar.zst should match as file')

  t.has(normalizePaths(npa('/path/to/package.tzst')), {
    type: 'file',
    name: null,
  }, '.tzst should match as file')

  // Invalid patterns with non-dot characters - should NOT match as file
  // These should be treated as directories, not files
  t.has(normalizePaths(npa('/path/to/package.tarXgz')), {
    type: 'directory',
    name: null,
  }, '.tarXgz should NOT match as file (X is not a dot)')

  t.has(normalizePaths(npa('/path/to/package.tarXzst')), {
    type: 'directory',
    name: null,
  }, '.tarXzst should NOT match as file (X is not a dot)')

  t.has(normalizePaths(npa('/path/to/package.tar_gz')), {
    type: 'directory',
    name: null,
  }, '.tar_gz should NOT match as file (underscore is not a dot)')

  t.has(normalizePaths(npa('./package.tar gz')), {
    type: 'directory',
    name: null,
  }, '.tar gz should NOT match as file (space is not a dot)')

  t.end()
})

t.test('resolve SCP-style Git specs on non-hosted domains', t => {
  for (const [spec, fetchSpec, attrs] of [
    ['git@git.example.test:org/repo.git#main', 'git@git.example.test:org/repo.git', { gitCommittish: 'main' }],
    ['12.user@git.example.test:org/repo.git', '12.user@git.example.test:org/repo.git', { gitCommittish: null }],
    ['git@git.example.test:org/repo.git#semver:%5E1.0.0', 'git@git.example.test:org/repo.git', { gitRange: '^1.0.0' }],
    ['git@git.example.test:org/repo.git#main::path:dist', 'git@git.example.test:org/repo.git', { gitCommittish: 'main', gitSubdir: '/dist' }],
  ]) {
    for (const name of ['fixture', '@scope/fixture']) {
      const result = npa.resolve(name, spec)
      t.has(result, {
        name,
        type: 'git',
        rawSpec: spec,
        fetchSpec,
        saveSpec: `git+ssh://${spec}`,
        ...attrs,
      }, `${name}@${spec}`)
      t.has(npa(result.toString()), { name, type: 'git', fetchSpec, ...attrs }, 'saved result')
    }
    t.has(npa(`@scope/fixture@${spec}`), {
      name: '@scope/fixture', type: 'git', rawSpec: spec, fetchSpec, ...attrs,
    }, 'scoped argument')
    t.has(npa(spec), { type: 'git', fetchSpec, ...attrs }, 'bare argument control')
  }
  for (const spec of ['./git@git.example.test:org/repo.git', 'file:git@git.example.test:org/repo.git']) {
    t.has(npa.resolve('fixture', spec), { name: 'fixture', type: 'directory' }, 'explicit local path')
  }
  t.has(npa.resolve('fixture', 'git@github.com:npm/cli.git#main'), {
    name: 'fixture', type: 'git', saveSpec: 'git+ssh://git@github.com/npm/cli.git#main',
  }, 'hosted handling stays first')
  t.end()
})
