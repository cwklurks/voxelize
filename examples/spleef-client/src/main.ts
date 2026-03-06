import "./style.css";

import * as VOXELIZE from "@voxelize/core";
import * as THREE from "three";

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

// Render loop
const clock = new THREE.Clock();

const animate = () => {
  requestAnimationFrame(animate);

  if (world.isInitialized) {
    const delta = clock.getDelta();
    world.update(
      camera.position,
      camera.getWorldDirection(new THREE.Vector3()),
      delta
    );
  }

  renderer.render(world, camera);
};

// Start
const start = async () => {
  await network.connect(serverUrl.toString(), { secret: "test" });
  await network.join("spleef");
  await world.initialize();

  camera.position.set(0, 72, 0);
  world.renderRadius = 8;

  animate();
};

start();
