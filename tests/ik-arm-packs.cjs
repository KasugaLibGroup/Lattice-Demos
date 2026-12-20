const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.join(__dirname, '..')
const client = path.join(root, 'packs', 'ik-arm-client')
const data = path.join(root, 'packs', 'ik-arm-data')

function read(pack, relative) {
  const target = path.join(pack, relative)
  assert.ok(fs.statSync(target).isFile(), `missing ${relative}`)
  return target
}

function json(pack, relative) {
  return JSON.parse(fs.readFileSync(read(pack, relative), 'utf8'))
}

assert.equal(json(client, 'pack.mcmeta').pack.pack_format, 34)
assert.equal(json(data, 'pack.mcmeta').pack.pack_format, 48)
for (const relative of [
  'assets/lattice/blockstates/ik_arm_demo.json',
  'assets/lattice/models/components/ik_arm.bbmodel',
  'assets/lattice/models/item/ik_arm_demo.json',
  'assets/lattice/models/model_proxy.json',
  'assets/lattice_demo/lang/en_us.json',
  'assets/lattice_demo/lang/zh_cn.json',
]) read(client, relative)
for (const relative of [
  'data/lattice/lattice_content/ik_arm_demo.json',
  'data/lattice/state_machines/ik_arm_demo.json',
  'data/lattice/lattice/data_driven/modelling.json',
]) read(data, relative)

assert.deepEqual(json(client, 'assets/lattice/models/model_proxy.json'), {
  lattice: ['models/components/ik_arm.bbmodel'],
})
assert.deepEqual(json(data, 'data/lattice/lattice/data_driven/modelling.json'), {
  on_register: ['lattice_content/ik_arm_demo.json'],
})
console.log('PASS: IK arm resources are standalone client and data packs')
