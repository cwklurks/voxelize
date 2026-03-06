import "./style.css";

import * as VOXELIZE from "@voxelize/core";
import * as THREE from "three";

import { setupControls } from "./controls";
import { BlockRemover } from "./block-remover";
import { HUD } from "./hud";
import { KillVolume } from "./kill-volume";
import { PLATFORM } from "./platform";
import { StepTracker } from "./step-tracker";

const canvas = document.getElementById("main") as HTMLCanvasElement;

// World
const world = new VOXELIZE.World({
  textureUnitDimension: 8,
});

// Camera
const camera = new THREE.PerspectiveCamera(
  90,
  window.innerWidth / window.innerHeight,
  0.1,
  5000
);

// Renderer
const renderer = new THREE.WebGLRenderer({ canvas });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.outputColorSpace = THREE.SRGBColorSpace;

// Resize
window.addEventListener("resize", () => {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.setSize(width, height);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
});

// Network
const network = new VOXELIZE.Network();
network.register(world);

// Server URL
const serverUrl = new URL(window.location.href);
if (serverUrl.origin.includes("localhost")) {
  serverUrl.port = "4000";
}

// Step tracking
const stepEmitter = new EventTarget();
if (import.meta.env.DEV) {
  stepEmitter.addEventListener("step", (e) => {
    const { prev, curr } = (e as CustomEvent).detail;
    console.log("[step]", prev, "->", curr);
  });
}

// Block removal
let blockRemover: BlockRemover;
let killVolume: KillVolume;

// Render loop
let controls: VOXELIZE.RigidControls;
let stepTracker: StepTracker;
const clock = new THREE.Clock();

const animate = () => {
  requestAnimationFrame(animate);
  const delta = clock.getDelta() * 1000; // ms

  if (world.isInitialized) {
    controls.update();
    stepTracker.update();
    blockRemover.update(delta);
    killVolume.update();
    world.update(
      controls.object.position,
      camera.getWorldDirection(new THREE.Vector3())
    );
  }

  renderer.render(world, camera);
};

// HUD
const hud = new HUD(() => {
  canvas.requestPointerLock();
});

// Start
const start = async () => {
  controls = setupControls(world, camera, renderer, network);
  stepTracker = new StepTracker(
    () => controls.object.position,
    stepEmitter
  );

  blockRemover = new BlockRemover(
    (x, y, z, id) => world.setVoxelByVoxel(x, y, z, id),
    (x, y, z) => world.getVoxelByVoxel(x, y, z),
  );

  // Warning flash: swap block to Orange Concrete (id 80) 100ms before removal
  blockRemover.onWarning = (x, y, z) => {
    const block = world.getBlockByName("Orange Concrete");
    if (block) {
      world.setVoxelByVoxel(x, y, z, block.id);
    }
  };

  // Update HUD counter when pending queue changes
  blockRemover.onChange = (count) => {
    hud.setBlocksRemaining(count);
  };

  killVolume = new KillVolume(
    () => controls.object.position.y,
    (x, y, z) => controls.object.position.set(x, y, z),
    (x, y, z, id) => world.setVoxelByVoxel(x, y, z, id),
    1,
    blockRemover
  );

  stepEmitter.addEventListener("step", (e) => {
    const { curr } = (e as CustomEvent).detail;
    blockRemover.schedule(curr.x, PLATFORM.surfaceY, curr.z);
  });

  await network.connect(serverUrl.toString(), { secret: "test" });
  await network.join("spleef");
  await world.initialize();

  world.renderRadius = 8;

  animate();
};

start();
