# Lutik — Lv.1–200 World, Progression & Multiplayer Blueprint

> Living design reference guiding how Combat, Life Skills, Inventory/Banking, Multi-Zone Regions, Monster Drops, Party Quests, Dungeons, and Raids scale together from Lv.1 to Lv.200.

---

## 1. Core Design Pillars

1. **Everything Scales Together (Lv.1 → Lv.200):** Combat level, every Life Skill, gear tiers, monster packs, Party Quests, Dungeons, Regional Bosses, Raids, and carrying capacity all grow upward along one unified 10-Era spine.
2. **Skilling & Bossing Are Equal Partners:**
   - Dedicated skillers can craft reliable, progression-ready gear, stat meals, potions, and runes to tackle any region or boss.
   - Bossers earn unique gear drops and rare **Boss Cores / Trophies / Blueprints** that Master Smiths, Cooks, Alchemists, and Runecrafters fuse into each Era's pinnacle masterwork equipment and raid banquets.
3. **Multiplayer-First & Social Everywhere:**
   - **Co-Op-Friendly Resource Nodes:** Multiple players can mine the same ore vein, chop the same tree, or fish the same water side-by-side while chatting — **every active gatherer receives their own harvest + a Co-Op Social XP bonus** (zero node-stealing grief!).
   - **Group PVE Progression:** Every Region features its own **Party Quest (PQ)**, **Dungeon**, **Regional Boss**, and (in mid/high Eras) **Multi-Party Raid** so grouping up feels rewarding from Era 1 all the way to Lv.200.
4. **Meaningful World Scale & Travel:**
   - The world uses **large connected multi-zone Regions** (4–6 maps per Region) with **natural outdoor border transitions** (roads, bridges, gates, cave mouths) and classic doors/portals for **building interiors, dungeons, Party Quests, and raids**.
   - Deliberate pacing and banking loops make **mounts**, **outpost hubs**, **on-site smelters/kitchens**, and **bag/pouch upgrades** feel genuinely valuable.

---

## 2. The 10-Era Lv.1–200 Progression Spine

Each Era spans **20 levels** across Combat and Life Skills, with **micro-milestones every 2–5 levels** (new fish/dish/ore/log/potion/rune/gear slot), **passive mastery perks every 10 levels**, and a **major Era jump every 20 levels** (new Tool Tier, Station Tier, Gear Set, Region, and Storage Upgrade).

| Era | Levels | Region Cluster (4–6 Connected Maps) | Core Materials & Theme | Group PVE Highlights |
| :---: | :---: | :--- | :--- | :--- |
| **1** | **1–20** | **Heartland Valleys** *(Valenhold Hub, Sunlit Meadows, Mirrorlake, Starter Farmstead, Briarwood)* | Copper/Bronze, Oak, Perch/Trout, Starter Campfire & Field Hearth | Slime King Hollow PQ • Meadow Dungeon • Briarwood Mini-Boss |
| **2** | **21–40** | **Whisperwood & Ironpeak Frontier** *(Deep Timberlands, Goblin Army Base, Ironpeak Quarry, Frontier Outpost)* | Iron, Birch, Bass/Carp, Blast Smelter & Brick Kitchen | Goblin Warfront PQ • Ironpeak Deep Mines Dungeon • Goblin Warlord Boss |
| **3** | **41–60** | **Sunscorched Desert & Oasis** *(Caravan Bazaar, Palm Oasis, Mirage Mines, Bandit Fortress, Sandstone Ruins)* | Steel/Silver, Willow, Moonfin/Oasis Koi, Valenhold Grand Tavern & Foundry | Oasis Caravan PQ • Sunken Tomb Dungeon • Djinn Pyramid Boss |
| **4** | **61–80** | **Frostpeak Reaches** *(Frostgate Outpost, Frozen Pinewoods & Ice Lake, Glacier Quarry, Rimeguard Army Bastion)* | Mithril, Maple/Yew, Glacial Eel, Multi-Course Stews | Frostgate Siege PQ • Ice Cavern Dungeon • Glacier Leviathan Boss |
| **5** | **81–100** | **Ashen Borderlands & Warfront** *(Vanguard Military Base, Ashen Woods, Sunsteel Foundry Yard, Siege Fields)* | Sunsteel, Ashwood, Farm/Hunt Roasts, **First Boss-Core Infusions** | Vanguard Defense PQ • Siege Fortress Dungeon • **Ashen Citadel Raid (1st Raid!)** |
| **6** | **101–120** | **Starlight Archipelago** *(Astral Harbor, Starlight Cove, Moonstone Cliffs, Reef Sanctum)* | Starlight Ore, Elderwood, Starlight Catch & Tier 4 Banquets | Astral Tides PQ • Reef Vault Dungeon • Starlight Sovereign Raid |
| **7** | **121–140** | **Obsidian Caldera** *(Magma Camp, Cinderbark Ridge, Volcanic Mines, Lava Keep)* | Obsidian, Cinderbark, Cinderfish, Volcano Forges | Caldera Rift PQ • Magma Core Dungeon • Caldera Wyrm Raid |
| **8** | **141–160** | **Sunken Abyssal Rift** *(Trench Outpost, Coral Ruins, Abyssal Veins, Leviathan Depths)* | Riftmetal, Voidwood, Deep Leviathan Catch | Abyssal Breach PQ • Trench Gauntlet • Abyssal Titan Raid |
| **9** | **161–180** | **Celestial Highlands** *(Cloud Bastion, Worldtree Canopy, Sunforge Peaks, Dragon Aerie)* | Aetherium, Worldtree Timber, Celestial Banquets | Skybridge PQ • Aerie Trial • Celestial Dragon Raid |
| **10** | **181–200** | **Eternium Sanctum** *(Pinnacle Keep, Astral Forge, Outer Citadel, Ascendant Throne)* | Eternium, Ascendant Masterworks, **Lv.200 Mastery Capes & Auras** | Grand Sanctum PQ • Pinnacle Gauntlet • Eternium Endgame Raid |

