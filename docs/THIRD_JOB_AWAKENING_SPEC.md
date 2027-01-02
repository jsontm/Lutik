# Lutik — Lv. 70 Third Job Awakening Technical Specification

> Season 2 engineering specification (`Era 4: Sunscorched Desert`, Lv. 61–80), drafted during Era 3 (`#166`) so 8-player raids, ability-tree point budgets, combat balance, and audio/VFX pipelines prepare cleanly for Lv. 70 Awakening without refactors.

---

## 1. Design Goals & Progression Fit

1. **Preserve the 6-Subclass Identity:** Rather than splitting 6 subclasses into 12 diluted trees, **3rd Job Awakening (`JobTier = 3`, unlocked at `Lv. 70`)** promotes each of the 6 existing 2nd-Job subclasses into an Awakened Ascension Title while unlocking **3 signature active spells per subclass (18 total: 2 core rotational/utility actives + 1 high-impact Awakening Ultimate)**.
2. **Respect Existing Point Gating & Paragon Mastery:**
   - Continues the established rule in `packages/shared/src/skillTree.ts`: players must spend all prior-tier Ability Points (Beginner → 1st Job → 2nd Job baseline threshold) before allocating into the 3rd Job Awakening tree tab.
   - `THIRD_JOB_UNLOCK_LEVEL = 70`, `THIRD_JOB_BONUS_SP = 3`.
   - 3rd Job tree budget = **24 Ability Points** per subclass (3 active branches × 8 points each: unlock + 2 upgrades + 1 capstone modifier per spell), preserving `Paragon Mastery` (`Lv. 40+`, 400-point universal sink) as the overflow sink from Lv. 70 → 200.
3. **Raid & World Boss Synergy First:** Every Awakened kit introduces at least one mechanic tuned for **8-Player Multi-Party Raids** (interrupt windows, shield-break burst, party cleansing/mitigation, boss armor/resist shred, or reposition tools) while remaining crisp and tactile for solo overworld and Party Quest play on 5-slot customizable mobile action bars.

---

## 2. Subclass Awakening Roster (18 New Active Spells)

| Base Class | 2nd Job (`Lv. 30`) | 3rd Job Awakened Title (`Lv. 70`) | Primary Role | Awakening Spell 1 (Core Rotational) | Awakening Spell 2 (Tactical / Raid Utility) | Awakening Spell 3 (Ultimate, 45–60s CD) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Knight** | **Paladin** | **Sunward Templar** (`ST`) | Main Tank / Party Ward | `paladin_solar_verdict` — **Solar Verdict** *(Radiant melee cleave + self-absorb shield; bonus shield-break vs. shielded bosses)* | `paladin_bastion_oath` — **Bastion Oath** *(12s party-wide 20% damage reduction + cleanses 1 Burn/Curse debuff within 6 tiles)* | `paladin_cathedral_of_light` — **Cathedral of Light** *(6s radiant sanctuary dome: heals nearby allies every 1s & deals holy pulse damage)* |
| **Knight** | **Berserker** | **Warborn Ravager** (`WR`) | Bruiser / Execute DPS | `berserker_sunder_quake` — **Sunder Quake** *(Ground slam cone that applies −15% DEF armor shred for 8s + interrupts boss casts)* | `berserker_iron_frenzy` — **Iron Frenzy** *(8s attack-speed +25% & 12% lifesteal burst; consumes bleed stacks for bonus crit)* | `berserker_cataclysm_leap` — **Cataclysm Leap** *(High-arc leap slam with massive AoE shockwave + 3s Unstoppable poise)* |
| **Wizard** | **Pyromancer** | **Solar Archmage** (`SA`) | AoE Burst / Burn Mage | `pyro_sunburst_lance` — **Sunburst Lance** *(Piercing solar beam that detonates active Burn stacks for instant AoE scorch)* | `pyro_ember_conduit` — **Ember Conduit** *(Drops an 8s volcanic sigil giving nearby allies +12% Fire/Magic damage & MP trickle)* | `pyro_supernova_edict` — **Supernova Edict** *(2s telegraph calldown of three staggered solar meteors with guaranteed boss-shield shatter)* |
| **Wizard** | **Cryomancer** | **Glacial Sovereign** (`GS`) | Control / Shatter Mage | `cryo_rime_prism` — **Rime Prism** *(Fires 3 homing frost shards; triples shatter damage against Chilled or Slowed enemies)* | `cryo_permafrost_ward` — **Permafrost Ward** *(Instant 3s crystalline barrier absorbing 35% Max HP + freezing melee attackers & interrupting casts)* | `cryo_absolute_zero` — **Absolute Zero** *(Expanding frost ring that freezes non-bosses for 2.5s and applies +20% Frost Vulnerability to bosses for 8s)* |
| **Bowman** | **Sniper** | **Starfall Marksman** (`SM`) | Single-Target / Break DPS | `sniper_starlight_piercer` — **Starlight Piercer** *(1.0s charged rail-arrow ignoring 40% DEF and interrupting boss channels at long range)* | `sniper_hawkeye_beacon` — **Hawkeye Beacon** *(Fires a flare marking a target for 10s: all party & raid hits gain +8% Crit Chance against it)* | `sniper_orbital_volley` — **Orbital Volley** *(Locks onto target zone for 4 waves of starlight arrows dealing escalating single-target + splash damage)* |
| **Bowman** | **Shadowbow** | **Umbral Stalker** (`US`) | Mobile DoT / Raid Skirmisher | `warden_eclipse_fang` — **Eclipse Fang** *(Dash-back twin shot leaving a venomous shadow clone that fires follow-up bolts for 4s)* | `warden_mist_shroud` — **Mist Shroud** *(Instant dodge + 4s +35% Move Speed & threat drop; next ability deals +30% Crit Damage)* | `warden_nightfall_tempest` — **Nightfall Tempest** *(Channels a rapid 360° fan of poisoned shadow knives applying stacking Bleed + Venom)* |

