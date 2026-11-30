const test = require('node:test')
const assert = require('node:assert/strict')

const sitemap = require('../app/sitemap.ts').default
const robots = require('../app/robots.ts').default

test('sitemap and robots use runtime server-only origin and omit fake timestamps', () => {
  const keys = ['NEXTAUTH_URL', 'CORTEX_SITE_URL', 'NEXT_PUBLIC_SITE_URL']
  const saved = Object.fromEntries(keys.map(key => [key, process.env[key]]))
  try {
    // NEXT_PUBLIC_* is build-time inlined; the old implementation read it and
    // would emit localhost entries even though the runtime origin differs.
    process.env.NEXTAUTH_URL = ''
    process.env.CORTEX_SITE_URL = 'https://runtime.example'
    process.env.NEXT_PUBLIC_SITE_URL = 'http://localhost:3000'

    const entries = sitemap()
    assert.ok(entries.length > 0)
    for (const entry of entries) {
      assert.match(entry.url, /^https:\/\/runtime\.example\//)
      assert.equal(entry.lastModified, undefined, 'request time is not page modification time')
    }
    const rules = robots()
    assert.equal(rules.sitemap, 'https://runtime.example/sitemap.xml')
    assert.equal(rules.host, 'https://runtime.example')
  } finally {
    for (const key of keys) {
      if (saved[key] === undefined) delete process.env[key]
      else process.env[key] = saved[key]
    }
  }
})

test('standalone bundle dependencies stay in the Docker build context', () => {
  const dockerignore = require('node:fs').readFileSync(require('node:path').join(__dirname, '../.dockerignore'), 'utf8')
  assert.match(dockerignore, /!\.next\/standalone\/node_modules/)
  assert.match(dockerignore, /!\.next\/standalone\/\*\*\/node_modules/)
})
