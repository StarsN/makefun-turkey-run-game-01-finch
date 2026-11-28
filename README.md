[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/StarsN/makefun-turkey-run-game-01-finch/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/StarsN/makefun-turkey-run-game-01-finch/reward.svg)](https://make.fun/c/turkey-run-game-01)

# Turkey Run: The Great Thanksgiving Escape

A complete, original turkey escape game for [make.fun's turkey-run-game-01](https://make.fun/c/turkey-run-game-01) bounty. It runs in a desktop browser from static files, with no network request.

You are a turkey on Thanksgiving morning. The farmer is right behind you with
his pitchfork, the kitchen is full of hot ovens and swinging carving knives,
and dinner is at stake. Run 3000 metres — through the farmyard, the barn and
the kitchen — and you are free. Get caught and you are dinner.

## How to play

- **Space / click / ↑** — jump (press again mid-air for a double jump)
- **↓** — duck under low danger
- **← / →** — ease off / push the pace
- **P** — pause, **M** — mute, **R** — restart after the end screen

Jump fences, hay bales, pumpkins, crates, ovens and pots; time your jump past
the swinging carving knives. Eat corn for points, grab a golden feather to
make the farmer fall back. Three lives: every hit costs one and lets the
farmer close in. The HUD shows score, distance, lives, the stage, and how
close the farmer is.

## Files

- `game/` — the playable game (static files: `index.html` + ES modules under `game/src/`). All art is drawn in canvas code and all sound is synthesized with WebAudio; nothing is loaded over the network.
- `screenshots/` — title, play and end-screen renders of the game itself.
- `main.ts` — the entrypoint: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library.
- `serve.ts` — a tiny static server for local play: `node serve.ts`, then open http://localhost:8080.
- `vendor/makefun-game.ts` — the kit's library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
