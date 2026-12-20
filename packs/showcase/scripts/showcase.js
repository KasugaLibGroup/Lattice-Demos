// @ts-check
/// <reference path="../../types/game.d.ts" />

const state = {
  effects: [],
  scene: null,
  mesh: null,
  camera: null,
  postfx: null,
  voice: null,
  generation: 0,
}

function report(error) {
  if (error != null) console.error('Lattice showcase: ' + error)
}

function done(error) {
  if (error != null) report(error)
}

function direction(pose) {
  const yaw = pose.yaw * Math.PI / 180
  const pitch = pose.pitch * Math.PI / 180
  const horizontal = Math.cos(pitch)
  return [-Math.sin(yaw) * horizontal, -Math.sin(pitch), Math.cos(yaw) * horizontal]
}

function cameraPose(callback) {
  Game.cameras().player((camera, error) => {
    if (error != null || camera == null) {
      report(error || 'player camera is unavailable')
      return
    }
    camera.get((snapshot, cameraError) => {
      if (cameraError != null || snapshot == null || snapshot.pose == null) {
        report(cameraError || 'player camera has no pose')
        return
      }
      callback(snapshot.pose)
    })
  })
}

function targetFromPose(pose, distance) {
  const unit = direction(pose)
  return [pose.position[0] + unit[0] * distance,
    pose.position[1] + unit[1] * distance,
    pose.position[2] + unit[2] * distance]
}

function clear() {
  state.generation++
  for (const effect of state.effects.splice(0)) effect.remove(done)
  if (state.scene != null) state.scene.remove(done)
  state.scene = null
  if (state.mesh != null) state.mesh.remove(done)
  state.mesh = null
  if (state.camera != null) state.camera.remove(done)
  state.camera = null
  if (state.postfx != null) state.postfx.remove(done)
  state.postfx = null
  if (state.voice != null) state.voice.stop(done)
  state.voice = null
}

function blackHole() {
  cameraPose(pose => {
    const position = targetFromPose(pose, 12)
    Game.rendering().blackHole({
      x: position[0], y: position[1], z: position[2],
      radius: 1.55, influence: 4.2, distortion: 0.9, glow: 1.65, depthTest: false,
    }, (effect, error) => {
      if (error != null || effect == null) return report(error || 'black-hole effect failed')
      state.effects.push(effect)
    })
  })
}

function particleBurst() {
  cameraPose(pose => {
    const position = targetFromPose(pose, 5)
    Game.rendering().particles('minecraft:overworld', position[0], position[1], position[2],
      {type: 'minecraft:enchant'}, 96, 1.5, 0.22, done)
  })
}

function worldMesh() {
  cameraPose(pose => {
    const [x, y, z] = targetFromPose(pose, 8)
    const size = 2.5
    const color = 0xff48d9ff
    const vertices = [
      [x - size, y, z - size, color], [x + size, y, z + size, color],
      [x + size, y, z - size, color], [x - size, y, z + size, color],
      [x - size, y, z - size, color], [x + size, y, z - size, color],
      [x + size, y, z - size, color], [x + size, y, z + size, color],
      [x + size, y, z + size, color], [x - size, y, z + size, color],
      [x - size, y, z + size, color], [x - size, y, z - size, color],
    ]
    Game.rendering().worldMesh('wireframe', {
      phase: 'after_translucent_blocks', primitive: 'debug_lines', blend: 'additive',
      depthTest: false, depthWrite: false, priority: 900, vertices,
    }, (mesh, error) => {
      if (error != null || mesh == null) return report(error || 'world mesh failed')
      state.mesh = mesh
    })
  })
}

function modelScene() {
  cameraPose(pose => {
    const position = targetFromPose(pose, 6)
    Game.scenes().open(position[0], position[1] - 2, position[2], (scene, error) => {
      if (error != null || scene == null) return report(error || 'scene failed')
      state.scene = scene
      scene.structure('minecraft:end_city/base_floor', (model, structureError) => {
        if (structureError != null || model == null) return report(structureError || 'structure failed')
        model.transform({scale: 0.8, rotateY: pose.yaw + 180}, done)
        model.layers('y', 0, 64, 0.16, true, done)
        scene.light({type: 'point', intensity: 2.5, color: 0x8dd8ff, range: 18,
          x: 0, y: 4, z: 0, temperature: 7200}, done)
        scene.weatherFilter({sizeX: 12, sizeY: 8, sizeZ: 12, strength: 0.8, feather: 0.2}, done)
      })
    })
  })
}

function cameraAnimation() {
  Game.cameras().free({x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0,
    fov: 55, width: 640, height: 360, quality: 'fast', distance: 4}, (camera, error) => {
    if (error != null || camera == null) return report(error || 'free camera failed')
    state.camera = camera
    camera.playAnimation({id: 'showcase_orbit', duration_seconds: 12, tracks: [
      {channel: 'x', keyframes: [{time: 0, value: 0}, {time: 6, value: 12}, {time: 12, value: 0}]},
      {channel: 'y', keyframes: [{time: 0, value: 80}, {time: 6, value: 86}, {time: 12, value: 80}]},
      {channel: 'z', keyframes: [{time: 0, value: 12}, {time: 6, value: 0}, {time: 12, value: -12}]},
      {channel: 'yaw', keyframes: [{time: 0, value: 180}, {time: 6, value: 90}, {time: 12, value: 0}]},
      {channel: 'pitch', keyframes: [{time: 0, value: -12}, {time: 6, value: -8}, {time: 12, value: -12}]},
    ]}, true, done)
    camera.viewport({x: 0.03, y: 0.03, width: 0.42, height: 0.42, order: 4}, done)
  })
}

function overlay() {
  Game.ui().overlay((view, error) => {
    if (error != null || view == null) return report(error || 'overlay failed')
    view.track('Lattice Demos', 'KasugaLib', 'Generic script showcase', 12, done)
    view.prompt(0, 80, 0, 'lattice_demo.showcase', '1 black hole | 2 particles | 3 mesh | 4 scene | 5 camera | 6 postfx | 0 clear', done)
  })
}

function postfx() {
  Game.rendering().postProcessGraph('showcase', {
    priority: 900,
    targets: [{id: 'scene', scale: 1}],
    passes: [
      {copy: 'main', to: 'scene'},
      {to: 'main', shader: 'lattice_demo_postfx:color_grade',
        inputs: [{target: 'scene', sampler: 'SceneSampler'}],
        uniforms: [{name: 'Preset', type: 'mat4', value: [0.82, 1.05, 1.15, 0.08, 0.18, 0, 0, 0,
          0, 0, 0, 0, 0, 0, 0, 0]}]},
    ],
  }, (pipeline, error) => {
    if (error != null || pipeline == null) return report(error || 'post-process graph failed')
    state.postfx = pipeline
    pipeline.enabled(true, done)
  })
}

function run(key) {
  if (key === 48) return clear()
  if (key === 49) return blackHole()
  if (key === 50) return particleBurst()
  if (key === 51) return worldMesh()
  if (key === 52) return modelScene()
  if (key === 53) return cameraAnimation()
  if (key === 54) return postfx()
  if (key === 55) return overlay()
}

Game.events().on('client.key', event => {
  if (event.action === 1 && event.modifiers === 4) run(event.key)
})

Game.events().on('client.leave', clear)
