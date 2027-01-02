# Lutik — Launch & Seasonal Expansion Roadmap

> Concrete release plan from **v0.1 Closed TestFlight Alpha** → **v0.5 Era 2 Parity Open Beta** → **v1.0 Public iOS App Store MVP** → **Seasons 1–8 (Eras 3–10, Lv.41–200)**. Active engineering tickets are tracked under Milestones `#1`–`#4` in [GitHub Issues](https://github.com/jsontm/Lutik/issues).

---

## Executive Summary

| Phase | Timing | Live Era Cap | Target Audience | Key Unlock & Exit Goal |
| :--- | :---: | :---: | :--- | :--- |
| **v0.1 TestFlight Alpha** | **Weeks 1–3** | **Era 1 (`Lv.20`)** | 25–150 Invited Testers (TestFlight + Web) | Validate Starfall onboarding (≥75% completion), D1 retention (≥40%), Fractured Belfry co-op & zero Jetsam crashes |
| **v0.5 Era 2 Parity Beta** | **Weeks 4–10** | **Era 2 (`Lv.40`)** | 300–1,500 Open Beta Players | Elevate Frontier & Crypts to Era-1 quality, retune Lv.20+ XP (~2.2×), balance 2nd Job (Lv.30), resolve `Lutik-64px` art fork |
| **v1.0 iOS App Store MVP** | **Weeks 11–16** | **Era 2 (`Lv.40`)** | Global Apple App Store + Cross-Play Web | StoreKit 2 zero-P2W cosmetics, APNs push alerts, custom domain, Fresh Launch Realm + Founder Badges, 45–80h launch runway |
| **Seasons 1–3 (Year 1)** | **Months 4–11** | **Eras 3–5 (`Lv.60 → 100`)** | Growing Community + Apple In-App Events | **Exp 1:** Ashen Borderlands + 1st 8-Player Raid (`Lv.60`) → **Exp 2:** Sunscorched Desert + 3rd Job Awakening (`Lv.70`) → **Exp 3:** Frostpeak Reaches (`Lv.100`) |
| **Seasons 4–8 (Year 2+)** | **Months 12–24+** | **Eras 6–10 (`Lv.120 → 200`)** | Multi-Shard Veteran MMO | Starlight Sea (`Lv.120`, Astral Glyphs) → Caldera (`Lv.140`) → Abyssal Rift (`Lv.160`, 4th Job `Lv.150`) → Celestial (`Lv.180`) → Eternium Sanctum (`Lv.200`) |

---

## Why We Seal Unfinished Eras & Launch v1.0 at Lv.40

1. **Era 1 alone is ideal for `v0.1` TestFlight, too short for Public App Store `v1.0`:**
   - Era 1 (`Heartland Valleys`, 35 playable spaces, 43 quests, 38 monsters, 15 sets, 9-zone Fractured Belfry PQ) is already ~92% launch-ready, making it perfect for immediate closed testing.
   - However, Lv.1→20 (`193,563` XP) takes ~6–10 hours of focused play and stops before **2nd Job Subclasses (`Lv.30`)** — one of Lutik's strongest RPG retention hooks.
2. **Eliminating the skeleton quality cliff across Eras 2–7:**
   - **Era 2 (`Frontier & Crypts`, Lv.21–40) is now built to ~90% Era-1 parity:** 12 playable spaces (Frontier Bastion safe hub + 3 enterable interiors + 3 wild/crypt zones + 3 hidden micro-lairs), 25 monsters + Lv.36 World Boss Warlord Krag, flagship 6-zone `Ironfang Warfront PQ` (3/10/25 Eyewear milestones), 23 active quests + 10 living NPCs, 9 gear sets + Warlord Masterworks, 2 Zone Diaries, 26-entry Hub Board, 5 Slayer tasks, and 3 Mini World Events.
   - **Eras 3–7** still exist as 2-map prototypes (0 interiors/lairs, 4–7 mobs, 1–2 sets, 0 PQs/Diaries in Era 6) and are our next content parity targets (`#166` Era 3 Ashen Borderlands next!).
   - `LUTIK_MAX_LIVE_ERA` (`1..10`) remains available whenever we want to gate realms to polished Eras.
3. **One-Codebase Rule (`Lutik-64px` Resolution):**
   - `jsontm/Lutik-64px` diverged on Dec 26 before Waves 1–6, Pass A/B, 15 skills, and Apple compliance.
   - Right after `v0.1` feedback, decide once: either port **only** the 64px client visual rendering layer onto `Lutik/packages/client` before `v1.0` App Store captures and archive `Lutik-64px`, or commit to 32px-2× for `v1.0` and fold targeted upgrades directly into `main`.

---

## Server Operations for Live Era Rollouts

| Environment Variable / CFN Parameter | `v0.1` TestFlight | `v1.0` App Store MVP | Season 1 (Ashen Raid) |
| :--- | :---: | :---: | :---: |
| `LUTIK_MAX_LIVE_ERA` / `MaxLiveEra` | `1` (Lv.20 Cap) | `2` (Lv.40 Cap) | `3` (Lv.60 Cap) |
| `LUTIK_XP_MULT` / `XpMultiplier` | `1` | `1` | `1` |
| `LUTIK_SKILL_XP_MULT` / `SkillXpMultiplier` | `1` | `1` | `1` |

### First-Party Funnel & Retention Telemetry
Moderators can inspect live zero-PII DAU/WAU/MAU, D1/D7 cohort retention, Starfall completion/skip rates, Lv.5/10/20 milestones, PQ clear rates, average session duration, and Frontier Gate hits at any time via:

```http
GET /api/telemetry/summary?days=30
Authorization: Bearer <moderator-jwt>
```
