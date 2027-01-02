# Lutik — Lv.70 3rd Job Awakening Technical & Design Specification

> **Status:** Approved Prep Spec (delivered under Issue `#166`, Era 3 Ashen Borderlands Parity & 8-Player Raid).
> **Target Implementation:** Season 1 Expansion 2 — Era 4 (`Sunscorched Desert`, Lv.61–80).
> **Design Goal:** Deliver an unmistakable Old-School MapleStory (OSMS) 3rd Job milestone at **Lv.70** for every one of Lutik's 6 existing 2nd Job subclasses (`paladin`, `berserker`, `cryomancer`, `pyromancer`, `sniper`, `warden`), elevating 8-player Guild Raid role identity without breaking Lv.1–60 balance or introducing power-creep paywalls.

---

## 1. Progression Gate & Awakening Trial Structure

### 1.1 Unlock Requirements
- **Character Level:** `>= 70` (zero artificial caps — players leveling past 60 during Era 3+ immediately qualify upon reaching Lv.70).
- **Prior Advancement:** Active 2nd Job (`player.subClass !== null`, unlocked at Lv.20).
- **Narrative Tie-In:** Unlocked after stabilizing Anchor #3 (`quest_e3_ch5_third_anchor`) or directly via **Nomad Sage Zahra** (`npc_zahra`) in `sunscorched_dunes` at Lv.70+ (so players who grind ahead of MSQ are never hard-locked).

### 1.2 Shared 3-Part Awakening Trial (`quest_3rd_job_<subclass>`)
Every subclass completes a signature OSMS-inspired 3-part trial (~15–20 min):
1. **Part 1 — Echo of the First Guilds (Lore & Shrine Attunement):** Converse with your Base Class Master in Valenhold and travel to the **Starloom Monolith** in `sunscorched_dunes` (Era 4).
2. **Part 2 — Proof of Mastery (Solo Instanced Mirror Trial):** Defeat your awakened Class Phantom inside a 1-player instanced trial room (`trial_3rd_job_<subclass>`) showcasing interrupt timing, dodge movement, and your 2nd Job core loop.
3. **Part 3 — Rite of Awakening (Awakening Crest & SP Grant):** Present the **Starloom Awakening Seal** to **Nomad Sage Zahra** to ascend to your 3rd Job title, unlock **+5 Bonus SP**, **2 Active 3rd Job Spells** (1 Signature AoE/Burst + 1 Raid Utility/Ultimate), **1 Core Passive Keystone**, and a **3rd Job Visual Aura / Crest**.

---

## 2. All Six 3rd Job Ascensions & Skill Kits

Each 2nd Job (`SubClassId`) ascends directly to its 3rd Job tier (`ThirdJobId`), preserving all 1st & 2nd Job spells and adding a cohesive 3-node kit (2 Actives + 1 Keystone Passive).

| Base Class | 2nd Job (`subClass`) | 3rd Job (`thirdJobId`) | Raid Role Identity | Active 1 (Signature Rotation) | Active 2 (Raid Utility / Ultimate) | Keystone Passive |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Knight** | `paladin` | **`templar`** (*Starloom Templar*) | Main Tank & Party/Raid Aegis | **Solar Hammerfall** (Holy AoE cleave, scales off `DEF + ATK`, refreshes Aegis Shield) | **Sanctuary Dome** (6s zone-wide 8-player dome: -25% damage taken + HoT pulse) | **Unbreakable Bulwark**: Blocking/shielding generates Starlight Charges; at 3 stacks next `paladin_holy_smite` stuns + heals nearby allies for 8% Max HP. |
| **Knight** | `berserker` | **`warlord`** (*Crimson Warlord*) | Cleave Bruiser & Execute Carry | **Sunder Earth** (Heavy 3-tile shockwave applying 15% Armor Shatter for 8s) | **Avatar of Fury** (10s raid-burn window: +28% Attack Speed, +20% Lifesteal, unstoppable vs slow/knockback) | **Blood-Forged Momentum**: Kills or boss crits below 35% HP refund 30% cooldown on `berserker_whirlwind` & `berserker_crimson_rend`. |
| **Wizard** | `pyromancer` | **`archmage_fire`** (*Solar Archmage*) | Sustained Burn & AoE Meltdown | **Supernova Pillar** (Delayed high-coefficient Fire eruption that detonates existing Burn stacks) | **Solar Singularity** (Pulls nearby adds inward + applies +12% Fire/Magic vulnerability for 8s) | **Thermal Cascade**: Every 3rd Fire spell leaves a 4s ember pool dealing DoT and granting +8% Crit Chance while standing inside. |
| **Wizard** | `cryomancer` | **`archmage_ice`** (*Glacial Archmage*) | Burst Control & Raid Vulnerability | **Absolute Zero Lance** (Piercing frost beam dealing +40% bonus damage vs Chilled/Frozen targets) | **Rime Tempest** (8s blizzard field slowing adds by 45% and boosting party/raid Crit Damage by +12% inside) | **Shatter Resonance**: Shattering Freeze or hitting bosses with Ice spells restores 6% Max MP and reduces `wizard_frost_nova` CD by 1.5s. |
| **Ranger** | `sniper` | **`marksman`** (*Starlight Marksman*) | Single-Target Boss Priority & Crit Buffer | **Piercing Starbolt** (High-velocity railshot piercing all enemies in line; guaranteed crit on Marked targets) | **True-Sight Volley** (Marks primary boss for all 8 raiders: +10% Crit Chance & +15% weak-point damage for 10s) | **Ballistic Cadence**: Consecutive hits from >4.5 tiles stack +4% Attack Power (up to 5 stacks = +20%) and amplify `sniper_deadeye_shot` range +1 tile. |
| **Ranger** | `warden` | **`pathfinder`** (*Eclipse Pathfinder*) | Mobile DoT, Poison Spread & Raid Haste | **Blightstorm Arrows** (Spreads active Venom/Shadow DoTs to up to 5 nearby targets with instant tick) | **Gale Banner** (Drops a 12s Raid Banner granting all 8 raiders +18% Move Speed, +15% Attack Speed, and -15% Dash CD) | **Shadow-Step Reflex**: Casting `warden_shadow_veil` or dashing fires an automatic twin shadow bolt that refreshes Venom duration. |

