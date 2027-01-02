/**
 * Original multi-section MapleStory (OSMS)-inspired orchestral soundtrack library for Lutik.
 *
 * Includes 24 full-length zone, interior, dungeon, arena, and boss themes (32–36 bars each,
 * 128–144 beats with iconic 4-bar one-time intros) spanning sunlit starter islands, bustling
 * town squares, arcane Starloom libraries, cozy craft ateliers & taverns, Frontier Bastion,
 * pastoral meadows, shimmering lakes, moonlit harbors, enchanted groves, dwarven highlands,
 * desert bazaars, aurora summits, ruined foundries, volcanic crucibles, the clockwork
 * Fractured Belfry PQ, Ironfang Warfront Siege PQ, monumental World Boss clashes,
 * sunken vaults, and cosmic rifts.
 */

import type { MusicTrackId, TrackComposition } from './musicSynth.js';
import {
  buildOsmsAshenRuinsTrack,
  buildOsmsAtelierTrack,
  buildOsmsBelfryTrack,
  buildOsmsFrontierBastionTrack,
  buildOsmsLibraryTrack,
  buildOsmsLobbyTrack,
  buildOsmsMeadowsTrack,
  buildOsmsMirrorlakeTrack,
  buildOsmsStarfallDawnTrack,
  buildOsmsTavernTrack,
  buildOsmsValenholdTrack,
  buildOsmsWarfrontTrack,
  buildOsmsWhisperwoodTrack,
  buildOsmsWorldBossTrack
} from './musicTracksOsms.js';
import {
  buildOsmsBriarwoodTrack,
  buildOsmsCalderaTrack,
  buildOsmsDesertTrack,
  buildOsmsDungeonTrack,
  buildOsmsFrostpeakTrack,
  buildOsmsIronpeakTrack,
  buildOsmsRiftTrack,
  buildOsmsStarlightCoveTrack,
  buildOsmsSunkenSanctumTrack,
  buildOsmsTrialArenaTrack
} from './musicTracksOsmsRegional.js';

import {
  buildOsmsAshenRaidTrack,
  buildOsmsAshwatchCampTrack,
  buildOsmsCinderSpringsTrack,
  buildOsmsFoundryViaductTrack
} from './musicTracksOsmsEra3.js';
import {
  buildOsmsBonechillBarrowsTrack,
  buildOsmsGuildSanctuaryTrack,
  buildOsmsHighlandWatchTrack,
  buildOsmsSunbrookVillageTrack
} from './musicTracksOsmsExtra.js';

export const TRACKS: Record<MusicTrackId, TrackComposition> = {
  lobby: buildOsmsLobbyTrack(),
  starfall_dawn: buildOsmsStarfallDawnTrack(),
  valenhold: buildOsmsValenholdTrack(),
  meadows: buildOsmsMeadowsTrack(),
  mirrorlake: buildOsmsMirrorlakeTrack(),
  starlight_cove: buildOsmsStarlightCoveTrack(),
  whisperwood: buildOsmsWhisperwoodTrack(),
  briarwood: buildOsmsBriarwoodTrack(),
  ironpeak: buildOsmsIronpeakTrack(),
  ruins: buildOsmsAshenRuinsTrack(),
  caldera: buildOsmsCalderaTrack(),
  trial_arena: buildOsmsTrialArenaTrack(),
  belfry: buildOsmsBelfryTrack(),
  desert: buildOsmsDesertTrack(),
  frostpeak: buildOsmsFrostpeakTrack(),
  dungeon: buildOsmsDungeonTrack(),
  sunken_sanctum: buildOsmsSunkenSanctumTrack(),
  rift: buildOsmsRiftTrack(),
  frontier_bastion: buildOsmsFrontierBastionTrack(),
  warfront: buildOsmsWarfrontTrack(),
  world_boss: buildOsmsWorldBossTrack(),
  tavern: buildOsmsTavernTrack(),
  library: buildOsmsLibraryTrack(),
  atelier: buildOsmsAtelierTrack(),
  ashwatch_camp: buildOsmsAshwatchCampTrack(),
  cinder_springs: buildOsmsCinderSpringsTrack(),
  foundry_viaduct: buildOsmsFoundryViaductTrack(),
  ashen_raid: buildOsmsAshenRaidTrack(),
  sunbrook_village: buildOsmsSunbrookVillageTrack(),
  highland_watch: buildOsmsHighlandWatchTrack(),
  bonechill_barrows: buildOsmsBonechillBarrowsTrack(),
  guild_sanctuary: buildOsmsGuildSanctuaryTrack()
};
