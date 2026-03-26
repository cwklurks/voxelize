import * as VOXELIZE from "@voxelize/core";

export function setupPeers(
  world: VOXELIZE.World,
  network: VOXELIZE.Network,
  controls: VOXELIZE.RigidControls
): VOXELIZE.Peers<VOXELIZE.Character> {
  const peers = new VOXELIZE.Peers<VOXELIZE.Character>(controls.object);

  peers.createPeer = (_id: string) => {
    const character = new VOXELIZE.Character();
    return character;
  };

  peers.onPeerUpdate = (character, data) => {
    character.set(data.position, data.direction);
  };

  network.register(peers);
  world.add(peers);

  return peers;
}