---

## 3. Data Model & Shared Engine Changes

### 3.1 `packages/shared/src/types.ts`
```ts
export type ThirdJobId =
  | 'templar'
  | 'warlord'
  | 'archmage_fire'
  | 'archmage_ice'
  | 'marksman'
  | 'pathfinder';
```
- Add optional `thirdJob?: ThirdJobId | null;` on `PlayerState` (backwards-compatible; hydrated to `null` in `playerFactory.ts` for legacy saves).
- Add optional `requiredThirdJob?: ThirdJobId;` on `SpellDefinition` and `SkillTreeNodeDef`.

### 3.2 `packages/shared/src/spells.ts` & `packages/shared/src/skillTree.ts`
- Add all **12 active 3rd Job spells** (`templar_solar_hammerfall`, `templar_sanctuary_dome`, `warlord_sunder_earth`, `warlord_avatar_of_fury`, `fire_supernova_pillar`, `fire_solar_singularity`, `ice_absolute_zero_lance`, `ice_rime_tempest`, `marksman_piercing_starbolt`, `marksman_true_sight_volley`, `pathfinder_blightstorm_arrows`, `pathfinder_gale_banner`).
- Add **6 Keystone Passive nodes** (Lv.70 tier row in `skillTree.ts`, requiring `thirdJob` unlocked + 3 ranks max per active/passive).
- Extend `PlayerState` hotbar support cleanly: existing 6-slot action bar + 2nd page toggle (or 8-slot desktop bar) so players can slot 2nd & 3rd Job actives without cluttering iOS touch targets (`>= 44×44 pt`).

### 3.3 `packages/shared/src/combat.ts` & `packages/shared/src/world.ts`
- Support **Raid-Wide Buff/Aura Propagation** (`maxTargets: 8`, matching Party OR same-instance Raid participants in `zone.pq?.isRaid`) so `Sanctuary Dome`, `True-Sight Volley`, `Rime Tempest`, and `Gale Banner` scale naturally across all 8 guildmates in `ashen_citadel_raid` and Era 4+ raids!
- Add `armorShatterUntil` / `magicVulnUntil` / `markedRaidUntil` debuff fields on `ServerMonster` with clean multiplicative caps (max combined raid damage amplification capped at `+35%` to prevent exponential 8-player boss melt).
- Emit `telemetry` event `third_job_awakened` (`{ classId, subClass, thirdJob, level }`) for retention & class balance analytics.

### 3.4 Client UI & Sprite Visuals (`packages/client`)
- Add 3rd Job Ascension Crest badge next to hero nameplate and Character Sheet (`Lv.70 Starloom Templar`, etc.).
- Add subtle 3rd Job Awakening aura ring in `characterSprites.ts` (toggleable in Settings for performance on older iOS devices).
- Keep iOS touch controls ergonomic: 3rd Job actives bind seamlessly to existing quick-cast slots with distinct gold-trim borders.

---

## 4. Balance Guardrails & Verification Plan

1. **DPS Budget Target (Lv.70 Full Raid Kit vs Lv.60 2nd Job):**
   - Solo sustained DPS increase: `+24% to +30%` over Lv.60 2nd Job baseline (matching Era 4 Lv.61–80 monster HP curve).
   - 8-Player Raid Synergy cap: combined external raid buffs (`Sanctuary Dome`, `True-Sight Volley`, `Gale Banner`, `Rime Tempest`) capped so an optimal 8-player raid deals ~`1.28×` individual DPS per raider while keeping Tanks (`templar`) and Support/Utility (`pathfinder`, `archmage_ice`) indispensable.
2. **Zero Regression Invariants:**
   - All Lv.1–69 players and tests remain 100% unaffected (`thirdJob: null`).
   - Existing 2nd Job balance tests (`era2BalanceAndProgression.test.ts`) continue to pass without modification.
3. **Automated Test Suite (to ship with Era 4 implementation):**
   - `thirdJobAwakening.test.ts`: End-to-end tests covering all 6 Awakening quests, SP awards, 12 active spells, 6 keystones, raid-wide 8-player aura propagation, debuff cap enforcement, and legacy save hydration.
