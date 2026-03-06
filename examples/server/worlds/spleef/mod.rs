use voxelize::{FlatlandStage, Registry, World, WorldConfig};

use super::shared::{setup_components, setup_dispatcher, setup_entities, setup_methods};

pub fn setup_spleef_world(registry: &Registry) -> World {
    let config = WorldConfig::new()
        .preload(true)
        .preload_radius(2)
        .min_chunk([-4, -4])
        .max_chunk([4, 4])
        .build();

    let mut world = World::new("spleef", &config);

    {
        let mut pipeline = world.pipeline_mut();
        let stone = registry.get_block_by_name("Stone");
        pipeline.add_stage(FlatlandStage::new().add_soiling(stone.id, 64));
    }

    setup_components(&mut world);
    setup_methods(&mut world);
    setup_entities(&mut world);
    setup_dispatcher(&mut world);

    world
}
