# Ralph Progress Log

Started: setup
---

## 2026-03-06 — Task 1: Server — add Spleef world
- Created `examples/server/worlds/spleef/mod.rs` with `setup_spleef_world()` using FlatlandStage (64 blocks of stone, chunks bounded [-4,-4] to [4,4])
- Added `pub mod spleef` to `examples/server/worlds/mod.rs`
- Registered spleef world in `examples/server/main.rs`
- Note: Rust not available in sandbox; code verified by pattern-matching against `setup_flat_world`

## 2026-03-06 — Task 2: Client scaffold — Vite project + Voxelize connection
- Created `examples/spleef-client/` with package.json, vite.config.ts, tsconfig.json, index.html
- Created `src/main.ts` with minimal Voxelize World + Network init, PerspectiveCamera (90 FOV), WebGLRenderer, render loop
- Created `src/style.css` with full-viewport canvas styling
- Added `examples/spleef-client` to `pnpm-workspace.yaml`
- pnpm install succeeded (workspace link to @voxelize/core verified)

## 2026-03-06 — Task 3: Player controls + spawn position
- Created `src/controls.ts` with `setupControls()` function using `VOXELIZE.RigidControls`
- Spawn position exported as named constant `SPAWN_POSITION = [0, 65, 0]`
- Wired up `Inputs` with "menu"/"in-game" namespaces, pointer lock toggles namespace
- Updated `main.ts`: imports controls, calls `controls.update()` in render loop, uses `controls.object.position` for world.update

## 2026-03-06 — Task 4: Pure utility functions — platform bounds + coordinate math
- Created `src/platform.ts` with PLATFORM constant, worldToBlock, isOnPlatform, isInKillVolume, regeneratePlatform
- Zero engine imports; regeneratePlatform uses callback pattern for setBlock
- Created `src/platform.test.ts` with 13 vitest tests covering all functions
- Added vitest devDependency and test script to package.json
- All 13 tests pass (including 10000 setBlock calls for regeneratePlatform)

## 2026-03-06 — Task 5: Step detection — fire event when player moves to new block
- Created `src/step-tracker.ts` with StepTracker class using worldToBlock/isOnPlatform from platform.ts
- Emits CustomEvent('step') on EventTarget when player moves to a new block within platform bounds
- Created `src/step-tracker.test.ts` with 5 tests: new block fires event, same block no event, off-platform no event, return-to-platform fires, first step has null prev
- Wired into `main.ts`: stepTracker.update() in animate loop, dev console.log for step events
- All 18 tests pass (13 platform + 5 step-tracker)

## 2026-03-06 — Task 6: Block removal — 300ms dt-based voxel mutation
- Created `src/block-remover.ts` with BlockRemover class: schedule/update/clear, dt-accumulated delay, dedup via Map key
- Constructor takes setBlock/getBlock callbacks + configurable delay (default 300ms)
- Created `src/block-remover.test.ts` with 7 vitest tests: pre-delay no removal, exact delay removal, accumulated dt, dedup, air skip, multiple blocks, clear cancels
- Wired into `main.ts`: THREE.Clock for delta, step event schedules block at PLATFORM.surfaceY, blockRemover.update(delta) in animate loop
- All 25 tests pass (13 platform + 5 step-tracker + 7 block-remover)

## 2026-03-06 — Task 7: Kill volume — fall detection, respawn, platform regeneration
- Created `src/kill-volume.ts` with KillVolume class: detects Y < 30, clears BlockRemover queue, teleports to spawn, regenerates platform
- Constructor takes callback dependencies (getY, teleport, setBlock, stoneId, remover) — no direct engine imports
- 2000ms cooldown prevents double-trigger after respawn
- Created `src/kill-volume.test.ts` with 6 vitest tests: above threshold no trigger, below threshold respawn, queue cleared, platform regenerated, cooldown prevents double-trigger, Y=30 boundary
- Wired into `main.ts`: killVolume.update() in animate loop
- All 31 tests pass (13 platform + 5 step-tracker + 7 block-remover + 6 kill-volume)

## 2026-03-06 — Task 8: Demo polish — HUD, block warning flash, title overlay
- Created `src/hud.ts` with HUD class: title card with Start button, block counter (top-right), showTitle/hideTitle/setBlocksRemaining methods
- Updated `src/block-remover.ts`: added `onWarning` callback (fires at elapsed >= 200ms, 100ms before removal) and `onChange` callback (fires on queue size change)
- Updated `src/style.css`: dark overlay title card, monospace styling, semi-transparent counter panel, hover effects on Start button
- Updated `src/main.ts`: HUD instantiation, Start button triggers pointer lock, onWarning sets blocks to Orange Concrete (id from registry), onChange updates HUD counter
- All 31 tests still pass
