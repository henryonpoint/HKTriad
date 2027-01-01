# HK TRIAD — Kowloon After Dark

A desktop WebGL street prototype set on a fictional stretch of Kowloon. You play Yan, a 19-year-old courier. Find Kit in the orange jacket, follow the market north, and carry a red envelope to Madam Lau.

![In-engine view of the market](street.jpg)

## Play

[Download HK-Triad.html](https://github.com/henryonpoint/HKTriad/raw/refs/heads/main/HK-Triad.html) and open the saved file in Chrome or Edge with hardware acceleration. This one file contains the engine, visuals and music. No account or build step is required. If the browser shows source, use Save As and open the resulting HTML locally.

Click New Game. If mouse capture is denied, drag with the right button or use the arrow keys. Enter also starts or continues. Reopening a local file may reset progress depending on browser storage policy.

| Control | Action |
| --- | --- |
| WASD, left Shift | Move and sprint |
| Mouse or arrows, Q | Look, switch shoulders |
| C, Space | Hold to crouch, jump |
| E | Talk, collect, enter or leave parked taxi |
| F, G | Strike, hold guard |
| Right mouse, left mouse, R | Aim, fire, reload after pickup |
| Esc, P | Pause, toggle FPS |
| W/S, A/D in taxi | Accelerate or reverse, steer |

The stairs on the east side lead over the market. Golden Dragon is on the right as you head north. After the delivery return to Kit, then take the parked red taxi behind your starting spot to the marked crossing.

## Development and deployment

Use Node 20+ to run `node build.mjs` after editing a module. Commit the rebuilt HK-Triad.html with source changes. For the multi-file version run `python3 -m http.server 8080` at the repository root and visit http://localhost:8080/. For GitHub Pages select main and / (root) as the publishing source. All module and media paths are relative. There is no backend.

## Verification

Install test dependencies with `npm install --no-save playwright` and `npx playwright install chromium`, then run `node tests/smoke.cjs`. The script steps simulation functions directly, places the player at some routes and goals, and sets aim programmatically. It checks mission logic, rooftop traversal, taxi completion, failure and recovery. It does not simulate an uninterrupted human playthrough.

Hosted Chromium 153.0.8010.12 with ANGLE SwiftShader on Linux rendered the street and roof. A development capture at 980 × 566 measured 0.28 frames/s over four forced GPU readbacks on the software renderer. The result includes synchronous readback overhead. No physical GPU or 1080p result is available. Use P in game for the ongoing frame rate. Performance mode reduces resolution and refreshes reflections every fourth frame. The standalone build also reached gameplay and started the embedded track offline at 720 × 432.

## Known limits

This is a short prototype. One commercial street, two side passages, open shops and a raised route are explorable. Buildings repeat. People use procedural geometry and joint poses. NPCs can overlap and chase into obstacles. Vehicles have simplified movement and collision. Camera clipping can occur near signs and stairs. Heat triggers a single pursuing officer. There is no full police simulation, furnished apartment, sophisticated melee, separate weapon inventory, functioning economy or extended story yet. Saves track mission milestones only. New Game resets the current checkpoint.

See [roadmap](ROADMAP.md), [assets](ASSETS.md), [credits](CREDITS.md) and [changes](CHANGELOG.md).
