---
name: simulation-loop
description: Implement or debug plain JavaScript simulation state, numerical integration, frame-rate independence, pause, single-step, reset and reproducible motion in an interactive 3D scene.
---

# Advance the model in simulation time

Keep initial conditions, live state and input changes explicit. Document axes, units, parameter limits and physical approximations. Use seconds for model time. Make a single step callable without a DOM, camera or renderer so the same inputs can be replayed.

For motion with a known formula, evaluate it at simulation time. For numerical integration, choose a fixed step small enough for the fastest dynamics. Check stability by halving the step and comparing results. For fast collisions, check the swept path or subdivide the step if an object can cross a barrier in one tick.

## Connect to the render loop

Use one animation loop. This example assumes a Three.js `renderer`, a `playing` flag, a `step(seconds)` function and a `draw()` function. Derive the ticks due from the elapsed time since play began to avoid accumulating rounding errors across frames.

```js
const ticksPerSecond = 120
const dt = 1 / ticksPerSecond
const maxSteps = 12
let startMs = null
let clockTicks = 0

function resetClock() {
  startMs = null
  clockTicks = 0
}

function frame(nowMs) {
  if (playing && !document.hidden) {
    startMs ??= nowMs
    const due = Math.floor((nowMs - startMs) * ticksPerSecond / 1000)
    const count = Math.min(due - clockTicks, maxSteps)
    clockTicks = due
    for (let i = 0; i < count; i++) step(dt)
  }
  draw()
}

document.addEventListener('visibilitychange', resetClock)
renderer.setAnimationLoop(frame)
```

- Adapt the rate and catch-up limit to the model. Here a stall advances at most 12 steps (100 ms). The clock skips excess ticks. Count model time only inside `step` so it tracks the steps actually taken.
- Call `resetClock()` when play state changes and on reset. While paused, a single-step control calls `step(dt)` once. Keep camera input and readouts responsive during pause.
- Apply model inputs at defined tick boundaries. Reset the model tick counter, queued inputs, trails and any random seed along with the initial state. If smoothing motion between ticks, interpolate a display copy and keep it out of the next integration step.
- On teardown, call `renderer.setAnimationLoop(null)` and remove the visibility listener with the same function reference.

## Check behavior

Replay identical inputs at matching tick numbers under different display rates. Compare model values at equal simulation time. Check a known case such as constant velocity with zero acceleration. Exercise pause, tab switching, long stalls, reset and extreme parameter values. Look for jumps, non-finite values and duplicate loops.
