# ARCADIA — City Explorer (Android-ready)

A third-person 3D exploration game built with Three.js + Vite + Capacitor.

## Included in this project
- A fully articulated procedural human player character (head, face details, torso, backpack, arms, elbows, legs, knees and boots).
- Animated idle, walk, run and jump states.
- Third-person follow camera with mouse/touch look.
- A detailed low-poly city: multi-storey buildings, window frames, doors, sidewalks, roads, road markings, street lights, trees, benches and plaza props.
- Eight glowing collectible beacons and a completion screen.
- Mobile joystick, jump and run controls.
- Desktop WASD, Shift, Space and mouse controls.
- GLB integration hook: if you add an authored `hero.glb` to `public/assets/characters/hero.glb`, the game loads it and plays embedded animation clips when present. If not, the procedural rigged character is used.
- Android APK GitHub Actions workflow.

## Build APK
1. Extract this ZIP.
2. Upload the contents (not the enclosing folder) to the root of a GitHub repository.
3. Open **Actions** and run **Build Android APK**.
4. Download the `Arcadia-City-Explorer-APK` artifact and extract `app-debug.apk`.

## Controls
Desktop: WASD/arrow keys move, Shift sprint, Space jump, drag mouse to rotate camera.
Android: left joystick to move, right side drag to rotate camera, Jump and Run buttons.

## Important asset note
This package includes a detailed procedural rigged character and animation system. It does **not** contain licensed photorealistic motion-capture GLB assets. The GLB loader is ready for an appropriately licensed character model with embedded animation clips; the project uses its built-in articulated character as a fallback.
