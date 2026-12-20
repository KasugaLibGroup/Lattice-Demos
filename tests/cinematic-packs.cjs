const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const root = path.join(__dirname, '..')
const client = path.join(root, 'packs', 'cinematics-client')
const data = path.join(root, 'packs', 'cinematics-data')

const SEA_LEVEL = 64.55
const DEEP_SEABED = -32
const MIN_X = -48
const MAX_X = 48
const MIN_Z = -36
const MAX_Z = 240
const SHALLOW_SHELF_END = 18
const DEEP_SLOPE = 0.55

function file(pack, relative) {
  const target = path.join(pack, relative)
  assert.ok(fs.statSync(target).isFile(), `missing ${relative}`)
  return target
}

function json(pack, relative) {
  return JSON.parse(fs.readFileSync(file(pack, relative), 'utf8'))
}

function smoothstep(value) {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

function shoreZ(x) {
  return 5 + 1.8 * Math.sin(x * 0.21) + 0.72 * Math.sin(x * 0.57 + 1.1)
    + 0.52 * Math.sin(x * 1.31 - 0.4)
}

function height(x, z) {
  const delta = z - shoreZ(x)
  const ripple = 0.018 * Math.sin(x * 0.43 + z * 0.31)
    + 0.012 * Math.sin(x * 1.7 - z * 0.19)
  if (delta <= 0) {
    const dune = smoothstep((-delta - 8) / 28) * (1.05 * (0.72 + 0.28 * Math.sin(x * 0.19 + 0.8)))
    return 64.98 + dune + ripple
  }
  const shallowFloor = 64.98 - 0.88 * smoothstep(delta / 3.2)
    - 0.55 * smoothstep((delta - 3.2) / 7)
  if (delta <= 10.2) return shallowFloor + ripple
  if (delta <= SHALLOW_SHELF_END) return 63.55 + ripple
  const descent = delta - SHALLOW_SHELF_END
  const drop = descent <= 4
    ? DEEP_SLOPE * 4 * (descent ** 3 / 4 ** 3 - 0.5 * (descent / 4) ** 4)
    : DEEP_SLOPE * (descent - 2)
  return Math.max(DEEP_SEABED, 63.55 - drop) + ripple
}

function checkBeach() {
  const obj = fs.readFileSync(file(client, 'assets/lattice_demo/models/cobalt/beach.obj'), 'utf8')
  const mtl = fs.readFileSync(file(client, 'assets/lattice_demo/models/cobalt/beach.mtl'), 'utf8')
  const vertices = []
  const uvs = []
  const normals = []
  const faces = []
  const materials = new Set()
  const usedMaterials = new Set()
  const shoreProfile = []
  const waterlineProfile = []
  let material
  for (const raw of obj.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    if (line.startsWith('# lattice_shore_profile ')) {
      const parts = line.slice('# lattice_shore_profile '.length).trim().split(/\s+/).map(Number)
      assert.equal(parts.length, 2)
      shoreProfile.push(parts)
      continue
    }
    if (line.startsWith('# lattice_waterline_profile ')) {
      const parts = line.slice('# lattice_waterline_profile '.length).trim().split(/\s+/).map(Number)
      assert.equal(parts.length, 3)
      waterlineProfile.push(parts)
      continue
    }
    const parts = line.split(/\s+/)
    if (parts[0] === 'v') vertices.push(parts.slice(1).map(Number))
    else if (parts[0] === 'vt') uvs.push(parts.slice(1).map(Number))
    else if (parts[0] === 'vn') normals.push(parts.slice(1).map(Number))
    else if (parts[0] === 'usemtl') {
      material = parts[1]
      usedMaterials.add(material)
    } else if (parts[0] === 'f') faces.push({material, corners: parts.slice(1).map(part => Number(part.split('/')[0]))})
  }
  for (const line of mtl.split(/\r?\n/)) {
    const parts = line.trim().split(/\s+/)
    if (parts[0] === 'newmtl') materials.add(parts[1])
  }
  assert.ok(vertices.length > 0)
  assert.ok(faces.length > 0)
  assert.equal(vertices.length, uvs.length)
  assert.equal(vertices.length, normals.length)
  assert.equal(usedMaterials.size, 1)
  assert.ok(usedMaterials.has('coast'))
  assert.ok(mtl.includes('map_Kd lattice_demo:cobalt/coast'))
  const xs = vertices.map(vertex => vertex[0])
  const zs = vertices.map(vertex => vertex[2])
  assert.equal(Math.min(...xs), MIN_X)
  assert.equal(Math.max(...xs), MAX_X)
  assert.equal(Math.min(...zs), MIN_Z)
  assert.equal(Math.max(...zs), MAX_Z)
  assert.equal(vertices.length, (MAX_X - MIN_X + 1) * ((MAX_Z - MIN_Z) * 2 + 1))
  for (let row = 0; row < ((MAX_Z - MIN_Z) * 2 + 1); row += 33) {
    for (let column = 0; column < (MAX_X - MIN_X + 1); column += 8) {
      const vertex = vertices[row * (MAX_X - MIN_X + 1) + column]
      assert.ok(Math.abs(vertex[1] - height(vertex[0], vertex[2])) < 0.0002)
    }
  }
  for (const face of faces) {
    assert.ok(materials.has(face.material))
    assert.ok(face.corners.length >= 3)
    for (const corner of face.corners) assert.ok(corner > 0 && corner <= vertices.length)
    const a = vertices[face.corners[0] - 1]
    const b = vertices[face.corners[1] - 1]
    const c = vertices[face.corners[2] - 1]
    const crossY = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
    assert.ok(crossY > 1e-5)
  }
  assert.ok(shoreProfile.length >= 9)
  assert.ok(waterlineProfile.length >= 9)
  for (const [x, z, y] of waterlineProfile) {
    assert.ok(Math.abs(y - SEA_LEVEL) < 0.002)
    assert.ok(Math.abs(height(x, z) - SEA_LEVEL) < 0.002)
  }
}

assert.equal(json(client, 'pack.mcmeta').pack.pack_format, 34)
assert.equal(json(data, 'pack.mcmeta').pack.pack_format, 48)

for (const relative of [
  'assets/lattice/sounds.json',
  'assets/lattice_demo/cobalt_blue/track.json',
  'assets/lattice_demo/models/cobalt/beach.obj',
  'assets/lattice_demo/models/cobalt/beach.mtl',
  'assets/lattice_demo/textures/cobalt/coast.png',
  'assets/lattice_demo/shaders/core/minecraft_preview_tint.fsh',
  'assets/lattice_demo/shaders/core/minecraft_preview_tint.json',
  'assets/lattice_demo/shaders/core/minecraft_preview_tint.vsh',
  'assets/lattice_demo/sounds/nebula/homecoming.ogg',
]) file(client, relative)

const sounds = json(client, 'assets/lattice/sounds.json')
assert.equal(sounds.cobalt_blue_music.sounds[0].name, 'lattice_demo:cobalt/instant_blue')

for (const relative of [
  'data/lattice_demo/dimension/cobalt_blue.json',
  'data/lattice_demo/dimension/cobalt_blue_ocean.json',
  'data/lattice_demo/dimension/create_model_gallery.json',
  'data/lattice_demo/dimension_type/cobalt_stage.json',
  'data/lattice_demo/dimension_type/cobalt_ocean_stage.json',
]) json(data, relative)

checkBeach()

console.log('PASS: cinematic client and data packs contain the migrated demo resources')
