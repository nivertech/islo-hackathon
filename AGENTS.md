# Interactive 3D simulation

Build a static browser simulation with **Three.js, semantic HTML, plain CSS and vanilla JavaScript only**. Three.js is the sole library. Pin its core and any official addons to the same release. Keep the app free of frameworks, UI kits, separate physics engines, TypeScript, JSX, bundlers and backend dependencies.

## Project conventions

- `index.html` defines the controls and pins Three.js in the import map. `styles.css` controls layout and `main.js` renders the pendulum wave. Use relative paths for local files so the app works under a URL subpath. Keep it runnable without a build.
- Keep simulation state and units in JavaScript. The scene and HTML readouts should display the same state. Let the user change the simulated system and observe a consequence beyond moving the camera.

## Project skills

Read the relevant skill before making a change. Combine skills when a feature spans multiple concerns.

| Task | Skill |
| --- | --- |
| Load Three.js, compose a scene, frame the camera, resize or manage GPU resources | [threejs-scene](.agents/skills/threejs-scene/SKILL.md) |
| Model motion, advance time, pause, reset or diagnose frame-rate dependence | [simulation-loop](.agents/skills/simulation-loop/SKILL.md) |
| Build responsive controls, select or drag objects, support touch and keyboard input | [simulation-controls](.agents/skills/simulation-controls/SKILL.md) |

## Verification

Run `python3 -m http.server 8000 --bind 127.0.0.1` from the repository root or use another local static server. Open `http://127.0.0.1:8000/` in a WebGL 2 browser with access to jsDelivr. Check module syntax with `node --input-type=module --check < main.js`. Neither tool is a runtime dependency.

Pause the wave, then drag the view and try the arrow keys with the canvas focused. Check playback at 0.25× and 2×. Reset should restore the opening view and 1× speed. With reduced motion enabled, playback should start paused. Check portrait and landscape layouts, the console and network requests. Add a repeatable check for each new behavior.

## Deployment

`.github/workflows/pages.yml` runs on pushes to `main` so the deployment uses `refs/heads/main`. It publishes only when GitHub identifies the pushed commit as the result of a PR merged into `main`. Keep the Pages source set to **GitHub Actions** and the `github-pages` environment restricted to `main`.

After a merge, check that the Actions run uses the merged commit and the site loads under `/islo-hackathon/`. A direct push should skip packaging and deployment. If adding public assets, include them explicitly in the packaging step. Keep repository guidance and other private files out of the artifact.