---

## 2B. Unified Lv.200 Combat, 2,400 Total Level & Multi-Set Difficulty-Scaled Gear

- **Unified Level Cap (`Lv.1 → Lv.200`):** Character Combat Level (`MAX_CHARACTER_LEVEL = 200`) and all **12 Skills** (`melee`, `magic`, `distance`, `defense`, `slayer` + 7 life skills, `MAX_SKILL_LEVEL = 200`) scale together to **Lv.200** (**Total Level cap = 2,400**).
- **10-Level Power Reference Bands — NOT Single Streamlined Sets:**
  - The 10-level milestones (`Lv.1–9`, `Lv.10–19`, `Lv.20–29`, …, `Lv.200`) act as **Power Reference Bands** (2 bands inside every 20-level Era), while individual gear sets sit at **varying organic levels** (e.g. `Lv.3`, `Lv.4`, `Lv.5`, `Lv.7`, `Lv.8`, `Lv.9`, `Lv.12`, `Lv.14`, `Lv.16`, `Lv.18`, `Lv.22`, `Lv.30…`).
  - **Lots of Distinct Sets & Mix-and-Match Freedom:** Every band can hold dozens of specialized sets (2pc micro-sets, 3pc, 4pc & 5pc sets) that benefit **different stats to different amounts** — Regen & Heal Power, Damage Reduction & Shield Tanking, Crit Glass-Cannon & Haste, Crit Life Leech, AoE Radius & Cooldown Casting, Skilling XP & Double Yields — across all **9 equipment slots**.
- **Difficulty / Effort Scales Power Above Base Level:**
  - **Standard (`1.00×`):** Open-world monster-family drops & basic crafts at natural level power.
  - **Hard-Earned (`1.10×`, ~`+2` effective levels):** Tougher hunting loops & multi-material forging/fletching.
  - **Boss / PQ / Dungeon (`1.20×`, ~`+4` effective levels):** Party Quest clears, Regional Bosses & Runeforge challenges.
  - **Masterwork / Raid (`1.32×`, ~`+6` effective levels):** Multi-alloy Artisan Masterworks, Boss-Core Infusions & Endgame Raids — hardest to earn/craft, strongest rewards!
- **All 4 Pillars Feed Best-in-Slot Gear:**
  - **Monster Drops & Elites:** Monster-family sets (Slime, Boar, Wolf, Goblin, Ashen Warband, etc.) & rare passives.
  - **Party Quests & Dungeons:** Group/solo instanced sets & Token Shop pieces.
  - **Regional Bosses & Raids:** Iconic drops + rare **Boss Cores / Trophies**.
  - **Skilling & Crafting:** Smithing, Fletching, Runecrafting, Cooking & Herblore combat sets + **Skilling Outfits** & **Masterworks**.

---

## 3. Multi-Zone Regional Anatomy

