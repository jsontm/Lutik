# Lutik — Lv.1–200 World, Progression & Multiplayer Blueprint

> Living design reference guiding how Combat, Life Skills, Inventory/Banking, Multi-Zone Regions, Monster Drops, Party Quests, Dungeons, and Raids scale together from Lv.1 to Lv.200 — reconciled with live `packages/shared/src/worldMap.ts` and the 15-skill (`3,000` Total Level) architecture.

---

## 1. Core Design Pillars

1. **Everything Scales Together (Lv.1 → Lv.200):** Character Level, all **15 Skills** (`3,000` Total Level), gear tiers, monster packs, Party Quests, Dungeons, Regional World Bosses, Multi-Party Raids, and carrying capacity grow upward along one unified 10-Era spine.
2. **Skilling & Bossing Are Equal Partners:**
   - Dedicated skillers can craft reliable, progression-ready gear, stat meals, potions, gems/jewelry, arrows, and enchantments to tackle any region or boss.
   - Bossers earn unique gear drops and rare **Boss Cores / Trophies / Blueprints** that Master Smiths, Cooks, Alchemists, and Enchanters fuse into each Era's pinnacle masterwork equipment and raid banquets.
3. **Multiplayer-First & Social Everywhere:**
   - **Co-Op-Friendly Resource Nodes:** Multiple players can mine the same ore vein, chop the same tree, or fish the same water side-by-side while chatting — **every active gatherer receives their own harvest + a Co-Op Social XP bonus** (zero node-stealing grief).
   - **Group PVE Progression:** Every Region features its own **Party Quest (PQ)** (including flagship multi-zone expeditions like Era 1's 9-chamber *Fractured Belfry*), **Procedural Arcane Rifts**, **Regional World Boss**, and (from Era 3 onward) **8-Player Multi-Party Guild Raid**.
4. **Meaningful World Scale & Quality Parity:**
   - The world uses **large connected multi-zone Regions** (5–6 maps per Region at full parity, plus enterable building interiors and hidden underground lairs) with **natural outdoor border transitions**.
   - Live realms enforce `LUTIK_MAX_LIVE_ERA` so unfinished regions stay cleanly sealed behind Frontier Gates until they reach Era-1 polish.

---

## 2. The 10-Era Lv.1–200 Progression Spine (Synced With `worldMap.ts`)

Each Era spans **20 levels** across Character Level and all 15 Skills, with **micro-milestones every 2–5 levels**, **passive skill milestone perks**, and a **major Era jump every 20 levels** (new Tool Tier, Station Tier, Gear Bands, Region Cluster, and Storage Upgrade).

| Era | Levels | Live Region Cluster (`worldMap.ts`) | Core Materials & Theme | Group PVE & Class Highlights | Current Status |
| :---: | :---: | :--- | :--- | :--- | :---: |
| **1** | **1–20** | **Heartland Valleys** *(Valenhold Capital, Mirrorlake Harbor, Ironpeak Quarry & Deep Shafts, Whisperwood Grove, Whispering Meadows, Sunbrook Crossing, Briarwood Thicket, Blightwood Glade + 4 Starfall Isle zones, 15 interiors & 7 lairs)* | Copper/Bronze, Oak/Birch, Perch/Trout, Starter Hearth & Valenhold Grand Foundry/Kitchen | **1st Job (Lv.10)** • Moonlit Crypt PQ • **9-Zone Fractured Belfry PQ** • Runic Vault PQ • Elder Blightwood WB (Lv.18) | **Launch-Ready (v0.1)** |
| **2** | **21–40** | **Frontier & Crypts** *(Frontier Bastion Hub + 3 interiors, Goblin Outpost, Ironfang Timberlands, Sunken Catacombs, Bonechill Barrows, Ironfang Fortress + 3 hidden lairs; painted Layer 2 regional map)* | Iron, Birch/Willow, Bass/Carp, Outpost Blast Smelter & Brick Kitchen, Phylactery & Warlord Boss Cores | **2nd Job Subclasses (Lv.30 — 6 balanced specs)** • **Act 2 Starloom Storyline (5 Ch.)** • Sunken Sanctum PQ • **6-Zone Ironfang Warfront PQ** • Warlord Krag WB (Lv.36) • 6/6 Zone Diaries • Studio OST | **Launch-Ready (v0.5 / v1.0)** |
| **3** | **41–60** | **Ashen Borderlands** *(Vanguard Base Hub + 3 interiors, Ashen Ruins, Cinderstep Siegefield, Blackslag Caldera Rim, Ash Crucible Causeway, Ashen Citadel + 3 hidden lairs; painted Layer 2 regional map)* | Mithril/Starlight Ore, Willow/Elderwood, Emberroot, Tier 3 Ash-Foundry & Mess Kitchen, Emberforged Titan Masterworks | **Paragon Mastery Unlock (Lv.40)** • **Act 3 Starloom Storyline (5 Ch.)** • Ashen Bastion PQ • Emberforged Titan WB (Lv.56) • **6/6 Zone Diaries** • **1st 8-Player Guild Raid: Ashen Citadel** *(Wave B)* | **World Parity Live (Season 1)** |
| **4** | **61–80** | **Sunscorched Desert** *(Caravan Bazaar [planned], Sunscorched Dunes, Mirage Canyon + ruins/lairs)* | Sunsteel/Silversteel, Oasis Palms, Oasis Koi, Nomad Banquets | **3rd Job Awakening Spells (Lv.70)** • Sunlit Temple PQ • Colossus of the Dunes WB (Lv.78) • Djinn Pyramid 8-Player Raid | **Season 2 Expansion** |
| **5** | **81–100** | **Frostpeak Reaches** *(Frostgate Outpost [planned], Frostpeak Summit, Glacier Ridge + pinewoods/caverns)* | Mithril/Rime-Mithril, Maple/Yew, Glacial Eel, Multi-Course Stews | **Lv.100 Halfway Milestone Capes** • Glacier Citadel PQ • Glacier Leviathan WB (Lv.98) • Rimeguard Siege Raid | **Season 3 Expansion** |
| **6** | **101–120** | **Starlight Sea** *(Astral Harbor [planned], Starlight Cove, Starlight Shoals + cliffs/reef)* | Starlight Ore, Elderwood, Moonfin/Starlight Salmon, 0%-Burn Consecrated Hearth | **Astral Spell Glyphs & Aspects (Lv.110)** • Astral Tides PQ [planned] • Astral Tide-Serpent WB (Lv.118) • Reef Sovereign Raid | **Season 4 Expansion** |
| **7** | **121–140** | **Obsidian Caldera** *(Magma Camp [planned], Obsidian Caldera, Caldera Core + ridge/keep)* | Volcanic Obsidian, Cinderbark, Cinderfish, Magma Forges | Obsidian Crucible PQ • Ignis, Caldera Sovereign WB (Lv.140) • Caldera Wyrm 8-Player Raid | **Season 5 Expansion** |
| **8** | **141–160** | **Sunken Abyssal Rift** *(Trench Outpost, Coral Ruins, Abyssal Veins, Leviathan Depths)* | Riftmetal, Voidwood, Deep Leviathan Catch | **4th Job Ascendant Tier (Lv.150)** • Abyssal Breach PQ • Trench Stalker WB • Abyssal Titan Raid | **Season 6 (Greenfield)** |
| **9** | **161–180** | **Celestial Highlands** *(Cloud Bastion, Worldtree Canopy, Sunforge Peaks, Dragon Aerie)* | Aetherium, Worldtree Timber, Celestial Banquets | Skybridge PQ • Skyguard Archon WB • Celestial Dragon Raid | **Season 7 (Greenfield)** |
| **10** | **181–200** | **Eternium Sanctum** *(Pinnacle Keep, Astral Forge, Outer Citadel, Ascendant Throne)* | Eternium, Astral Silk, Ascendant Masterworks | **Lv.200 Mastery Capes & Mythic Auras** • Grand Sanctum PQ • Citadel Sentinel WB • Eternium Endgame Raid | **Season 8 (Greenfield)** |

---

## 2B. Unified Lv.200 Combat, 15 Skills (3,000 Total Level) & Multi-Set Difficulty-Scaled Gear

- **Unified Level Cap (`Lv.1 → Lv.200`):** Character Level (`MAX_CHARACTER_LEVEL = 200`) and all **15 Skills** (`combat`, `defense`, `fishing`, `woodcutting`, `cooking`, `mining`, `smithing`, `fletching`, `crafting`, `wayfaring`, `farming`, `ranching`, `slayer`, `herblore`, `runecrafting`/Enchanting — `MAX_SKILL_LEVEL = 200`, **Total Level cap = 3,000**) scale together along the 10-Era spine.
- **Realm-Configurable Frontier Gate (`LUTIK_MAX_LIVE_ERA`, default `10`):** Optional expansion-region gate (`1..10`) for sealing unfinished future territories (portals, fast travel, World Bosses, Mini World Events, PQs, and Rifts beyond the open Era). Character levels and all 15 skills are **never capped by Era** and always level freely to `Lv.200`.
- **Class Progression Across All 10 Eras:**
  - **Lv.10 (Era 1):** 1st Job Advancement (Knight, Wizard, Bowman)
  - **Lv.30 (Era 2):** 2nd Job Subclass Specialization (Paladin/Berserker, Pyromancer/Cryomancer, Sniper/Shadowbow)
  - **Lv.40+ (Era 3+):** Paragon Mastery universal ability point sink (`400 AP` capacity)
  - **Lv.70 (Era 4):** 3rd Job Awakening (3 signature active spells per subclass — see [`docs/THIRD_JOB_AWAKENING_SPEC.md`](./THIRD_JOB_AWAKENING_SPEC.md))
  - **Lv.110 (Era 6):** Astral Spell Glyphs & Weapon Aspects
  - **Lv.150 (Era 8):** 4th Job Ascendant Tier (pinnacle transformations & raid synergies)
- **10-Level Power Reference Bands & 4-Pillar Difficulty Scaling:**
  - 20 Reference Bands (`Lv.1–9`, `Lv.10–19`, …, `Lv.200`) host organic varying-level sets scaled by effort: **Standard (`1.00×`)**, **Hard-Earned (`1.10×`)**, **Boss / PQ / Dungeon (`1.20×`)**, and **Masterwork / Raid (`1.32×`)** across Monsters, PQs/Dungeons, World Bosses/Raids, and Skilling/Crafting.

---

## 3. The "Era-in-a-Box" Regional Parity Standard

Every Region promoted to a live release must meet the **Era-1 quality bar** before its Frontier Gate opens:
1. **5–6 Interconnected Maps + Interiors/Lairs:** 1 Safe Hub/Outpost (Bank/Deposit Vault, Forge, Kitchen, Task Board, PQ Guide, enterable interiors) + 3–4 Wild/Combat Zones + 2–3 Hidden Underground Lairs.
2. **18–22 Distinct Monsters + 1 Scheduled World Boss:** Full Bestiary entries, 4-bucket drop tables (Common Craft Materials, Regional Reagents/Blueprints, Direct Combat Gear, Boss Cores).
3. **1 Flagship Multi-Zone PQ (6–9 Chambers) + 1 8-Player Guild Raid (Era 3+):** Exclusive multi-clear cosmetic/gear chase milestones.
4. **20–25 Handcrafted Quests + 1 Hub Task Board (18+ Contracts) + 1–2 Zone Diaries + 2–3 Mini World Events.**
5. **8–10 Build-Defining Gear Sets (55–65 Items)** plus 15-skill gathering/crafting node parity and bespoke Layer 2 Regional Map artwork.

---

## 4. Inventory, Tool Belt, Skill Pouches & Banking Model

- **Raw Bulky Gatherables (1 per Backpack slot, infinite in Bank):** Raw Fish, Raw Logs, and Raw Ores fill physical slots so trips to banks and on-site processing hubs always matter.
- **Compressed Refined Goods (Stackable in Bag):** Smelted Bars, Cooked Meals, Potions, Herbs, and Enchanting Catalysts stack cleanly.
- **Dedicated Tool Belt (8 Slots outside Backpack):** Woodcutting Axe, Mining Pickaxe, Fishing Rod, Cast Net, Fly Rod, Fishing Spear, Harpoon, and Herbalist Shears.
- **Skill-Scaled Resource Pouches:** **Angler's Creel**, **Miner's Ore Sack**, and **Timber Harness** scale automatically (`8 → 12 → 18 → 24 → 32 → 44`) and integrate seamlessly with 1-Tap Bank "Deposit Raw" and crafting stations.

---

## 5. Launch & Expansion Cadence

See [`docs/LAUNCH_ROADMAP.md`](./LAUNCH_ROADMAP.md) for the full release train from **v0.1 TestFlight Alpha (Era 1 • Lv.20)** → **v0.5 Era 2 Parity Open Beta (Lv.40)** → **v1.0 Public iOS App Store MVP (Lv.40)** → **Seasonal Expansions (Eras 3–10)**.
