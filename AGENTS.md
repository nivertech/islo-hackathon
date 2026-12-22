# Interactive 3D simulation

Build a static browser simulation with **Three.js, semantic HTML, plain CSS and vanilla JavaScript only**. Three.js is the sole library. Pin its core and any official addons to the same release. Keep the app free of frameworks, UI kits, separate physics engines, TypeScript, JSX, bundlers and backend dependencies.

## Project conventions

- This repository starts with guidance and a `.gitignore`. There is no app, package manifest or test suite yet. Ignore patterns do not establish a package manager or runnable commands.
- For the first implementation, use `index.html`, a linked stylesheet and native JavaScript modules loaded with `type="module"`. Use relative paths for local files so the app works under a URL subpath. Keep it runnable without a build.
- Keep simulation state and units in JavaScript. The scene and HTML readouts should display the same state. Let the user change the simulated system and observe a consequence beyond moving the camera.

## Project skills

Read the relevant skill before making a change. Combine skills when a feature spans multiple concerns.

| Task | Skill |
| --- | --- |
| Load Three.js, compose a scene, frame the camera, resize or manage GPU resources | [threejs-scene](.agents/skills/threejs-scene/SKILL.md) |
| Model motion, advance time, pause, reset or diagnose frame-rate dependence | [simulation-loop](.agents/skills/simulation-loop/SKILL.md) |
| Build responsive controls, select or drag objects, support touch and keyboard input | [simulation-controls](.agents/skills/simulation-controls/SKILL.md) |

## Verification

Once `index.html` exists, serve the repository root over local HTTP. Opening modules through `file://` can fail. Document the actual preview and test commands as they become available. Add a repeatable check for each new behavior.

Check the initial view, vary a parameter and confirm the expected effect, then repeat after reset. Try a narrow viewport, resize the canvas and exercise keyboard and pointer controls. Check the console and network panel for errors. Report what you verified and any gaps in browser or device coverage.