Every Region follows a proven **5-part spatial blueprint** so biomes feel expansive and purposeful:
1. **Regional Hub / Outpost:** Safe camp or town with Bank / Deposit Crate, Regional Kitchen & Forge, stables, repair/shop NPCs, and Party Quest / Raid board.
2. **Wilds & Gathering Heartland:** Large forests, lakes/oases, herb ridges, and wildlife/farmsteads for Fishing, Woodcutting, Herblore, and Cooking ingredients.
3. **Mining & Industry Yard:** Spacious terraced quarry/mines with generous multi-miner ore clusters, on-site Blast Smelters, and tough guardians around the richest veins.
4. **Warfront / Army Base / Ruins:** Sprawling combat grounds (Goblin camps, Bandit forts, Rimeguard bastions, Vanguard fronts) with distinct monster packs, elites, and world events.
5. **Group PVE Wing:** Instanced **Party Quest**, **Regional Dungeon**, and **Regional Boss / Raid Lair**.

---

## 4. Monster Drops ↔ Crafting Synergy Loop

Every Region's monsters drop across **4 structured buckets**:
1. **Common Craft Materials:** Beasts drop raw meats, pelts, fats & spices (Cooking & armor linings); constructs/slimes/elementals drop ore shards, alchemical gels & rune essence (Smithing/Herblore/Runecrafting); army camps drop coal, weapon scraps, cloth & gold.
2. **Rare Regional Reagents & Blueprints:** Tougher camp enemies & elites drop tempering oils, monster fangs/scales, exotic spices, and unlockable crafting recipes.
3. **Direct Combat Gear:** Usable weapons & armor with distinct passives so combat grinding always feels rewarding on its own.
4. **Boss Cores & Raid Trophies:** Fused by high-level Smiths, Cooks, Alchemists, and Runecrafters with regional raw materials to forge Ascended Masterworks and raid-tier stat feasts.

---

## 5. Inventory, Tool Belt, Skill Pouches, Banking & Timing Model

- **Raw Bulky Gatherables (1 per Backpack slot, infinite in Bank):** Raw Fish, Raw Logs, and Raw Ores fill physical slots so trips to banks and on-site processing hubs always matter.
- **Compressed Refined Goods (Stackable in Bag):** Smelted Bars, Cooked Meals, Potions, Herbs, and Runes stack cleanly — rewarding players who **smelt at the Quarry Smelter** or **cook at the Lakeside Kitchen** to compress their haul before riding home.
- **Dedicated Tool Belt (7 Slots outside Backpack):** Holds your active Woodcutting Axe, Mining Pickaxe, Fishing Rod, Cast Net, Fly Rod, Fishing Spear, and Harpoon — auto-drawn seamlessly while keeping combat weapons equipped!
- **Skill-Scaled Resource Pouches (Auto-Fill & Auto-Use in Crafting):**
  - **Angler's Creel** (Fishing), **Miner's Ore Sack** (Mining), and **Timber Harness** (Woodcutting).
  - Capacity scales automatically with skill level toward Lv.200: **8** (Lv.1–19) → **12** (Lv.20–39) → **18** (Lv.40–79) → **24** (Lv.80–119) → **32** (Lv.120–159) → **44** (Lv.160–200).
  - Raw gathers fill your matching pouch first, then overflow 1-per-slot into your 32-slot Backpack.
  - Cooking, Smithing, and **1-Tap Bank "Deposit Raw"** read and empty both Backpack and Pouches automatically.
- **Timing That Scales Naturally With Era:**
  - Early Eras (Lv.1–40): Quick **2.5–4.5s** gathers, **~2–3 min** trips near town.
  - Mid Eras (Lv.41–120): Weightier **5–8s** gathers, **~4–6 min** trips where mounts, pouches, and smelters/kitchens shine.
  - High Eras (Lv.121–200): High-value **8–12s** pulls, **~7–10 min** expeditions.

---

## 6. Build-Outward Implementation Phases

- **Phase 1 (Round 51):** Official `MAX_SKILL_LEVEL = 200` + Lv.1–200 XP curve & 10-Era metadata, 1-per-slot Raw Logs & Raw Ores, Dedicated 7-Slot Tool Belt, Scaling Resource Pouches (Angler's Creel, Miner's Ore Sack, Timber Harness), 1-Tap Bank "Deposit Raw" (Bag + Pouches), and Co-Op-Friendly Shared Resource Nodes (`+15%` Co-Op XP!).
- **Phase 2:** Re-space existing items & recipes onto the 10-Era spine and densely populate **Region 1 (Heartland Valleys, Lv.1–20)** — monsters, drops, gear balance, Party Quest, and natural outdoor borders.
- **Phase 3:** Cross-skill synergies (Woodcutting fuel/bows/staves, stat-buff Cooking banquets, Boss-Core crafting) + expand Region 2 & Region 3.
- **Phase 4+:** Build outward Region by Region (Frostpeak → Ashen Warfront → Starlight → Obsidian → Abyssal → Celestial → Eternium), adding Dungeons, Party Quests, Raids, and Lv.200 Mastery rewards in each wave.
