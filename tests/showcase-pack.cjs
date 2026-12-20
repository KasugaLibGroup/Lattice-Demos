const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.join(__dirname, '..')
const pack = path.join(root, 'packs', 'showcase')
const manifest = fs.readFileSync(path.join(pack, 'scripts', 'package.toml'), 'utf8')
const script = fs.readFileSync(path.join(pack, 'scripts', 'showcase.js'), 'utf8')
const metadata = JSON.parse(fs.readFileSync(path.join(pack, 'pack.mcmeta'), 'utf8'))

assert.equal(metadata.pack.pack_format, 48)
assert.match(manifest, /name = "@lattice\/showcase"/)
assert.match(manifest, /engine = "lattice_javet:javet"/)
assert.match(manifest, /client = \["showcase"\]/)

for (const api of [
  'Game.events().on',
  'Game.rendering().blackHole',
  'Game.rendering().particles',
  'Game.rendering().worldMesh',
  'Game.scenes().open',
  'Game.cameras().free',
  'Game.ui().overlay',
]) assert.ok(script.includes(api), `showcase does not use ${api}`)

for (const forbidden of ['latticeDemosDir', 'latticeNebula', 'test.lattice.modelling.demo', 'PostFxPresetDemo']) {
  assert.ok(!script.includes(forbidden), `showcase contains core-specific ${forbidden}`)
}

console.log('PASS: generic showcase is a standalone public-API script package')