---

## 3. Balance Curves & Resource Envelopes

All 18 spells follow the normalized Lv. 70 combat scaling envelope derived from `packages/shared/src/combat.ts` and `packages/shared/src/spells.ts`:

| Spell Tier | Base Coefficient (ATK/MAG) | Mana Cost (`Lv. 70` Baseline) | Cooldown | Action-Bar Compatibility |
| :--- | :---: | :---: | :---: | :--- |
| **Core Rotational** | `1.85× – 2.20×` *(+conditional proc)* | `22 – 30 MP` | `4.5s – 6.5s` | Direct slot swap on either 5-slot Bar A or Bar B |
| **Tactical / Raid Utility** | `0.60× – 1.25×` *(or pure buff/shield)* | `28 – 38 MP` | `14s – 20s` | Supports party/raid AoE radius (`6–8 tiles`) |
| **Awakening Ultimate** | `3.40× – 4.20×` *(split multi-hit)* | `48 – 60 MP` | `45s – 60s` | Triggers studio brass fanfare + brief gold ring aura |

### Target DPS / Utility Parity Invariants (CI Regression Target)
- Across 60s single-target Raid Boss simulation at Lv. 70 equal gear:
  - Pure DPS specs (`Berserker`, `Pyromancer`, `Sniper`, `Shadowbow`) remain within **±8%** of each other.
  - Tank/Control specs (`Paladin`, `Cryomancer`) sit at **78%–86%** personal DPS while contributing **+10%–16%** effective raid DPS/survivability via `Bastion Oath`, `Cathedral of Light`, and `Absolute Zero`.
- Every subclass retains **at least 1 interrupt or shield-break tool** usable in 8-Player Raids.

---

## 4. Shared Schema & Runtime Architecture

1. **`packages/shared/src/types.ts`**:
   - Extend `JobTier = 0 | 1 | 2 | 3`.
   - Add `awakenedAt?: number` on `PlayerState` (optional timestamp for milestone tracking & leaderboard badges).
   - Add `spell_awakening_ready` notification hook when reaching Lv. 70 with 2nd Job completed.
2. **`packages/shared/src/skillTree.ts`**:
   - Export `THIRD_JOB_UNLOCK_LEVEL = 70`, `THIRD_JOB_BONUS_SP = 3`, and `AWAKENING_TITLE_BY_SUBCLASS`.
   - Update `getPlayerJobTier()` to return `3` when `player.jobTier === 3`, and `getPlayerJobDisplayName()` / `getPlayerJobBadge()` to surface the 3rd Job Awakened Title and badge (`ST`, `WR`, `SA`, `GS`, `SM`, `US`).
   - Add a 4th visual tab (`3rd Job Awakening`) in the Ability Tree graph UI, locked with the existing clear progress banner until Lv. 70 + Awakening Quest completion + prior-tier point spend requirement.
3. **`packages/shared/src/spells.ts`**:
   - Register all 18 spell templates with `requiredLevel: 70`, `requiredJobTier: 3`, and `requiredSubclass`.
   - Support new raid-aware modifiers (`shieldBreakBonusPct`, `debuffCleanseCount`, `raidVulnerabilityPct`) inside `combat.ts` and `world.ts`.
4. **Client Presentation (`packages/client/src/`)**:
   - **Action Bars:** Players freely drag/assign any of their 3 Awakening spells onto their 5-slot customizable Bar A / Bar B (`PR #143`).
   - **Audio & VFX:** Each Awakening Ultimate triggers a distinct studio orchestral sting via `music.ts` / `sound.ts` (`boss_horn` / harmonic chime variant) and high-contrast 32px-2× radial/beam particle bursts (`renderer.ts`) without violating iOS Jetsam sprite budgets.

---

## 5. Season 2 Unlock Quest Hook (*Trial of the Sunlit Loom*, Era 4)

- **Prerequisite:** Character `Lv. 70+`, 2nd Job Subclass unlocked, and completion of Act 3 (*Reckoning at the Citadel* handoff to **Nomad Sage Zahra** in `sunscorched_dunes`).
- **Quest Flow:**
  1. Speak with **Nomad Sage Zahra** in Sunscorched Dunes to receive the *Sunlit Prism Key*.
  2. Visit your Class Hall Master in Valenhold (or Vanguard Base forward envoy) to attune your subclass crest.
  3. Clear a Lv. 70 Awakening Trial chamber (or defeat a Lv. 70 Awakened Echo inside Sunlit Temple) demonstrating interrupt, dodge, and burst mastery.
  4. Return to your Class Master to ascend to **`JobTier = 3`**, claim `+3 Ability Points`, unlock the `3rd Job Awakening` tree tab, and receive an Epic Awakened Class Crest cape.

---

## 6. Season 2 Delivery Checklist

- [ ] Extend `JobTier` to `3` and implement `AWAKENING_TITLE_BY_SUBCLASS` in `skillTree.ts`
- [ ] Add all 18 Awakening spells to `spells.ts` + 18 24px ability icons in `itemSprites.ts` / client HUD
- [ ] Add `3rd Job Awakening` branch nodes (24-point tree per subclass) and prior-tier point-spend lock
- [ ] Wire `shieldBreakBonusPct`, `debuffCleanseCount`, and `raidVulnerabilityPct` in `combat.ts` & `world.ts`
- [ ] Implement *Trial of the Sunlit Loom* Lv. 70 Awakening Quest in Era 4 (`Sunscorched Desert`)
- [ ] Add 6-subclass Lv. 70 DPS/survivability parity & raid-synergy regression test suite
