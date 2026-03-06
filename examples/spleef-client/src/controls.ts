import * as VOXELIZE from "@voxelize/core";
import * as THREE from "three";

export const SPAWN_POSITION: [number, number, number] = [0, 65, 0];

export function setupControls(
  world: VOXELIZE.World,
  camera: THREE.PerspectiveCamera,
  renderer: THREE.WebGLRenderer,
  network: VOXELIZE.Network
): VOXELIZE.RigidControls {
  const inputs = new VOXELIZE.Inputs<"menu" | "in-game">();

  const controls = new VOXELIZE.RigidControls(
    camera,
    renderer.domElement,
    world,
    {
      initialPosition: SPAWN_POSITION,
    }
  );

  controls.connect(inputs, "in-game");
  network.register(controls);

  controls.on("lock", () => {
    inputs.setNamespace("in-game");
  });

  controls.on("unlock", () => {
    inputs.setNamespace("menu");
  });

  inputs.setNamespace("menu");

  return controls;
}
