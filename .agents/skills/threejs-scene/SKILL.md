---
name: threejs-scene
description: Build or debug the Three.js view of a browser simulation. Use for module loading, camera framing, geometry, lighting, responsive canvas sizing, rendering performance and GPU cleanup.
---

# Build the Three.js view

## Load one copy

Reuse the project's pinned Three.js release. On a new page, place an import map like this before the first module script in `index.html`. Omit the addons entry if unused.

```html
<script type="importmap">
{
  "imports": {
    "three": "https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js",
    "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.188.0/examples/jsm/"
  }
}
</script>
```

Use `import * as THREE from 'three'` and, when needed, `import { OrbitControls } from 'three/addons/controls/OrbitControls.js'`. Keep both mappings on the same release. For offline use, point them at local copies, preserve relative dependencies such as `build/three.core.js` and retain the license.

## Make motion readable

- Use one renderer per canvas. Show an HTML explanation if WebGL 2 is unavailable. Create meshes once and update their transforms from model state in the existing render loop.
- Choose world units and an up axis. Frame the full range of motion in both portrait and landscape. Aim the camera at the action and keep clipping planes tight enough to preserve depth precision.
- Give the scene a visible sense of scale with appropriate geometry, a reference surface, contact shadows or trails. Check that lit materials have a light source and that selections stand out against the scene.
- When using orbit controls, save the initial camera pose and target after framing. With damping enabled, call `controls.update()` before rendering even while the model is paused.

## Resize and release resources

Let CSS size the canvas. Observe its container with `ResizeObserver`, skip zero sizes and measure in CSS pixels. Cap the drawing resolution when appropriate with `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))`. Recheck it on zoom and display changes.

On resize, call `renderer.setSize(width, height, false)`, update a perspective camera's `aspect` or an orthographic camera's bounds, then call `camera.updateProjectionMatrix()`. Verify that resizing preserves proportions and framing.

Reuse temporary vectors, geometry and materials. Consider `InstancedMesh` for repeated objects. On teardown, stop the loop, disconnect observers, remove listeners and dispose of controls, owned textures, geometries, materials, render targets and the renderer. Release shared resources only after their last user is gone. Compare `renderer.info.render.calls` and `renderer.info.memory` across repeated scene rebuilds. The counts should stabilize.
