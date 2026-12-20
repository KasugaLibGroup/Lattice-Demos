const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')

const script = fs.readFileSync(path.join(__dirname, '../packs/postfx-presets/scripts/presets.js'), 'utf8')
const listeners = {}
const tasks = []
const handles = []
const errors = []
let graph
const Game = {
  events: () => ({on: (name, fn) => { listeners[name] = fn }}),
  rendering: () => ({
    postProcessGraph(name, definition, done) {
      graph = definition
      const handle = {
        live: true,
        on: true,
        value: null,
        enabled(enable, callback) {
          tasks.push(() => { this.on = enable; callback(this.live, null) })
        },
        setUniform(output, name, values, callback) {
          tasks.push(() => {
            assert.equal(output, 'main')
            assert.equal(name, 'Preset')
            assert.equal(values.length, 16)
            this.value = Array.from(values).slice(0, 5)
            callback(this.live, null)
          })
        },
        remove(callback) {
          tasks.push(() => { this.live = false; callback(true, null) })
        },
      }
      handles.push(handle)
      tasks.push(() => done(handle, null))
    },
  }),
}
vm.runInNewContext(script, {Game, console: {log() {}, error(error) { errors.push(error) }}})
const key = (n, modifiers = 4, action = 1) => listeners['client.key']({key: 48 + n, action, modifiers})
const flush = () => {
  let budget = 30
  while (tasks.length) {
    assert.ok(budget-- > 0, 'callback loop')
    tasks.shift()()
  }
}

key(1, 0)
key(1, 4, 0)
key(4)
assert.equal(handles.length, 0)

key(1)
key(2)
flush()
assert.equal(handles.length, 1)
assert.equal(graph.passes[0].copy, 'main')
assert.equal(graph.passes[1].inputs[0].target, 'scene')
assert.equal(graph.passes[1].to, 'main')
assert.deepEqual(handles[0].value, [1, 1.08, 0, -0.08, 0.42])
assert.ok(handles[0].on)
key(1)
flush()
assert.deepEqual(handles[0].value, [0.85, 1.02, 0.88, 0.18, 0.28])
key(3)
flush()
assert.deepEqual(handles[0].value, [0.78, 1.06, 1.42, 0.08, 0.14])
key(4)
flush()
assert.equal(handles[0].on, false)
listeners['client.leave']({})
flush()
assert.equal(handles[0].live, false)

key(1)
listeners['client.leave']({})
key(3)
flush()
assert.equal(handles[1].live, false)
assert.equal(handles[2].live, true)
assert.deepEqual(handles[2].value, [0.78, 1.06, 1.42, 0.08, 0.14])
assert.deepEqual(errors, [])
console.log('PASS: key filtering, three exact presets, off, and world-leave cleanup')
