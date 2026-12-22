---
name: simulation-controls
description: Create accessible HTML and CSS controls for a Three.js simulation. Use for parameter changes, responsive panels, keyboard and touch input, raycasting, object dragging and camera gesture conflicts.
---

# Connect controls to the simulation

## Make changes observable

- Use native buttons, labeled inputs and outputs with units. Define each parameter's range, increment and initial value in one place. Read numeric controls with `valueAsNumber`, reject non-finite values and enforce bounds before updating the model.
- Route pointer, keyboard and touch actions through the same state changes. Use `input` for live adjustments and `change` for costly rebuilds. Show the effective value after clamping or reset. Make clear whether a change applies immediately or on restart.
- Preserve visible focus. Provide a keyboard alternative for canvas actions, such as selecting an object by name and adjusting its position with inputs. Leave typing and arrow keys alone while editing a field. Announce meaningful changes such as pause or selection without announcing each frame.
- Keep controls reachable at small widths. Use CSS Grid or Flexbox to let panels wrap or move below the canvas. Keep decorative overlays from intercepting events with `pointer-events: none`. Honor `prefers-reduced-motion` for automatic camera moves and decorative animation.

## Pick and drag in world space

Use a borderless canvas and measure its current CSS rectangle. Pointer coordinates and the rectangle are in CSS pixels, so applying device pixel ratio again would offset the hit. Reuse a `THREE.Vector2` and a `THREE.Raycaster`.

```js
function pick(event, canvas, camera, targets, raycaster, pointer) {
  const { left, top, width, height } = canvas.getBoundingClientRect()
  if (!width || !height) return null
  pointer.set(
    2 * (event.clientX - left) / width - 1,
    1 - 2 * (event.clientY - top) / height
  )
  raycaster.setFromCamera(pointer, camera)
  return raycaster.intersectObjects(targets, true)[0] ?? null
}
```

Pass only selectable roots. Refresh world matrices first if the camera or objects moved since the last render. Resolve a child hit to its model object, including `instanceId` for instanced meshes.

On `pointerdown`, decide whether the object or the camera owns the gesture before orbit controls start. For a drag, capture that pointer, suspend orbit controls and preserve the grab offset on a world-space plane or axis. Convert the result to model coordinates. On `pointerup`, `pointercancel` or `lostpointercapture`, clear drag state and restore the prior camera settings. Scope any `touch-action` rules to the gesture surface.

Check picking after scroll, resize and zoom. Try dragging off the canvas, canceling a touch, then orbiting again. Repeat the main interaction using only the keyboard and confirm that the model and control values still agree.
