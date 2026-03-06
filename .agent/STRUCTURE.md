# Project Structure

## Voxelize Engine (read-only)
```
packages/core/        # TypeScript client library (@voxelize/core)
crates/               # Rust engine crates
examples/client/      # Reference client — study but do not modify
examples/server/      # Reference + active server — add spleef world here
```

## Spleef — Server (Task 1) - DONE
```
examples/server/worlds/spleef/
  mod.rs              # setup_spleef_world() using FlatlandStage
examples/server/worlds/mod.rs   # pub mod spleef added
examples/server/main.rs         # spleef world registered
```

## Spleef — Client (Tasks 2-8)
```
examples/spleef-client/
  index.html
  package.json
  vite.config.ts
  tsconfig.json
  src/
    main.ts           # Voxelize init, render loop, wiring
    controls.ts       # RigidControls setup (Task 3)
    platform.ts       # Pure math utils: worldToBlock, getPlatformBounds, etc. (Task 4)
    platform.test.ts  # Vitest unit tests (Task 4)
    step-tracker.ts   # StepTracker class (Task 5) - DONE
    step-tracker.test.ts # StepTracker unit tests (Task 5)
    block-remover.ts  # BlockRemover class with dt timer (Task 6) - DONE
    block-remover.test.ts # BlockRemover unit tests (Task 6)
    kill-volume.ts    # KillVolume class (Task 7) - DONE
    kill-volume.test.ts # KillVolume unit tests (Task 7)
    hud.ts            # DOM overlay HUD (Task 8) - DONE
    style.css
```

## Key Engine APIs
- `VOXELIZE.World` — world instance
- `VOXELIZE.Network` — WebSocket client
- `VOXELIZE.RigidControls` — character controller (WASD + mouse look)
- `world.setVoxelByVoxel(vx, vy, vz, id)` — mutate block
- `world.getVoxelByVoxel(vx, vy, vz)` — read block id
- Rust `FlatlandStage` — flat world generation
- Rust `WorldConfig.min_chunk / max_chunk` — bound world size
