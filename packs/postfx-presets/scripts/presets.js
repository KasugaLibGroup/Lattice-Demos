// Keep the original Java demo's looks as data while the two-pass graph stays installed.
const looks = [
  [0.85, 1.02, 0.88, 0.18, 0.28],  // Cinematic
  [1.00, 1.08, 0.00, -0.08, 0.42], // Noir
  [0.78, 1.06, 1.42, 0.08, 0.14],  // Vivid
]
const names = ['Cinematic', 'Noir', 'Vivid', 'Off']
let wanted = 3
let applied = 3
let pipeline
let busy = false
let world = 0

function report(error) {
  if (error != null) console.error('PostFX presets: ' + error)
}

function apply() {
  if (!pipeline || busy || applied === wanted) return
  const handle = pipeline
  const generation = world
  const choice = wanted
  const valid = () => generation === world && handle === pipeline
  busy = true
  function finish(ok, error) {
    if (!valid()) return
    busy = false
    if (error != null || !ok) {
      report(error || 'graph did not accept the change')
      if (choice === wanted) wanted = applied
    } else {
      applied = choice
      console.log('PostFX preset: ' + names[choice])
    }
    apply()
  }
  if (choice === 3) {
    handle.enabled(false, finish)
  } else {
    // Publish all five inputs in one render-thread update. The first two columns
    // of the matrix hold the grading vector and vignette respectively.
    const [intensity, exposure, saturation, warmth, vignette] = looks[choice]
    const settings = [intensity, exposure, saturation, warmth, vignette, 0, 0, 0,
      0, 0, 0, 0, 0, 0, 0, 0]
    handle.setUniform('main', 'Preset', settings, (ok, error) => {
      if (!valid()) return
      if (error != null || !ok) finish(false, error)
      else handle.enabled(true, finish)
    })
  }
}

function install() {
  const generation = world
  busy = true
  Game.rendering().postProcessGraph('presets', {
    priority: 900,
    targets: [{id: 'scene', scale: 1}],
    passes: [
      {copy: 'main', to: 'scene'},
      {
        to: 'main',
        shader: 'lattice_demo_postfx:color_grade',
        inputs: [{target: 'scene', sampler: 'SceneSampler'}],
        uniforms: [{name: 'Preset', type: 'mat4', value: Array(16).fill(0)}],
      },
    ],
  }, (handle, error) => {
    if (generation !== world) {
      if (handle) handle.remove(() => {})
      return
    }
    if (error != null || !handle) {
      busy = false
      report(error || 'could not install graph')
      return
    }
    pipeline = handle
    handle.enabled(false, (ok, disableError) => {
      if (generation !== world) return
      busy = false
      if (disableError != null || !ok) {
        pipeline = undefined
        handle.remove(() => {})
        report(disableError || 'could not disable initial graph')
        return
      }
      apply()
    })
  })
}

Game.events().on('client.key', ({key, action, modifiers}) => {
  if (action !== 1 || modifiers !== 4 || key < 49 || key > 52) return
  wanted = key - 49
  if (!pipeline && !busy && wanted !== 3) install()
  else apply()
})

Game.events().on('client.leave', () => {
  world++
  if (pipeline) pipeline.remove(() => {})
  pipeline = undefined
  busy = false
  wanted = applied = 3
})
