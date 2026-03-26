use std::collections::{HashMap, HashSet};
use std::sync::{Arc, Mutex};

use serde_json::json;
use voxelize::{ClientFilter, Event, FlatlandStage, Registry, World, WorldConfig};

use super::shared::{setup_components, setup_dispatcher, setup_entities, setup_methods};

#[derive(Default)]
struct SpleefGame {
    players: HashMap<String, String>,
    scores: HashMap<String, u32>,
    alive: HashSet<String>,
    round_active: bool,
    round_number: u32,
}

impl SpleefGame {
    fn add_player(&mut self, id: String, username: String) {
        self.players.insert(id.clone(), username);
        self.scores.entry(id.clone()).or_insert(0);
        if self.round_active {
            self.alive.insert(id);
        }
    }

    fn eliminate(&mut self, id: &str) -> bool {
        self.alive.remove(id)
    }

    fn start_round(&mut self) {
        self.round_number += 1;
        self.round_active = true;
        self.alive = self.players.keys().cloned().collect();
    }

    fn end_round(&mut self, winner_id: Option<&str>) {
        self.round_active = false;
        if let Some(id) = winner_id {
            *self.scores.entry(id.to_string()).or_insert(0) += 1;
        }
    }

    fn players_json(&self) -> serde_json::Value {
        let list: Vec<_> = self
            .players
            .iter()
            .map(|(id, name)| {
                json!({
                    "id": id,
                    "username": name,
                    "score": self.scores.get(id).copied().unwrap_or(0),
                    "alive": self.alive.contains(id),
                })
            })
            .collect();
        json!(list)
    }

    fn cleanup_disconnected(&mut self, connected_ids: &HashSet<String>) {
        let disconnected: Vec<String> = self
            .players
            .keys()
            .filter(|id| !connected_ids.contains(*id))
            .cloned()
            .collect();
        for id in &disconnected {
            self.players.remove(id);
            self.scores.remove(id);
            self.alive.remove(id);
        }
    }
}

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
        let stone = registry.get_block_by_name("stone");
        pipeline.add_stage(FlatlandStage::new().add_soiling(stone.id, 4));
    }

    setup_components(&mut world);
    setup_methods(&mut world);
    setup_entities(&mut world);

    // -- Spleef game state --
    let game = Arc::new(Mutex::new(SpleefGame::default()));

    // Handler: player joins the spleef game
    {
        let g = game.clone();
        world.set_method_handle("spleef:join", move |world, client_id, _payload| {
            // Read client data and drop the Fetch before mutating world
            let username = {
                let clients = world.clients();
                clients
                    .get(client_id)
                    .map(|c| c.username.clone())
                    .unwrap_or_else(|| client_id.to_string())
            };

            let connected: HashSet<String> = {
                let clients = world.clients();
                clients.keys().cloned().collect()
            };

            let (players_json, should_start) = {
                let mut state = g.lock().unwrap();
                state.cleanup_disconnected(&connected);
                state.add_player(client_id.to_string(), username);

                let should_start = state.players.len() >= 2 && !state.round_active;
                (state.players_json(), should_start)
            };

            world.events_mut().dispatch(
                Event::new("spleef:players")
                    .payload(players_json)
                    .filter(ClientFilter::All)
                    .build(),
            );

            if should_start {
                let round = {
                    let mut state = g.lock().unwrap();
                    state.start_round();
                    state.round_number
                };

                world.events_mut().dispatch(
                    Event::new("spleef:round-start")
                        .payload(json!({ "round": round }))
                        .filter(ClientFilter::All)
                        .build(),
                );
            }
        });
    }

    // Handler: player reports they fell below the kill threshold
    {
        let g = game.clone();
        world.set_method_handle("spleef:fell", move |world, client_id, _payload| {
            let connected: HashSet<String> = {
                let clients = world.clients();
                clients.keys().cloned().collect()
            };

            let (username, alive_count) = {
                let mut state = g.lock().unwrap();
                if !state.round_active {
                    return;
                }

                state.cleanup_disconnected(&connected);

                if !state.eliminate(client_id) {
                    return;
                }

                let username = state
                    .players
                    .get(client_id)
                    .cloned()
                    .unwrap_or_default();
                let alive_count = state.alive.len();
                (username, alive_count)
            };

            world.events_mut().dispatch(
                Event::new("spleef:eliminated")
                    .payload(json!({
                        "id": client_id,
                        "username": &username,
                    }))
                    .filter(ClientFilter::All)
                    .build(),
            );

            if alive_count <= 1 {
                let (winner_id, winner_name, round, scores_json) = {
                    let mut state = g.lock().unwrap();
                    let winner_id = state.alive.iter().next().cloned();
                    let winner_name = winner_id
                        .as_ref()
                        .and_then(|id| state.players.get(id))
                        .cloned();
                    state.end_round(winner_id.as_deref());
                    let round = state.round_number;
                    let scores = state.players_json();
                    (winner_id, winner_name, round, scores)
                };

                world.events_mut().dispatch(
                    Event::new("spleef:round-over")
                        .payload(json!({
                            "winner_id": winner_id,
                            "winner": winner_name,
                            "round": round,
                            "scores": scores_json,
                        }))
                        .filter(ClientFilter::All)
                        .build(),
                );
            }
        });
    }

    // Handler: player signals ready for the next round
    {
        let g = game.clone();
        world.set_method_handle("spleef:ready", move |world, _client_id, _payload| {
            let connected: HashSet<String> = {
                let clients = world.clients();
                clients.keys().cloned().collect()
            };

            let (should_start, round, players_json) = {
                let mut state = g.lock().unwrap();
                if state.round_active || state.players.len() < 2 {
                    return;
                }

                state.cleanup_disconnected(&connected);

                if state.players.len() < 2 {
                    return;
                }

                state.start_round();
                (true, state.round_number, state.players_json())
            };

            if should_start {
                world.events_mut().dispatch(
                    Event::new("spleef:round-start")
                        .payload(json!({ "round": round }))
                        .filter(ClientFilter::All)
                        .build(),
                );

                world.events_mut().dispatch(
                    Event::new("spleef:players")
                        .payload(players_json)
                        .filter(ClientFilter::All)
                        .build(),
                );
            }
        });
    }

    setup_dispatcher(&mut world);

    world
}
