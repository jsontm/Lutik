# Lutik — Launch & Seasonal Expansion Roadmap

> Concrete release plan from **v0.1 Closed TestFlight Alpha** → **v0.5 Era 2 Parity Open Beta** → **v1.0 Public iOS App Store MVP** → **Seasons 1–8 (Eras 3–10, Lv.41–200)**. Active engineering tickets are tracked under Milestones `#1`–`#4` in [GitHub Issues](https://github.com/jsontm/Lutik/issues).

---

## Executive Summary

| Phase | Timing | Open Regions (`MaxLiveEra`) | Target Audience | Key Unlock & Exit Goal |
| :--- | :---: | :---: | :--- | :--- |
| **v0.1 TestFlight Alpha** | **Weeks 1–3** | **All Levels Open (`Lv.1–200`), Era 1 Focus** | 25–150 Invited Testers (TestFlight + Web) | Validate Starfall onboarding (≥75% completion), D1 retention (≥40%), Fractured Belfry co-op & zero Jetsam crashes |
| **v0.5 Era 2 Parity Beta** | **Weeks 4–10** | **Era 1 + Era 2 100% Parity (Uncapped Levels)** | 300–1,500 Open Beta Players | Era 2 Frontier & Crypts at full Era-1 polish (done), retuned Lv.20+ XP & 6-subclass 2nd-Job balance (done), `#163` resolved (unified 32px-2× Valenhold Keep pipeline) |
| **v1.0 iOS App Store MVP** | **Weeks 11–16** | **Full Realm Open (Uncapped Levels)** | Global Apple App Store + Cross-Play Web | StoreKit 2 zero-P2W cosmetics, APNs push alerts, custom domain, Fresh Launch Realm + Founder Badges, 45–80h launch runway |
| **Seasons 1–3 (Year 1)** | **Months 4–11** | **Eras 3–5 Content Expansions** | Growing Community + Apple In-App Events | **Exp 1:** Ashen Borderlands 100% Parity (Wave A done) + 1st 8-Player Raid (`Lv.60`, Wave B) → **Exp 2:** Sunscorched Desert + 3rd Job Awakening (`Lv.70`, spec ready) → **Exp 3:** Frostpeak Reaches (`Lv.100`) |
| **Seasons 4–8 (Year 2+)** | **Months 12–24+** | **Eras 6–10 Content Expansions** | Multi-Shard Veteran MMO | Starlight Sea (`Lv.120`, Astral Glyphs) → Caldera (`Lv.140`) → Abyssal Rift (`Lv.160`, 4th Job `Lv.150`) → Celestial (`Lv.180`) → Eternium Sanctum (`Lv.200`) |

---

## Uncapped Character & Skill Progression

1. **No Artificial Level Caps:** Character Level (`Lv.1 → 200`) and all 15 Skills (`Lv.1 → 200`) are never capped by Era — players can always keep leveling freely without hitting an artificial Lv.20 or Lv.40 ceiling.
2. **Eliminating the Quality Cliff Across Eras 2–7 (with Optional Frontier Gate):**
   - **Era 2 (`Frontier & Crypts`, Lv.21–40) is at 100% Era-1 Launch Parity:** 12 playable spaces (Frontier Bastion safe hub + 3 enterable interiors + 5 wild/crypt zones + 3 hidden micro-lairs), painted Layer 2 `Frontier & Crypts` territory parchment map, 25 monsters + Lv.36 World Boss Warlord Krag, flagship 6-zone `Ironfang Warfront PQ` (3/10/25 Eyewear milestones), **Act 2 Starloom Main Storyline (5 continuous chapters, Lv.20–38)** + 23 regional quests + 10 living NPCs, 9 gear sets + Warlord Masterworks, **6/6 Zone Diaries** with Epic Diary Capes & live perks, 26-entry Hub Board, 5 Slayer tasks, 3 Mini World Events, retuned Lv.20+ XP curve & 6-subclass 2nd-Job balance (`#162`), and bespoke Era 2 Studio Orchestral OST.
   - **Era 3 (`Ashen Borderlands`, Lv.41–60) World Parity Complete (Wave A):** 12 playable spaces (`Vanguard Base` safe hub + 3 enterable interiors + 5 volcanic/citadel zones + 3 hidden micro-lairs), painted Layer 2 `Ashen Borderlands` territory parchment map, 22 monsters + Lv.56 World Boss Emberforged Titan, **Act 3 Starloom Main Storyline (*The Ash Crucible*, 5 continuous chapters Lv.40–58)** + 14 regional quests (22 active Era 3 quests) + 11 new living NPCs, 8 gear sets + Emberforged Titan Masterworks, **6/6 Zone Diaries** with Epic Diary Capes & live perks, 26-entry Hub Board, 9 Slayer tasks, 2 new Mini World Events, and [`docs/THIRD_JOB_AWAKENING_SPEC.md`](./THIRD_JOB_AWAKENING_SPEC.md). Wave B adds the reusable 8-Player Guild Raid Engine & *Ashen Citadel Raid* (`#166`).
   - **Eras 4–7** still exist as 2-map prototypes (0 interiors/lairs, 4–7 mobs, 1–2 sets, 0 PQs/Diaries in Era 6) and are our next content parity targets (`Sunscorched Desert` + 3rd Job Lv.70 Awakening next).
   - **`LUTIK_MAX_LIVE_ERA` (default `10` = all regions open):** Optional regional Frontier Gate (`1..10`) whenever an operator wants to seal unfinished future regions/instances — player character and skill leveling always remain 100% uncapped.
3. **One-Codebase Rule (`#163` Resolved):**
   - `Issue #163` (`Lutik-64px` Art Fork) is **CLOSED**. `jsontm/Lutik` is the single canonical codebase, locked onto our cohesive **32px-2× Valenhold Keep pixel-art pipeline** matching the saved home-screen castle icon—zero fork drift, and all future visual upgrades land directly on `main`.

---

## Server Operations

| Environment Variable / CFN Parameter | Default / Live Realm | Optional Regional Seal |
| :--- | :---: | :---: |
| `LUTIK_MAX_LIVE_ERA` / `MaxLiveEra` | `10` (All regions & levels open) | `1..9` (Seals higher-Era regions only; levels remain uncapped) |
| `LUTIK_XP_MULT` / `XpMultiplier` | `1` | `1` |
| `LUTIK_SKILL_XP_MULT` / `SkillXpMultiplier` | `1` | `1` |

### First-Party Funnel & Retention Telemetry
Moderators can inspect live zero-PII DAU/WAU/MAU, D1/D7 cohort retention, Starfall completion/skip rates, Lv.5/10/20 milestones, PQ clear rates, average session duration, and Frontier Gate hits at any time via:

```http
GET /api/telemetry/summary?days=30
Authorization: Bearer <moderator-jwt>
```
