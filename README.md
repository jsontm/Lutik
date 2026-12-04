# Lutik — Retro 2D Tile MMORPG MVP (iOS-First / Cross-Platform)

An original, clean-room retro 2D tile-based MMORPG inspired by classic mobile/desktop MMOs (simple tap-to-walk & tap-to-attack combat, combat skill training, 3-spell loadouts, rarity loot drops, +10 blacksmith gear forging, and MapleStory-style instanced multi-stage Party Quests).

Built with **TypeScript**, an authoritative **Node.js WebSocket server**, a **60 FPS pixel-art HTML5 Canvas client**, and **Capacitor (`@capacitor/ios`)** so it runs natively on iPhone, as a PWA, and cross-platform on desktop/Android.

## Features in This MVP

- **3 Playable Classes**
  - **Mystical Knight** — Melee frontline tank (1-tile reach + throwing dagger fallback), high HP/Defense, shield ward & party taunt.
  - **Wizard** — Long-range astral caster (5-tile reach), unerring magic hits that never miss, AoE freezes & mana barrier.
  - **Ranger** — Agile marksman (4-tile reach), fast cadence, high critical strikes & arrow volley.
- **Ultra-Simple Combat & Skill Training**
  - Tap any tile to pathfind; tap any monster to automatically walk into range and auto-attack; tap spells (`1`/`2`/`3`) and potions (`Q`/`E`).
  - Dealing damage trains your class combat skill (**Melee / Magic / Distance**), and taking hits trains **Defense** — including **Training Golems** right inside Valenhold Haven!
- **Item Rarity & Transparent Drop Rates**
  - 5 rarity tiers (**Common, Uncommon, Rare, Epic, Mythic**) with glowing ground beacons, stat multipliers, and dynamically rolled bonus affixes.
  - Inspect exact drop tables and rarity weights anytime in the in-game **Drops Codex**.
- **Blacksmith Forging (+0 to +10)**
  - Temper equipped or bagged gear using Gold + **Starlight Stones**.
  - Safe upgrades from `+1` to `+4`; escalating risk from `+5` to `+10` with **Warding Charms** to prevent downgrade on failure; visual character auras at `+5` and `+8`!
- **MapleStory-Style Instanced Party Quests (PQs)**
  - Create or join parties (up to 4 players, +15% co-op XP bonus per ally) or enter solo.
  - **Moonlit Crypt PQ (Lv. 1+)** & **Sunken Sanctum PQ (Lv. 4+)**: 3-stage private dungeon instances (Stage 1: Clear Seal Guardians → Stage 2: Attune 3 Mystic Obelisks → Stage 3: Boss Arena with telegraphed red AoE slams & guaranteed Rare+/Epic+ relic chest!).
- **Real-Time Multiplayer & Persistence**
  - Open two tabs or two phones on LAN to walk, fight, chat, party up, and clear PQs together. Characters auto-save to `packages/server/data/saves/`.

## Quick Start

```bash
npm install
npm run build
npm start
```

Then open `http://localhost:4000` (or `http://<your-lan-ip>:4000` from your iPhone on the same Wi-Fi).

For hot-reloading development:
```bash
npm run dev
```

Run automated unit & multiplayer integration tests:
```bash
npm test
```

## iOS Testing & App Store Next Steps

See [docs/IOS_DEPLOYMENT_GUIDE.md](./docs/IOS_DEPLOYMENT_GUIDE.md) for the full breakdown of:
1. Instant iPhone Safari PWA testing ("Add to Home Screen")
2. Installing ahead of time as a free Xcode Personal Team ("Untrusted Developer") native app
3. Distributing betas to friends via Apple TestFlight
4. App Store submission checklist for MMORPGs
