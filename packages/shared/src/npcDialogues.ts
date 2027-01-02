import type { DialogueBeat, DialogueReplyOption, NpcDialoguePayload, NpcState, PlayerState } from './types.js';

export type DialoguePlayerContext = Pick<PlayerState, 'name' | 'classId'> &
  Partial<Pick<PlayerState, 'metNpcIds' | 'quests' | 'tutorial' | 'level' | 'equipment' | 'toolBelt' | 'inventory'>>;

export interface ProgressedChatVariant {
  when: (player: DialoguePlayerContext) => boolean;
  beats: DialogueBeat[];
}

export interface NpcCharacterScript {
  /** Personal introduction played the very first time the hero meets this NPC */
  firstMeeting: DialogueBeat[];
  /** Casual town-lore / character conversation available anytime via "Chat" */
  casualChat: DialogueBeat[];
  /** Shorter follow-up menu prompt used after intro/chat beats in the same session so the NPC never repeats a cold greeting */
  afterIntroGreeting?: string;
  /** Story-reactive casual chats checked in order (most recent story beat wins) */
  progressedChats?: ProgressedChatVariant[];
}

function isQuestDone(player: DialoguePlayerContext, questId: string): boolean {
  return player.quests?.[questId]?.status === 'completed';
}

function hasSkippedStarfall(player: DialoguePlayerContext): boolean {
  return Boolean(player.tutorial?.skipped);
}

function hasCh2FieldTool(
  player: DialoguePlayerContext,
  toolId: 'barnaby_driftwood_rod' | 'rowan_field_hatchet' | 'torin_prospector_pick'
): boolean {
  if (isQuestDone(player, 'quest_msq_02_tools_of_trade')) return true;
  const belt = player.toolBelt;
  if (belt && Object.values(belt).some((item) => item?.templateId === toolId)) return true;
  if (player.inventory?.some((item) => item.templateId === toolId)) return true;
  return false;
}

function formatText(
  text: string,
  player: Pick<PlayerState, 'name' | 'classId'>
): string {
  const heroName = player.name?.trim() || 'Adventurer';
  const classTitle =
    player.classId === 'knight'
      ? 'Knight'
      : player.classId === 'wizard'
        ? 'Wizard'
        : 'Bowman';
  return text
    .replace(/\{playerName\}/g, heroName)
    .replace(/\{classTitle\}/g, classTitle);
}

export function hydrateDialogueBeats(
  beats: DialogueBeat[],
  player: Pick<PlayerState, 'name' | 'classId'>
): DialogueBeat[] {
  return beats.map((beat) => ({
    ...beat,
    text: formatText(beat.text, player),
    replies: beat.replies?.map(
      (r): DialogueReplyOption => ({
        ...r,
        label: formatText(r.label, player),
        playerLine: formatText(r.playerLine, player),
        npcReaction: formatText(r.npcReaction, player),
        npcFollowUp: r.npcFollowUp ? formatText(r.npcFollowUp, player) : undefined
      })
    )
  }));
}

/**
 * Handcrafted first-meeting introductions, topic memory tags & story-reactive casual chats
 * for Valenhold Haven, Heartland skilling masters, and Starfall Archipelago mentors.
 */
export const NPC_CHARACTER_SCRIPTS: Record<string, NpcCharacterScript> = {
  npc_merchant: {
    afterIntroGreeting: "Anyway—while you're leaning on my counter, {playerName}, need supplies or ready to talk business?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Hold on—salt spray on your shoulders and fresh harbor dust on your boots! You've got to be {playerName}. Welcome inside the walls of Valenhold Haven. I'm Bram—I keep Market Square stocked and half the watch fed.",
        replies: [
          {
            id: 'bram_intro_eager',
            topic: 'town',
            label: "Good to meet you, Bram. How's Valenhold holding up?",
            playerLine: "Good to meet you, Bram! Feels good to step onto solid cobblestone—how's the town faring?",
            npcReaction: "Inside the walls? Warm bread, loud hammers, and Cedric fussing over every copper coin in his bank. Outside the East Gate, though, the rains washed Emerald Slimes right up to the wagon posts.",
            npcFollowUp: "Take Valenhold at your own pace—check the Town Task Board if you want steady coin & XP, or chat with anyone around the square whenever a story catches your eye!"
          },
          {
            id: 'bram_intro_gear',
            topic: 'work',
            label: "I'm looking for honest work—and stronger gear.",
            playerLine: "Name's {playerName}. I didn't cross the strait to sightsee—where's the real work and better gear?",
            npcReaction: "Hah, straight to the ledger! A {classTitle} after my own heart. Check the Valenhold Task Board right in Town Square for paid Local Requests and Daily Contracts, visit Orin's Smithy up north, and keep an eye on Aurelia's Grand Exchange.",
            npcFollowUp: "No rush and no leash here—follow whatever trail, craft, or adventure calls to you, {playerName}!"
          },
          {
            id: 'bram_intro_look',
            topic: 'explore',
            label: "This place is huge—I'm still getting my bearings.",
            playerLine: "Valenhold's a whole stone city compared to the coast! Just trying to learn which street goes where.",
            npcReaction: "Don't let the stone arches fool you—everything important sits a short stroll from the fountain. Bank's west, Forge is north, Grand Exchange and the Task Board sit right across the cobbles, and Sister Elara's fountain anchors the center.",
            npcFollowUp: "Explore wherever curiosity pulls you, and stop by my stall anytime you need supplies or want to sell loot, {playerName}."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Busiest morning we've had all week, {playerName}. Three caravan runners swore the wolves past the brook are howling at midday now.",
        replies: [
          {
            id: 'bram_chat_tip',
            topic: 'gold',
            label: 'How are folks making steady gold around here?',
            playerLine: "Between you and me, Bram, what's the smartest way to build up coin early on?",
            npcReaction: "Craft your own armor set once to wear—then keep hammering spare bronze or boarhide pieces while you level Smithing! I pay fair coin over the counter, and Aurelia's Grand Exchange pays even better when delvers don't feel like mining."
          },
          {
            id: 'bram_chat_gear',
            topic: 'gear',
            label: 'Where should I hunt for real upgrades next?',
            playerLine: "Once I outgrow starter gear, where do the worthwhile upgrades come from?",
            npcReaction: "Boars in Whispering Meadows drop hides for Boarhide Brigandine and Forged Bronze blades, and once you cross into Briarwood, spiders drop silk that half the artisans in town are begging for."
          }
        ]
      }
    ],
    progressedChats: [
      {
        when: (p) => isQuestDone(p, 'quest_msq_04_goblin_front'),
        beats: [
          {
            speaker: 'npc',
            mood: 'proud',
            text: "My shelves are stocked floor to rafters again thanks to you hauling those supply crates back from Goblin Outpost, {playerName}! Folks in the square still talk about how you broke their line.",
            replies: [
              {
                id: 'bram_prog_ch4_crypt',
                label: 'Any word from Lyra about the Moonlit Crypt?',
                playerLine: "Glad Market Square is back in business, Bram—has Lyra sent any scouts down toward the Sunken Catacombs?",
                npcReaction: "Every watchman near the North Gate says the stone hums louder after sunset. Stock up on potions and hot food before you march down there!"
              },
              {
                id: 'bram_prog_ch4_trade',
                label: "Good to see Valenhold thriving.",
                playerLine: "Makes the fight worth it seeing the square busy and bright again.",
                npcReaction: "You've earned a seat by any hearth in Valenhold, {classTitle}—stop by my counter anytime."
              }
            ]
          }
        ]
      },
      {
        when: (p) => isQuestDone(p, 'quest_msq_02_tools_of_trade'),
        beats: [
          {
            speaker: 'npc',
            mood: 'warn',
            text: "Orin came storming out of his smithy with soot up to his eyebrows telling me about that violet copper you pulled out of Ironpeak, {playerName}. Whatever's humming under this valley, I'm glad you're out ahead of it.",
            replies: [
              {
                id: 'bram_prog_ch2_supplies',
                label: 'Are the town food and timber stores holding?',
                playerLine: "Barnaby's shallows are clean and Rowan's southern oak is solid—your East Gate beams should be rolling in soon.",
                npcReaction: "Best news I've heard since Tuesday! Keep your pack stocked with cooked food and elixirs before you push into Briarwood—things bite harder past the brook."
              },
              {
                id: 'bram_prog_ch2_market',
                label: 'How are crafted goods selling right now?',
                playerLine: "With everyone bracing for Briarwood, are bronze and iron pieces moving?",
                npcReaction: "Flying off the racks! Craft yourself a Heartland Forged set first, then sell whatever extra blades and helms you hammer while training up Smithing."
              }
            ]
          }
        ]
      }
    ]
  },

  npc_healer: {
    afterIntroGreeting: "The water's cool and clear today, {playerName}. Need a moment's rest, or something on your mind?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Step close to the basin, traveler—you look like you've walked twice as far as your boots wanted. I'm Sister Elara. I tend the Sanctuary Fountain here in Valenhold, and I never charge a copper for patching up a neighbor.",
        replies: [
          {
            id: 'elara_intro_warm',
            topic: 'fountain',
            label: "Nice to meet you, Sister Elara. I'm {playerName}.",
            playerLine: "Good to meet you, Sister Elara—I'm {playerName}. Even the air around this fountain feels lighter.",
            npcReaction: "Old stone holds old peace, {playerName}. Whenever the wilds leave you bruised or running dry on mana, come stand beside the basin and I'll set you right.",
            npcFollowUp: "I also keep our alchemy cauldron simmering just across the flagstones if you ever take up Herblore."
          },
          {
            id: 'elara_intro_danger',
            topic: 'roads',
            label: 'How rough are the roads outside Valenhold?',
            playerLine: "People keep glancing nervously at the East Gate—how dangerous is it really out there?",
            npcReaction: "Whispering Meadows won't overwhelm a careful {classTitle}, so long as you respect a charging Wild Boar. Briarwood beyond the creek is another story—go in tempered gear with hot food in your pack.",
            npcFollowUp: "And never let pride keep you from stepping back to the fountain. Living heroes finish more quests than stubborn ones."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "You're carrying yourself steadier than the day you arrived, {playerName}. Funny how quickly the Heartland puts calluses on a traveler's hands.",
        replies: [
          {
            id: 'elara_chat_thanks',
            label: 'How do you keep up with every bruised rookie in town?',
            playerLine: "You patch up half the watch and every green adventurer who stumbles back through the gate—when do you ever rest?",
            npcReaction: "Hah—usually when Bram slips a warm meat pie onto the fountain ledge and refuses to leave until I eat it. A town stays strong when folks watch out for each other."
          },
          {
            id: 'elara_chat_story',
            label: "Have you noticed anything odd around the Sanctuary lately?",
            playerLine: "Anything strange turning up in the valley springs or the wards?",
            npcReaction: "After heavy rain, the fountain basin tastes faintly of cold iron—and the slimes near the East Gate have been restless well past dusk. Something deep down is shifting."
          }
        ]
      }
    ],
    progressedChats: [
      {
        when: (p) => isQuestDone(p, 'quest_msq_02_tools_of_trade'),
        beats: [
          {
            speaker: 'npc',
            mood: 'warn',
            text: "Dockhand Finn sent me a sealed jar of that silver Mirrorlake silt by courier, {playerName}. Even wrapped in wool, the glass sweats frost. Orin is right—the heartstone beneath the old Catacombs hasn't stirred like this in my lifetime.",
            replies: [
              {
                id: 'elara_prog_ch2_ready',
                label: "We'll push into Briarwood and find out what's waking it.",
                playerLine: "Orin's helping me temper my steel for Briarwood—I'll trace this all the way to its source.",
                npcReaction: "Keep elixirs and cooked food stacked before you cross the brook, {playerName}. And stop by the basin whenever you return from the brush."
              }
            ]
          }
        ]
      }
    ]
  },

  npc_blacksmith: {
    afterIntroGreeting: "Coals are white-hot, {playerName}. Stepping up to the anvil, tempering gear, or got news for me?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "BWAHAHA! Mind the tongs, rookie—just pulled a bar out of the throat of the furnace! Name's Orin, Forgemaster of Valenhold. Let's have a name to go with those dusty boots.",
        replies: [
          {
            id: 'orin_intro_proud',
            topic: 'smith',
            label: "I'm {playerName}. Teach me to forge gear that actually bites.",
            playerLine: "I'm {playerName}! I want to hammer my own weapons and armor instead of relying on scrap drops.",
            npcReaction: "HA! Now THAT'S music louder than my bellows! Haul Copper and Iron down from Ironpeak Quarry, mix in hides or spider silk from the wilds, and my anvil will turn out sets that leave merchant junk in the dust.",
            npcFollowUp: "Better yet—wear your favorite set once, then hammer spare blades and plates while training Smithing and sell 'em across the square for crisp gold!"
          },
          {
            id: 'orin_intro_upgrade',
            topic: 'upgrade',
            label: "I'm {playerName}—can you make the gear I already wear stronger?",
            playerLine: "I'm {playerName}. Once I forge or loot a good weapon, how do I push it even further?",
            npcReaction: "Starlight Tempering! Bring me Starlight Stones and a little coin, and I'll hammer any blade or cuirass right up to +10—just pack a Warding Charm once we get past +5 so the steel doesn't crack under the heat!",
            npcFollowUp: "My foundry door's always open, {playerName}. You bring the metal, I'll bring the fire."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Still hear from young Bramwell out on Starfall every month, {playerName}. Kid writes three pages about copper slag and forgets to mention if he's eating proper dinners!",
        replies: [
          {
            id: 'orin_chat_masterwork',
            label: 'What makes a Masterwork forge piece so special?',
            playerLine: "People keep whispering about Masterwork sets—what separates them from regular forged iron?",
            npcReaction: "Regular bronze and iron hold an edge; Masterworks drink monster cores and ancient timber right into the grain! Once you pull an Elder Blightwood Heartcore, bring it right to my indoor Grand Foundry."
          },
          {
            id: 'orin_chat_keep',
            label: 'Got any tips for turning Smithing into gold?',
            playerLine: "Once I've forged my own armor set, is there still a reason to keep hammering bars?",
            npcReaction: "Every reason! Spare Bronze Pioneer, Heartland Forged, and Iron blades sell clean for more than the raw ore—and players hunting PQs pay top coin on Aurelia's Exchange for high-tier crafted sets!"
          }
        ]
      }
    ],
    progressedChats: [
      {
        when: (p) => isQuestDone(p, 'quest_msq_02_tools_of_trade'),
        beats: [
          {
            speaker: 'npc',
            mood: 'warn',
            text: "Still got that chunk of Torin's violet copper cooling in a clay bowl, {playerName}. Damn thing hums whenever the wind blows off the Catacombs. Make sure your steel's tempered before you tangle with Briarwood packs.",
            replies: [
              {
                id: 'orin_prog_ch2_temper',
                label: 'How high should I temper before Briarwood?',
                playerLine: "Is +1 enough for Briarwood, or should I push my weapon higher?",
                npcReaction: "Even +1 or +2 takes the bite out of wolf hides—pair that with a Forged Bronze Broadsword or Heartland Forged Mail and you'll slice right through 'em."
              }
            ]
          }
        ]
      }
    ]
  },

  npc_banker: {
    afterIntroGreeting: "Your ledger sits right on top, {playerName}. Opening the vault, or something else on your mind?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Ah—mind the ink blotter! Good day, {playerName}. I am Vaultkeeper Cedric, custodian of the Valenhold Royal Bank. If it glints, stacks, or smells faintly of lake perch, we keep it locked dry behind twelve inches of granite.",
        replies: [
          {
            id: 'cedric_intro_store',
            topic: 'store',
            label: "Good to meet you, Cedric—my pack already fills up fast.",
            playerLine: "Nice to meet you, Cedric! Between ores, logs, and loot, I already needed somewhere safe to stash extras.",
            npcReaction: "Sensible soul! Sixty reinforced slots await you—and please, use the 'Deposit Resources' drawer instead of dumping wet fish directly onto my mahogany counter like half the rookies do."
          },
          {
            id: 'cedric_intro_safe',
            topic: 'safe',
            label: "Can my best gear really sit safe in here?",
            playerLine: "If I stash spare armor sets and upgrade scrolls in your vault, nothing's touching them?",
            npcReaction: "Not a goblin, dragon, nor absent-minded adventurer has misplaced a single copper coin on my watch, {playerName}. My books balance to the grain."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Everything neatly tallied down to your last Starlight Stone, {playerName}. Though if you ever bring back Briar Spider silk, kindly wrap it first—it stuck my favorite quill to the desk Tuesday.",
        replies: [
          {
            id: 'cedric_chat_ok',
            label: "Promise I'll spool the silk neatly next time.",
            playerLine: "Fair warning, Cedric—I'll tie the silk spools tight before handing them over.",
            npcReaction: "A considerate hero AND a solvent one. Rare combination!"
          }
        ]
      }
    ]
  },

  npc_exchange: {
    afterIntroGreeting: "Boards are ticking fast today, {playerName}. Checking listings, or want to talk trade?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Step right up to the tally boards, {playerName}! I'm Clerk Aurelia—I run Valenhold's Grand Exchange. Every spare blade, fresh catch, ore stack, and rare drop in the realm changes hands right across this counter.",
        replies: [
          {
            id: 'aurelia_intro_trade',
            topic: 'trade',
            label: "So I can sell extra gear I craft to other players here?",
            playerLine: "Nice to meet you, Aurelia! Once I make my own armor set, I can craft extras and sell them right here?",
            npcReaction: "Bingo! You only need one suit of armor on your back—the extras you forge while training Smithing turn straight into gold here, or you can post a Buy Order and let miners deliver ore while you're off clearing dungeons."
          },
          {
            id: 'aurelia_intro_rich',
            topic: 'rich',
            label: "Sounds like where I'll build my fortune.",
            playerLine: "A real player market? I plan on becoming the wealthiest {classTitle} in Valenhold.",
            npcReaction: "Hah—now that's ambition with a pulse, {playerName}! Watch crafted weapons, Spider Silk, Boar Hide, and cooked boss meals—those move faster than cold ale on harvest night!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Prices are lively this afternoon, {playerName}! Dungeon teams are snapping up Boar Roasts and Prospector Tonics faster than cooks can plate them.",
        replies: [
          {
            id: 'aurelia_chat_browse',
            label: "What's fetching the best coin for early crafters?",
            playerLine: "If I've got spare copper, oak, or boar hides, what's moving quickest?",
            npcReaction: "Forged Bronze weapons, Bronze Pioneer plates, Heartland Forged Mail, and bundles of Briar Spider Silk—never sell raw ore cheap when two minutes at Orin's anvil doubles its worth!"
          }
        ]
      }
    ]
  },

  npc_pq: {
    afterIntroGreeting: "The archway's quiet for the moment, {playerName}. Looking to queue a dungeon, or just catching up?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Easy there, {playerName}—feel that cool draft curling off the stone arch? I'm Lyra the Gatekeeper. Yes, Elder Lyra back on Starfall is my grandmother—and yes, she still sends me knitted socks by ferryboat.",
        replies: [
          {
            id: 'lyra_intro_pq',
            topic: 'pq',
            label: "What waits behind that stone arch?",
            playerLine: "Haha, small world—Elder Lyra mentioned you! What kind of trials wait behind your gate?",
            npcReaction: "Timed dungeon runs—starting with the Moonlit Crypt—built for solo heroes or four-person parties. Clear them for PQ Tokens, ★ Legendary Aspect gear, and serious combat power.",
            npcFollowUp: "Gear up around the Heartland first, then come see me when you're ready to step through."
          },
          {
            id: 'lyra_intro_ready',
            topic: 'ready',
            label: "Dungeons and boss loot? Count me in!",
            playerLine: "Sounds right up my alley, Lyra—once my gear's sharp, I'm clearing every run you've got.",
            npcReaction: "Hah, grandmother picked a bold {classTitle} this time! Forge solid armor, pack hot food, and come find me whenever you're ready to test your mettle against the Crypt Warden.",
            npcFollowUp: "And if you want a quick tour of the Pet Sanctuary and Grand Library while you're getting settled, ask me anytime."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "The seals on the Moonlit Crypt hum louder after sundown, {playerName}. Bring a solid crafted set—and a friend or two if you've got 'em—before stepping across!",
        replies: [
          {
            id: 'lyra_chat_tokens',
            label: 'What can I trade PQ Tokens for?',
            playerLine: "What kind of gear do you keep behind the counter for PQ Tokens?",
            npcReaction: "Guardian Rings, Ribbon Caps, Wing Cloaks, and later Frostguard and Caldera sets with ★ Legendary Aspects—the kind of pieces that turn a tough fight into a victory lap!"
          }
        ]
      }
    ]
  },

  npc_slayer: {
    afterIntroGreeting: "Blade sharp, {playerName}? Ready for a hunting contract, or just swapping war stories?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Hmph. Another fresh {classTitle} eyeing the East Gate? Name's Vex—Valenhold's Slayer Master. Bram pays for errands; I pay for clean hunts and dead monsters.",
        replies: [
          {
            id: 'vex_intro_hunt',
            topic: 'hunt',
            label: 'Point me at real prey, Vex.',
            playerLine: "I'm {playerName}. Give me a real target and watch me clear it.",
            npcReaction: "Good—no whining about blisters. Take my Slayer contracts and every kill on task earns Slayer XP, extra drop luck, and Slayer Points toward real hunter gear."
          },
          {
            id: 'vex_intro_cautious',
            topic: 'scale',
            label: "Do your contracts match what I can actually survive?",
            playerLine: "I'm {playerName}. Are you sending me after meadow beasts or throwing me straight to dragons?",
            npcReaction: "I don't waste promising rookies on beasts ten sizes too big—not before breakfast, anyway. Your assignments scale right alongside your level and steel."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warn',
        text: "Don't break your Slayer streak, {playerName}. Every fifth and tenth contract back-to-back pays out a fat stack of bonus Slayer Points.",
        replies: [
          {
            id: 'vex_chat_nod',
            label: "I'll keep the streak rolling.",
            playerLine: "Count on it, Vex—no skipped tasks on my ledger.",
            npcReaction: "Good. Now go put that weapon to work."
          }
        ]
      }
    ]
  },

  npc_stylist: {
    afterIntroGreeting: "Back by the mirror so soon, {playerName}? Ready for a new look?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Oh, darling—sea salt and forge soot in the exact same fringe! Welcome to Valenhold, {playerName}! I'm Mira, the Royal Stylist. Just because you fight slimes doesn't mean you have to look like one.",
        replies: [
          {
            id: 'mira_intro_style',
            topic: 'style',
            label: 'Can you change my hair and cloak colors?',
            playerLine: "Ha, fair point! Nice to meet you, Mira—what kind of styles do you do?",
            npcReaction: "Fresh cuts, rich dyes, cloak tints, earned titles, even custom combat flair! Step into my parlor whenever your armor needs a look to match."
          },
          {
            id: 'mira_intro_laugh',
            topic: 'boots',
            label: "Hey, road dust proves I've actually been working!",
            playerLine: "Hey now—these muddy boots earned every scuff on the way here!",
            npcReaction: "And we'll frame that grit with a hairstyle worthy of a Valenhold legend, {playerName}. Come take a peek at the mirror!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Looking sharper already, {playerName}! A matching cloak dye can turn mismatched dungeon drops into a signature outfit.",
        replies: [
          {
            id: 'mira_chat_ok',
            label: "You've got the sharpest eye in town, Mira.",
            playerLine: "Nobody in Valenhold spots a crooked hem faster than you, Mira.",
            npcReaction: "Flattery earns you complimentary styling tips, darling!"
          }
        ]
      }
    ]
  },

  npc_pet_keeper: {
    afterIntroGreeting: "The pups perked right up when you stepped in, {playerName}! Visiting the sanctuary?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Careful by the doorway—the Valen Pups love untying newcomers' bootlaces! Hello {playerName}, I'm Keeper Willow. I raise Valenhold's loyal travel companions and stable mounts.",
        replies: [
          {
            id: 'willow_intro_pets',
            topic: 'pets',
            label: 'Can a companion actually travel beside me in the wilds?',
            playerLine: "Nice to meet you, Willow! Do pets really follow me out into the meadows and dungeons?",
            npcReaction: "Right at your heels! A good companion scoops up ground loot so you stay focused on fighting, and nudges a healing potion into your hand if your health dips low."
          },
          {
            id: 'willow_intro_mounts',
            topic: 'mounts',
            label: "What about a mount for the long roads?",
            playerLine: "The Heartland roads stretch a long way—do you raise riding mounts too?",
            npcReaction: "I sure do! Nothing makes hauling ore from Ironpeak or chasing bounties across Briarwood feel smoother than a swift steed beneath you. Come meet who's waiting!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Animals know a steady heart before you even speak, {playerName}. Give your companion a tap on the head now and then—they love the fuss!",
        replies: [
          {
            id: 'willow_chat_ok',
            label: "I'll make sure they're well looked after.",
            playerLine: "They're spoiled rotten already, Willow—don't worry.",
            npcReaction: "Hah, I knew I liked you the moment you walked in!"
          }
        ]
      }
    ]
  },

  npc_librarian: {
    afterIntroGreeting: "Careful around the inkpots, {playerName}. Checking the Bestiary archives?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "Aha—step around that stack of parchment! Welcome to the Grand Library, {playerName}. I'm Archivist Aldous. Every beast, drop table, and rare artifact spotted across Lutik ends up neatly inked on my shelves.",
        replies: [
          {
            id: 'aldous_intro_lore',
            topic: 'drops',
            label: 'Can your archives tell me what monsters drop?',
            playerLine: "Nice to meet you, Aldous! If I'm hunting a specific reagent or gear set, your books track it?",
            npcReaction: "Down to the exact percentage! Every creature you defeat adds fresh pages to your Bestiary—and hitting Mastery milestones even sharpens your Gold and Drop Luck permanently."
          },
          {
            id: 'aldous_intro_collect',
            topic: 'collect',
            label: "I'd love to fill out every page in the library.",
            playerLine: "A living encyclopedia of every monster and treasure in the realm? I'm filling every entry!",
            npcReaction: "Spoken like a scholar with a sharp blade! Come—let me lay the Codex open for you."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "Fascinating entries coming in from Whispering Meadows and Briarwood lately, {playerName}. Even humble boars and spiders carry reagents that master smiths prize!",
        replies: [
          {
            id: 'aldous_chat_ok',
            label: "I'll bring back plenty more field notes.",
            playerLine: "Leave the fieldwork to me, Aldous—I'll keep your inkwells busy.",
            npcReaction: "Splendid! Nothing sharpens steel like knowing what your quarry hides."
          }
        ]
      }
    ]
  },

  npc_instructor_knight: {
    afterIntroGreeting: "Stand steady, {playerName}. Ready to review your Knight training?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Steady stance, {playerName}—good shoulders! I am Sir Gareth, Commander of Valenhold's Knight Fortress. Every sworn Vanguard, Paladin, and Berserker earns their spurs under these banners.",
        replies: [
          {
            id: 'gareth_intro_knight',
            topic: 'job',
            label: 'How do I earn my 1st Job Knight promotion?',
            playerLine: "Honored to meet you, Sir Gareth! What does it take to move past beginner training?",
            npcReaction: "Train up to Level 8 for my First Job Trial and hit Level 10 to take the oath. You'll unlock full Knight blades, tower shields, and real front-line techniques—then choose Paladin or Berserker at Level 30."
          },
          {
            id: 'gareth_intro_honor',
            topic: 'honor',
            label: "I'll forge solid steel and earn my place here.",
            playerLine: "I won't ask for shortcuts, Commander—I'll earn my oath out in the Heartland first.",
            npcReaction: "That is the backbone of a true guardian, {playerName}. Keep your shield arm honest and return when you're ready for the trial!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "A strong shield buys you a heartbeat; a clean strike ends the argument. Never neglect Defense or forged armor, {playerName}.",
        replies: [
          {
            id: 'gareth_chat_ok',
            label: 'Sound counsel, Commander.',
            playerLine: "I'll keep my guard tight out in the thicket, Sir Gareth.",
            npcReaction: "Steel and discipline, {playerName}!"
          }
        ]
      }
    ]
  },

  npc_instructor_wizard: {
    afterIntroGreeting: "Watch the chalk circle by your heel, {playerName}. Ready to study?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "Mind the chalk rune—I just spent an hour sweeping starlight ash off that tile! Welcome to the Arcane Tower, {playerName}. I'm Archmage Selene. I turn spark-happy apprentices into true elementalists.",
        replies: [
          {
            id: 'selene_intro_magic',
            topic: 'job',
            label: 'What arcane paths open up as I grow stronger?',
            playerLine: "Nice to meet you, Archmage Selene! What awaits once I pass my 1st Job Trial?",
            npcReaction: "At Level 10 you'll claim true staves, Blink, and Frost Nova—and at Level 30 you'll choose between scorching Pyromancy or battlefield-freezing Cryomancy!"
          },
          {
            id: 'selene_intro_power',
            topic: 'power',
            label: 'I want spells that light up the whole battlefield.',
            playerLine: "Forget tiny sparks—I want to master real elemental fire and frost!",
            npcReaction: "Hah—just promise not to singe Aldous's tapestries next door! Pair Runewoven Oak or Ironbound staves with your casting and watch your spells bloom."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "Don't overlook Enchanting and Herblore, {playerName}. A wizard who brews their own tonics and enchants their own wards never runs dry mid-boss!",
        replies: [
          {
            id: 'selene_chat_ok',
            label: "I'll keep my cauldron and altar busy.",
            playerLine: "Wise advice, Archmage—good crafting keeps my mana singing.",
            npcReaction: "May starlight steady every cast!"
          }
        ]
      }
    ]
  },

  npc_instructor_ranger: {
    afterIntroGreeting: "Quiet feet as always, {playerName}. What brings you up the Archery Tower?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Quiet footsteps—half the recruits clatter up these stairs like tin pans. I'm Huntmaster Cael of the Archery Tower. Welcome, {playerName}—if you mean to master bow, wind, and wildcraft, you're in the right loft.",
        replies: [
          {
            id: 'cael_intro_bow',
            topic: 'job',
            label: 'What opens up on the Bowman path?',
            playerLine: "Good to meet you, Huntmaster Cael! What do I unlock once I pass my 1st Job Trial?",
            npcReaction: "True warbows, Piercing Shot, Volley, and Dodge Roll at Level 10—then at Level 30 you'll pick between long-range Sniper precision or trap-weaving Warden craft."
          },
          {
            id: 'cael_intro_aim',
            topic: 'kite',
            label: 'I prefer staying fast and hitting before they get close.',
            playerLine: "Why trade bruises up close when I can land crits from across the clearing?",
            npcReaction: "Spoken like a born marksman, {playerName}. String your own Oak and Birchwood bows with Briar Spider silk, and keep your eyes out for Briarstalker gear."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Read the wind and keep two steps of space behind your heel, {playerName}. Clean footwork saves more hides than heavy plate ever will.",
        replies: [
          {
            id: 'cael_chat_ok',
            label: 'Light feet and clean shots.',
            playerLine: "Always moving, Huntmaster—never standing flat-footed.",
            npcReaction: "Clear sights out in the thicket!"
          }
        ]
      }
    ]
  },

  npc_harbor_warden: {
    afterIntroGreeting:
      "Good winds, {playerName}! Follow the lantern road east through Valenhold's West Gate whenever you're ready to strike out.",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Welcome ashore to the mainland, {playerName}! I'm Warden Halden of the Mirrorlake Harbor Watch. You've just stepped onto the coast of Heartland Valleys—just east up this lantern road stands Valenhold Haven, our walled stone capital.",
        replies: [
          {
            id: 'halden_greet_land',
            label: "Just off the Starfall Caravel—tell me about these lands!",
            playerLine: "Glad to reach the mainland, Warden Halden! What's happening out here in Heartland Valleys?",
            npcReaction: "You've got good timing, {classTitle}—the realm is stirring, and fresh adventurers are sorely needed."
          },
          {
            id: 'halden_greet_strong',
            label: "Glad to be on solid ground! How do I grow strong out here?",
            playerLine: "I'm ready to start adventuring right away—how do heroes build their strength across Lutik?",
            npcReaction: "Eager to get moving—I respect that! Let me give you the lay of the land before you ride east."
          }
        ]
      },
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Heartland used to be quiet farms and timber trails, until a creeping blight stirred out past Briarwood and strange tremors echoed through Ironpeak's north mines. That's why new heroes like you are worth their weight in gold out here.",
      },
      {
        speaker: 'npc',
        mood: 'proud',
        text: "There are many ways to grow strong in Lutik: battle wild monsters across the Meadows, Briarwood, and beyond; take on handcrafted Quests from townsfolk; fulfill paid Task Board contracts in Valenhold for steady XP and coin; and delve into hidden Lairs and Dungeons with allies.",
      },
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Never overlook your Skills, either—Mining, Smithing, Fletching, Woodcutting, Cooking, Fishing, and specialized crafts you'll unlock as you adventure across eras. Master your trades and you'll grow extraordinarily strong—forging rare, valuable armaments prized across the entire realm. Good luck out on the roads, {playerName}!",
        replies: [
          {
            id: 'halden_intro_onward',
            topic: 'adventure',
            label: "Thanks, Warden—I'm heading east to Valenhold Haven!",
            playerLine: "Appreciate the warm welcome, Warden Halden! I'll follow the road into Valenhold and start making my mark.",
            npcReaction: "That's the spirit, {classTitle}! Stop by the Valenhold Task Board, meet the guild masters indoors, and ride out through the East Gate whenever you're ready. Safe travels!"
          },
          {
            id: 'halden_intro_craft',
            topic: 'craft',
            label: 'Where can I start mastering combat and crafting first?',
            playerLine: "Sounds like skilling and questing pay off huge—where should I begin once I reach town?",
            npcReaction: "Every major workshop in Valenhold—Orin's Grand Smithy, the Archery Tower, the Tavern Kitchen, and the Bank—waits right inside the walls. Out the East Gate, West Meadows leads to our Bronze Quarry, Sunbrook Village, and Briarwood!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Good to see you back down at Mirrorlake Harbor, {playerName}! How are the roads treating you?",
        replies: [
          {
            id: 'halden_chat_paths',
            label: 'Remind me how to grow strongest across the realm.',
            playerLine: "What should I focus on to keep growing stronger from here?",
            npcReaction: "Mix it all together: slay monsters across each frontier cluster, finish handcrafted Quests and Task Board contracts, delve into Lairs and Party Quests for boss drops, and level your Skills to forge powerful, high-value armaments!"
          },
          {
            id: 'halden_chat_roads',
            label: 'Where do the main gates out of Valenhold lead?',
            playerLine: "I'm plotting my next expedition—where do Valenhold's three gates take me?",
            npcReaction: "West Gate brings you right here to Mirrorlake Harbor and the Starlight Charter Pier; North Gate climbs through Whisperwood and Highland Watch up to Ironpeak; and East Gate opens the grand King's Road through Meadows, Briarwood, and Blightwood!"
          }
        ]
      }
    ]
  },

  npc_angler: {
    afterIntroGreeting: "Pull up a bait crate, {playerName}. Need tackle, or ready to talk about Mirrorlake?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Whoa—easy on the loose plank, you'll spook the perch! Hah, just teasing, {playerName}. I'm Old Barnaby. Forty winters on these piers, and that weathered cabin behind me is my boathouse.",
        replies: [
          {
            id: 'barnaby_intro_fish',
            topic: 'fish',
            label: 'The water is clear—I can see fish right under the pier!',
            playerLine: "Good to meet you, Barnaby! Look at those silver schools darting right beside the pilings!",
            npcReaction: "Mirrorlake's fed Valenhold since before the outer walls went up—though the deep shoals turned weirdly jumpy after last night's cold mist.",
            npcFollowUp: "Duck inside my boathouse anytime to say hello to young Finn, or grab a word with me whenever you want proper tackle."
          },
          {
            id: 'barnaby_intro_cook',
            topic: 'cook',
            label: 'Smells like oak smoke—do folks grill their catch right here?',
            playerLine: "Nice to meet you, Barnaby! That woodsmoke down the terrace smells like somebody's searing fresh perch.",
            npcReaction: "Field Kitchen's twenty paces south of the pier! Nothing puts fight back into a {classTitle}'s legs like hot perch with a pinch of Sunleaf over oak coals."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Hear that slow ripple out past the west reeds, {playerName}? Either a trophy bass is cruising, or the deep current's still cold from the northern creek.",
        replies: [
          {
            id: 'barnaby_chat_ok',
            label: 'How are you and Finn holding up out here?',
            playerLine: "Finn keeping those nets patched up inside the boathouse?",
            npcReaction: "Best dockhand I ever had—even if he insists on bottling every odd pebble and cold clump of silt that washes in. Tight lines, {playerName}!"
          },
          {
            id: 'barnaby_chat_spots',
            label: 'Where do the bigger fish hide as my Fishing climbs?',
            playerLine: "Once I outgrow shallow perch, which pier should I try next?",
            npcReaction: "Perch hug this East Pier, Fly Trout love the North Cove eddy around Lv.10, and the western dropoff is spear-and-harpoon water once your arms are seasoned!"
          }
        ]
      }
    ],
    progressedChats: [
      {
        when: (p) => isQuestDone(p, 'quest_msq_02_tools_of_trade'),
        beats: [
          {
            speaker: 'npc',
            mood: 'warm',
            text: "The shallows are still biting clean as ever, {playerName}! Finn says Sister Elara picked up that frosty silt jar—and word reached the pier that Orin found the same chill inside Ironpeak's copper.",
            replies: [
              {
                id: 'barnaby_prog_ch2_ok',
                label: 'Glad Mirrorlake is feeding the town safely.',
                playerLine: "Good to hear the perch are still clean—Valenhold's watch is going to need hot meals with Briarwood riled up.",
                npcReaction: "You swing back anytime you need a fresh catch or heavier rods, {playerName}. That Driftwood Rod looks right at home on your belt!"
              }
            ]
          }
        ]
      }
    ]
  },

  npc_finn_boathouse: {
    afterIntroGreeting: "Stove's still warm in here, {playerName}. Something else I can help with?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Oh—watch that slick plank by the skiff slip! I'm Finn. I mend Old Barnaby's nets, wax the spare rods, and try to keep the kettle from boiling dry in here.",
        replies: [
          {
            id: 'finn_intro_cabin',
            topic: 'cabin',
            label: "Cozy setup you've got inside this boathouse!",
            playerLine: "Nice to meet you, Finn—I'm {playerName}. Smells like cedar shavings, pine pitch, and warm tea in here.",
            npcReaction: "Hah, thanks! Barnaby framed these rafters before Valenhold's south gate even had arches. Duck inside anytime the lake wind gets teeth!"
          },
          {
            id: 'finn_intro_silt',
            topic: 'silt',
            label: "What's that frosty jar sitting on your workbench?",
            playerLine: "Hey Finn—why is there frost creeping up the outside of that jar right next to your stove?",
            npcReaction: "Creepy, right? Scraped that pale silver silt off the west cove nets at dawn. Set it three feet from the coals an hour ago and it STILL bites like January ice!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Hey {playerName}! Keeping that Driftwood Rod waxed? Even on dead-calm mornings, cold ripples still drift in from the northern stream.",
        replies: [
          {
            id: 'finn_chat_pier',
            label: 'Any word back from Sister Elara about that silt?',
            playerLine: "Did Sister Elara figure out what that freezing ash-silt actually is?",
            npcReaction: "She sealed it in ward-glass and hurried straight to Orin's Smithy. Whatever's waking beneath the valley, I'm glad a {classTitle} like you is on the trail!"
          },
          {
            id: 'finn_chat_thanks',
            label: 'That Driftwood Rod still casts like a dream.',
            playerLine: "Just stopped in to say thanks again for rigging that rod—smooth cast every time.",
            npcReaction: "Anytime! I've got fresh cedar floats drying by the eaves whenever you step up to deeper piers."
          }
        ]
      }
    ]
  },

  npc_woodsman: {
    afterIntroGreeting: "Got a minute to lean on the chopping block, {playerName}? What can I do for you?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Timber! Heh—quick feet, {playerName}, didn't even flinch. I'm Forester Rowan. I tend Whisperwood Grove, cut gate beams for Valenhold, and keep green hands from dulling good steel on knots.",
        replies: [
          {
            id: 'rowan_intro_wood',
            topic: 'wood',
            label: 'What can I actually craft from Whisperwood logs?',
            playerLine: "Good to meet you, Rowan! Besides cooking fires, what do Oak and Birch logs turn into?",
            npcReaction: "Bows, quivers, spellstaves, Runewoven hoods, even handles for forged blades and upgraded rods! Pair clean timber with Ironpeak metal or Spider Silk and you can outfit yourself for eras."
          },
          {
            id: 'rowan_intro_grove',
            topic: 'grove',
            label: "It's peaceful out here under these oaks.",
            playerLine: "Hard to believe slimes and boars are just over the ridge—this grove feels calm.",
            npcReaction: "Calm near my campfire, aye—just mind the eastern edge where the brush thickens toward Briarwood. Wolves and spiders have been pacing the tree line since dusk."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Oak gets you started, {playerName}, but wait till your Woodcutting hits Lv.12 and you split your first Silver Birch—that timber flexes like steel in a bow or staff.",
        replies: [
          {
            id: 'rowan_chat_ok',
            label: 'Any trick to felling faster?',
            playerLine: "Got any woodsman's secret for hauling more logs per trip?",
            npcReaction: "Eat an Herb-Seared Perch Skewer or sip a Prospector's Tonic before you start swinging—and forge yourself a Steel Woodaxe as soon as Ironpeak iron opens up!"
          }
        ]
      }
    ]
  },

  npc_miner: {
    afterIntroGreeting: "Dust's settling, {playerName}. Ready to talk stone, pickaxes, or quarry work?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Hear that iron ring off the cliff face? Welcome to Ironpeak Quarry, {playerName}! I'm Master Miner Torin. Every blade, helm, and gate hinge in Valenhold started right here as stubborn rock.",
        replies: [
          {
            id: 'torin_intro_mine',
            topic: 'smelt',
            label: 'Can I smelt ore right here without hauling it back to town?',
            playerLine: "Good to meet you, Torin! That big Blast Smelter right over there—can I pour bars on the spot?",
            npcReaction: "Sharp eyes! Crack Copper or Iron seams on the terraces, pour bars right in my Blast Smelter, then hammer Bronze Pioneer or Heartland gear at the Quarry Anvil or down in Orin's Smithy!"
          },
          {
            id: 'torin_intro_pick',
            topic: 'veins',
            label: 'Which seams should I work first?',
            playerLine: "Where's the best spot for a newcomer to start swinging a pickaxe?",
            npcReaction: "Copper seams line the lower terrace right at Lv.1—easy to smelt into Bronze Bars for starter weapons and profit. Once your Mining climbs to Lv.12, the deep Iron ledges open up!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Don't fight the rock, {playerName}—read the fracture line and let the pick head do the work. Hit it clean and you'll even shake loose raw Starlight now and then.",
        replies: [
          {
            id: 'torin_chat_ok',
            label: 'How are Prospector Durn and the upper drifts holding up?',
            playerLine: "Saw old Durn camping up by the north drift—he staying out of trouble?",
            npcReaction: "Stubborn as bedrock, that one! Still swears the richest iron pocket in Ironpeak sits behind that collapsed timber shaft—just watch out for the Moss Golem inside if you peek in."
          }
        ]
      }
    ]
  },

  npc_zahra: {
    afterIntroGreeting: "Grab a cup of mint water while you're in the shade, {playerName}—what brings you to the Waystone?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Shade and cool water to you, {playerName}! Few outlanders cross the Sunscorched Dunes without losing their bearings. I am Nomad Sage Zahra, keeper of the Desert Waystone.",
        replies: [
          {
            id: 'zahra_intro_explore',
            topic: 'dunes',
            label: "Good to meet you, Zahra! What's out in these dunes?",
            playerLine: "Glad to find a friendly camp out here, Zahra! What dangers should I watch for in the Dunes?",
            npcReaction: "Dune Scorpions ambush from beneath the warm sand, and Sand Djinns whip up blinding cyclones in Mirage Canyon to the south.",
            npcFollowUp: "Bring Cleanse Draughts for scorpion venom, and speak with me whenever you want work—the desert rewards bold travelers."
          },
          {
            id: 'zahra_intro_frost',
            topic: 'frost',
            label: "I've heard the Dunes lead toward Frostpeak?",
            playerLine: "People back in Valenhold say this camp is the gateway to Frostpeak Summit too.",
            npcReaction: "You heard right, {classTitle}! Once you master the heat of the Dunes and Mirage Canyon, I'll guide you straight up the glacier pass to Frostwarden Eirik."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "The desert stars never lie, {playerName}. Tonight they whisper of shifting relics deep inside Mirage Canyon.",
        replies: [
          {
            id: 'zahra_chat_tip',
            label: 'Any survival tips for fighting Sand Djinns?',
            playerLine: "Got any desert wisdom for taking down Mirage Stalkers and Djinns?",
            npcReaction: "Never stand still when a Djinn raises its arms—dodge sideways, strike during its recovery, and watch for Mirage Strider and Sunfire gear!"
          }
        ]
      }
    ]
  },

  npc_eirik: {
    afterIntroGreeting: "Keep your hands near the brazier, {playerName}—what do you need up here on the ridge?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Ha! You actually made it up Frostpeak Summit without freezing solid, {playerName}! I'm Frostwarden Eirik—I hold the ridge watch above Glacier Pass.",
        replies: [
          {
            id: 'eirik_intro_cold',
            topic: 'summit',
            label: "It's freezing up here—what are we up against?",
            playerLine: "Good to meet you, Eirik! This wind bites right through armor—what roams these peaks?",
            npcReaction: "Frost Yetis, armored Rime Knights, and ancient Glacier Wyrms! Keep moving so their frost chills don't lock your boots to the ice.",
            npcFollowUp: "Clear Glacier Ridge and bring me Permafrost Shards, and I'll outfit you in Frostguard steel strong enough to face the Obsidian Caldera!"
          },
          {
            id: 'eirik_intro_ready',
            topic: 'fight',
            label: "Cold won't stop me—point me at the toughest fight.",
            playerLine: "I didn't climb Frostpeak to hide by a fire, Eirik—where's the real fight?",
            npcReaction: "Spoken like a true {classTitle}! Push east onto Glacier Ridge if you want a test worthy of your steel."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Storm's rolling off the northern crags, {playerName}—good hunting weather if your cloak is thick and your blade is sharp!",
        replies: [
          {
            id: 'eirik_chat_caldera',
            label: "What's beyond Frostpeak?",
            playerLine: "Once I conquer Glacier Ridge, what waits next?",
            npcReaction: "The Obsidian Caldera—pure fire after pure ice. Stock up on Supreme Potions and Runic imbues before you step through that rift!"
          }
        ]
      }
    ]
  },

  npc_miller_tobias: {
    afterIntroGreeting: "Catching your breath by the mill wheel, {playerName}? What can I do for you?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Whoa there—don't mind the flour dust on my apron! I'm Tobias, keeper of the Old Mill Crossroads. Good to see another set of boots out in Whispering Meadows, {playerName}.",
        replies: [
          {
            id: 'tobias_intro_cellar',
            topic: 'cellar',
            label: "Nice to meet you, Tobias! What's wrong with the mill?",
            playerLine: "Good to meet you, Tobias! You look like you've got your hands full out here.",
            npcReaction: "You bet I do! Cellar Gnawers chewed right through the floorboards beneath my mill—and the Wild Boars up north have been tearing up the clover.",
            npcFollowUp: "At least a fresh boar haunch roasts up sweeter than anything in Valenhold's inns, if someone's brave enough to haul one in."
          },
          {
            id: 'tobias_intro_lairs',
            topic: 'meadows',
            label: 'Are there hidden caves around the Meadows?',
            playerLine: "Are there hidden dens around Whispering Meadows worth exploring?",
            npcReaction: "Sure are! Aside from my Old Mill Cellar right behind me, there's a glowing rock fissure called Slime Crack down near the southwest pond—quiet spot if you want Crystal Slimes all to yourself."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Nothing beats the breeze off Sunlit Brook, {playerName}—well, except quiet grain sacks without gnawers chewing holes in 'em!",
        replies: [
          {
            id: 'tobias_chat_meadows',
            label: 'Where should I explore next?',
            playerLine: "Any local tips for exploring Whispering Meadows?",
            npcReaction: "Check Slime Crack down southwest if you want Crystal Slimes for Herblore tonics, cross north toward Sunbrook Crossing once your steel's stronger, or hunt boars along the ridge for Hearty Boar Roasts!"
          }
        ]
      }
    ]
  },

  npc_prospector_durn: {
    afterIntroGreeting: "Lantern's still lit, {playerName}. Want to talk rock or that north drift?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Heh—hear that echo from the north drift? Name's Durn, oldest prospector in Ironpeak Quarry! Good to see a sharp-eyed {classTitle} like you, {playerName}.",
        replies: [
          {
            id: 'durn_intro_shaft',
            topic: 'shaft',
            label: "What's inside that mine shaft behind you?",
            playerLine: "Nice to meet you, Durn! What's hiding inside that timbered shaft?",
            npcReaction: "My old Collapsed Mine Pocket! Used to pull sweet copper and iron out of there until Cavern Swoopers and a big Quarry Moss Golem moved right in.",
            npcFollowUp: "Clear 'em out for me and I'll part with some Starlight Stones and a scroll from my lucky pack!"
          },
          {
            id: 'durn_intro_mining',
            topic: 'mining',
            label: 'Any tips for mining Ironpeak?',
            playerLine: "Got any old prospector advice for working Ironpeak Quarry?",
            npcReaction: "Watch the sparkle on the veins, upgrade your pickaxe with Torin as soon as you can, and duck into my mine pocket whenever you want a quick scrap between smelting runs!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Still hear wings fluttering in that north drift, {playerName}. Keep your torch steady if you head inside!",
        replies: [
          {
            id: 'durn_chat_golem',
            label: 'How tough is that Moss Golem?',
            playerLine: "Any trick to taking down a Quarry Moss Golem?",
            npcReaction: "Thick stone hide shrugs off light pokes—burn it with fire or arcane bursts, and dodge back when it winds up its heavy slam! Those Moss Golem Shards are pure gold for armor smiths too."
          }
        ]
      }
    ]
  },

  npc_scout_mara: {
    afterIntroGreeting: "Bridge is quiet for the moment, {playerName}. What's on your mind?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Easy, traveler—friend or raider? Hah, relax! I'm Scout Mara of the Valenhold River Watch. Glad to see {playerName} holding the Sunbrook bridge.",
        replies: [
          {
            id: 'mara_intro_goblins',
            topic: 'raiders',
            label: "What's the trouble around Sunbrook Crossing?",
            playerLine: "Friend! I'm {playerName}. What are you keeping watch for out here?",
            npcReaction: "Goblin Looters! A sneaky band threw up a smoky Raider Hut on the east ridge and started picking off supply carts at sundown.",
            npcFollowUp: "If you're up for raiding their hideout, say the word—the valley needs every steady {classTitle} we've got."
          },
          {
            id: 'mara_intro_valley',
            topic: 'valley',
            label: 'This river valley is gorgeous—what else is here?',
            playerLine: "Sunbrook Crossing looks rich in resources! What's worth checking out?",
            npcReaction: "Best all-in-one valley in Heartland! Rich river fishing below the bridge, copper and iron bluffs to the northeast, and wild willow groves all along the banks."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "River's running clear today, {playerName}, and the orchards smell sweet—almost makes you forget those goblins up on the ridge!",
        replies: [
          {
            id: 'mara_chat_east',
            label: 'Where does the east road lead?',
            playerLine: "Where does the trail past Sunbrook lead?",
            npcReaction: "South drops you back into Whispering Meadows, west climbs into Whisperwood Grove, and the wilds east of Meadows lead straight into Briarwood Thicket!"
          }
        ]
      }
    ]
  },

  npc_ranger_kaelen: {
    afterIntroGreeting: "Keep your eyes on the canopy, {playerName}. What do you need?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warn',
        text: "Keep your voice low and your eyes on the branches, {playerName}. I'm Ranger Kaelen—I patrol the Briarwood trail between Meadows and the Goblin Outpost.",
        replies: [
          {
            id: 'kaelen_intro_hollow',
            topic: 'hollow',
            label: "What's lurking deeper in Briarwood?",
            playerLine: "Good to meet you, Kaelen. Something's got you on edge—what's out there?",
            npcReaction: "Spider Hollow, just north of this clearing. A huge Broodspinner dug into the roots and her silk-weavers are spilling onto the King's Road.",
            npcFollowUp: "Help me thin her brood and bring down the Broodspinner, and I'll reward you straight from the Rangers' strongbox."
          },
          {
            id: 'kaelen_intro_woods',
            topic: 'woods',
            label: 'Got any survival tips for Briarwood?',
            playerLine: "What should a {classTitle} watch out for in Briarwood Thicket?",
            npcReaction: "Wolves patrol the ridges and Briar Brutes guard the old stones east of the river—and save every spool of Briar Spider Silk you pull, because bowyers and armorers pay top coin for it."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Wind's shifting south from the swamps, {playerName}. Good day to stock up on potions before pushing deeper into the woods.",
        replies: [
          {
            id: 'kaelen_chat_outpost',
            label: "What's south past Briarwood?",
            playerLine: "What waits past the southern Briarwood trail?",
            npcReaction: "Goblin Outpost—true Frontier territory for Level 20+ fighters! Gear up in Briarwood and Blightwood Glade before marching south."
          }
        ]
      }
    ]
  },

  npc_warden_sylvi: {
    afterIntroGreeting: "The glade listens, {playerName}. Speak softly—what brings you back?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warn',
        text: "Step gently around the moat, {playerName}. I am Warden Sylvi, caretaker of Blightwood's ancient stone ring—though the blight grows bolder by the hour.",
        replies: [
          {
            id: 'sylvi_intro_burrow',
            topic: 'blight',
            label: 'Where is the blight coming from?',
            playerLine: "Nice to meet you, Sylvi! What's causing the strange glow on the east ridge?",
            npcReaction: "The Blighted Root Cavern—an old hollow under the elderwoods now choked with Blight Spore Wardens. Their spores are creeping across the whole glade.",
            npcFollowUp: "If you have the courage to step beneath those roots and purge the Spore Wardens, the grove—and I—will reward you richly."
          },
          {
            id: 'sylvi_intro_ring',
            topic: 'ring',
            label: 'Tell me about this ancient stone ring.',
            playerLine: "What is that stone island in the middle of the moat?",
            npcReaction: "An old runic sanctuary from before Valenhold was built! Monoliths still hum with essence there, though Moss Trolls claim the flagstones now."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Listen closely and you can still hear the ancient elderwoods humming beneath the moss, {playerName}.",
        replies: [
          {
            id: 'sylvi_chat_trees',
            label: 'Are those rare trees along the glade?',
            playerLine: "I noticed rare timber along the edges of Blightwood Glade—what kind are they?",
            npcReaction: "Ancient Elderwoods and even a pair of rare Ashen Ironwoods tucked into the corners! Skilled woodcutters travel from across Heartland to harvest them."
          }
        ]
      }
    ]
  },

  // ==================== STARFALL ARCHIPELAGO INSTRUCTORS ====================
  npc_tutorial_guide: {
    afterIntroGreeting: "Hands warming up by the hearth, {playerName}? The whole east road is still digging out from that squall.",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Closer to the hearth, {playerName}—you're soaked to the bone! I'm Elder Lyra. That freak violet squall cracked the Dawnrunner's mast before dawn; we've been combing the beach for survivors ever since.",
        replies: [
          {
            id: 'lyra_tut_intro_ready',
            topic: 'stranded',
            label: "That violet lightning came out of a clear sky—where are we?",
            playerLine: "Thank goodness you spotted me, Elder Lyra. That storm turned the sky purple—where did the surf throw us?",
            npcReaction: "Starfall Landing—a wreck-watch isle west of Valenhold Haven. I haven't seen violet lightning in forty years, and it rattled the whole island before blowing east.",
            npcFollowUp: "Catch your breath for now. Harbormaster Voss's sloop sails from our eastern pier—once the camps dig out and the cove clears, we'll see you safely to Valenhold."
          },
          {
            id: 'lyra_tut_intro_valenhold',
            topic: 'valenhold',
            label: "My pack went down with the Dawnrunner—how do I reach Valenhold?",
            playerLine: "Everything I owned sank with the ferry hull. Is there still a boat sailing for Valenhold Haven?",
            npcReaction: "Voss's sloop crosses from Starfall Harbor on our eastern shore—on clear days you can spot Valenhold's smoke, where my granddaughter Lyra keeps watch at the gate.",
            npcFollowUp: "The storm left every camp scrambling—wreckage on the beach, soaked firewood, and flickering wards. Help our neighbors along the east road, {playerName}, and you'll sail well-equipped!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "That violet squall blew straight east toward Valenhold after it broke over our reef, {playerName}. Stand by my watchhouse brazier whenever you're bruised—warm broth mends quick.",
        replies: [
          {
            id: 'lyra_tut_chat_island',
            label: 'Who along the east road got hit hardest by the storm?',
            playerLine: "Who am I going to run into heading east toward Starfall Harbor?",
            npcReaction: "Garrick's salvaging casks at Tidepool Cove, Reed, Callum & Pip are restocking the Grove, Taggart & Bramwell are digging out the Quarry, Talia's guarding the Ruins, and Voss has trouble at Harbor!"
          }
        ]
      }
    ]
  },

  npc_tut_captain: {
    afterIntroGreeting: "Feet planted and chin up, {playerName}. Those supply casks down in Tidepool Cove aren't going to haul themselves.",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "So you're the castaway Lyra pulled off the shingle! I'm Captain Garrick. Your ferry's supply casks washed into Tidepool Cove, and reef slimes and sand crabs are swarming the wreckage!",
        replies: [
          {
            id: 'garrick_intro_fight',
            topic: 'fight',
            label: "I want to help clear the cove—show me how to fight with this.",
            playerLine: "If the Dawnrunner's supplies are down there, I'll help push those critters back—just show me how to fight first.",
            npcReaction: "THAT'S the spine I like! I won't send you into snapping claws without checking your footwork first. Run my yard drills so you can Step past a lunge, then we'll clear the cove."
          },
          {
            id: 'garrick_intro_stats',
            topic: 'stronger',
            label: "Dry clothes helped—I feel a lot steadier than on the beach.",
            playerLine: "Warming up by Lyra's watchhouse brought the feeling back into my hands—I feel sharper already.",
            npcReaction: "Nothing wakes a fighter's instincts faster than a reef wreck! Put that fresh Level 2 grit into your Abilities and Stats before we step onto the sand—brains win twice as many scraps."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Never plant your boots inside a red warning ring, {playerName}! Even King Pinch over at the harbor telegraphs his claw slam—Step clean out and punish him while he's off balance.",
        replies: [
          {
            id: 'garrick_chat_aim',
            label: 'Any trick to tagging those skittering Sand Crabs?',
            playerLine: "Those Tidepool crabs scuttle sideways fast—how do I keep from whiffing aimed skills?",
            npcReaction: "Tap for a quick snap-shot when they're breathing down your neck, or hold and lead a half-pace ahead of their sideways scuttle."
          }
        ]
      }
    ]
  },

  npc_tut_angler: {
    afterIntroGreeting: "Bad knee's still barking from that gale, {playerName}, and the silver perch are right off the planks. Ready to cast?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Easy on the wet boards, {playerName}—I'm Old Reed. Twisted my knee hauling creels out of that surge, and with Voss's crew stranded ashore, Pip's kitchen is out of fresh perch!",
        replies: [
          {
            id: 'reed_intro_belt',
            topic: 'belt',
            label: "I can haul a catch—do I have to put my weapon away to fish?",
            playerLine: "Sorry about your knee, Reed—I'll pull the catch for Pip's kettle. Do I have to stow my weapon to use a net?",
            npcReaction: "Not a chance! Tap any tool in Bag (I) and hit To Tool Belt—your 8-slot Belt (Character → Belt) holds 5 Fishing tools plus Axe, Pickaxe & Shears, so your weapon stays ready!"
          },
          {
            id: 'reed_intro_fish',
            topic: 'fish',
            label: "I saw silver flashes moving around the pond—do the shoals shift?",
            playerLine: "The pond looks lively after the rain—do the silver perch stay by one piling or roam around?",
            npcReaction: "Sharp eyes! Shoals drift along the lily banks after a few hauls, and green hands lose a snag or two. Follow the ripples—every Fishing level makes your hauls cleaner."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Once you reach Mirrorlake Shores on the mainland, look up Old Barnaby, {playerName}—he builds Ash Rods, Fly Rods, and deep-water Harpoons for fish twice the size of our perch.",
        replies: [
          {
            id: 'reed_chat_pouch',
            label: "Where do wet fish go so they don't soak my Backpack?",
            playerLine: "Wait—if I haul a bunch of perch, do they fill up all my regular Backpack slots?",
            npcReaction: "Never! Your Angler's Creel inside Bag (I) → Pouches keeps every raw catch packed cool and separate, and Pip's kitchen pulls straight from your Pouches when you cook."
          }
        ]
      }
    ]
  },

  npc_tut_woodsman: {
    afterIntroGreeting: "Still clearing windfall off my crushed shed roof, {playerName}. Got a strong swing for dry oak?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Watch the mud by that fallen bough, {playerName}! I'm Forester Callum. The squall dropped an oak limb right through my woodshed—Pip's coals will go cold unless we split fresh timber fast.",
        replies: [
          {
            id: 'callum_intro_wood',
            topic: 'wood',
            label: "Do I need to fell a whole oak just to get firewood?",
            playerLine: "Rough storm for your shed, Callum—how fast can we split dry logs out of these oaks?",
            npcReaction: "Not at all! Each solid swing splits a clean Oak Log right off the grain before the tree topples, so you can haul plenty for Pip's hearth in one steady rhythm."
          },
          {
            id: 'callum_intro_pouch',
            topic: 'pouch',
            label: "If I carry fish and oak logs, won't my Backpack jam up?",
            playerLine: "I'm already hauling Reed's perch—won't oak logs eat up every slot in my Backpack?",
            npcReaction: "That's what Resource Pouches are for! Open Bag (I) → Pouches—raw fish, timber, and ore pack neatly inside, leaving all 32 Backpack slots wide open for gear and cooked meals."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "When you reach Whisperwood over on the mainland, {playerName}, tell Forester Rowan his cousin Callum says hi—Birch, Willow, and towering Elderwoods wait out along his timber trail.",
        replies: [
          {
            id: 'callum_chat_handles',
            label: "Besides Pip's hearth, who else on the island needs oak?",
            playerLine: "Does Bramwell up at the quarry forge use this oak timber too?",
            npcReaction: "Every single day! Pip needs dry oak to roast fish, and Bramwell carves straight-grain oak into sword hilts, shortbows, and wizard staves."
          }
        ]
      }
    ]
  },

  npc_tut_pip: {
    afterIntroGreeting: "Skillet's wiped clean and the coals are nearly out, {playerName}—please tell me you brought fish and dry oak!",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Thank the stars—dry boots! I'm Pip. Between the wreck and Voss's stranded crew, my pantry is bare and Callum's woodshed collapsed. Without hot perch soon, the harbor's going to mutiny!",
        replies: [
          {
            id: 'pip_intro_food',
            topic: 'food',
            label: "Is cooked food really what keeps adventurers alive in combat?",
            playerLine: "Smells like you know your way around a brick hearth, Pip—does cooked food actually heal better than potions?",
            npcReaction: "You bet! Hot cooked food is your HP lifeline—bind Grilled Silver Perch to Food Quickslot (Q) for one-tap healing, and save alchemy flasks for Mana (E) and battle buffs!"
          },
          {
            id: 'pip_intro_hearth',
            topic: 'hearth',
            label: "Can I roast a whole stack of perch at once on your hearth?",
            playerLine: "If I bring a creel full of silver perch, do I have to cook them one click at a time?",
            npcReaction: "Not on my hearth! Pick Cook 1, ×5, or All at my Hearthside Kitchen to roast a whole batch—if you step away mid-batch, every leftover fish stays safe in your pouch!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Never pick a fight on an empty stomach, {playerName}—keep Food on Q for HP while Mystic Talia's brews handle Mana (E) and battle buffs!",
        replies: [
          {
            id: 'pip_chat_kitchen',
            label: "Do tougher mainland fish ever burn if I cook them too early?",
            playerLine: "My perch roasted clean here—can food scorch on mainland campfires later?",
            npcReaction: "Aye, bigger trout and wild boar haunches can char when your Cooking is green, but every level cuts your burn risk until you turn out golden feasts every single time!"
          }
        ]
      }
    ]
  },

  npc_tut_miner: {
    afterIntroGreeting: "Still wedging a splinted pin into this busted ore-cart axle, {playerName}. That fresh copper vein is wide open if you're game!",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Mind the scree, {playerName}! I'm Prospector Taggart. The storm snapped my cart axle, YET look behind me—it cracked open the richest vein of Starfall Copper in ten winters!",
        replies: [
          {
            id: 'taggart_intro_ore',
            topic: 'ore',
            label: "Is that vein rich enough to forge a real Bronze weapon?",
            playerLine: "That copper's practically glowing in the cliff face—how much does Bramwell need for a real weapon?",
            npcReaction: "Six clean chunks will do it! Two chunks smelt into a gleaming Bronze Bar, and two bars plus seasoned oak give Bramwell everything to forge a real weapon and retire that stick."
          },
          {
            id: 'taggart_intro_pick',
            topic: 'pick',
            label: "Does a Mining Pickaxe clip right onto my Tool Belt too?",
            playerLine: "If I borrow your spare pick while you fix the cart, does it slot into my Tool Belt like Reed's net?",
            npcReaction: "Snaps straight into the Pickaxe slot! Once you reach Ironpeak Quarry on the mainland, Master Miner Torin outfits you with permanent Bronze, Iron, and Mithril picks too."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Hear that bright ring when iron hits copper, {playerName}? Keep that ear sharp—Ironpeak Quarry across the strait holds Iron, Mithril, and Starlight veins once your Mining climbs.",
        replies: [
          {
            id: 'taggart_chat_ridge',
            label: "Bramwell's forge terrace is just east along the bluff?",
            playerLine: "Once I chip the copper free, I just carry it east along this quarry shelf?",
            npcReaction: "Straight east along the ridge! You'll smell coal smoke and hear young Bramwell singing over his bellows before you round the corner."
          }
        ]
      }
    ]
  },

  npc_tut_smith: {
    afterIntroGreeting: "Furnace is roaring hot and both workshop benches are cleared, {playerName}—tell me Taggart's new vein panned out!",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "CLANG! I'm Bramwell, Master Orin's apprentice! Around my furnace sit two stations: an Anvil for bronze blades and a Fletching & Woodcraft Bench for oak shortbows, arrows, and runed staves!",
        replies: [
          {
            id: 'bramwell_intro_smith',
            topic: 'weapon',
            label: "How do your two benches work—and which one makes my weapon?",
            playerLine: "A forge anvil and a fletching bench right up here! Which station builds a weapon for a {classTitle}, and what does the other do?",
            npcReaction: "Smelt 2 Bronze Bars first! Knights forge the Bronze Shortsword at the Anvil, while Bowmen string the Cured Oak Shortbow and Wizards shape the Runed Oak Staff at the Fletching & Woodcraft Bench!"
          },
          {
            id: 'bramwell_intro_rocks',
            topic: 'armor',
            label: "Will my class ever need other crafting skills on the mainland?",
            playerLine: "Once I build my main weapon, do Knights, Bowmen, and Wizards still use the other crafting stations on the mainland?",
            npcReaction: "Every adventurer does! Smithing forges tools, trim & heavy armor, Fletching shapes cross-class shafts, staves, and arrows—and on Valenhold mainland, Clerk Pippa unlocks Crafting for stat rings and necklaces!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Strange thing during that squall, {playerName}—Mystic Talia's lanterns over in Ruin Glade flared violet and nearly went dark. Glad you'll be carrying a real crafted weapon when you check on her.",
        replies: [
          {
            id: 'bramwell_chat_orin',
            label: "I'll tell Master Orin you're ready for your journeyman's stamp.",
            playerLine: "When Voss sails me to Valenhold, I'll show Master Orin what we forged and shaped up at your camp.",
            npcReaction: "Hah—wait till he sees the balance on it! Tell him I haven't cracked his spare anvil or splintered his fletching vice once!"
          }
        ]
      }
    ]
  },

  npc_tut_mystic: {
    afterIntroGreeting: "The ward-stones are still trembling and those beetles are creeping closer to the northern ward-stones, {playerName}—please tell me you have a moment!",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warn',
        text: "Thank the tides—someone with proper gear! I'm Mystic Talia. A violet bolt cracked our northern ward-stones before dawn, driving armored beetles and ward-draining wisps straight toward Starfall Harbor!",
        replies: [
          {
            id: 'talia_intro_ruins',
            topic: 'ruins',
            label: "What's stirring up by the northern arches?",
            playerLine: "I can hear stone humming and chittering north of your sanctuary—what broke loose?",
            npcReaction: "Armored Starfall Beetles poured out of the root-tunnels while rogue Moss Wisps leaked from the cracked stones and started shrouding Starfall Harbor in thick fog!"
          },
          {
            id: 'talia_intro_mainland',
            topic: 'mainland',
            label: 'Where do adventurers learn to brew elixirs & enchant gear?',
            playerLine: "Will I be able to brew my own elixirs and enchant gear once I cross to the mainland?",
            npcReaction: "Yes! On Valenhold's mainland, Herbalist Maren unlocks Herblore, Archmage Selene unlocks Enchanting, and Clerk Pippa unlocks Crafting—for now, take my spare Sapphire Potions and Elixir of Might!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Keep Pip's hot food on Q for HP, Sapphire Potions on E for Mana, and drink Elixirs from your Bag before tough fights, {playerName}—and unlock Herblore & Enchanting in Valenhold when you land!",
        replies: [
          {
            id: 'talia_chat_runes',
            label: "That violet lightning—was it really just a sea storm?",
            playerLine: "You looked uneasy checking those cracked stones earlier, Talia. Was that really ordinary lightning?",
            npcReaction: "No ordinary squall leaves ward-stones cold as grave-ash, {playerName}. That chill blew in from across the strait—ask around Valenhold once you land, whenever you feel ready."
          }
        ]
      }
    ]
  },

  npc_tut_harbormaster: {
    afterIntroGreeting: "Reef fog finally lifted and the east wind's singing, {playerName}—check the Harbor Task Board, visit Maren's Shop, and pry my sextant back from King Pinch!",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "AHOY, {playerName}! I'm Harbormaster Voss! Before we sail for Valenhold, try the Harbor Task Board, visit Maren's Shop, and clear King Pinch out of Pinch Cove!",
        replies: [
          {
            id: 'voss_intro_sail',
            topic: 'sail',
            label: "How does the Harbor Task Board work—and what's holding up the sail?",
            playerLine: "I noticed the wooden Task Board right beside your pier! How do boards work, and what's pinning the sloop?",
            npcReaction: "Town Task Boards post paid Local Requests & Dailies—grab one to track on your HUD, finish it, and turn in right here for XP & Gold! And King Pinch ran off with my brass storm-sextant!"
          },
          {
            id: 'voss_intro_boss',
            topic: 'pinch',
            label: "How mean is this King Pinch crab?",
            playerLine: "Snapped mooring lines and stole a brass sextant? Sounds serious—what should I watch for?",
            npcReaction: "Mean enough to splinter oak! When he paints a red Tidal Claw Slam ring, step clean out! Keep Perch on Q, Sapphire Potions on E, and your handcrafted weapon will pry my sextant free."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Catch your breath on the pier anytime, {playerName}—my bandages are free, and once your charter's stamped that sloop sails for Valenhold on your word.",
        replies: [
          {
            id: 'voss_chat_tools',
            label: "What happens once we land at Mirrorlake Harbor Pier?",
            playerLine: "Do I keep all my gear when we sail, and where should I go once we dock at Mirrorlake Harbor Pier?",
            npcReaction: "All your gear, potions, and coin sail with you—we only rack the loaned island tools! From Mirrorlake Harbor Pier it's an easy walk up the road to Valenhold Haven—check the Town Board, browse quests, or roam free!"
          }
        ]
      }
    ]
  },

  npc_tut_merchant: {
    afterIntroGreeting: "Shelves are stocked and the scales are balanced, {playerName}! Anything to sell or buy before you march up to Pinch Cove?",
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Step right up, {playerName}—still sorting half the Dawnrunner's dry goods! I'm Shopkeeper Maren. I keep Harbor Town Square stocked for travelers and buy salvaged loot for honest gold.",
        replies: [
          {
            id: 'maren_intro_sell',
            topic: 'sell',
            label: "Wait—can I only sell unwanted loot at town shops like yours?",
            playerLine: "I noticed I can't vendor items out on the trail—do I always need to visit a town shop?",
            npcReaction: "Right! Real coin changes hands at Town Shops like mine or Valenhold's Grand Exchange. Use my Sell tab for spare loot or Resource Pouches, and Lock favorites so Sell All never touches them."
          },
          {
            id: 'maren_intro_shop',
            topic: 'shop',
            label: "What kinds of supplies should an adventurer stock up on before sailing?",
            playerLine: "Besides selling extra loot, what do you keep on the shelves for folks heading into Valenhold?",
            npcReaction: "Town Return Scrolls for quick warps home, Starlight Stones for Master Orin's forge, emergency flasks, and sturdy boots! Plus, my Buyback tab refunds any accidental sale at exact price."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Once Voss drops you at Valenhold's docks, look up Quartermaster Bram at his shop—he runs the biggest supply counter in the Heartland, and Clerk Aurelia runs the Grand Exchange!",
        replies: [
          {
            id: 'maren_chat_buyback',
            label: "What if I accidentally sell a piece of gear I meant to keep?",
            playerLine: "If my finger slips in the Sell tab, is that item gone forever?",
            npcReaction: "Never! Just tap the Buyback tab right inside any shop—your last 10 sold items wait right there for the exact coin you received, and locking favorites in your Bag keeps them safe from Sell All!"
          }
        ]
      }
    ]
  },

  npc_dren: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warn',
        text: "Steady boots, {playerName}! You're past Briarwood now—welcome to Goblin Outpost. I'm Scout Captain Dren, holding the northern watchpost while these cutthroats swarm the palisades.",
        replies: [
          {
            id: 'dren_intro_scout',
            label: "What's beyond this stockade?",
            playerLine: "Good to meet you, Captain Dren. What lies down that western passage?",
            npcReaction: "The Sunken Catacombs—miles of flooded crypt corridors packed with Skeleton Swordsmen and Bone Archers. Stock up on potions and check our Outpost Bounty Board before descending!",
            npcFollowUp: "Once you've cleared the Catacombs and conquered the Abyssal Archlich, an Archlich Phylactery Core can forge fearsome Lv.36 Masterworks back at Orin's Grand Smithy."
          },
          {
            id: 'dren_intro_ready',
            label: 'Point me at the raiders—I can handle them.',
            playerLine: "Sounds like my kind of frontier. Where do you need a {classTitle} most?",
            npcReaction: "Hah—that's the Heartland spirit! Thin out the Goblin Cutthroats around the campfire, then take a warrant off the Outpost Bounty Board right beside me.",
            npcFollowUp: "Keep an eye on the timber groves too—Elderwood logs along the stockade rim fetch top gold and forge strong Era 2 bows and staves."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Our scouts keep spotting pale lantern-light drifting out of Sunken Catacombs after midnight, {playerName}. You've got guts patrolling this stretch.",
        replies: [
          {
            id: 'dren_chat_cores',
            label: 'Tell me about the Archlich Phylactery Core.',
            playerLine: "What makes the Archlich Phylactery Core so prized by Valenhold smiths?",
            npcReaction: "It channels cold crypt-fire straight through Mithril steel. Bring one plus Mithril bars and Elderwood logs to Orin's Grand Smithy at Smithing Lv.34 for a true Era 2 Masterwork!"
          },
          {
            id: 'dren_chat_route',
            label: 'Where does the Catacombs tunnel come out?',
            playerLine: "If I fight all the way west through Sunken Catacombs, where do I emerge?",
            npcReaction: "Straight into Ashen Ruins, where Vanguard Marshal Kaelen holds the Era 3 warfront against the Orcs and the Emberforged Titan."
          }
        ]
      }
    ]
  },

  npc_kaelen: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "At last—fresh steel on the Ashen line! I'm Vanguard Marshal Kaelen. Whether you marched south from Valenhold or fought through the Sunken Catacombs, welcome to Ashen Ruins, {playerName}.",
        replies: [
          {
            id: 'kaelen_intro_warfront',
            label: "What's the situation in Ashen Ruins?",
            playerLine: "Reporting in, Marshal Kaelen. How bad is the push from Ashen Citadel?",
            npcReaction: "Orc Marauders and Ember Imps hold the central square, while Crypt Dreadblades and Ashen Golems lock down Ashen Citadel to the south—sealing off the eastern road to Sunscorched Dunes.",
            npcFollowUp: "Once you're Level 42+, speak to me to spearhead 'March of the Ashen Vanguard'—and check our Shattered Citadel Warboard for daily warfront bounties."
          },
          {
            id: 'kaelen_intro_titan',
            label: 'I heard an Emberforged Titan stalks these ruins.',
            playerLine: "Rumors in Valenhold say a molten colossus rises here—is that true?",
            npcReaction: "Every word of it, {playerName}. When the Emberforged Titan wakes, rally the realm! Its Titan Core—and rare shards from Citadel elites—forge Lv.56 Ashen Sovereign Masterworks at Orin's Foundry.",
            npcFollowUp: "Grab Mithril ore along the southern rubble and Emberroot herbs for potions before crossing into the Citadel."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Keep your armor polished and your potions topped up, {playerName}. Ashen Citadel hits harder than anything in the Heartland.",
        replies: [
          {
            id: 'kaelen_chat_dunes',
            label: "What's waiting past Ashen Citadel?",
            playerLine: "Once I push through Ashen Citadel's eastern gate, what's on the other side?",
            npcReaction: "The Sunscorched Dunes—Nomad Sage Zahra's Mirage Oasis! Complete our vanguard push and Lyra in Valenhold will point you straight to her desert expedition."
          },
          {
            id: 'kaelen_chat_gear',
            label: 'Any tips for gearing up in Era 3?',
            playerLine: "How should a {classTitle} prepare for Level 50–60 enemies here?",
            npcReaction: "Claim your 2nd Job at Level 30, complete the Ashen Ruins & Citadel Diary for +10% Boss Drop Luck, and forge an Ashen Sovereign weapon once you secure an Emberforged Titan Core!"
          }
        ]
      }
    ]
  },

  npc_ash_watcher: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warn',
        text: "So another champion braves the basalt rim! I'm Ash-Watcher Ignis—chronicler of the Caldera Watch. Few heroes ever make it past Glacier Ridge to stand where you stand, {playerName}.",
        replies: [
          {
            id: 'ignis_intro_core',
            label: 'What lies inside the Caldera Core to the east?',
            playerLine: "I've crossed half of Lutik to get here. What's waiting inside Caldera Core?",
            npcReaction: "Obsidian veins, volcanic ley-lines, and Infernal Behemoths guarding the molten heart of the mountain. Even a seasoned {classTitle} should carry Supreme Potions and hearty Caldera Feasts before stepping east!",
            npcFollowUp: "Our Caldera Watch Board beside me posts daily volcanic contracts—and completing the Obsidian Caldera Diary unlocks the Mythic Magma Drake mount."
          },
          {
            id: 'ignis_intro_wyrm',
            label: 'Tell me about the Caldera World Boss.',
            playerLine: "Does the Caldera Wyrm still circle these lava flows?",
            npcReaction: "Aye—when the sky glows crimson above the rim, every guild in Valenhold rides here to face it. Keep your dodge ready when its meteor rings light up the stone!",
            npcFollowUp: "Fish the magma pools for Cinderfish and harvest Emberbloom nearby—those provisions keep even solo vanguard runs alive."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "The mountain hums louder every night, {playerName}. You've earned the respect of everyone on the Caldera Watch.",
        replies: [
          {
            id: 'ignis_chat_endgame',
            label: 'How do I unlock the Mythic Magma Drake?',
            playerLine: "What does it take to earn the Mythic Magma Drake mount here?",
            npcReaction: "Complete all three milestones in the Obsidian Caldera Achievement Diary—reach Level 125 with your 2nd Job, slay 15 Caldera foes, and unlock 20 Collection Log entries!"
          },
          {
            id: 'ignis_chat_craft',
            label: 'What resources are unique to the Caldera?',
            playerLine: "Are there rare gathering materials I should watch out for on the rim and Core?",
            npcReaction: "Magma Ore and Emberbloom line the outer rim, while pure Obsidian Ore and Caldera Essence wait inside Caldera Core. Every bit feeds top-tier endgame gear and runes."
          }
        ]
      }
    ]
  },

  npc_baker_hilda: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Welcome in out of the breeze, {playerName}! I'm Baker Hilda—this brick hearth keeps half of Valenhold fed with sourdough, meat pies, and hearth-baked fish before the East Gate watch changes.",
        replies: [
          {
            id: 'hilda_intro_ovens',
            label: 'Smells incredible in here! Can I use your hearth ovens?',
            playerLine: "This place smells amazing, Hilda! Mind if travelers cook by your hearth?",
            npcReaction: "Any honest adventurer is welcome at my Tier-2 Bakery Oven! Warm bricks cook truer than an open campfire—and if you help me sort out a missing ledger, I'll even gift you my lucky hearth mitts."
          },
          {
            id: 'hilda_intro_flour',
            label: 'Where does Valenhold get all its flour?',
            playerLine: "That's a lot of loaves—where do you haul all your grain from?",
            npcReaction: "Straight from the Old Millhouse out in Whispering Meadows! Miller Tobias grinds the finest golden wheat in the valley, though someone's been rummaging around his sacks lately..."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Good to see you back by the hearth, {playerName}! Nothing beats a crusty loaf after a long road run.",
        replies: [
          {
            id: 'hilda_chat_burn',
            label: 'Any tips for keeping fish from burning on the fire?',
            playerLine: "How do I stop scorching good catches when I'm cooking?",
            npcReaction: "Steady hands, higher Cooking skill, and thick hearth mitts! Pull your pan the instant the scales curl golden—never wander off with your mind on slimes."
          }
        ]
      }
    ]
  },

  npc_goblin_snag: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warn',
        text: "Eep! Don't swing that shiny blade, tall-folk! Name's Snag—just a peaceful flour-sniffer who got separated from the loud cave goblins. Honest!",
        replies: [
          {
            id: 'snag_intro_mill',
            label: 'Why are you lurking right beside the Old Millhouse?',
            playerLine: "A goblin skulking behind Valenhold's grain mill? That's awfully convenient, Snag.",
            npcReaction: "Warm bread smells drift all the way across the meadow! Snag hates fighting wolves—much better to trade secrets for grilled river perch!"
          },
          {
            id: 'snag_intro_peace',
            label: "Relax—I'm not here to fight if you behave yourself.",
            playerLine: "Easy there, Snag—I won't draw steel unless you're stealing from Valenhold.",
            npcReaction: "Hehehe! Smart {classTitle}! Snag's strictly a nibbler, not a biter—bring crispy fish next time and maybe Snag shares shiny meadow tips!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Psst, {playerName}! Got any spare grilled perch in that pouch? Snag promises no more sneaking into town bakeries!",
        replies: [
          {
            id: 'snag_chat_stay',
            label: 'Keep your hands off Valenhold’s flour sacks.',
            playerLine: "Behave yourself out here, Snag, or the Valenhold Watch will come knocking.",
            npcReaction: "Hehehe! Cross Snag's pointy ears—strictly honest foraging from now on!"
          }
        ]
      }
    ]
  },

  npc_herbalist_maren: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Peace to your steps, {playerName}. I'm Herbalist Maren—I tend the drying racks and consecrated mortars here inside Valenhold's Sanctuary Apothecary while Sister Elara greets travelers at the square.",
        replies: [
          {
            id: 'maren_intro_potions',
            label: 'What remedies do you brew in this apothecary?',
            playerLine: "Look at all these herb shelves—what kind of draughts do you mix in here?",
            npcReaction: "Everything from Sunleaf restorative salves and mana tonics to silver-ward oils! Feel free to brew at our Apothecary Cauldron anytime your pouch is full of fresh valley herbs."
          },
          {
            id: 'maren_intro_briar',
            label: 'You look worried—something stirring out east?',
            playerLine: "You've got a frown on your brow, Maren. Trouble out in the woods?",
            npcReaction: "A cold violet fog has crept over the Ruined Chapel in Briarwood Thicket. Once you reach Level 5, speak with me—we'll need Sunleaf Oil and Orin's silverwork to quiet whatever woke there."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "The apothecary smells of crushed Sunleaf and thyme today, {playerName}. Keep your vials stocked before heading into Briarwood!",
        replies: [
          {
            id: 'maren_chat_herbs',
            label: 'Where do Sunleaf Herbs grow best?',
            playerLine: "Where should I look if I need fresh Sunleaf Herbs?",
            npcReaction: "Right along sunny meadow banks and the stream edges in Whispering Meadows and Mirrorlake—their bright gold tips stand out clearly in the grass."
          }
        ]
      }
    ]
  },

  npc_shop_pippa: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Step right up, {playerName}! I'm Clerk Pippa—I keep the indoor counter stocked while Bram shouts deals out on Market Square. Potions, travel supplies, and quick gold for your spare loot—all right here out of the rain!",
        replies: [
          {
            id: 'pippa_intro_stock',
            label: 'Good to know there’s a warm indoor shop counter!',
            playerLine: "Nice shelves in here, Pippa! So I can buy supplies and sell spare drops right across your counter?",
            npcReaction: "Every coin weighs the same indoors or out—and my shelves never blow away in a gale! Tap me anytime you want to open the General Store."
          },
          {
            id: 'pippa_intro_ge',
            label: 'Should I sell spare gear here or on the Grand Exchange?',
            playerLine: "When I craft extra swords or armor, is it better to sell here or list on the Grand Exchange?",
            npcReaction: "Common loot and quick travel supplies? Right here with me or Bram! Rare drops and bulk crafted mats? Clerk Aurelia's Grand Exchange across the square can fetch even higher bids from other heroes!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Inventory tallies are neat as pins today, {playerName}! Need fresh potions or looking to clear bag space?",
        replies: [
          {
            id: 'pippa_chat_sell',
            label: 'Just browsing the shelves—thanks, Pippa!',
            playerLine: "Just admiring the tidy shelves—I'll bring my spare drops by soon.",
            npcReaction: "We'll keep the brass scales polished for you!"
          }
        ]
      }
    ]
  },

  npc_tavern_chef_garrick: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Hah! Pull up a stool, {playerName}! I'm Chef Aldric—master of the Adventurers' Hall hearth. Half the stories in Heartland start over a hot bowl of boar stew right at these banquet tables.",
        replies: [
          {
            id: 'garrick_intro_kitchen',
            label: 'Can adventurers cook their own catches in your hearth?',
            playerLine: "Mind if I roast my Mirrorlake fish or boar haunches on your tavern hearth?",
            npcReaction: "Help yourself! A roaring stone hearth beats a damp twig fire ten times out of ten—and if you're looking for work, check the Valenhold Task Board out in the plaza!"
          },
          {
            id: 'garrick_intro_tales',
            label: 'Any local rumors drifting across the tavern tables?',
            playerLine: "Tavern keepers always hear the news first—what's stirring around Valenhold?",
            npcReaction: "Baker Hilda's fuming over a missing grain ledger by the East Gate, and Archivist Aldous has been muttering about an old Founder's Cipher in the Library—worth a look if you like a proper mystery!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Stew's simmering and the benches are warm, {playerName}. Keep a stack of cooked food slotted before you march into Briarwood!",
        replies: [
          {
            id: 'garrick_chat_food',
            label: 'Any recipe tips for hardy dungeon rations?',
            playerLine: "What keeps a fighter on their feet longest in a boss fight?",
            npcReaction: "Roast Wild Boar Haunch and grilled Mirrorlake catches! Pair hearty food with Herbalist Maren's buff potions and you'll outlast anything in the woods."
          }
        ]
      }
    ]
  },

  // === Era 2: Frontier Bastion, Timberlands, Bonechill Barrows & Ironfang Fortress NPCs ===
  npc_frontier_banker: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Welcome to Frontier Bastion's Garrison Vault, {playerName}! I'm Vaultkeeper Holt. Every iron chest here links straight to Valenhold's Royal Bank ledger—deposit your Mithril, Boss Cores, and spare sets without marching back north!",
        replies: [
          {
            id: 'holt_intro_vault',
            label: 'Is my Valenhold bank shared right here?',
            playerLine: "Glad to meet you, Holt—does this vault connect directly to my Royal Bank stash?",
            npcReaction: "Every single slot, down to the last copper! Stash heavy Ironfang loot between runs so your bag stays light for Barrows and Fortress drops."
          },
          {
            id: 'holt_intro_fortress',
            label: "How's the garrison holding up out here?",
            playerLine: "Frontier Bastion looks sturdy—how close are Warlord Krag's raiders?",
            npcReaction: "Close enough that we bolt the doors at dusk! Speak with Marshal Vance right beside me if you want frontline work."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Your ledger is balanced and your chests are locked tight, {playerName}. Keep those Warlord Cores safe until Kora fires the Field Foundry!",
        replies: [
          {
            id: 'holt_chat_open',
            label: 'Thanks, Holt—back to the front!',
            playerLine: "Good knowing my loot is safe out on the frontier.",
            npcReaction: "Anytime, {classTitle}. Come back with full sacks!"
          }
        ]
      }
    ]
  },

  npc_marshal_vance: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "At ease, {playerName}—and welcome to Frontier Bastion! I'm Marshal Vance, commander of the Era 2 garrison. Between Warlord Krag's Ironfang Fortress to the southwest and the restless Bonechill Barrows, a seasoned {classTitle} is worth ten platoons.",
        replies: [
          {
            id: 'vance_intro_warfront',
            label: 'Give me the tactical picture across the Frontier.',
            playerLine: "What are the biggest threats pressing Frontier Bastion right now, Marshal?",
            npcReaction: "Ironfang logging gangs control the Timberlands south of here, Siegebreakers guard Ironfang Fortress to the southwest, and undead spill out of Bonechill Barrows and Sunken Catacombs."
          },
          {
            id: 'vance_intro_ready',
            label: "I'm ready to push Warlord Krag back.",
            playerLine: "Point me toward the hardest fight on this line, Marshal Vance.",
            npcReaction: "That's the spirit Valenhold needs! Check our Foundry and Mess Hall outside, rally Sergeant Torv for the Ironfang Warfront PQ, and take my garrison orders whenever you're ready."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Our watchtowers report heavy horn-blasts from Ironfang Fortress, {playerName}. Keep your blades keen and check Goblin Outpost's Bounty Board for daily warrants.",
        replies: [
          {
            id: 'vance_chat_boss',
            label: 'When does Warlord Krag appear?',
            playerLine: "Where should I watch for Warlord Krag, Ironfang Sovereign?",
            npcReaction: "Right in the central Siege Yard of Ironfang Fortress! When the realm-wide warning rings out, rally every hero you can—his Ironfang Core forges pinnacle Era 2 Masterworks."
          }
        ]
      }
    ]
  },

  npc_frontier_smith: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "*CLANG!* Mind the sparks, {playerName}! I'm Forgemaster Kora—Orin's top apprentice, sent south to run Frontier Bastion's Tier 3 Field Foundry. Smelt Mithril, forge Warlord or Phylactery Masterworks, or temper your gear up to +10 right here!",
        replies: [
          {
            id: 'kora_intro_tier3',
            label: 'Can this Field Foundry craft Boss-Core Masterworks?',
            playerLine: "Does your Field Foundry handle Tier 3 Mithril and Boss-Core Masterworks?",
            npcReaction: "You bet your boots! Bring a Warlord Ironfang Core or Archlich Phylactery Core plus Mithril Bars and Elderwood Logs, and we'll quench a Lv.36–38 Masterwork on the spot!"
          },
          {
            id: 'kora_intro_artisan',
            label: 'What about skilling gear for the Timberlands?',
            playerLine: "Any forge patterns suited for Era 2 miners and woodcutters?",
            npcReaction: "Aye—our Frontier Artisan 3-piece skilling set! Iron Bars, Willow Logs, and Timberwolf Pelts will speed up every swing of your pick and axe."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Bellows are roaring and the quench trough is cold, {playerName}. Bring me Mithril from Bonechill Barrows or Ironfang Fortress anytime!",
        replies: [
          {
            id: 'kora_chat_tips',
            label: 'Any tip for enhancing Era 2 gear?',
            playerLine: "When should I slot a Warding Charm at your anvil?",
            npcReaction: "Always pack a Warding Charm once you push past +5! And never sell a Warlord Ironfang Core—that's pure Era 2 Masterwork gold."
          }
        ]
      }
    ]
  },

  npc_frontier_merchant: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Step inside The Iron Mug, {playerName}! I'm Quartermaster Bren—I run Frontier Bastion's supply counter and our Tier 2 Mess Kitchen. Stock up on potions and arrows, or grill fresh Timberland fish over the brick oven beside me!",
        replies: [
          {
            id: 'bren_intro_shop',
            label: 'What supplies should I pack for the Barrows?',
            playerLine: "Good to meet you, Bren—what sells fastest to heroes heading into Bonechill Barrows?",
            npcReaction: "Purity Cleanse Draughts and hot cooked meals! Bonechill Wraiths chill you to the marrow, and Hex-Shamans love venom bolts."
          },
          {
            id: 'bren_intro_kitchen',
            label: 'Can I cook my own Timberlands catches here?',
            playerLine: "Mind if I use your Mess Hall brick kitchen after fishing the river?",
            npcReaction: "Fire it right up! A Tier 2 kitchen keeps your burns low and your cooking XP climbing."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Stew pot's bubbling and the shelves are stocked, {playerName}. Sell off your spare loot here so you can stay out on the frontier!",
        replies: [
          {
            id: 'bren_chat_river',
            label: 'Where is the best fishing spot nearby?',
            playerLine: "Where do your scouts pull the biggest fish out here?",
            npcReaction: "Head south into Ironfang Timberlands and follow the eastern river—great Fly Rod trout eddies up north and Spear rapid shoals further south!"
          }
        ]
      }
    ]
  },

  npc_frontier_healer: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Peace be with you, {playerName}. I'm Sister Lydia, keeper of Frontier Bastion's fountain shrine. Whenever hex-venom or barrow frost weighs on your shoulders, return here and I will restore your spirit.",
        replies: [
          {
            id: 'lydia_intro_heal',
            label: 'Thank you, Sister Lydia—the Frontier hits hard.',
            playerLine: "It's a relief having a healer right on the frontier line.",
            npcReaction: "Sister Elara taught me well back in Valenhold! Rest by this fountain as often as you need, and let me know if you can help cleanse the Hex-Totems in the Timberlands."
          },
          {
            id: 'lydia_intro_barrows',
            label: 'What is stirring inside Bonechill Barrows?',
            playerLine: "Can you sense what's waking the dead southwest of here?",
            npcReaction: "Dark necromancy leaking out of Sunken Catacombs. Gravewarden Orla holds the northern barrow cairns—she would gladly welcome a brave {classTitle}."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "May the Bastion waters mend every wound, {playerName}. Carry Emberroot salves before venturing deep into Bonechill Barrows.",
        replies: [
          {
            id: 'lydia_chat_blessing',
            label: 'Keep the shrine lit for us, Sister.',
            playerLine: "I'll check back in after my next patrol.",
            npcReaction: "Walk safely in the light, {playerName}."
          }
        ]
      }
    ]
  },

  npc_frontier_pq_guide: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Ha! Just the hero I was hoping to spot, {playerName}! I'm Sergeant Torv, Frontier Bastion's Party Quest steward. Ready to storm the 6-chamber Ironfang Warfront PQ—or challenge the Abyssal Archlich inside Sunken Sanctum?",
        replies: [
          {
            id: 'torv_intro_warfront',
            label: 'Tell me about the Ironfang Warfront PQ!',
            playerLine: "What awaits inside the 6 chambers of the Ironfang Warfront PQ?",
            npcReaction: "Breach the Outer Barricade, raid Munitions Crates, shatter Twin Shield Pylons to topple Siege-Captain Grak, silence 3 War-Beacons, vanquish Overlord Vragh, and raid a 45-second Spoils Vault!"
          },
          {
            id: 'torv_intro_solo',
            label: 'Can I run Ironfang Warfront solo or with friends?',
            playerLine: "Do I need a full 4-player squad to enter Ironfang Warfront?",
            npcReaction: "Solo or 1–4 players—monster health scales cleanly to your squad! Plus 3, 10, and 25 clears unlock exclusive Ironfang Eyewear visors!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Warfront portal's humming hot, {playerName}! Rack up 10 Ironfang Warfront clears and claim your Epic Warfront Tactician Visor!",
        replies: [
          {
            id: 'torv_chat_milestones',
            label: 'Are the 10-clear visors repeatable?',
            playerLine: "Can I earn another Warfront Tactician Visor every 10 clears?",
            npcReaction: "Every ten clears—10, 20, 30—just like Fractured Belfry! Perfect for scrolling a true masterpiece."
          }
        ]
      }
    ]
  },

  npc_frontier_archivist: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Ah, a field scholar with mud on their boots! Welcome, {playerName}—I'm Archivist Mira, cataloging Era 2's beasts, barrow runes, and Ironfang relics for Valenhold's Grand Library.",
        replies: [
          {
            id: 'mira_intro_bestiary',
            label: 'How many new foes roam the Frontier & Crypts?',
            playerLine: "What should I watch for in my Bestiary across Era 2?",
            npcReaction: "Over twenty distinct frontier and crypt threats—from Timberland Direwolves and Hex-Shamans to Bonechill Wraiths, Ossuary Reavers, and Warlord Krag himself!"
          },
          {
            id: 'mira_intro_choir',
            label: 'Are you researching the Sunken Catacombs?',
            playerLine: "Have your scrolls uncovered why the Catacombs and Barrows stirred?",
            npcReaction: "A necromantic sect called the Pale Choir broke the ancient crypt wards. Speak with me once you hit Lv.32+—I need help shutting down their ritual."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Keep filling your Bestiary entries, {playerName}! Reaching 25 and 100 kills on Era 2 monsters permanently boosts your gold and rare drop rates against them.",
        replies: [
          {
            id: 'mira_chat_reliquary',
            label: 'Any hidden vaults left in the Catacombs?',
            playerLine: "Did your old maps mention any secret chambers beneath Sunken Catacombs?",
            npcReaction: "Look along the north wall of Sunken Catacombs—the Sealed Bone Reliquary hides Ossuary Reavers and rich Rune Essence!"
          }
        ]
      }
    ]
  },

  npc_tracker_halen: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warn',
        text: "Easy on the dry twigs, {playerName}—you're in Ironfang Timberlands now. I'm Tracker Halen. Direwolf packs own the south clearing, Ironfang Sappers raid the eastern river, and a collapsed Mithril drift hides past the north bridge.",
        replies: [
          {
            id: 'halen_intro_wilds',
            label: 'What resources are worth gathering out here?',
            playerLine: "Good meeting you, Halen—what timber, ore, and fish can I gather in these woods?",
            npcReaction: "Birch, Willow, and Elderwood along the ridge, Iron and Mithril bluffs by the water, Emberroot herbs south, and Trout & Spear Rapid fishing right off the eastern river!"
          },
          {
            id: 'halen_intro_fortress',
            label: 'Where does the western logging road lead?',
            playerLine: "If I follow the west track straight out of these woods, where do I end up?",
            npcReaction: "Right against the eastern wall of Ironfang Fortress—Warlord Krag's stronghold. Suit up in Frontier Bastion north of here before knocking on their door!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Wind's blowing clean off the rapid river today, {playerName}. Keep an eye out for the Collapsed Ironfang Drift across the eastern bridge!",
        replies: [
          {
            id: 'halen_chat_mine',
            label: 'What lurks inside the Collapsed Ironfang Drift?',
            playerLine: "Is that hidden mine worth braving for a {classTitle}?",
            npcReaction: "Packed with Sappers, Siegebreakers, and venomous Deep-Drift Broodlings—plus fresh Iron and Mithril seams if you clear them out!"
          }
        ]
      }
    ]
  },

  npc_gravewarden_orla: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warn',
        text: "Keep your lantern raised, {playerName}. I'm Gravewarden Orla, holding watch over Bonechill Barrows. West lies the Sunken Catacombs, south stands Ironfang Fortress, and between them the restless dead refuse to sleep.",
        replies: [
          {
            id: 'orla_intro_weakness',
            label: 'What elements cut deepest against the Barrow dead?',
            playerLine: "Any tactical advice against Barrow Ghouls, Wraiths, and Gargoyles?",
            npcReaction: "Fire and Radiant strikes tear through Ghouls and Wraiths! Watch out for Catacomb Gargoyles diving from the mist—step clear of their ground rings before countering."
          },
          {
            id: 'orla_intro_paths',
            label: 'Does this road connect Goblin Outpost to Ironfang Fortress?',
            playerLine: "Can I reach both Sunken Catacombs and Ironfang Fortress from these barrows?",
            npcReaction: "Aye—north leads back to Goblin Outpost, west drops straight into Sunken Catacombs, and the south gate marches into Ironfang Fortress."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "The mist hangs heavy over the cairns, {playerName}. Mine the Barrow Mithril seams while the wraiths stay quiet!",
        replies: [
          {
            id: 'orla_chat_reliquary',
            label: 'Tell me about the Barrowbound armor set.',
            playerLine: "Where do heroes salvage Barrowbound Revenant pieces?",
            npcReaction: "Barrow Ghouls, Wraiths, Necromancers, and Gargoyles carry them—wearing the set turns critical blows into steady life leech!"
          }
        ]
      }
    ]
  },

  npc_siegebreaker_garrik: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Hah! Finally, backup who didn't turn pale at the gates! I'm Siege-Breaker Garrik, {playerName}. Beyond this rampart lies Ironfang Fortress—the apex stronghold of Era 2 and the stamping ground of Warlord Krag himself!",
        replies: [
          {
            id: 'garrik_intro_boss',
            label: 'How tough is Warlord Krag when he spawns?',
            playerLine: "What should I expect when Warlord Krag storms the Siege Yard?",
            npcReaction: "A Lv.36 World Boss juggernaut! Dodge his radial dagger volleys, interrupt Ironfang Sovereign Quake, and claim his guaranteed Warlord Ironfang Core for Lv.36–38 Masterworks!"
          },
          {
            id: 'garrik_intro_elites',
            label: 'Who holds the courtyard between boss spawns?',
            playerLine: "What garrison holds Ironfang Fortress around the clock?",
            npcReaction: "Ironfang Siegebreakers, armored Warhounds, Crypt Legionnaires, and Lv.39 Ossuary Reavers! Rest at my Vanguard Campfire here whenever you need hot food."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Keep your shield high and your potions close, {playerName}! Every elite you drop in this yard weakens Warlord Krag's grip on the Frontier.",
        replies: [
          {
            id: 'garrik_chat_forge',
            label: 'Where can I spend Warlord Ironfang Cores?',
            playerLine: "Once I claim a Warlord Ironfang Core, who can forge it?",
            npcReaction: "Take it straight to Forgemaster Kora at Frontier Bastion's Field Foundry—or Orin in Valenhold—to smith Lv.36 Warlord weapons and Lv.38 Ironfang Warplate!"
          }
        ]
      }
    ]
  },

  npc_vesper_cartographer: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Ah—mind the parchment edges, {playerName}! Vesper, traveling cartographer. That violet squall off Starfall Isle must have shaken half the sea-charts loose. Curious how the old bells and chapels hum whenever a storm rolls in, isn't it?",
        replies: [
          {
            id: 'vesper_intro_charts',
            label: 'What old maps are you studying in Valenhold?',
            playerLine: "What brings a cartographer all the way to Valenhold's Grand Library?",
            npcReaction: "First Guild survey scrolls! Centuries ago, smiths, anglers, and mages anchored this whole continent with seven great tuning-pins. Most folk treat Mirrorlake's Fog-Bell or the Fractured Belfry as cozy heirlooms now… though heirlooms remember more than people think."
          },
          {
            id: 'vesper_intro_storm',
            label: 'You know about the violet squall off Starfall Isle?',
            playerLine: "Wait—how did you know the squall that wrecked the Dawnrunner was violet?",
            npcReaction: "Haha, every dockhand at Mirrorlake talks when the mist turns lilac! If you ever wander east toward Briarwood's old chapel, do tell me whether the stone wards still chime at dusk."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "Take your time among the stacks, {playerName}. Every valley road, every cracked bell, and every buried crypt seal is just a stitch on a much older map.",
        replies: [
          {
            id: 'vesper_chat_belfry',
            label: 'What do you know about the Fractured Belfry?',
            playerLine: "Have your First Guild charts mentioned the Fractured Belfry clocktower?",
            npcReaction: "Oh, the Heartland Anchor-Chime! Built to keep the whole valley's ley-lines ticking in harmony. Of course, harmony is only pleasant if you like living inside someone else's clockwork…"
          },
          {
            id: 'vesper_chat_south',
            label: 'Planning any surveys beyond the Heartland?',
            playerLine: "Where will your mapping expeditions take you next?",
            npcReaction: "South, eventually—past Briarwood toward the Frontier crypts and old Ashen foundries. Some doors have been bolted shut far too long."
          }
        ]
      }
    ]
  },

  // === Era 3: Ashen Borderlands Living NPCs ===
  npc_vanguard_healer: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Step beneath the canvas canopy, {playerName}! I'm Vanguard Healer Tessa. Cinder-ash eats right through iron mail if you stay out on the viaduct too long—rest here whenever you need full restoration.",
        replies: [
          {
            id: 'tessa_intro_triage',
            label: 'How are the Ashwatch wounded holding up?',
            playerLine: "How are Marshal Kaelen's scouts faring against the Choir's fire?",
            npcReaction: "Holding fast! Every Thermal Ward Flask our herbalists brew at the Field Cauldron cuts burn recovery time in half."
          },
          {
            id: 'tessa_intro_cauldron',
            label: 'Can I use the Ashwatch Field Cauldron?',
            playerLine: "Is the camp cauldron open to adventurers brewing Era 3 flasks?",
            npcReaction: "Always! Gather Emberroot from Cinder Flats or Foundry Viaduct and brew right here in the plaza whenever you like."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Breathe slow, {playerName}—cool ash-salve and clean spring water will mend even Ignis Sovereign scorches.",
        replies: [
          {
            id: 'tessa_chat_raid',
            label: 'Any healing tips for the 8-Player Ashen Citadel Raid?',
            playerLine: "What should a raid party pack before stepping into the Ashen Citadel Raid?",
            npcReaction: "Bring Ashwatch Thermal Ward Flasks and Sovereign Raid Feasts—Ignis Sovereign Malakor's Phase 2 surges hit the whole chamber at once!"
          },
          {
            id: 'tessa_chat_herbs',
            label: 'Where does fresh Emberroot grow thickest?',
            playerLine: "Where can I forage the best Emberroot in the Ashen Borderlands?",
            npcReaction: "Around the mineral springs in Cinder Flats and along the terraced cliffs of Foundry Viaduct."
          }
        ]
      }
    ]
  },

  npc_raid_herald_valen: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Hail, {playerName}! Raid Herald Valen of the Ashwatch Vanguard. You're looking at the staging square for Lutik's first 8-Player Multi-Party Guild Raid—the Ashen Citadel Raid!",
        replies: [
          {
            id: 'valen_intro_8p',
            label: 'How does an 8-Player Guild Raid work?',
            playerLine: "Wait—we can actually rally up to 8 guildmates into the Ashen Citadel Raid?",
            npcReaction: "Aye! Step up with your Party and online Guildmates in the same zone—up to 8 heroes march together through 6 chambers to face Crucible Warden Kael-Vorn and Ignis-Forged Sovereign Malakor!"
          },
          {
            id: 'valen_intro_weekly',
            label: 'What does the Weekly Raid Lockout Bonus award?',
            playerLine: "What's the special reward for clearing the Ashen Citadel Raid each week?",
            npcReaction: "Your first clear every 7 days guarantees a Heart of the Ignis Sovereign Raid Core plus bonus Raid Tokens—and you can still run practice clears anytime afterward!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "War-horns are tuned and obsidian gate keys are ready, {playerName}. Tell me when your guild wants to storm Malakor's crucible!",
        replies: [
          {
            id: 'valen_chat_solo',
            label: 'Can smaller parties or solo heroes enter too?',
            playerLine: "Do I have to bring all 8 players, or can a smaller squad challenge the raid?",
            npcReaction: "Any squad from 1 to 8 heroes can launch the raid! A full guild roster tears through the Twin Crucible Pylons fastest, though bold solo veterans are welcome to test their steel."
          },
          {
            id: 'valen_chat_craft',
            label: 'Who forges the Heart of the Ignis Sovereign?',
            playerLine: "Once I loot a Heart of the Ignis Sovereign, where do I turn it into gear?",
            npcReaction: "Bring it straight inside to Forgemaster Brek at the Vanguard Crucible Foundry for Lv.58 Sovereign Weapons and Emberforged Sovereign Warplate!"
          }
        ]
      }
    ]
  },

  npc_vanguard_scout_torva: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Eyes sharp, {playerName}! Scout Torva—I chart every Choir patrol from Ashen Ruins to the Citadel's shadow, and I run the Ashwatch Rampart Wayfaring Circuit overhead.",
        replies: [
          {
            id: 'torva_intro_lairs',
            label: 'Have your scouts spotted hidden lairs in the Borderlands?',
            playerLine: "Any secret vaults or Choir hideouts my map doesn't show yet?",
            npcReaction: "Three! Check southwest Ashen Ruins for the Sunken Cinder Vault, beneath southeast Foundry Viaduct for the Slag Kiln, and northwest Ashen Citadel for the Sealed Ash Reliquary."
          },
          {
            id: 'torva_intro_circuit',
            label: 'Tell me about the Ashwatch Rampart Circuit.',
            playerLine: "How does the 3-post Wayfaring circuit here in camp work?",
            npcReaction: "Vault the West Parapet, race the North Watchtower, and sprint the East Signal Post—great Lv.42+ Wayfaring XP and Wayfarer Marks every lap!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "Wind's blowing east off the Citadel braziers today, {playerName}. Means the Choir's stoking something big inside the vault.",
        replies: [
          {
            id: 'torva_chat_diary',
            label: 'How do Zone Diaries help across the Borderlands?',
            playerLine: "Are there Zone Diaries for all six Ashen Borderlands zones now?",
            npcReaction: "Every single one—all 6 zones! Complete them for Epic Borderlands Capes and permanent HP, Crit Damage, Gold, Slayer, and Skilling XP perks."
          },
          {
            id: 'torva_chat_routes',
            label: 'What is the fastest route to Ashen Citadel?',
            playerLine: "Which road gets me to Ashen Citadel quickest from Ashwatch Camp?",
            npcReaction: "Either march east through Slag Siege Trenches and drop south, or cut south through Ashen Ruins and cross the direct viaduct!"
          }
        ]
      }
    ]
  },

  npc_vanguard_banker: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Welcome to Ashwatch's obsidian strongbox, {playerName}! Quartermaster Orlov at your service—our enchanted chests mirror Valenhold's Royal Bank down to the last copper.",
        replies: [
          {
            id: 'orlov_intro_vault',
            label: 'Is my Valenhold bank stash really linked here?',
            playerLine: "Wait—I can access all my Valenhold Royal Bank gear right here in Era 3?",
            npcReaction: "Every last bar, scroll, and Raid Core! Marshal Kaelen insisted our raiders never have to hike back across two eras just to swap armor sets."
          },
          {
            id: 'orlov_intro_supplies',
            label: 'What should I keep stocked for Era 3?',
            playerLine: "What gear or materials are worth banking while campaigning in the Borderlands?",
            npcReaction: "Save Mithril Bars, Starlight Bullion, Cinderforge Imbue Runes, and extra Thermal Ward Flasks—you'll burn through them once the Citadel raid begins!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Double-bolted obsidian doors and zero slag leaks, {playerName}. Your vault's safer here than in Valenhold itself!",
        replies: [
          {
            id: 'orlov_chat_sets',
            label: 'How many gear sets can I collect in the Borderlands?',
            playerLine: "How many Era 3 armor sets are circulating through the campaign?",
            npcReaction: "Nine distinct sets—from Ashwatch Sentinel and Cinderstep Stalker all the way up to Emberforged Sovereign raid armor!"
          },
          {
            id: 'orlov_chat_thanks',
            label: 'Good to know—let me check my vault.',
            playerLine: "Thanks, Quartermaster Orlov. I'll keep my raid supplies sorted.",
            npcReaction: "Anytime, Steward! Good hunting out on the basalt ridge."
          }
        ]
      }
    ]
  },

  npc_vanguard_archivist: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "Ah—the Steward who brought Archivist Mira's Half-Cipher across the Frontier! I'm Archivist Selina. Look closely at these scorched First-Foundry tablets: Anchor #3 isn't a bell or stone—it's a living Starloom Crucible.",
        replies: [
          {
            id: 'selina_intro_anchor',
            label: 'Why is the Choir targeting Anchor #3?',
            playerLine: "What does Vesper's Choir gain by overloading the Crucible Anchor beneath Ashen Citadel?",
            npcReaction: "Anchor #3 regulates thermal ley-pressure for the entire western continent. If Vesper melts its lock, he can forge unbreakable weapons—and tear open the path east into the Sunscorched Desert!"
          },
          {
            id: 'selina_intro_bestiary',
            label: 'Do your records track Era 3 monster weaknesses?',
            playerLine: "Have you cataloged the elemental weaknesses of the Choir and Foundry constructs?",
            npcReaction: "All 22 Ashen Borderlands species! Ice tears right through firebound Choir zealots and magma wyrmlings, while Lightning cracks brass Foundry Automatons."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "Every tablet we rescue from Foundry Viaduct brings the true history of the Seven Anchors back into focus, {playerName}.",
        replies: [
          {
            id: 'selina_chat_third_job',
            label: 'What lies beyond Era 3 for our classes?',
            playerLine: "Marshal Kaelen mentioned something about a 3rd Job Awakening past Lv.60?",
            npcReaction: "Aye! Our scribes are already translating the Lv.70 3rd Job Awakening rites for all six 2nd Job paths—once Anchor #3 stands firm, the Desert awaits!"
          },
          {
            id: 'selina_chat_reliquary',
            label: 'Tell me about the Sealed Ash Reliquary.',
            playerLine: "What happened to the First Foundry smiths who built Ashen Citadel?",
            npcReaction: "Many sealed themselves inside the northwestern Ash Reliquary to shield the Anchor keys. Lay their wraiths to rest when you're strong enough."
          }
        ]
      }
    ]
  },

  npc_vanguard_smith: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Ha! Stand clear of the bellows, {playerName}—Forgemaster Brek! You're standing inside a genuine Tier 3 Vanguard Crucible Foundry, fed straight off the deep volcanic vents.",
        replies: [
          {
            id: 'brek_intro_raid_gear',
            label: 'What can I forge with a Heart of the Ignis Sovereign?',
            playerLine: "What masterwork gear can this Tier 3 Foundry hammer from Raid Cores?",
            npcReaction: "Three Lv.58 Sovereign Weapons—Ashblade, Cinderstaff, and Basalt Recurve—plus the full Emberforged Sovereign armor set! Nothing stronger in Era 3!"
          },
          {
            id: 'brek_intro_tier3',
            label: 'Does this Foundry handle Mithril and Starlight Ore too?',
            playerLine: "Can I smelt Era 3 Mithril and Starlight Bullion right here instead of traveling back?",
            npcReaction: "Every ore, every Artificer plate, and every tempering scroll up to Lv.200! Hammer away whenever the furnace calls."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Good volcanic steel sings like a tuning fork when you strike it right, {playerName}!",
        replies: [
          {
            id: 'brek_chat_imbue',
            label: 'Should I imbue my raid weapon before fighting Malakor?',
            playerLine: "Are the new Cinderforge and Obsidian Imbue Runes worth socketing before raiding?",
            npcReaction: "Worth their weight in Starlight! An Obsidian Sovereign Imbue Rune turns a strong blade into a Citadel-breaker."
          },
          {
            id: 'brek_chat_mithril',
            label: 'Where are the richest Mithril and Starlight veins?',
            playerLine: "Where should I mine for Mithril and Starlight Ore around here?",
            npcReaction: "Cinder Flats and Foundry Viaduct brim with Mithril, while Slag Siege Trenches and Ashen Citadel hide fresh Starlight seams!"
          }
        ]
      }
    ]
  },

  npc_vanguard_chef: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Pull up a bench and grab a ladle, {playerName}! Ash-Chef Mirella, head cook of Ashwatch Canteen. My Tier 3 Kitchen keeps eight-player raid squads fed with hot War-Stew and Sovereign Feasts!",
        replies: [
          {
            id: 'mirella_intro_feast',
            label: 'What makes Sovereign Raid Feast so special?',
            playerLine: "How much stronger are Era 3 raid dishes compared to Frontier rations?",
            npcReaction: "Ashwatch War-Stew, Cinder-Spiced Trout, and Sovereign Raid Feasts pack massive HP, Attack, Defense, and Crit buffs that stay active through long multi-chamber boss fights!"
          },
          {
            id: 'mirella_intro_farm',
            label: 'Where do you grow fresh produce in an ash wasteland?',
            playerLine: "Wait—how do you keep fresh greens and livestock fed out here in the Borderlands?",
            npcReaction: "Volcanic ash is the richest soil in Lutik once you irrigate it! Check the Ashwatch Terrace Farm and War-Mount Stables right outside!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Kettle's bubbling and the Tier 3 oven is roaring, {playerName}. Cook all the rations your guild can carry!",
        replies: [
          {
            id: 'mirella_chat_fish',
            label: 'Can you actually fish in Cinder Flats?',
            playerLine: "I heard scouts talking about fishing inside Cinder Flats—is that real?",
            npcReaction: "The mineral hot springs! Ash-Fin Trout love the warm vents, and grilled over basalt coals they're unbeatable."
          },
          {
            id: 'mirella_chat_shop',
            label: 'Do you sell raid potions and supplies too?',
            playerLine: "Can I restock potions and travel gear at your counter before raiding?",
            npcReaction: "Always stocked! Grab whatever you need before Raid Herald Valen blows the horn."
          }
        ]
      }
    ]
  },

  npc_engineer_dain: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "Watch your boots around the steam valves, {playerName}! Crucible Engineer Dain. These Cinder Flats hot springs are actually cooling exhausts from the First Foundry's subterranean conduits!",
        replies: [
          {
            id: 'dain_intro_conduits',
            label: 'Are the First Foundry conduits still active?',
            playerLine: "You mean the ancient engines under Foundry Viaduct are still running?",
            npcReaction: "Running—and overheating! The Choir hijacked our brass Foundry Automatons and built a secret Slag Kiln right under the viaduct piers."
          },
          {
            id: 'dain_intro_springs',
            label: 'Are the Cinder Flats springs safe for skilling?',
            playerLine: "What resources can adventurers gather out here in Cinder Flats?",
            npcReaction: "Mineral hot-spring fishing, Emberroot patches, volcanic ash-bed farming, and rich Mithril veins—just watch out for Ash-Veil Stalkers!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "Thermal gauges are twitching again, {playerName}—means either a Cinder Spring Bloom event is starting or the Slag Kiln's roaring!",
        replies: [
          {
            id: 'dain_chat_gorge',
            label: 'What is that leap over on Foundry Viaduct?',
            playerLine: "I saw a broken viaduct span over the magma gorge—can you cross it?",
            npcReaction: "With Lv.48 Wayfaring! The Basalt Gorge Leap saves minutes and awards crisp Wayfaring XP every vault."
          },
          {
            id: 'dain_chat_event',
            label: 'Tell me about the Borderlands Mini World Events.',
            playerLine: "What happens during a Foundry Slag Surge or Cinder Spring Bloom?",
            npcReaction: "Foundry Slag Surge doubles down on combat XP and drops across the viaduct and trenches, while Cinder Spring Bloom supercharges Fishing and Herblore!"
          }
        ]
      }
    ]
  },

  npc_warden_varek: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warn',
        text: "Keep your head below the iron parapet, {playerName}! Trench Warden Varek. You've stepped into Slag Siege Trenches—the last Choir battery shielding Ashen Citadel.",
        replies: [
          {
            id: 'varek_intro_trench',
            label: 'What Choir forces are holding these trenches?',
            playerLine: "What enemies should I brace for while pushing through Slag Siege Trenches?",
            npcReaction: "Choir Emberblades rush the line, Siege Bombardiers rain slag shells, and towering Slag-Trench Colossi lock shields across the south bridge!"
          },
          {
            id: 'varek_intro_slayer',
            label: 'Are these monsters on the Slayer circuit?',
            playerLine: "Can I hunt Slag Siege Trenches enemies for Era 3 Slayer contracts?",
            npcReaction: "You bet—and finishing the Slag Siege Trenches Zone Diary permanently grants +40 Max HP, +5% Crit Damage, and +12% Slayer XP!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Every trench brazier we quench brings Marshal Kaelen's banners one step closer to Malakor's throne, {playerName}.",
        replies: [
          {
            id: 'varek_chat_citadel',
            label: 'How tough is Ashen Citadel just south of here?',
            playerLine: "What awaits once I cross the southern trench ramp into Ashen Citadel?",
            npcReaction: "Lv.52–59 Choir Inquisitors, Obsidian Vanguards, Crypt Dreadblades—and Siege Captain Rourke holding the gate to the 8-Player Raid!"
          },
          {
            id: 'varek_chat_hold',
            label: 'Hold the trench line, Warden!',
            playerLine: "Stay sharp out here, Warden Varek—I'll keep pushing the Choir back.",
            npcReaction: "Vanguard holds! Watch the mortar arcs!"
          }
        ]
      }
    ]
  },

  npc_citadel_raid_herald: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "You fought all the way to the Obsidian Gate, {playerName}! Siege Captain Rourke. Beyond this arch roars the inner sanctum of the 8-Player Ashen Citadel Raid—six brutal chambers ending at Ignis-Forged Sovereign Malakor!",
        replies: [
          {
            id: 'rourke_intro_chambers',
            label: 'What awaits inside the 6 raid chambers?',
            playerLine: "Give me the tactical breakdown of the Ashen Citadel Raid chambers.",
            npcReaction: "Chamber 1 breaks the Outer Ash Gate; 2 shatters the Foundry Reliquaries; 3 pits you against Crucible Warden Kael-Vorn; 4 silences the Choir Ritual Obelisks; 5 faces Malakor on his Obsidian Throne; and 6 opens the 60-second Ash-Vault Treasury!"
          },
          {
            id: 'rourke_intro_east',
            label: 'What lies beyond the eastern gate of Ashen Citadel?',
            playerLine: "Once we stabilize Anchor #3, where does the eastern Citadel gate lead?",
            npcReaction: "Straight into Era 4's Sunscorched Dunes—where Nomad Sage Zahra waits and Vesper's trail burns toward Anchor #4!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "The Obsidian Gate stands unbarred, {playerName}. Rally your party or up to 8 guildmates and march straight into legend!",
        replies: [
          {
            id: 'rourke_chat_ready',
            label: 'Can I launch the raid from either Ashwatch or right here?',
            playerLine: "Do I have to return to Ashwatch Camp to start the raid, or can we launch here?",
            npcReaction: "Either works! Both Raid Herald Valen in Ashwatch Camp and I right here at the Obsidian Gate can muster your 8-player Guild Raid!"
          },
          {
            id: 'rourke_chat_core',
            label: 'Will Malakor drop the Heart of the Ignis Sovereign?',
            playerLine: "How do I earn the Heart of the Ignis Sovereign raid masterwork core?",
            npcReaction: "Your first clear of the Ashen Citadel Raid each week guarantees a Heart of the Ignis Sovereign plus bonus Raid Tokens—and Act 3 Ch. 5 awards one too!"
          }
        ]
      }
    ]
  },

  // === Era 4: Sunscorched Desert Living NPCs (11 New Voices) ===
  npc_oasis_healer: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Shade and cool water upon you, {playerName}! I am Amara, healer of Sunspire Oasis. Whenever desert heat or sandstorm blades wear you thin, step beside my spring.",
        replies: [
          {
            id: 'amara_meet_heal',
            label: 'Do you restore health and mana for free?',
            playerLine: "Can you mend wounds for travelers passing through the Oasis?",
            npcReaction: "Always! Drink from the oasis basin whenever you return from Mirage Canyon or the Sunspire Raid."
          },
          {
            id: 'amara_meet_saffron',
            label: 'What remedies work best in this desert?',
            playerLine: "Are there local herbs I should gather for desert expeditions?",
            npcReaction: "Desert Saffron blooms around every oasis and obelisk—brew it into Oasis Mirage Tonics or Sunspire Zenith Elixirs!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Keep a flask of cool water and saffron salve close, {playerName}. The dunes forgive no one who marches thirsty.",
        replies: [
          {
            id: 'amara_chat_rest',
            label: 'Thank you for keeping the spring safe.',
            playerLine: "This oasis feels like a miracle after crossing the Ashen Citadel.",
            npcReaction: "Rest as long as you need—our palms have sheltered caravan travelers for three hundred years."
          },
          {
            id: 'amara_chat_raids',
            label: 'Are raiders coming back injured from the Sunspire?',
            playerLine: "Have guild squads been marching into the Sunspire Vault?",
            npcReaction: "Aye, Archon Solarius’s Zenith Supernova leaves even paladins singed—stock plenty of Sunspire Raid Feasts before you go!"
          }
        ]
      }
    ]
  },

  npc_oasis_raid_herald: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Stand tall under the golden banner, {playerName}! I am Sun-Herald Tariq. I coordinate every raiding company bound for the 8-Player Sunspire Vault Guild Raid!",
        replies: [
          {
            id: 'tariq_meet_raid',
            label: 'Tell me about the Sunspire Vault Guild Raid.',
            playerLine: "What awaits an 8-player company inside the Sunspire Vault?",
            npcReaction: "Six golden chambers—Colonnade defenders, Solar Urns, Twin Prism Pylons guarding Solar Sentinel Khepri, Mirror Obelisks, and 3-Phase Archon Solarius!"
          },
          {
            id: 'tariq_meet_loot',
            label: 'What rewards can we earn each week?',
            playerLine: "What masterwork relics come from clearing the Sunspire Vault?",
            npcReaction: "Your first clear each week guarantees a Heart of the Sunspire Archon for Lv.78 Tier-3 Masterwork weapons, plus 3/10/25-clear Archon set milestones!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "The dunes echo with war-horns, {playerName}. Say the word and I’ll open the Sunspire Vault Raid Finder for your guild or party!",
        replies: [
          {
            id: 'tariq_chat_ready',
            label: 'Can up to 8 players join across parties?',
            playerLine: "Do all 8 raiders have to be in the same 4-player party?",
            npcReaction: "No! Our cross-party Raid Finder lets up to 8 guildmates or allied heroes form one unified raid company!"
          },
          {
            id: 'tariq_chat_gate',
            label: 'Who guards the physical Pyramid Gate?',
            playerLine: "Is there another herald stationed closer to the pyramid?",
            npcReaction: "Pyramid Warden Kadir holds the causeway in Sunspire Approaches—you can launch the raid from either him or me!"
          }
        ]
      }
    ]
  },

  npc_oasis_scout_nadia: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Sharp eyes, {playerName}! I’m Dune Scout Nadia—I chart caravan trails, brigand ambushes, and our Sunspire Palm Wayfaring Circuit right here in the Oasis.",
        replies: [
          {
            id: 'nadia_meet_roads',
            label: 'Where do the roads from Sunspire Oasis lead?',
            playerLine: "How is the desert road network laid out from here?",
            npcReaction: "South leads back to Sage Zahra in Sunscorched Dunes; east carries you along Dune Caravan Road toward Mirage Canyon and Sunken Obelisk Basin!"
          },
          {
            id: 'nadia_meet_circuit',
            label: 'How does the Palm Wayfaring Circuit work?',
            playerLine: "Tell me about the agility posts around the courtyard.",
            npcReaction: "Vault Palm Circuit Posts I, II, and III in order for huge Lv.62 Wayfaring XP and guaranteed Wayfarer Marks!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "Tracks in the eastern sand never lie, {playerName}. Brigands and wyverns have been unusually bold since Vesper crossed the dunes.",
        replies: [
          {
            id: 'nadia_chat_caravan',
            label: 'Is Caravan Master Rashid holding the aqueduct?',
            playerLine: "How is Rashid faring east on Dune Caravan Road?",
            npcReaction: "Stubborn as a desert mule! Go lend him a blade if you haven’t already—those Sandstone Automatons pack a punch."
          },
          {
            id: 'nadia_chat_lairs',
            label: 'Are there hidden desert vaults nearby?',
            playerLine: "Have your scouts spotted any hidden lairs in the desert?",
            npcReaction: "Three! The Buried Scarab Vault in Sunscorched Dunes, the Sunken Mirage Cistern in Mirage Canyon, and the Pharaoh Crypt in Obelisk Basin!"
          }
        ]
      }
    ]
  },

  npc_oasis_banker: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Welcome to Sunspire Caravanserai, {playerName}! I am Vaultkeeper Yasmin. Our shaded sandstone vaults link directly to Valenhold’s Royal Bank.",
        replies: [
          {
            id: 'yasmin_meet_bank',
            label: 'Are my Valenhold items accessible right here?',
            playerLine: "Can I withdraw my bank gear without trekking back to Valenhold?",
            npcReaction: "Every coin, potion, and Raid Core! Starloom ledger-seals keep your vault synchronized across the entire realm."
          },
          {
            id: 'yasmin_meet_tips',
            label: 'What should I keep stocked for Era 4?',
            playerLine: "Any banking tips for desert dungeon and raid runs?",
            npcReaction: "Keep spare Sunspire Raid Feasts, Zenith Elixirs, and Warding Charms handy—especially when tempering Lv.78 weapons at Khalil’s Sunforge!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Cool stone and locked iron, {playerName}. What treasures shall we safeguard from the sandstorms today?",
        replies: [
          {
            id: 'yasmin_chat_safe',
            label: 'Glad to have a bank right in the desert.',
            playerLine: "Having a full vault hub in Sunspire Oasis saves hours of travel.",
            npcReaction: "That is the Caravanserai promise—bank here, forge next door, and feast across the plaza!"
          },
          {
            id: 'yasmin_chat_samir',
            label: 'What is Archivist Samir researching over there?',
            playerLine: "Are those ancient scrolls beside your counter from the Sunspire?",
            npcReaction: "Aye! Speak with Samir—he’s piecing together Starloom Anchor #4 papyri and knows how to attune Sunspire Zenith Imbue Runes."
          }
        ]
      }
    ]
  },

  npc_oasis_archivist: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "Ah, a scholar of arms and lore! Welcome, {playerName}—I am Archivist Samir. My racks hold every desert bestiary monograph and the Fourth Anchor papyri.",
        replies: [
          {
            id: 'samir_meet_bestiary',
            label: 'Do you track desert monster weaknesses?',
            playerLine: "Can I inspect desert bestiary drop rates and weaknesses with you?",
            npcReaction: "Indeed! Open the Bestiary anytime with me—even the Scarab Broodmother, Cistern Leviathan, and Archon Solarius are catalogued."
          },
          {
            id: 'samir_meet_anchor',
            label: 'What makes the Fourth Anchor special?',
            playerLine: "Why did Vesper flee straight to the Sunspire Pyramid?",
            npcReaction: "Anchor #4 refracts Starloom light through solar mirrors—in the wrong hands, it could scorch the whole southern coast!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "Mind the sand on the papyri, {playerName}! Every glyph we recover from Obelisk Basin brings us closer to restoring the Starloom.",
        replies: [
          {
            id: 'samir_chat_farid',
            label: 'Have you spoken with Scholar Farid lately?',
            playerLine: "Are you working with Obelisk Scholar Farid out in the basin?",
            npcReaction: "We exchange coded rubbings by courier hawk every dusk—his field work out there is fearless!"
          },
          {
            id: 'samir_chat_imbue',
            label: 'How strong is the Sunspire Zenith Imbue?',
            playerLine: "Is the Era 4 Sunspire Zenith Imbue Rune worth crafting?",
            npcReaction: "+28 ATK/MAG, +22 DEF, +10% Crit, +160 HP, and +95 MP socketed straight into your best gear—unmatched in Era 4!"
          }
        ]
      }
    ]
  },

  npc_oasis_smith: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Step clear of the mirror beam, {playerName}! I am Sun-Smith Khalil—master of the Tier 3 Oasis Sunforge. Focused desert sunlight tempers steel finer than coal ever dreamed!",
        replies: [
          {
            id: 'khalil_meet_raid_weapons',
            label: 'Can you forge Lv.78 Sunspire Raid weapons here?',
            playerLine: "What can I craft with a Heart of the Sunspire Archon?",
            npcReaction: "The Tier-3 Sunspire Solarblade, Prismstaff, and Miragebow—plus the Sunspire Archon Crown and Warplate right on my Tier 3 anvil!"
          },
          {
            id: 'khalil_meet_upgrade',
            label: 'Do you enhance and temper gear too?',
            playerLine: "Can I upgrade my equipment here just like at Orin’s Forge?",
            npcReaction: "Every strike from +1 to +10! Bring Starlight Stones and Warding Charms whenever you’re ready."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Sunlight sharp as a razor and steel singing like brass! What are we forging today, {playerName}?",
        replies: [
          {
            id: 'khalil_chat_tier3',
            label: 'Do Tier-3 Raid weapons require 3rd Job Awakening?',
            playerLine: "Who can wield the Sunspire Solarblade, Prismstaff, and Miragebow?",
            npcReaction: "Only heroes who have awakened their Lv.70 3rd Job through Nomad Sage Zahra’s Mirror Sanctum Trial—true endgame steel!"
          },
          {
            id: 'khalil_chat_ore',
            label: 'Where are the richest Starlight veins nearby?',
            playerLine: "Where should I mine Starlight Ore in the Sunscorched Desert?",
            npcReaction: "Check Sunken Obelisk Basin, Sunspire Approaches, and the hidden Mirage Cistern and Pharaoh Crypt lairs!"
          }
        ]
      }
    ]
  },

  npc_oasis_chef: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Ahlan wa sahlan, {playerName}! Smell that saffron and roasted koi? I am Spice-Chef Layla—welcome to the Oasis Spice Hall & Tier 3 Grand Kitchen!",
        replies: [
          {
            id: 'layla_meet_cook',
            label: 'Can I cook Sunspire Raid Feasts at your ovens?',
            playerLine: "What tier is your Spice Hall Kitchen?",
            npcReaction: "Full Tier 3 Master Kitchen! Cook Oasis Spiced Tagines at Lv.64 and 8-player Sunspire Raid Feasts at Lv.74 right beside my counter."
          },
          {
            id: 'layla_meet_shop',
            label: 'Do you sell potions and caravan supplies?',
            playerLine: "Can I restock potions and sell desert loot here?",
            npcReaction: "Of course! Top off your Greater Potions, sell surplus drops, and march out fed like desert royalty."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "A hungry raider misses their dodge window, {playerName}! Pull up to the hearth and simmer something glorious.",
        replies: [
          {
            id: 'layla_chat_koi',
            label: 'Where do I catch Oasis Koi for Tagines?',
            playerLine: "Where are the best desert fishing spots?",
            npcReaction: "Cast your fly line at the Mirage Oasis lagoon in Sunscorched Dunes or the aqueduct catch-basin on Dune Caravan Road!"
          },
          {
            id: 'layla_chat_feast',
            label: 'What stats does the Sunspire Raid Feast grant?',
            playerLine: "Is the Sunspire Raid Feast stronger than Honey-Glazed Roast?",
            npcReaction: "Oh yes—380 HP, 160 MP, plus +30 ATK/MAG, +22 DEF, and +10% Crit for a full fifteen minutes!"
          }
        ]
      }
    ]
  },

  npc_caravan_master_rashid: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warn',
        text: "Keep your head low behind these stones, {playerName}! I’m Caravan Master Rashid. Brigands hit my spice wagons at sunup and woke the Sandstone Automatons beneath the arches!",
        replies: [
          {
            id: 'rashid_meet_road',
            label: 'Where does this aqueduct road connect?',
            playerLine: "Which zones branch off Dune Caravan Road?",
            npcReaction: "West returns to Sunspire Oasis, south drops straight into Mirage Canyon, and east climbs into Sunken Obelisk Basin!"
          },
          {
            id: 'rashid_meet_jump',
            label: 'What is that grappling rope over the ravine?',
            playerLine: "Can I cross the broken aqueduct span ahead?",
            npcReaction: "That’s the Lv.68 Aqueduct Span Wayfaring leap—give it a vault if your footing is quick enough!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Wheels greased and waterskins tied tight, {playerName}! Thanks to stout heroes, spice keeps moving through the desert.",
        replies: [
          {
            id: 'rashid_chat_flame',
            label: 'Watch out for those Dune Flameweavers.',
            playerLine: "Those Flameweavers to the east hit hard with fire magic.",
            npcReaction: "Ice and water-attuned strikes cool them right down—keep moving when their embers flare!"
          },
          {
            id: 'rashid_chat_canyon',
            label: 'How rough is Mirage Canyon south of here?',
            playerLine: "Is the south road into Mirage Canyon passable?",
            npcReaction: "Passable if you don’t trust your own shadow—Surveyor Leila camps just inside the northern rim."
          }
        ]
      }
    ]
  },

  npc_mirage_surveyor_leila: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "Careful—don’t step on my brass prism tripod, {playerName}! I am Mirage Surveyor Leila. I’m mapping the heat-lenses bending light across Mirage Canyon.",
        replies: [
          {
            id: 'leila_meet_mirage',
            label: 'Why are the mirages here attacking travelers?',
            playerLine: "What is turning heat-haze into monsters in this canyon?",
            npcReaction: "Mirage Sirens and Stalkers feed on leaked Starloom radiance from the buried Sunken Mirage Cistern in the southeast!"
          },
          {
            id: 'leila_meet_east',
            label: 'Does the eastern pass reach the Sunspire Pyramid?',
            playerLine: "Where does the eastern canyon exit lead?",
            npcReaction: "Straight onto Sunspire Approaches—the grand pyramid causeway where the 8-player Raid Gate stands!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "Angle of refraction holds steady at fourteen degrees, {playerName}. Always trust a compass over a desert shimmer!",
        replies: [
          {
            id: 'leila_chat_cistern',
            label: 'How dangerous is the Sunken Mirage Cistern?',
            playerLine: "What lurks inside the hidden lair to the southeast?",
            npcReaction: "Mirage Sirens, Canyon Wyverns, and the Lv.75 Cistern Leviathan—bring healing and interrupt its tide surge!"
          },
          {
            id: 'leila_chat_wyvern',
            label: 'Any tips for fighting Canyon Wyverns?',
            playerLine: "What are Canyon Wyverns weak against?",
            npcReaction: "Frost and pierce strikes clip their wings cleanly—don’t let them corner you against the red spires!"
          }
        ]
      }
    ]
  },

  npc_obelisk_scholar_farid: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "Marvelous timing, {playerName}! I am Obelisk Scholar Farid. Look around this sunken amphitheater—every monolith here was built to channel the Fourth Starloom Anchor!",
        replies: [
          {
            id: 'farid_meet_monoliths',
            label: 'Why are the Obelisk Sentinels hostile?',
            playerLine: "Are these stone guardians protecting the ruins or serving Vesper?",
            npcReaction: "Vesper’s Solar Acolytes corrupted their resonance glyphs—now both Sentinel and Acolyte strike anyone approaching the southern causeway."
          },
          {
            id: 'farid_meet_crypt',
            label: 'What lies down the southeastern crypt stairs?',
            playerLine: "Is that an entrance to a buried tomb in the southeast?",
            npcReaction: "The Sunspire Pharaoh Crypt! An ancient Lv.78 Pharaoh Shade commands Anubis tomb-guards down there—enter well prepared."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Every obelisk tells half a century of Lutik’s forgotten history, {playerName}. Have you tried the Solar Starloom Altar in the court?",
        replies: [
          {
            id: 'farid_chat_altar',
            label: 'Can I craft high-tier runes right here?',
            playerLine: "Does the Sunken Solar Altar work for Enchanting?",
            npcReaction: "Aye! Two Pure Astral Essence pillars stand right beside it—ideal for crafting Sunspire Zenith Imbue Runes!"
          },
          {
            id: 'farid_chat_south',
            label: 'Is Sunspire Approaches directly south?',
            playerLine: "How far is the Pyramid Raid Gate from here?",
            npcReaction: "Just past the southern sandstone arch! Pyramid Warden Kadir is staging raiding squads at the top of the causeway."
          }
        ]
      }
    ]
  },

  npc_sunspire_raid_herald: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Halt and behold the Sunspire, {playerName}! I am Pyramid Warden Kadir, keeper of the 8-Player Sunspire Vault Guild Raid Gate.",
        replies: [
          {
            id: 'kadir_meet_bosses',
            label: 'What bosses guard the Sunspire Vault?',
            playerLine: "Who are the major guardians inside the Sunspire Vault Raid?",
            npcReaction: "Chamber 3 pits your company against Solar Sentinel Khepri and his Twin Solar Prism Pylons; Chamber 5 unleashes 3-Phase Archon Solarius!"
          },
          {
            id: 'kadir_meet_solarius',
            label: 'How do we survive Archon Solarius’s Phase 3?',
            playerLine: "Any tactics for defeating Archon Solarius?",
            npcReaction: "Break his Solar Ward at 50% HP, interrupt Zenith Solar Supernova below 25% HP, and race into the 60s Gilded Sunspire Treasury once he falls!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "The golden gates of Sunspire Vault await your banner, {playerName}. Speak with me anytime to muster up to 8 guildmates!",
        replies: [
          {
            id: 'kadir_chat_weekly',
            label: 'When does the weekly Raid Core lockout reset?',
            playerLine: "How often can I earn a guaranteed Heart of the Sunspire Archon?",
            npcReaction: "Every Monday at 00:00 UTC! Even after claiming your weekly Core, repeat clears still advance your 3/10/25 Sunspire Archon milestones."
          },
          {
            id: 'kadir_chat_weapons',
            label: 'Where do I craft the Lv.78 Raid Masterworks?',
            playerLine: "Who forges the Sunspire Solarblade, Prismstaff, and Miragebow?",
            npcReaction: "Bring your Heart of the Sunspire Archon to Sun-Smith Khalil’s Tier 3 Oasis Sunforge in Sunspire Oasis!"
          }
        ]
      }
    ]
  }
};

/**
 * Handcrafted two-sided story, skilling, job, hunt & endgame quest conversations across ALL 30 quests.
 * Keys:
 *  - `accept:<questId>` -> played when accepting that quest
 *  - `stage:<questId>:<stageId>` -> played when advancing/turning in that stage
 */
export const QUEST_CONVERSATION_SCRIPTS: Record<string, DialogueBeat[]> = {
  // === Main Story Ch. 1: Welcome to Valenhold ===
  'accept:quest_msq_01_valenhold_call': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "First morning inside Valenhold's walls, {playerName}? Before you march outside the East Gate, let me point you around the square—meet Vaultkeeper Cedric at the Royal Bank, Clerk Aurelia at the Grand Exchange, and Orin at his Smithy—then we'll send you into Whispering Meadows.",
      replies: [
        {
          id: 'msq1_acc_yes',
          label: "Sounds smart—who should I meet first?",
          playerLine: "Good idea, Bram! Better to know where the bank, market, and smithy are before my pack fills up.",
          npcReaction: "Start up the west lane at Valenhold Royal Bank with Vaultkeeper Cedric—he'll open your 60-slot vault. Swing by Clerk Aurelia and Orin after that, and Orin will send you east into Whispering Meadows!"
        },
        {
          id: 'msq1_acc_ready',
          label: "Let's meet the town and get to work!",
          playerLine: "I'm eager to see what Valenhold runs on—lead the way, Bram!",
          npcReaction: "That's the right stride for a {classTitle}! Drop into Valenhold Royal Bank west of the square to meet Vaultkeeper Cedric, then Aurelia and Orin—won't take five minutes and it'll save you hours later."
        }
      ]
    }
  ],
  'stage:quest_msq_01_valenhold_call:meet_bram': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Glad you stopped by my stall, {playerName}! Every newcomer wants to sprint straight out the East Gate, and half of 'em hobble back ten minutes later wondering where to stash ore or sell extra blades.",
      replies: [
        {
          id: 'msq1_bram_ask',
          label: "Who around Market Square should I introduce myself to?",
          playerLine: "Fair point, Bram—who keeps things running inside Valenhold's walls?",
          npcReaction: "Three folks you'll visit every day: Vaultkeeper Cedric at the Royal Bank up the west lane, Clerk Aurelia at the Grand Exchange across the cobbles, and Orin hammering away inside his Smithy to the north.",
          npcFollowUp: "Start with Cedric inside the Royal Bank—he's already set aside a 60-slot vault with your name on the ledger!"
        },
        {
          id: 'msq1_bram_bold',
          label: "I'll say hello around the square—then what's waiting outside?",
          playerLine: "I'll meet Cedric, Aurelia, and Orin right now—what's stirring past the East Gate once I'm set?",
          npcReaction: "Emerald Slimes have been creeping right up to our eastern supply posts, and Sister Elara wants fresh cores from Whispering Meadows to figure out why they're acting strange.",
          npcFollowUp: "Meet Cedric inside the Royal Bank first, swing by Aurelia and Orin so your gear is ready, and Orin will point you straight out the East Gate!"
        }
      ]
    }
  ],
  'stage:quest_msq_01_valenhold_call:meet_cedric_bank': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Good day, Vaultkeeper Cedric! Bram sent me up from Market Square—just arrived in Valenhold and getting my bearings."
    },
    {
      speaker: 'npc',
      mood: 'greet',
      text: "Ah, {playerName}—Bram did well sending you before your pack burst at the seams! Your 60-slot Royal Vault is keyed and iron-barred. Toss raw ores, fish, herbs, or spare gear in here anytime; nothing inside ever gets scratched, even if a boar sends you limping home.",
      replies: [
        {
          id: 'msq1_cedric_store',
          label: "Sixty slots will help a ton—who's next on the square?",
          playerLine: "That's a huge relief—I'll keep my crafting mats safe in here. Where should I head next?",
          npcReaction: "Step back onto Market Square and greet Clerk Aurelia at the Grand Exchange counter. Once you start forging spare gear or pulling rare catches, her ledger turns extra craftwork straight into gold!"
        },
        {
          id: 'msq1_cedric_pouch',
          label: "Can I dump all my gathered resources here in one go?",
          playerLine: "When I come back from fishing or mining runs, is there a fast way to stash everything?",
          npcReaction: "One tap of 'Deposit Resources' sweeps your fish, timber, ore, and herbs neatly into the vault in half a heartbeat! Now go meet Clerk Aurelia at the Grand Exchange across the cobbles."
        }
      ]
    }
  ],
  'stage:quest_msq_01_valenhold_call:meet_aurelia_exchange': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Hello Clerk Aurelia! Cedric just unlocked my vault—Bram said I should see how the Grand Exchange works."
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Welcome to the Grand Exchange, {playerName}! Every coin in Heartland passes across this counter sooner or later. Forge your best armor once to wear into quests and dungeons—and whenever you craft extra swords, plates, or stacks of cooked food to level your skills, list them right here for other players or sell straight to Bram for clean profit.",
      replies: [
        {
          id: 'msq1_aurelia_market',
          label: "So skilling and crafting actually pays for itself?",
          playerLine: "Wait—forging spare Bronze or Iron gear actually earns more gold than selling raw bars?",
          npcReaction: "Always! Finished blades, shields, and armor sets command far better coin than raw ore—that's how smart smiths fund Starlight Stones and scrolls. Duck into Orin's Smithy north of the square next; he's itching to inspect your weapon!"
        },
        {
          id: 'msq1_aurelia_orin',
          label: "Got it—I'll go meet Orin in his Smithy next!",
          playerLine: "Good to know my extra craftwork won't go to waste! Heading up to Orin's Smithy now.",
          npcReaction: "Tell Orin his bellows are rattling my inkwells again! Once he checks your gear, you'll be ready for the East Gate."
        }
      ]
    }
  ],
  'stage:quest_msq_01_valenhold_call:meet_orin_smithy': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Master Orin! Bram, Cedric, and Aurelia sent me up—just arrived in Valenhold and ready to see the Smithy."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "BWAHAHA! Come in out of the breeze, {playerName}! Let me get a look at what you're carrying. My anvil right here forges Bronze Pioneer and Heartland steel—and once you pull Starlight Stones from quests or bounties, my Starlight Forge tempers your favorite pieces all the way to +10.",
      replies: [
        {
          id: 'msq1_orin_gate',
          label: "I'm ready to test my gear outside the East Gate!",
          playerLine: "Now I know the bank, market, and smithy inside out—where's the trouble Bram mentioned?",
          npcReaction: "Right past the East Gate in Whispering Meadows! Put down 15 Emerald Slimes to clear the wagon road, scoop up 6 Meadow Slime Cores into your Quest Bag, and carry them straight to Sister Elara by the Sanctuary Fountain.",
          npcFollowUp: "Oh—and once you hit Level 4, come right back into my smithy! I'll put you to work mining Ironpeak copper and forging real mainland upgrades for Briarwood."
        },
        {
          id: 'msq1_orin_forge',
          label: "Can I use your forge whenever I gather mainland ore?",
          playerLine: "So anytime I haul Copper or Iron back from the hills, I can smelt and forge right here?",
          npcReaction: "Door's open day and night, {classTitle}! Forge your own set to wear, hammer extras to sell for gold, and bring Starlight Stones to temper what you keep.",
          npcFollowUp: "Now march east into Whispering Meadows, clear 15 Emerald Slimes, and carry 6 Meadow Slime Cores back to Sister Elara by the Fountain! (And grab the Slime Tide Cleanup warrant off the Plaza Quest Board if you want double payout!)"
        }
      ]
    }
  ],
  'stage:quest_msq_01_valenhold_call:deliver_gel_elara': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Sister Elara! I met the folks around the square, cleared 15 Emerald Slimes out in Whispering Meadows, and brought you 6 fresh Meadow Slime Cores."
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Bless you, {playerName}... wait. Hold one of those six cores up to the fountain light. Do you see that pale violet vein pulsing inside the gel? Meadow slimes are supposed to glow pure leaf-green.",
      replies: [
        {
          id: 'msq1_elara_glad',
          label: 'Violet? What could be souring the slimes?',
          playerLine: "Now that you mention it, those cores felt ice-cold when I picked them up. What's causing it?",
          npcReaction: "That's what worries me—slimes drink straight from the valley's springs. If the groundwater is turning cold and strange, Valenhold's food, timber, and mines might be feeling it too.",
          npcFollowUp: "Take this Valenhold Cloak and potions as thanks for guarding the gate. Catch your breath, then speak with me again—I need someone sharp to survey Mirrorlake, Whisperwood, and Ironpeak."
        },
        {
          id: 'msq1_elara_next',
          label: "Whatever's out there, I'm ready to track it down.",
          playerLine: "Those slimes were jumpy, too—like something underground spooked them. Point me where to look next!",
          npcReaction: "Spoken like a true {classTitle}! Wear this Valenhold Cloak with pride, and speak with me right away for Chapter 2—we need to check in with Barnaby, Rowan, and Torin before the valley's supplies sour."
        }
      ]
    }
  ],

  // === Main Story Ch. 2: Tools of the Realm (The Hollow Pulse Survey) ===
  'accept:quest_msq_02_tools_of_trade': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "I tested those six Meadow Slime Cores in pure sanctuary water, {playerName}. The violet glow didn't fade—it drifted straight to the bottom like cold ash. Something beneath the Heartland is stirring.",
      replies: [
        {
          id: 'msq2_accept_yes',
          label: "I'll check the lake, forest, and quarry myself.",
          playerLine: "If the valley's water and earth are turning strange, Valenhold needs eyes out there right now. Where do I start?",
          npcReaction: "Take my sealed field survey west to Old Barnaby at Mirrorlake Shores first. If the lake's turning sour, Barnaby will have spotted it in his morning nets.",
          npcFollowUp: "From there, follow the trail north to Forester Rowan in Whisperwood and west to Master Miner Torin in Ironpeak Quarry—and don't just listen; put a real rod, hatchet, and pickaxe to the test!"
        },
        {
          id: 'msq2_accept_craft',
          label: 'Wait—could whatever spooked the slimes hit Valenhold?',
          playerLine: "Think whatever's waking up underground could threaten the town gates?",
          npcReaction: "Bram and Orin fear it might—which is why Valenhold needs fresh rations from Mirrorlake, sound oak beams from Whisperwood, and live copper ore from Ironpeak tested in Orin's furnace.",
          npcFollowUp: "Start west at Mirrorlake Shores with Old Barnaby—hand him my sealed survey and see what he's pulled out of the water!"
        }
      ]
    }
  ],
  'stage:quest_msq_02_tools_of_trade:meet_barnaby': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Barnaby! Sister Elara sent me over from Valenhold with her field survey—the slime cores outside the East Gate are glowing cold-violet, and she thinks the valley's water is souring."
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "...Cold-violet, you say? Step closer to the pier planks, {playerName}. Last night my deep western nets came up coated in freezing silver silt—and half the perch in the cove bolted straight into the shallows!",
      replies: [
        {
          id: 'msq2_barnaby_safe',
          label: 'Are the shallow fish still safe to feed Valenhold?',
          playerLine: "If Valenhold's watchmen are eating Mirrorlake fish, we need to know right now whether the shallow shoals are clean!",
          npcReaction: "Aye—a {classTitle} who thinks about the whole town, not just swinging steel! No sense guessing from the grass when the water's right at our boots.",
          npcFollowUp: "Duck inside Barnaby's Boathouse right behind me and talk to young Finn. He jarred a scoop of that freezing silt on his workbench and hung my spare Driftwood Rod right beside the stove!"
        },
        {
          id: 'msq2_barnaby_cast',
          label: "Hand me a rod—let's pull a live catch right now!",
          playerLine: "Don't just tell me about the shoals, Barnaby—lend me a rod and let's pull a live perch off this pier and inspect it!",
          npcReaction: "Hah! Now THAT'S the grit I was hoping Elara sent me! I like someone who tests the water with their own hands instead of listening to an old man ramble.",
          npcFollowUp: "Step right through that door behind me into Barnaby's Boathouse—young Finn will show you the icy silt jar and hand over my spare Driftwood Casting Rod!"
        }
      ]
    },
    {
      speaker: 'player',
      mood: 'proud',
      text: "Got it—I'll head inside Barnaby's Boathouse, check the silt jar with Finn, grab your Driftwood Rod, and bring a live catch right back to you!"
    }
  ],
  'stage:quest_msq_02_tools_of_trade:visit_finn_boathouse': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "Hey—you must be {playerName}! Barnaby hollered through the shutter that you're checking on the lake. Look over at my workbench—I set that silver silt right beside the stove an hour ago and it STILL hasn't thawed!",
      replies: [
        {
          id: 'msq2_finn_silt',
          label: 'Inspect the frosty silt jar—what does it smell like?',
          playerLine: "Whoa... it's frost-cold even next to the brazier. Smells faintly like wet iron and dead chimney ash.",
          npcReaction: "Right?! I've worked these piers since I was knee-high and Mirrorlake's NEVER smelled like forge ash! Whatever's stirring, it drifted straight down from the northern ridge stream.",
          npcFollowUp: "Here—Barnaby told me to press his spare Driftwood Rod straight into your hands. Fresh waxed line, brass eyelets—I'll clip it right onto your Tool Belt so it draws automatically!"
        },
        {
          id: 'msq2_finn_rod',
          label: "Seal that jar for Elara—hand me Barnaby's rod!",
          playerLine: "Keep that silt sealed tight for Sister Elara! Hand me Barnaby's spare rod and I'll test the live shoals off the pier.",
          npcReaction: "Already waxed the line and checked the knots for you! Here—take Barnaby's Driftwood Rod. I'll clip it straight onto your Tool Belt so you don't even have to unequip your weapon!",
          npcFollowUp: "Step right back outside onto the East Pier, tap the shimmering Rod Pool, and haul up a live fish for Barnaby to check!"
        }
      ]
    },
    {
      speaker: 'player',
      mood: 'proud',
      text: "Nice balance on this rod! I'm heading back out onto Mirrorlake Pier to pull up a live catch right now."
    }
  ],
  'stage:quest_msq_02_tools_of_trade:report_barnaby_catch': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Got one, Barnaby! Pulled a fresh catch straight off your East Pier with the Driftwood Rod—take a look at the gills."
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Bright crimson gills, clear eyes, tight silver scales—hah! Thank the tides, {playerName}! The shallow shoals are clean as spring snow. Valenhold's watchmen won't miss a hot meal tonight!",
      replies: [
        {
          id: 'msq2_barnaby_where',
          label: 'Then where did that icy ash-silt come from?',
          playerLine: "If the shallows are clean, then that cold ash-silt Finn jarred had to wash in from upstream.",
          npcReaction: "Sharp as a fillet knife! Mirrorlake's northern feeder creek cuts straight down through Whisperwood Grove. Keep that Driftwood Rod clipped to your belt—you've got real angler's hands!",
          npcFollowUp: "Hurry north-east to Whisperwood Grove and warn Forester Rowan what's drifting in the water—and swing back anytime for Line & Lure when you want my full tackle shop of nets, fly rods, and spears!"
        },
        {
          id: 'msq2_barnaby_rod',
          label: 'Glad the lake is safe—mind if I keep the rod?',
          playerLine: "Good to hear town rations are safe! Mind if I hold onto this Driftwood Rod?",
          npcReaction: "It's yours, {playerName}! Any hero who pulls a clean catch on their first cast earns the ash. (Come back for Line & Lure whenever you want to unlock nets, fly rods, spears, and deeper gear!)",
          npcFollowUp: "Now run north-east to Forester Rowan in Whisperwood Grove—that icy silt washed straight down out of his woods!"
        }
      ]
    }
  ],
  'stage:quest_msq_02_tools_of_trade:meet_rowan': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Forester Rowan! Old Barnaby sent me up from Mirrorlake—freezing ash-silt washed down from your northern stream and coated his deep nets."
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "So I wasn't imagining it... Look up along the northern creek, {playerName}. Three healthy oaks went pale-barked overnight, and agitated beasts have been crawling into the Mossy Tree Hollow up on the ridge.",
      replies: [
        {
          id: 'msq2_rowan_axe',
          label: 'Valenhold needs solid East Gate beams—hand me an axe.',
          playerLine: "If trouble is creeping toward Valenhold, Bram needs strong oak timber for the East Gate. Lend me a hatchet and let's test the trees here!",
          npcReaction: "Spoken like someone who actually gets splinters under their nails! Take my spare Field Hatchet—I'll clip it straight onto your Tool Belt.",
          npcFollowUp: "Step over to one of the sunlit Oak Trees in this southern clearing and fell 2 fresh Oak Logs. If the heartwood splits rich and golden, the blight hasn't touched the south glade!"
        },
        {
          id: 'msq2_rowan_blight',
          label: 'Is the southern grove still healthy enough to fell?',
          playerLine: "Has that cold ash-blight reached the southern clearing yet, or is the timber here still sound?",
          npcReaction: "Only one honest way to know a tree—open its grain with real iron! Here, clip my Field Hatchet onto your Tool Belt.",
          npcFollowUp: "Walk up to an Oak Tree right around camp and split 2 fresh Oak Logs for me—bring 'em back and we'll read the rings together!"
        }
      ]
    },
    {
      speaker: 'player',
      mood: 'proud',
      text: "Feels solid in the grip! Let me step over to those Oaks and bring back two clean cuts."
    }
  ],
  'stage:quest_msq_02_tools_of_trade:report_rowan_timber': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Here you go, Rowan—two fresh Oak Logs straight off the southern glade. How's the grain look?"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Sweet sap, tight golden rings, not a trace of ash-rot! Hah—that's pure Heartland oak, {playerName}! I'll haul a wagonload down to Valenhold's East Gate before sundown.",
      replies: [
        {
          id: 'msq2_rowan_roots',
          label: 'So the chill is coming from even further upriver?',
          playerLine: "If the southern glade is clean, the cold ash has to be welling up from the headwaters beneath the northern ridge.",
          npcReaction: "Dead right—and Master Miner Torin's shafts in Ironpeak Quarry cut straight underneath those headwaters! Keep that Field Hatchet clipped to your belt (and ask me about The Woodsman's Edge anytime for guild axes).",
          npcFollowUp: "Head back south through Valenhold and out the Northwest Gate straight into Ironpeak Quarry—steer clear of the west ravine out of Whisperwood, because that drops into the monster-filled Deep Shafts! Ask Torin if the bedrock itself is shaking."
        },
        {
          id: 'msq2_rowan_torin',
          label: "I'll loop through Valenhold's NW Gate to Ironpeak Quarry.",
          playerLine: "Sounds like Master Miner Torin is closest to whatever's pulsing underground—I'll head back through Valenhold's Northwest Gate to Ironpeak Quarry right now.",
          npcReaction: "Smart route—avoid the west ravine into the Deep Shafts until you're seasoned! Take that Field Hatchet with my blessing, and swing back for The Woodsman's Edge whenever you want heavier axes for Silver Birch and Ancient Elderwood. Tell Torin I said watch his ceiling beams!"
        }
      ]
    }
  ],
  'stage:quest_msq_02_tools_of_trade:meet_torin': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Master Torin! I've been tracking a strange trail for Sister Elara—violet slime cores in the Meadows, icy ash-silt in Mirrorlake, and gray creek roots in Whisperwood."
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "By the Mountain Forge, I KNEW it wasn't just my old knees! Every dusk a low rumble rolls right through this quarry floor—cracked open Old Prospector Durn's drift up on the north ledge, too!",
      replies: [
        {
          id: 'msq2_torin_pick',
          label: "Lend me a pickaxe—I'll chip a live copper seam for Orin.",
          playerLine: "Orin needs live ore straight from the rock to see what's coursing through the valley. Hand me a pickaxe!",
          npcReaction: "Hah! Finally a {classTitle} who'd rather strike live stone than carry dusty courier papers! Here—clip my Prospector Pick right onto your Tool Belt.",
          npcFollowUp: "Head down the ramp to any Copper Seam and chip out 2 fresh Copper Ore. Watch closely when the rock splits—you'll see pale violet sparks dancing right inside the vein!"
        },
        {
          id: 'msq2_torin_rumble',
          label: 'What could make the whole quarry bedrock hum?',
          playerLine: "A rumble strong enough to cave open a drift and chill a lake... what's down beneath Ironpeak?",
          npcReaction: "Ancient stone—older than Valenhold's walls, running east all the way under the Sunken Catacombs! Don't take my word for it, {playerName}—clip my Prospector Pick onto your Tool Belt.",
          npcFollowUp: "Strike a Copper Seam down the ramp and mine 2 fresh Copper Ore. Bring 'em up to the light and see what's threading through the metal!"
        }
      ]
    },
    {
      speaker: 'player',
      mood: 'proud',
      text: "Pickaxe is belted—I'm heading down to the Copper Seams right now to see those sparks for myself."
    }
  ],
  'stage:quest_msq_02_tools_of_trade:report_torin_ore': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Torin—look at these two chunks of Copper Ore I just pulled off the vein! Pale violet threads are shimmering right inside the raw copper!"
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Hoo-boy... cold to the touch, just like Barnaby's silt and Elara's slime cores! That ain't natural copper luster, {playerName}—something ancient is bleeding power straight through our bedrock.",
      replies: [
        {
          id: 'msq2_torin_orin',
          label: 'Orin needs to test this live ore in his furnace!',
          playerLine: "If anyone in Valenhold can read metal under heat, it's Orin the Forgemaster. Wrap that chunk up—I'll run it straight to his smithy!",
          npcReaction: "Already wrapped tight in oilcloth so the spark stays live! Keep my Prospector Pick on your belt—and come back for Pick & Spark anytime you want Ironpeak Guild pickaxes for Iron and Silver.",
          npcFollowUp: "Run this Ironpeak Ore Sample straight inside Orin's Smithy in Valenhold Haven!"
        },
        {
          id: 'msq2_torin_gear',
          label: 'Can a smith even forge metal touched by that glow?',
          playerLine: "Wait—is violet-veined ore ruined, or can Orin actually temper it?",
          npcReaction: "Only one dwarf-trained smith in the valley can answer that! Take this wrapped Ironpeak Ore Sample straight to Orin's Smithy—and keep that Prospector Pick clipped to your belt, rookie. You earned it!"
        }
      ]
    }
  ],
  'stage:quest_msq_02_tools_of_trade:deliver_sample_orin': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Orin! I fished Mirrorlake with Barnaby, split oak for Rowan, and just mined this violet-veined Copper Ore from Ironpeak Quarry for Torin—toss it in the coals!"
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "*HSSSSS!* ...Stand back, {playerName}! Did you see that silver-violet flare before it cooled?! Look at the metal left in the tongs—hard as tempered star-iron, humming like a bell.",
      replies: [
        {
          id: 'msq2_orin_ready',
          label: "What's causing that pulse beneath the valley?",
          playerLine: "Slimes turning violet, icy silt in Mirrorlake, tremors in Ironpeak—Orin, what IS waking up under Valenhold?",
          npcReaction: "Crypt-resonance. The sealed heartstone deep beneath the Sunken Catacombs hasn't pulsed like this in fifty years—and every wild wolf, spider, and goblin east in Briarwood is feeling the tremor!",
          npcFollowUp: "Take these 3 Starlight Stones and Barnaby's smoked rations. At Lv. 4, hammer yourself real mainland bronze gear right here at my anvil—then talk to me at Lv. 6 for Chapter 3 to temper your steel for Briarwood!"
        },
        {
          id: 'msq2_orin_thanks',
          label: 'At least we have the lake, timber, and steel ready.',
          playerLine: "Barnaby's shallows are clean, Rowan's oak beams are solid, and I've got rod, axe, and pickaxe on my belt—let's sharpen my blade next!",
          npcReaction: "That's the backbone of a real Valenhold defender! Whatever's waking beneath the Sunken Catacombs is already driving the Briarwood beasts mad.",
          npcFollowUp: "Take these 3 Starlight Stones and rations—swing back at Lv. 4 for Forged for the Thicket to upgrade your bronze, and at Lv. 6 for Chapter 3 so we temper your gear at my anvil!"
        }
      ]
    }
  ],

  // === Main Story Ch. 3: Forge & Fang ===
  'accept:quest_msq_03_forge_and_fang': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "A strange violet resonance out of Ironpeak's deeper seams is already driving the Timber Wolves and Briar Spiders in Briarwood Thicket wild, {playerName}. Before you step past Whispering Meadows, use those Starlight Stones at my anvil to temper any weapon or armor +1.",
      replies: [
        {
          id: 'msq3_accept_go',
          label: "I'll temper my gear and push into Briarwood!",
          playerLine: "Let's fire up the Starlight Forge—once my steel's tempered, I'll head east into Briarwood Thicket!",
          npcReaction: "Hah! Hammer one piece to +1, drive back 25 frenzied beasts in Briarwood Thicket, and report straight to Vex the Slayer Master in Valenhold's East Square—he's been tracking what's riling them up!"
        },
        {
          id: 'msq3_accept_warn',
          label: 'What beasts are waiting past Whispering Meadows?',
          playerLine: "What's waiting for me once I cross into Briarwood Thicket?",
          npcReaction: "Web-slinging Briar Spiders, snarling Timber Wolves, and towering Briar Brutes—driven frantic by that underground hum. Temper your gear +1 first, thin out 25 of them, and report to Vex!"
        }
      ]
    }
  ],
  'stage:quest_msq_03_forge_and_fang:report_vex': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Vex! Orin sent me—I tempered my steel at his forge and cleared 25 frenzied beasts out of Briarwood Thicket."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Twenty-five beasts in the brambles and barely a scratch—just a few spider threads on your cloak. Not bad at all, {playerName}. That Starlight temper held true.",
      replies: [
        {
          id: 'msq3_vex_next',
          label: 'The wolves looked spooked—is something pushing them east?',
          playerLine: "Those wolves weren't hunting normally—they were fleeing from deeper down the road. Did your scouts spot who's stirring the woods?",
          npcReaction: "Sharp instincts. Goblin raiders have fortified an outpost south of Briarwood—they're raiding Valenhold's supply trains AND digging straight toward the Sunken Catacombs!",
          npcFollowUp: "Take this 60% Weapon Scroll and Starlight Stones. Visit your Class Master for your 1st Job Trial (Ch. 4) at Lv. 8–10, and return to me at Lv. 20 for Chapter 5 when you're ready to smash the Goblin Outpost!"
        },
        {
          id: 'msq3_vex_ready',
          label: 'Point me at the next lead!',
          playerLine: "I'm warmed up now, Vex—where does the trail lead past Briarwood?",
          npcReaction: "Goblin Raiders have fortified an outpost past the thicket and they're digging straight toward the Sunken Catacombs. Take your reward, earn your 1st Job Trial with your Class Master, and come back at Lv. 20 for Chapter 5!"
        }
      ]
    }
  ],

  // === Main Story Ch. 5: Breaking the Goblin Warband ===
  'accept:quest_msq_04_goblin_front': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Listen up, {playerName}. Goblin Footmen and Raiders hijacked Bram's eastern supply wagons and hauled them back to the Goblin Outpost—my scouts swear they're stockpiling powder to blast open the old Catacomb seal.",
      replies: [
        {
          id: 'msq4_accept_go',
          label: "I'll smash their line and reclaim Bram's crates!",
          playerLine: "No goblin warband loots Valenhold or cracks open a sealed crypt on my watch—I'm marching on the Outpost!",
          npcReaction: "Keep moving when their Raiders throw daggers, cut down 35 raiders, and haul those 6 Valenhold Supply Crates straight back to Bram in Market Square!"
        },
        {
          id: 'msq4_accept_prep',
          label: 'Any tactical advice for storming the Outpost?',
          playerLine: "Do they fight in packs at the Goblin Outpost?",
          npcReaction: "They try! Pull a couple at a time, Step-dodge their ranged daggers, and bring cooked Mirrorlake food to stay topped off. Cut through 35 raiders and haul 6 Supply Crates back to Bram!"
        }
      ]
    }
  ],
  'stage:quest_msq_04_goblin_front:deliver_crates_bram': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Bram! Broke the Goblin Outpost line and hauled back all 6 Valenhold Supply Crates—not a single barrel missing!"
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "By the Seven Stars—you actually brought 'em back intact, {playerName}! Wait... look at the chalk symbols the goblins scratched onto the lids. That's the ancient seal of the Sunken Sanctum!",
      replies: [
        {
          id: 'msq4_bram_crypt',
          label: 'The goblins were panicking about undead rising...',
          playerLine: "I overheard their raiders panicking about skeletons pouring out of the Sunken Catacombs—the tremor we traced in Ironpeak came from down there!",
          npcReaction: "Everything connects—the violet slimes, Barnaby's cold silt, Torin's trembling quarry! Lyra the Gatekeeper by the North Gate has been waiting for a proven {classTitle} to breach the Sunken Sanctum. Go see her at Lv. 28 for Chapter 6!"
        },
        {
          id: 'msq4_bram_reward',
          label: 'Time to end whatever is pulsing beneath Valenhold.',
          playerLine: "Glad Market Square is stocked again, Bram—now I'm going to finish what started at the East Gate!",
          npcReaction: "Take your reward with all of Valenhold's gratitude—Lyra the Gatekeeper is waiting at the North Gate to lead you into Chapter 6 and the Sunken Sanctum!"
        }
      ]
    }
  ],

  // === Main Story Ch. 6: Trial of the Sunken Sanctum ===
  'accept:quest_msq_05_crypt_expedition': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Scouts traced the violet tremor behind the Goblin Outpost straight back beneath our own walls, {playerName}. The source lies right beneath our boots: the restless dead of Sunken Catacombs and the Abyssal Archlich waking inside the Sunken Sanctum.",
      replies: [
        {
          id: 'msq5_accept_bold',
          label: "I'll silence the Abyssal Archlich and quiet the valley!",
          playerLine: "Point me down into the Catacombs and the Sunken Sanctum—I'll put the Abyssal Archlich back to rest!",
          npcReaction: "That's the courage Valenhold needs! Push back 30 undead in Sunken Catacombs, then step through my Party Quest gate—solo or with allies—and bring down the Abyssal Archlich!"
        },
        {
          id: 'msq5_accept_solo',
          label: 'Should I bring allies into the Sunken Sanctum?',
          playerLine: "Do I need a party for the Sunken Sanctum, or can I face the Archlich myself?",
          npcReaction: "Either works! Allies make the sanctum halls faster and livelier, or a well-tempered solo {classTitle} stocked with Mirrorlake rations and elixirs can conquer it too. Return to me once the Archlich falls!"
        }
      ]
    }
  ],
  'stage:quest_msq_05_crypt_expedition:report_lyra_msq': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Lyra—the Sunken Catacombs are pushed back, and the Abyssal Archlich has fallen! The hollow rumble beneath the stone finally stopped."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Can you feel it, {playerName}? Even the breeze off Mirrorlake feels warm again! You arrived in Valenhold as a fresh newcomer and just saved the entire Heartland!",
      replies: [
        {
          id: 'msq5_lyra_next',
          label: 'Where does the road lead beyond the Heartland?',
          playerLine: "Valenhold is safe—what other frontiers across Lutik need a blade like mine?",
          npcReaction: "The Ashen Ruins, Sunscorched Dunes, Frostpeak Citadel, and deeper realms beyond—every frontier has its own storms waiting. Take your Sanctum Expedition rewards, Champion of Valenhold!"
        },
        {
          id: 'msq5_lyra_thanks',
          label: "I couldn't have done it without the whole town.",
          playerLine: "Elara, Barnaby, Finn, Rowan, Torin, Orin, Vex—every clue came from them.",
          npcReaction: "And now your name stands right beside theirs in Valenhold's chronicles, {playerName}. Wear your victory proudly—your legend across Lutik has only just begun!"
        }
      ]
    }
  ],

  // === Skilling Quest 1: Line & Lure (Old Barnaby + Bram) ===
  'accept:quest_line_and_lure': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "Thinking of wetting a line on Mirrorlake, {playerName}? I'd rig you a pole right now, except Emerald Slimes crept onto my drying rack last night and gulped down half my brass spoons—and my last spool of linen went brittle in the cold.",
      replies: [
        {
          id: 'lure_accept_eager',
          label: "I'll dig your lures back out and grab fresh line.",
          playerLine: "Leave it to me, Barnaby—I'll thin out the slimes for your brass spoons and pick up fresh twine.",
          npcReaction: "Hah—now that's an angler's spirit! Thin out a dozen Emerald Slimes over in Whispering Meadows until you turn up my brass lures.",
          npcFollowUp: "Once you've got 'em, swing past Bram in Market Square for a spool of waxed twine, then bring the lot back to the pier and I'll string your first Ash Fishing Pole!"
        },
        {
          id: 'lure_accept_where',
          label: 'Where did those slimes haul your tackle off to?',
          playerLine: "Where should I look for those slimes, and who stocks proper waxed twine?",
          npcReaction: "East out of Valenhold—the damp meadows right past the gate are thick with Emerald Slimes. Clear a dozen of 'em and you'll have my brass spoons clinking in your pouch.",
          npcFollowUp: "Then ask Bram the Quartermaster for waxed twine and hurry back to Mirrorlake. Your Ash Fishing Pole will be waiting!"
        }
      ]
    }
  ],
  'stage:quest_line_and_lure:bram_line': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Hey Bram! Dug Barnaby's brass spoons out of the meadow slimes—he needs a spool of your waxed twine."
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Barnaby lost another rig? Haha—typical old sea dog! Here, {playerName}, take a fresh coil of waxed flax on the house.",
      replies: [
        {
          id: 'lure_bram_thanks',
          label: "Thanks, Bram! I'll run this back to the lake.",
          playerLine: "Much appreciated, Bram—I'll bring this straight back to Mirrorlake.",
          npcReaction: "Tell Barnaby to save me a grilled Silver Perch when your bobber dips! Good luck on your first cast, {playerName}!"
        },
        {
          id: 'lure_bram_joke',
          label: "He swears it was a lake monster that snapped his line.",
          playerLine: "Barnaby swears some giant lake fish snapped his old spool!",
          npcReaction: "Hah! Every angler's favorite excuse. Run this twine back to him at Mirrorlake so he can string your Ash Fishing Pole!"
        }
      ]
    }
  ],
  'stage:quest_line_and_lure:barnaby_return': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Back again, Barnaby! Polished brass spoons and a fresh coil of Bram's waxed twine."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "By the tides—both spoons gleaming and Bram's best flax! Give me a heartbeat to whip the knot... there! This Ash Fishing Pole is yours, {playerName}!",
      replies: [
        {
          id: 'lure_done_cast',
          label: "Can't wait to cast my first line!",
          playerLine: "Feels balanced already—thanks, Barnaby! I'm heading straight for the pier!",
          npcReaction: "Clip it straight to your Tool Belt and tap any Rod Pool—and my angling gear is wide open whenever you're ready for nets, fly rods, or spears!"
        },
        {
          id: 'lure_done_tips',
          label: 'Any tips for reading the lake?',
          playerLine: "Any veteran tips before I cast off Mirrorlake Pier?",
          npcReaction: "Watch the ripples—shallow shoals take Rods or Nets right at Lv.1, while deeper Fly Eddies and Spear Dropoffs wait until your Fishing level climbs!"
        }
      ]
    }
  ],

  // === Skilling Quest 2: The Woodsman's Edge (Forester Rowan + Orin) ===
  'accept:quest_woodsmans_edge': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "You can spot a green lumberjack a mile off by the blisters on his palms, {playerName}. Whisperwood oak splits bargain-bin iron clean in two—if you want a true Timber Guild hatchet, let's build yours the old way.",
      replies: [
        {
          id: 'wood_accept_go',
          label: "I'll head down to Orin's Smithy first.",
          playerLine: "Fair enough, Rowan—I'll go ask Orin to quench a proper iron wedge.",
          npcReaction: "Good instincts. Drop into Orin's Smithy in Valenhold and tell him Rowan sent you for one of his seasoned wedges—he knows the exact bevel I cut with."
        },
        {
          id: 'wood_accept_why',
          label: 'What makes a Timber Guild hatchet special?',
          playerLine: "What sets a Timber Guild hatchet apart from a store-bought axe?",
          npcReaction: "Temper and grip. A heavy wedge from Orin bites clean into hardwood, and a proper braided wrap keeps the ash haft from twisting when rain hits the bark. Go see Orin first!"
        }
      ]
    }
  ],
  'stage:quest_woodsmans_edge:orin_head': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Master Orin! Forester Rowan sent me down from Whisperwood for one of his seasoned iron hatchet wedges."
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Rowan's breaking in a new hand? Hah—good thing I left a wedge cooling in the quench oil. Take it, {playerName}, though bare ash turns slick as soap in wet timber.",
      replies: [
        {
          id: 'wood_orin_go',
          label: 'What does Rowan wrap his handles with?',
          playerLine: "What should I bring Rowan to wrap the ash handle?",
          npcReaction: "Briar Spider Silk—nothing grips wet wood like it, and bowyers and anglers fight over every spare spool too. Pull 6 spools off the Briar Spiders out in the bramble woods and take them straight to Rowan."
        },
        {
          id: 'wood_orin_ready',
          label: "I'll track down Briar Spider Silk and bring it to Rowan.",
          playerLine: "Briar Spider Silk for the wrap—got it. I'll gather 6 spools and bring the lot back to Whisperwood.",
          npcReaction: "Smart hunter! Hold onto any extra spools you pick up, {playerName}—they string oak bows, line fishing rods, and stitch fine hunting leather at my anvil."
        }
      ]
    }
  ],
  'stage:quest_woodsmans_edge:rowan_return': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Got Orin's tempered wedge and 6 fresh spools of Briar Spider Silk for the handle wrap, Rowan!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Now THAT is silk worth its weight in steel—tacky in a downpour and tough as braided sinew! One tight whip-wrap... feel that balance, {playerName}. This Iron Hatchet is yours!",
      replies: [
        {
          id: 'wood_done_chop',
          label: "Feels solid—time to fell some Whisperwood oak!",
          playerLine: "Sits in the hand like it was carved for me—thanks, Rowan!",
          npcReaction: "Start on the Oak Trees until your swing steadies, then work up to Silver Birch at Lv.12 and Weeping Willows at Lv.25. Welcome to the Timber Guild!"
        },
        {
          id: 'wood_done_use',
          label: 'What else can I do with extra Spider Silk and logs?',
          playerLine: "I noticed Spider Silk drops pretty regularly—what else should I save it and my logs for?",
          npcReaction: "Everything! Silk + Oak strings your first Silkstrung Bow, Silk + Birch builds Riverwood & Fly Rods, and spare spools stitch Briarstalker gear or brew Venomguard Elixirs!"
        }
      ]
    }
  ],

  // === Skilling Quest 3: Pick & Spark (Master Miner Torin + Orin) ===
  'accept:quest_pick_and_spark': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "Got a taste for Ironpeak stone, {playerName}? A stubborn iron shelf sheared two of my spare picks clean off the haft this week. Help me outfit a fresh bronze head and hide-bound grip, and the pickaxe is yours.",
      replies: [
        {
          id: 'pick_accept_go',
          label: "I'll visit Orin's Smithy for the bronze head.",
          playerLine: "Count me in, Torin—I'll head down to Valenhold and ask Orin for a heavy bronze pick head.",
          npcReaction: "Grand! Orin keeps his hearth roaring inside Orin's Smithy south of here—tell him Torin needs his thick quarry pour."
        },
        {
          id: 'pick_accept_ore',
          label: 'What veins run through Ironpeak Quarry?',
          playerLine: "What kind of ore can I pull out of these quarry terraces?",
          npcReaction: "Copper seams right at Lv.1, deep Iron veins at Lv.12, Mithril lodes at Lv.30, and luminous Starlight crystal far down the road. Go see Orin first and we'll get you swinging."
        }
      ]
    }
  ],
  'stage:quest_pick_and_spark:orin_pickhead': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Orin! Master Miner Torin sheared another pick on the quarry shelves and asked for your heavy bronze head."
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Haha—Torin swings like an avalanche! Good thing I cast his heads double-thick. Take this bronze wedge, {playerName}—just bring him 5 Timberwolf Pelts from Briarwood Thicket so the shock won't rattle the hickory haft apart.",
      replies: [
        {
          id: 'pick_orin_go',
          label: "I'll gather 5 Timberwolf Pelts and head back to Torin.",
          playerLine: "Five Timberwolf Pelts for the shock-wrap, then back up to Ironpeak Quarry—on it!",
          npcReaction: "Watch their flank out in Briarwood, and save any spare pelts you haul home—they tailor straight into Timberwolf Cloaks and Briarstalker armor at my anvil!"
        }
      ]
    }
  ],
  'stage:quest_pick_and_spark:torin_return': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Back from Briarwood, Torin—here's Orin's heavy bronze head and 5 thick Timberwolf Pelts for the grip!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Thick winter pelts and Orin's stoutest pour—sturdy as mountain granite! One swing of this Bronze Pickaxe and those copper seams will sing, {playerName}. Welcome to Ironpeak!",
      replies: [
        {
          id: 'pick_done_mine',
          label: "Time to crack some copper seams and smelt bars!",
          playerLine: "Can't wait to swing this on the copper seams and fire up the smelter!",
          npcReaction: "Smelt your ore at my Blast Smelter and forge starter blades at the Quarry Anvil—and my upgraded Iron, Mithril, and Starlight picks wait in my shop as your Mining climbs!"
        }
      ]
    }
  ],

  // === Skill Unlock Quest 1: Herblore — Apothecary's Mortar (Herbalist Maren, Valenhold Sanctuary) ===
  'accept:quest_herbalist_mortar': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Welcome to the Sanctuary Apothecary, {playerName}! My copper cauldron is simmering and wild Sunleaf Herbs are sprouting right outside Valenhold's walls and across Whispering Meadows. Ready to unlock Herblore and brew your first battle elixir?",
      replies: [
        {
          id: 'herb_accept_go',
          label: "Teach me Herblore—what do I gather and brew?",
          playerLine: "Count me in, Maren—where do I forage the herbs, and what are we brewing?",
          npcReaction: "I've clipped Bronze Shears straight to your Tool Belt! Snip 2 Sunleaf Herbs from the bright green herb patches in Valenhold Haven or Whispering Meadows, then step up to my Alchemy Cauldron right here and brew an Elixir of Might!"
        },
        {
          id: 'herb_accept_buff',
          label: 'Do Herblore elixirs really help in combat?',
          playerLine: "Are brewed elixirs strong enough to make a difference against bosses?",
          npcReaction: "Every veteran raider carries them—attack tonics, XP draughts, resistance flasks, and they stack right on top of cooked food! Snip 2 Sunleaf Herbs with your Bronze Shears, brew an Elixir of Might at my cauldron, and show me!"
        }
      ]
    }
  ],
  'stage:quest_herbalist_mortar:bram_return': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "All brewed, Maren—one steaming Elixir of Might straight from the Sanctuary cauldron!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Look at that golden shimmer—clean steep, zero sediment! You've officially unlocked Herblore, {playerName}. Take these Elixirs of the Scholar (+25% All XP!) and Sapphire Potions on the house!",
      replies: [
        {
          id: 'herb_done_thanks',
          label: 'Awesome—these elixirs will help a ton!',
          playerLine: "Whoa, +25% XP elixirs?! Thanks, Maren—I'll keep gathering rarer herbs as I travel!",
          npcReaction: "Smart {classTitle}! Your cauldron recipes scale right alongside your combat gear—and Herblore milestones stretch every elixir's duration permanently!"
        }
      ]
    }
  ],

  // === Exploration Quest: Lantern of Starlight Cove (Sister Elara) ===
  'accept:quest_starlight_cove': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Now that you wield both rod and axe, {playerName}, I can share a Valenhold secret: the sealed crossing on Mirrorlake's southern pier leads to Starlight Cove—a twilight sanctuary rich in deep-water pools and Elderwood.",
      replies: [
        {
          id: 'cove_accept_go',
          label: "I'll fish, chop, and cook the offering myself!",
          playerLine: "A home-cooked Silver Perch to unlock a secret cove? I'm on it, Sister Elara!",
          npcReaction: "Catch a Silver Perch at Mirrorlake, chop Oak in Whisperwood, cook Grilled Silver Perch at any kitchen or hearth, and bring it straight back here!"
        },
        {
          id: 'cove_accept_how',
          label: 'How do we unseal the Moonlit Crossing?',
          playerLine: "Starlight Cove sounds amazing—how do I awaken the crossing's lantern?",
          npcReaction: "Its ward responds only to a warm hearth offering made by your own hands: catch a Raw Silver Perch, chop an Oak Log, grill them into Grilled Silver Perch, and bring it to me!"
        }
      ]
    }
  ],
  'stage:quest_starlight_cove:deliver_perch': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Here's my freshly cooked Grilled Silver Perch, Sister Elara—caught, chopped, and seared by hand!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Feel that warmth—the ancient ward recognizes your craft! Look toward Mirrorlake's southern pier, {playerName}: the Lantern of Starlight Cove shines open for you!",
      replies: [
        {
          id: 'cove_done_go',
          label: "I'm sailing over to Starlight Cove right away!",
          playerLine: "We did it! Can't wait to explore Starlight Cove's pools and groves!",
          npcReaction: "Take these Seared Brook Trout for the road, and enjoy the quiet twilight waters of Starlight Cove!"
        }
      ]
    }
  ],

  // === Skill Unlock Quest 2 (Era 3, Lv. 40+): Enchanting — Sparks of the Leyline (Marshal Kaelen -> Ironpeak -> Archmage Selene) ===
  'accept:quest_runic_attunement': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "Ashen Citadel's molten strikes chew right through unwarded steel, {playerName}! Every class—Knight, Bowman, and Wizard alike—needs Enchanting for shielding Hearth Wards, Waystone travel runes, imbued staves, and weapon sigils.",
      replies: [
        {
          id: 'rune_intro_accept',
          label: 'Where do I begin learning Enchanting?',
          playerLine: "I'm ready to master Enchanting for the Ashen line—where do I gather raw Rune Essence?",
          npcReaction: "Ride back north to Heartland's Ironpeak Foothills—the glowing Rune Essence Monoliths up there still hold the purest leyline charge in Lutik! Harvest 3 raw Rune Essence, then carry my dispatch to Archmage Selene's Arcane Altar inside the Valenhold Wizard Tower."
        }
      ]
    }
  ],
  'stage:quest_runic_attunement:report_elara_runes': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Marshal Kaelen sent me back from Ashen Ruins, Archmage—I harvested Rune Essence from Ironpeak's monoliths and attuned my first enchantment at your Arcane Altar!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Kaelen knows his leyline veins—and not a hairline fracture in your sigil, {playerName}! Enchanting is officially yours. Keep these Hearth Ward Runes (+8 DEF & 55 Shield!) and Waystone Runes for the Ashen warfront!",
      replies: [
        {
          id: 'rune_intro_done',
          label: 'These wards will be huge against Ashen bosses!',
          playerLine: "That ward feels rock-solid—and my Enchanting milestones boost my Shields too!",
          npcReaction: "Higher Enchanting unlocks enchanted scrolls, cross-class ward gear, and permanent Max MP & Ward Power—check the Skills guide anytime!"
        }
      ]
    }
  ],

  // === Skill Unlock Quest 3: Crafting — A Cut Above (Clerk Pippa, General Store) ===
  'accept:quest_unlock_crafting': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "See our polished Jeweler & Crafting Bench over on the east side, {playerName}? Every adventurer needs gem-cut Rings, Necklaces, and stitched Cloaks—want me to teach you Crafting right now?",
      replies: [
        {
          id: 'craft_unlock_accept',
          label: "Let's do it! What am I crafting first?",
          playerLine: "Rings and necklaces sound awesome—show me how the Jeweler Bench works!",
          npcReaction: "Take this Uncut Sapphire on the house! Step over to our Jeweler Bench on the east wall, cut it into a gleaming Cut Sapphire, and bring it back to show me!"
        }
      ]
    }
  ],
  'stage:quest_unlock_crafting:report_pippa_crafting': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Check out these facets, Pippa—one cleanly cut Sapphire fresh off the Jeweler Bench!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Crisp corners and zero clouding—you're a natural jeweler, {playerName}! Crafting is now unlocked. Take this Uncut Ruby and Bronze Bar so you can set your first ring or amulet next!",
      replies: [
        {
          id: 'craft_unlock_done',
          label: "Thanks! I'll keep an eye out for gems while mining!",
          playerLine: "Love it—every gem I uncover while mining can become real gear now!",
          npcReaction: "And remember: Crafting milestones permanently amplify the stats on every Ring & Necklace you equip!"
        }
      ]
    }
  ],

  // === Skill Unlock Quest 4: Wayfaring — Stride of the Heartland (Lyra the Gatekeeper) ===
  'accept:quest_unlock_wayfaring': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "We built the Heartland Runner's Trail right outside in West Meadows, {playerName}, so scouts can sharpen their footing, unlock regional terrain shortcuts, and earn permanent Movement Speed & shorter Dash cooldowns!",
      replies: [
        {
          id: 'wayfare_unlock_accept',
          label: "I'll run the Heartland Trail and unlock Wayfaring!",
          playerLine: "Faster movement and shorter dash cooldowns? Tell me how to run the course!",
          npcReaction: "Step east into West Meadows and vault all 3 Heartland Trail Posts in order (I → II → III) for a full lap! Finish one complete lap and report back to me to unlock Wayfaring!"
        },
        {
          id: 'wayfare_unlock_ask',
          label: 'What perks does Wayfaring unlock?',
          playerLine: "Besides trail laps, what does training Wayfaring help with across the world?",
          npcReaction: "Higher Wayfaring opens hidden regional shortcuts—stepping-stones, cliff ropes, and bridges—while permanently boosting your Movement Speed and trimming your Step-Dash cooldown!"
        }
      ]
    }
  ],
  'stage:quest_unlock_wayfaring:report_lyra_wayfaring': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Cleared all three posts on the Heartland Runner's Trail without breaking stride, Lyra!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Not even out of breath! Wayfaring is officially unlocked, {playerName}. Take these Wayfarer's Marks—keep running trail circuits and regional shortcuts to build permanent speed and dash cooldown reduction!",
      replies: [
        {
          id: 'wayfare_unlock_done',
          label: "I'll watch for shortcuts in every region!",
          playerLine: "That course feels great—I'll keep an eye out for ziplines and stepping-stones!",
          npcReaction: "Each frontier zone hides new Wayfaring crossings—higher Wayfaring makes every adventure feel lighter on its feet!"
        }
      ]
    }
  ],

  // === Skill Unlock Quest 5: Farming — First Furrow (Bram the Quartermaster) ===
  'accept:quest_unlock_farming': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Have you wandered over to Valenhold's sunny Southwest Homestead Quarter yet, {playerName}? We set aside personal Garden Plots where your crops keep growing in real time—even while you're out adventuring or offline!",
      replies: [
        {
          id: 'farm_unlock_accept',
          label: "Teach me Farming—let's plant my first crop!",
          playerLine: "A personal garden right inside Valenhold? Hand me some seeds, Bram!",
          npcReaction: "Here are 2 Golden Wheat Seeds! Head southwest to the Homestead Garden Plots, plant Golden Wheat (give it a quick watering to speed growth!), harvest it after 45 seconds, and bring word back!"
        }
      ]
    }
  ],
  'stage:quest_unlock_farming:report_bram_farming': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Freshly harvested Golden Wheat straight from my Valenhold Homestead Garden, Bram!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Plump golden stalks—not a single weed! Farming is now unlocked, {playerName}. Take these Sunberry and Wheat seeds so you can keep both your plots growing for Cooking, Herblore, and Ranch feed!",
      replies: [
        {
          id: 'farm_unlock_done',
          label: "I'll keep my plots planted between trips!",
          playerLine: "So convenient having the plots right in town—thanks, Bram!",
          npcReaction: "You'll also uncover bonus seeds while gathering across the realm, and Farming milestones boost your Max HP & harvest yield permanently!"
        }
      ]
    }
  ],

  // === Skill Unlock Quest 6 (Era 2, Lv. 20+): Ranching — Cozy Pastures (Keeper Willow, Pet Sanctuary) ===
  'accept:quest_unlock_ranching': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Welcome back from the frontier, {playerName}! Now that you've proven yourself at Level 20+, I've reserved a sunny pen for you in Valenhold's SW Homestead Pastures—our cozy animals are never harmed, and they gladly share fresh Eggs, Feathers, Wool, Milk & Honey!",
      replies: [
        {
          id: 'ranch_unlock_accept',
          label: "I'd love to adopt my first pasture flock!",
          playerLine: "Cozy, non-violent pastures right back in Valenhold? Sign me up, Willow!",
          npcReaction: "Take 2 bags of Ranch Feed—and I've waived the 45g adoption fee for your very first Meadow Hen Flock! Head down to the SW Homestead Pastures, adopt a Meadow Hen Flock, feed them, and come tell me how they settle in!"
        }
      ]
    }
  ],
  'stage:quest_unlock_ranching:report_willow_ranching': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "My Meadow Hen Flock is adopted, well-fed, and already clucking happily in the SW Homestead Pasture!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Oh, they adore you already, {playerName}! Ranching is officially unlocked! Take these extra bags of Ranch Feed—swing back into Valenhold between frontier runs to gather Farmfresh Eggs and Plume Feathers!",
      replies: [
        {
          id: 'ranch_unlock_done',
          label: "Can't wait to unlock Sheep and Dairy Herds too!",
          playerLine: "This homestead corner feels like home—thanks so much, Willow!",
          npcReaction: "As your Ranching climbs, you can welcome Sheep, Dairy Herds, Beehives & Alpacas—and earn permanent Defense and Passive HP Regen milestones!"
        }
      ]
    }
  ],

  // === Skill Unlock Quest 7 (Era 2, Lv. 20+): Slayer — Mark of the Hunter (Scout Captain Dren -> Vex) ===
  'accept:quest_unlock_slayer': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Made it past the Guarded Frontier Gate at Level 20+, {playerName}? Good—Vex the Slayer Master back in Valenhold only issues Slayer contracts to fighters who've bled on the real frontier. Prove yourself on these Goblin Cutthroats and I'll sign your Slayer writ!",
      replies: [
        {
          id: 'slayer_unlock_accept',
          label: "I'll clear 5 Goblin Cutthroats and carry your writ to Vex!",
          playerLine: "Count me in, Captain Dren—I'll thin out 5 Goblin Cutthroats and earn my Slayer mark!",
          npcReaction: "Sharp grit. Cut down 5 Goblin Cutthroats right here around the stockade, then carry my frontier writ north to Vex the Slayer Master in Valenhold Haven!"
        }
      ]
    }
  ],
  'stage:quest_unlock_slayer:report_vex_slayer': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Five Goblin Cutthroats cleared at Goblin Outpost, Vex—here's Scout Captain Dren's signed Frontier Writ!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Dren's frontier wax and fresh cutthroat notches—that's the mettle I wait for! Welcome to the Slayer Guild, {playerName}! Slayer is officially unlocked across Heartland and every frontier beyond—speak with me anytime to draw a contract!",
      replies: [
        {
          id: 'slayer_unlock_done',
          label: "I'm ready for my first official Slayer contract!",
          playerLine: "Awesome—let's build a streak and unlock that Black Slayer Helm!",
          npcReaction: "Every contract completed earns Slayer Points for unlocks, blocks, and gear—plus permanent Boss & Elite damage milestones!"
        }
      ]
    }
  ],

  // === Era 1 Ch. 4.5 Main Story: Echoes of the Belfry (Lyra the Gatekeeper, Lv. 14+) ===
  'accept:quest_msq_04b_belfry_echoes': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Congratulations on your 1st Job promotion, {playerName}—and not a moment too soon! A strange violet tremor from Ironpeak's deeper seams is echoing down from Ironpeak Deep Shafts, twisting Blightwood Glade, and rattling the sealed Fractured Belfry clocktower.",
      replies: [
        {
          id: 'ch45_accept_ready',
          label: "I'll investigate the Deep Shafts, Blightwood, and the Belfry!",
          playerLine: "Point me at the source, Lyra—where does the trail start?",
          npcReaction: "Clear 8 cavern beasts in Ironpeak Deep Shafts, push back 8 corrupted guardians in Blightwood Glade, then rally solo or with a party to clear the Fractured Belfry Party Quest (Lv. 10–15)!"
        },
        {
          id: 'ch45_accept_pq',
          label: 'Can I clear the Fractured Belfry solo or in a group?',
          playerLine: "Do I need a full party for the Fractured Belfry, or can I brave it solo too?",
          npcReaction: "Both! Bring friends for faster puzzles and party combos, or tackle it solo with our counterweights—just clear the Deep Shafts and Blightwood Glade first, then talk to me to open the Belfry gate."
        }
      ]
    }
  ],
  'stage:quest_msq_04b_belfry_echoes:report_lyra_ch45': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Ironpeak Deep Shafts and Blightwood Glade are steadied, and Horologium the Fractured Belfry boss has fallen!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Remarkable work, {playerName}! Silencing the Fractured Belfry cut off the violet pulse feeding the Heartland—though scouts report Goblin warbands are already massing south of Briarwood Thicket.",
      replies: [
        {
          id: 'ch45_done_forward',
          label: 'I will be ready when Vex calls at Level 20!',
          playerLine: "Heartland is standing strong—once I hit Level 20, I'll march straight into Goblin Outpost!",
          npcReaction: "Take these Starlight Stones, a 60% Weapon Scroll, and Heartland Feasts—Vex the Slayer Master will have your Era 2 vanguard orders waiting at Level 20!"
        }
      ]
    }
  ],

  // === Job Advancement Trials (1st & 2nd Job Class Instructors) ===
  'accept:quest_first_job_trial': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "You've reached Level 10 and outgrown beginner drills, {playerName}. To claim your true 1st Job mantle as a full {classTitle}, you must prove your steel across both Briarwood Thicket and Ironpeak Deep Shafts.",
      replies: [
        {
          id: 'job1_accept_ready',
          label: "I'm ready—tell me the trial!",
          playerLine: "I'm ready to leave beginner gear behind—what's my 1st Job Trial?",
          npcReaction: "Defeat 6 foes in Briarwood Thicket to test your blade against pack ambushers, then descend into Ironpeak Deep Shafts and put down 4 cavern beasts. Return here victorious to earn your Rare 1st Job weapon and promotion!"
        },
        {
          id: 'job1_accept_unlock',
          label: 'What unlocks when I pass 1st Job?',
          playerLine: "What new powers will I unlock once I complete this trial?",
          npcReaction: "True {classTitle} weapons, your full 1st Job ability tree, and a major combat power leap! Clear 6 Briarwood Thicket foes and 4 Ironpeak Deep Shafts foes, then report straight back to me."
        }
      ]
    }
  ],
  'stage:quest_first_job_trial:return_instructor_1st': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The trial is complete! I cleared Briarwood Thicket and defeated the cavern beasts in Ironpeak Deep Shafts."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Stand tall, {playerName}! You have proven your discipline and courage. By Valenhold's oath, I hereby promote you to 1st Job as a sworn {classTitle}—wield this Rare trial weapon with honor!",
      replies: [
        {
          id: 'job1_done_honor',
          label: "I won't let the order down!",
          playerLine: "Thank you, Master! I can feel the difference already—time to test my new abilities!",
          npcReaction: "Open your Abilities menu to customize your new {classTitle} tree and action bar, and speak with Lyra the Gatekeeper at Level 14 when you're ready for Ch. 4.5: Echoes of the Belfry!"
        }
      ]
    }
  ],
  'accept:quest_second_job_trial': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Few heroes carry this much fire into the Frontier, {playerName}. The Ascendant Rite awaits—pass it, and you'll stand ready for your Lv. 30 2nd Job Subclass!",
      replies: [
        {
          id: 'job2_accept_go',
          label: 'Name the proving grounds—I will conquer them!',
          playerLine: "I'm ready to earn my 2nd Job Subclass! Where does the Ascendant Rite take me?",
          npcReaction: "Push south past Briarwood into Goblin Outpost and drop 5 raiders, then descend into Sunken Catacombs and defeat 5 undead guardians. Return here to claim the Ascendant Mastery Signet!"
        }
      ]
    }
  ],
  'stage:quest_second_job_trial:return_instructor_2nd': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Both Goblin Outpost and Sunken Catacombs are conquered—I'm ready for my 2nd Job Ascension!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Magnificent, {playerName}! Raiders and restless dead alike could not break you. Wear this Ascendant Mastery Signet—your 2nd Job Subclass paths await at Level 30!",
      replies: [
        {
          id: 'job2_done_ascend',
          label: 'Time to choose my Subclass!',
          playerLine: "I earned this—let's see what my 2nd Job abilities can do!",
          npcReaction: "Choose your Subclass wisely in the Jobs menu—and remember, you can always respec later if you want to master another style!"
        }
      ]
    }
  ],

  // === Valenhold & Heartland Quest Board Bounty Hunts ===
  'accept:quest_side_meadow_slime_cull': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "VALENHOLD GUARD WARRANT: Emerald Slimes keep creeping up to the East Gate wagon road. Put down 25 Emerald Slimes in Whispering Meadows and claim gold, potions, and Starlight Stones right back at the Valenhold Quest Board!",
      replies: [
        {
          id: 'slime_hunt_go',
          label: "25 slimes? Easy XP and stones—I'll pin my name!",
          playerLine: "Pin my name to the Slime Tide warrant—I'll clear out 25 Emerald Slimes in Whispering Meadows.",
          npcReaction: "Warrant stamped for {playerName}. Watch for Slimehide set drops while you hunt, and return to the Valenhold Quest Board once all 25 are down!"
        }
      ]
    }
  ],
  'stage:quest_side_meadow_slime_cull:report_bram_slime_cull': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Twenty-five Emerald Slimes cleared out of Whispering Meadows—signing off the Valenhold Quest Board warrant!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Valenhold Quest Board stamped PAID: the east road is spotless! Your bounty gold, Starlight Stones, and Crimson Potions are waiting, {playerName}.",
      replies: [
        {
          id: 'slime_hunt_done',
          label: 'Time to put those Starlight Stones to work!',
          playerLine: "Solid payout—I'll bring these Starlight Stones straight over to Orin's Smithy.",
          npcReaction: "Check the Meadows Hunter Post Board next once you're ready for the Wild Boar bounty!"
        }
      ]
    }
  ],
  'accept:quest_side_boar_tusk_bounty': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "MERCHANTS GUILD WARRANT: Wild Boars across northern Whispering Meadows have been splintering supply carts! Clear 30 Wild Boars and drop off 10 Cracked Boar Tusks at the Meadows Hunter Post Board for a guaranteed 100% Weapon Scroll.",
      replies: [
        {
          id: 'boar_hunt_go',
          label: "A 100% Weapon Scroll? I'll hunt all 30 boars!",
          playerLine: "30 Wild Boars and 10 Cracked Tusks for a guaranteed Weapon Scroll? Signing the Hunter Post warrant!",
          npcReaction: "Warrant logged for {playerName}. Tusks tuck neatly into your Quest Bag—and save any Boar Haunches and Hide for Cooking and Smithing!"
        }
      ]
    }
  ],
  'stage:quest_side_boar_tusk_bounty:deliver_boar_tusks': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Thirty Wild Boars cleared and 10 Cracked Boar Tusks stacked at the Meadows Hunter Post Board!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Meadows Hunter Post Board stamped PAID: the wagon tracks are safe again! Collect your 100% Weapon Scroll, Starlight Stones, and gold bounty, {playerName}.",
      replies: [
        {
          id: 'boar_hunt_done',
          label: "Time to scroll my weapon at Orin's Forge!",
          playerLine: "A guaranteed weapon scroll—heading straight back to Orin's anvil!",
          npcReaction: "Warrant archived. Check Briarwood Frontier Board once your steel is ready for the thicket!"
        }
      ]
    }
  ],
  'accept:quest_side_briarwood_purge': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "HEARTLAND RANGERS WARRANT: Wolf packs, Briar Spiders, and Brutes are crowding the logging trails through Briarwood Thicket. Clear 40 Briarwood monsters and claim Starlight Stones and a Warding Charm at the Briarwood Frontier Board!",
      replies: [
        {
          id: 'briar_hunt_go',
          label: "I'll push those 40 Briarwood beasts back!",
          playerLine: "Forty Briarwood monsters? Pin my name—I'll clear the thicket trails!",
          npcReaction: "Warrant stamped for {playerName}. Pocket any Briar Spider Silk and Timberwolf Pelts you pull—they craft straight into top Heartland gear!"
        }
      ]
    }
  ],
  'stage:quest_side_briarwood_purge:report_rowan_briar_purge': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Forty Briarwood monsters cleared—turning in my warrant at the Briarwood Frontier Board!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Briarwood Frontier Board stamped PAID: forty beasts down and the timber road breathes easy again! Your Warding Charm, Starlight Stones, and gold are ready, {playerName}.",
      replies: [
        {
          id: 'briar_hunt_done',
          label: 'Worth every scrape—onward to stronger hunts!',
          playerLine: "Great bounty and plenty of silk and pelts for the forge!",
          npcReaction: "Safe trails across Heartland, {classTitle}."
        }
      ]
    }
  ],
  'accept:quest_side_goblin_warfront_cull': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "SLAYER LODGE WARFRONT WARRANT: A quick raid won't scatter a goblin clan—march into Goblin Outpost, put down 50 raiders, and return to the Valenhold Quest Board for a 60% Weapon Scroll, Starlight Stones, and serious Hero XP.",
      replies: [
        {
          id: 'goblin_hunt_go',
          label: "50 Goblin Raiders? Pin my name to the warrant!",
          playerLine: "Fifty raiders at Goblin Outpost—signing the Slayer Lodge warfront warrant!",
          npcReaction: "Warrant stamped for {playerName}. Dodge their dagger volleys, watch for Cutthroat set drops, and collect once all 50 fall!"
        }
      ]
    }
  ],
  'stage:quest_side_goblin_warfront_cull:report_vex_goblin_cull': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Fifty Goblin Outpost raiders laid flat—collecting my warfront payout at the Valenhold Quest Board!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Valenhold Quest Board stamped PAID: fifty goblins routed! Your 60% Weapon Scroll, 5 Starlight Stones, and gold bounty are paid in full, {playerName}.",
      replies: [
        {
          id: 'goblin_hunt_done',
          label: "Ready for the next Frontier contract!",
          playerLine: "Massive haul—time to push down into Sunken Catacombs next!",
          npcReaction: "Fresh Slayer Contracts wait inside Vex's lodge whenever you want nonstop bounties."
        }
      ]
    }
  ],
  'accept:quest_side_catacomb_crusade': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "SANCTUARY ORDER CRUSADE WARRANT: Restless skeletons and bone archers overflow the Sunken Catacombs. Put 60 undead to rest and return to the Valenhold Quest Board for Starlight Stones, a Warding Charm, and a 60% Armor Scroll!",
      replies: [
        {
          id: 'crypt_hunt_go',
          label: "I'll lay those 60 undead to rest.",
          playerLine: "Signing the Sanctuary Crusade warrant—60 undead inside Sunken Catacombs won't stand long.",
          npcReaction: "Warrant sealed in sanctuary wax for {playerName}. Keep potions and food stocked for the deep crypt halls!"
        }
      ]
    }
  ],
  'stage:quest_side_catacomb_crusade:report_elara_crusade': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Sixty undead banished inside the Sunken Catacombs—turning in the Sanctuary Crusade warrant!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Valenhold Quest Board stamped PAID: sixty restless spirits given peace! Claim your Starlight Stones, Warding Charm, 60% Armor Scroll, and gold, {playerName}—your 2nd Job frontier campaign is rolling!",
      replies: [
        {
          id: 'crypt_hunt_done',
          label: 'Valenhold sleeps safer tonight.',
          playerLine: "Great payout—putting that Armor Scroll and those stones straight to work!",
          npcReaction: "Sanctuary blessing recorded. Safe roads beyond the Frontier, {playerName}."
        }
      ]
    }
  ],

  // === Regional Exploration & Story Arcs (Dunes, Frostpeak, Outpost, Catacombs, Canyon, Glacier, Caldera) ===
  'accept:quest_sands_of_compass': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "The guild scouts just sent word from the southern desert, {playerName}. Caravan routes through the Sunscorched Dunes are cut off, and Nomad Sage Zahra needs a proven {classTitle} at her camp.",
      replies: [
        {
          id: 'sands_acc_go',
          label: "I'll ride south and find Zahra!",
          playerLine: "Point me toward the Sunscorched Dunes, Lyra—I'll report to Zahra and clear the roads.",
          npcReaction: "Cross through Ashen Ruins south into the Sunscorched Dunes and find Nomad Sage Zahra at the Desert Waystone. Watch out for Dune Scorpions and Sand Djinns!"
        },
        {
          id: 'sands_acc_prep',
          label: 'What should I pack for the Dunes?',
          playerLine: "Is the desert really as nasty as the scouts say?",
          npcReaction: "Hotter than Orin's forge! Pack potions, Cleanse Draughts for scorpion venom, and cooked food. Zahra will brief you once you reach her camp."
        }
      ]
    }
  ],
  'stage:quest_sands_of_compass:meet_zahra': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Nomad Sage Zahra! Lyra sent me south from Valenhold Guild Hall—I heard the desert roads are in trouble."
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Bless Valenhold for sending a real {classTitle}! Dune Scorpions are ambushing our water runners and Sand Djinns are churning dust storms right over the oasis.",
      replies: [
        {
          id: 'sands_zahra_go',
          label: "Tell me how many to clear—I'm on it!",
          playerLine: "Leave the scorpions and djinns to me, Zahra! How many do we need to push back?",
          npcReaction: "Clear 3 Dune Scorpions and 2 Sand Djinns across the Sunscorched Dunes, then hurry back here so we can reopen the compass road!"
        },
        {
          id: 'sands_zahra_tactics',
          label: 'Any tips for fighting Sand Djinns?',
          playerLine: "I've dealt with desert beasts before, but what makes Sand Djinns tricky?",
          npcReaction: "Keep moving when their whirlwinds gather and drink a Cleanse Draught if a Scorpion clips you. Clear 3 Dune Scorpions and 2 Sand Djinns, then report straight back to camp!"
        }
      ]
    }
  ],
  'stage:quest_sands_of_compass:return_zahra': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The Dune Scorpions and Sand Djinns are driven back, Zahra—the desert trade road is clear again!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "You fought like a desert cyclone yourself, {playerName}! Every caravan from Valenhold to the oasis owes you thanks—and now you're ready to hear what's stirring up on Frostpeak!",
      replies: [
        {
          id: 'sands_done_next',
          label: "Happy to help—what's happening on Frostpeak?",
          playerLine: "Glad the caravans are safe! What's waiting up north in the snow?",
          npcReaction: "Take your desert rewards first—then speak to me whenever you're ready for Crown of Frostpeak!"
        },
        {
          id: 'sands_done_rest',
          label: "I'll resupply before heading north.",
          playerLine: "That sun was brutal—let me patch up my gear and stock rations before climbing into the frost.",
          npcReaction: "Smart {classTitle}! Rest by our oasis fires, check the Dunes Quest Board if you want extra contracts, and speak to me when you're ready for Frostpeak."
        }
      ]
    }
  ],

  'accept:quest_crown_of_frostpeak': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Our northern signal fires went dark three nights ago, {playerName}. Frostwarden Eirik is holding Frostpeak Summit alone against Yetis and Glacier Wyrms—will you carry Valenhold's aid up the mountain?",
      replies: [
        {
          id: 'frost_acc_go',
          label: "I'm climbing Frostpeak right away!",
          playerLine: "Eirik won't have to hold that ridge alone—I'm heading up to Frostpeak Summit!",
          npcReaction: "Pack warm cloaks and strong potions, {classTitle}. Find Frostwarden Eirik at the northern watch camp and tell him Zahra sent Valenhold's best!"
        },
        {
          id: 'frost_acc_signals',
          label: 'Why did the northern signal fires go dark?',
          playerLine: "Eirik isn't the type to let his watch fires die—what hit the Summit so hard?",
          npcReaction: "Scouts saw Glacier Wyrms circling the mountain rune seal and Frost Yetis smashing the supply sleds. Climb to Frostpeak Summit and reinforce Eirik before the seal gives out!"
        }
      ]
    }
  ],
  'stage:quest_crown_of_frostpeak:meet_eirik': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Frostwarden Eirik! Nomad Sage Zahra and Valenhold sent me up the pass to help hold Frostpeak!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "About time reinforcements showed up—and you don't even look frostbitten, {playerName}! Frost Yetis and Glacier Wyrms are hammering our ward stones, and the mountain rune seal is cracking.",
      replies: [
        {
          id: 'frost_eirik_go',
          label: 'Give me the battle plan, Eirik!',
          playerLine: "Tell me what needs killing and what needs sealing!",
          npcReaction: "Drive back 3 Frost Yetis and 2 Glacier Wyrms on Frostpeak Summit, attune a fresh rune at any Arcane Altar, and bring word straight back to me!"
        },
        {
          id: 'frost_eirik_seal',
          label: 'How do I reinforce the mountain rune seal?',
          playerLine: "I can handle the Yetis and Wyrms—what kind of rune does the ward stone need?",
          npcReaction: "Any freshly attuned rune from an Arcane Altar will lock the crack tight once the pack is thinned! Bring down 3 Frost Yetis and 2 Glacier Wyrms, craft a rune, and hurry back here."
        }
      ]
    }
  ],
  'stage:quest_crown_of_frostpeak:return_eirik': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Yetis and Wyrms pushed back, and the mountain rune is freshly attuned, Eirik!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "By the northern winds—you actually tamed Frostpeak Summit, {playerName}! You've earned every bit of this Summit reward and my deepest respect!",
      replies: [
        {
          id: 'frost_done_toast',
          label: 'Nothing beats a good mountain brawl!',
          playerLine: "Cold wind, tough wyrms, great loot—anytime, Eirik!",
          npcReaction: "Hah! Spoken like a legend of the peaks. Rest by the brazier whenever you pass through!"
        },
        {
          id: 'frost_done_beyond',
          label: 'What lies beyond Glacier Ridge?',
          playerLine: "With the Summit steady, what's waiting farther along the high pass?",
          npcReaction: "Glacier Ridge leads toward the volcanic heart of the Obsidian Caldera—where fire never dies. Strengthen your gear here and speak to Lyra or Vex when you're ready for the final march!"
        }
      ]
    }
  ],

  'accept:quest_goblin_raiders': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Goblin scouts are digging fresh trenches at the Goblin Outpost, {playerName}. Before they raid another farm, I need someone sharp to hit their camp and thin out 6 raiders.",
      replies: [
        {
          id: 'raiders_acc_go',
          label: "Six goblins? I'll clear the outpost right now.",
          playerLine: "Leave those raiders to me, Vex—I'll sweep the Goblin Outpost and report back.",
          npcReaction: "Sharp blades, hero! Clear 6 foes inside Goblin Outpost and report back to me for a Cutthroat Bandana and bounty gold."
        }
      ]
    }
  ],
  'stage:quest_goblin_raiders:report_vex_outpost': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Six Goblin Outpost raiders cleared out, Vex—they won't be ambushing wagons tonight!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Clean work, {playerName}! Take this Cutthroat Bandana and gold bounty—you're ready for deeper crypts now.",
      replies: [
        {
          id: 'raiders_done_ok',
          label: 'Nice bandana—thanks, Vex!',
          playerLine: "This Cutthroat Bandana fits great—thanks, Vex!",
          npcReaction: "Keep sharpening your gear; the Sunken Catacombs hit a lot harder than goblins!"
        }
      ]
    }
  ],

  'accept:quest_catacomb_seals': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "The ancient prayer seals beneath the Sunken Catacombs are weakening, {playerName}. Restless dead are spilling upward—could you banish 8 foes down there so I can mend the wards?",
      replies: [
        {
          id: 'seals_acc_go',
          label: "I'll clear the Catacombs and protect Valenhold.",
          playerLine: "Don't worry, Sister Elara—I'll head into the Sunken Catacombs and banish 8 undead.",
          npcReaction: "Walk in the light, {playerName}. Return safely once the halls quiet down—I have Cleanse Draughts and an Emerald Ring waiting for you."
        }
      ]
    }
  ],
  'stage:quest_catacomb_seals:return_elara_catacombs': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The Sunken Catacombs are quiet again, Sister Elara—eight undead banished back to rest."
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Bless you, {playerName}! I can feel the Sanctuary seals holding firm again. Take these Cleanse Draughts and an Emerald Ring for the battles ahead!",
      replies: [
        {
          id: 'seals_done_ok',
          label: 'Always glad to keep the Sanctuary safe.',
          playerLine: "Thank you, Sister Elara—those Cleanse Draughts will definitely come in handy!",
          npcReaction: "May peace walk beside you wherever the road leads next."
        }
      ]
    }
  ],

  'accept:quest_canyon_mirage': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Heat illusions in Mirage Canyon have grown violent, {playerName}—Stalkers and Djinns are trapping wandering nomads. Clear 8 foes inside Mirage Canyon and I'll gift you Mirage Strider Boots.",
      replies: [
        {
          id: 'canyon_acc_go',
          label: "I'll march into Mirage Canyon and clear them out!",
          playerLine: "No mirage is going to stop me, Zahra—I'll clear 8 foes in Mirage Canyon!",
          npcReaction: "Keep water and Cleanse Draughts close! Defeat 8 foes in Mirage Canyon and return safely to camp."
        }
      ]
    }
  ],
  'stage:quest_canyon_mirage:return_zahra_canyon': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Mirage Canyon is pacified, Zahra—eight Stalkers and Djinns cleared out!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "May the desert stars guard you, {playerName}! Wear these Mirage Strider Boots with honor—you move faster than the canyon wind!",
      replies: [
        {
          id: 'canyon_done_ok',
          label: 'These boots feel weightless—thank you!',
          playerLine: "Incredible craftsmanship, Zahra—thank you!",
          npcReaction: "You earned them ten times over. Safe trails across the sands!"
        }
      ]
    }
  ],

  'accept:quest_glacier_watch': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Rime Knights and Wyrms have surged onto Glacier Ridge, {playerName}, cutting off our high pass toward the Obsidian Caldera. Defeat 8 monsters on Glacier Ridge to secure the watch!",
      replies: [
        {
          id: 'glacier_acc_go',
          label: "I'll secure Glacier Ridge and open the pass!",
          playerLine: "I've handled Frostpeak before, Lyra—I'll sweep Glacier Ridge and report back!",
          npcReaction: "Bundle up, {classTitle}! Defeat 8 monsters on Glacier Ridge and return to me in Valenhold for Frostguard War-Gauntlets."
        }
      ]
    }
  ],
  'stage:quest_glacier_watch:return_lyra_glacier': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Glacier Ridge is secure, Lyra—eight monsters driven off the frozen pass!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Outstanding work, {playerName}! Take these Frostguard War-Gauntlets—the volcanic road to the Obsidian Caldera is now open to you!",
      replies: [
        {
          id: 'glacier_done_ok',
          label: 'Next stop: the Obsidian Caldera!',
          playerLine: "Thanks, Lyra! Time to see what waits in the Obsidian Caldera!",
          npcReaction: "Steel yourself—the Caldera is our fiercest proving ground yet!"
        }
      ]
    }
  ],

  'accept:quest_caldera_reckoning': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Ready for the hottest crucible in the realm, {playerName}? Push into the Obsidian Caldera, smash 8 outer vanguard foes and 6 Caldera Core horrors, and claim an Ashfire Sovereign Mantle!",
      replies: [
        {
          id: 'caldera_acc_go',
          label: "I'm ready for the Caldera—sign me up!",
          playerLine: "Let's test my build against the fiercest monsters in Lutik—I'm heading into the Caldera!",
          npcReaction: "Bring Supreme Potions and Cleanse Draughts! Break the Caldera vanguard and Core, then come claim your Sovereign relic."
        },
        {
          id: 'caldera_acc_intel',
          label: 'Is anyone holding a watch inside the Caldera?',
          playerLine: "Any friendly faces down by the volcanic rim, or am I completely on my own?",
          npcReaction: "Ash-Watcher Ignis keeps a stone lookout by the Caldera entrance—talk to him if you want volcanic lore or tips before diving into Caldera Core!"
        }
      ]
    }
  ],
  'stage:quest_caldera_reckoning:return_vex_caldera': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Both the Obsidian Caldera vanguard and the Caldera Core are broken, Vex!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Legendary! Few heroes return from Caldera Core unscathed, {playerName}. Wear this Ashfire Sovereign Mantle—you've earned every thread of it!",
      replies: [
        {
          id: 'caldera_done_ok',
          label: "Best fight I've had yet!",
          playerLine: "That was intense—thanks for the Sovereign Mantle, Vex!",
          npcReaction: "You're officially in the top tier of Valenhold champions now!"
        },
        {
          id: 'caldera_done_rift',
          label: "I felt something deeper stirring in the Core.",
          playerLine: "The magma shook right as the last vanguard fell—is the Caldera really quiet?",
          npcReaction: "Sharp instincts, {classTitle}. Lyra's scouts spotted a volcanic rift tearing open inside Caldera Core—talk to her as soon as you've caught your breath!"
        }
      ]
    }
  ],

  // === Trophy Collection Quests (Briarwood, Ashen Citadel, Mirage, Glacier, Caldera) ===
  'accept:quest_briar_hunt': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "My timber wagons keep getting stalked by Briarwood wolves and brutes, {playerName}. Bring me 4 Briarwolf Fangs as proof you've thinned the pack, and I'll stitch you a Briarstalker Tunic!",
      replies: [
        {
          id: 'briarfang_acc_go',
          label: "Four Briarwolf Fangs—I'll bring them right back!",
          playerLine: "Sounds like a fair trade, Rowan—I'll hunt Briarwood Thicket and gather 4 Briarwolf Fangs.",
          npcReaction: "Hunt wolves, spiders, or brutes in Briarwood Thicket—the fangs go straight into your Quest Bag so they never clog your pack!"
        }
      ]
    }
  ],
  'stage:quest_briar_hunt:deliver_briar_fangs': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Four sharp Briarwolf Fangs straight from Briarwood Thicket, Rowan!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Fine trophies, {playerName}! Here's your freshly stitched Briarstalker Tunic—tough leather to keep those Briarwood thorns off your ribs!",
      replies: [
        {
          id: 'briarfang_done_ok',
          label: 'Looks awesome—thanks, Rowan!',
          playerLine: "Appreciate the new armor, Rowan—time to break it in!",
          npcReaction: "Wear it well out on the trails!"
        }
      ]
    }
  ],

  'accept:quest_ashen_vanguard': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Deep past Ashen Ruins stands the Ashen Citadel, {playerName}, guarded by Crypt Dreadblades and Ashen Golems. Pry 4 Ashen Citadel Sigils from them and I'll arm you with a Vanguard Crested Helm and Citadel Signet.",
      replies: [
        {
          id: 'ashen_acc_go',
          label: "I'll claim 4 Citadel Sigils for you, Vex!",
          playerLine: "Dreadblades and Golems? Bring 'em on—I'll bring back 4 Ashen Citadel Sigils!",
          npcReaction: "Cross south through Ashen Ruins into Ashen Citadel and pry those 4 sigils loose. Watch the Golems' heavy slams!"
        }
      ]
    }
  ],
  'stage:quest_ashen_vanguard:deliver_citadel_sigils': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Four Ashen Citadel Sigils, Vex—pulled right off the Citadel's guardians!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Well struck, {playerName}! Take this Vanguard Crested Helm and Citadel Signet—you're geared for the desert now.",
      replies: [
        {
          id: 'ashen_done_ok',
          label: 'Solid steel—on to the Dunes!',
          playerLine: "This helm and ring are huge upgrades—thanks, Vex!",
          npcReaction: "Make Valenhold proud out in the Sunscorched Dunes!"
        }
      ]
    }
  ],

  'accept:quest_mirage_relics': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Ancient Mirage Sun-Prisms are trapped inside the Mirage Stalkers and Sand Djinns of Mirage Canyon, {playerName}. Gather 4 Sun-Prisms for our oasis shrine and I will gift you a Sunfire Signet Band.",
      replies: [
        {
          id: 'mirage_acc_go',
          label: "I'll recover all 4 Mirage Sun-Prisms!",
          playerLine: "Count on me, Zahra—I'll hunt Mirage Canyon and bring back 4 Sun-Prisms!",
          npcReaction: "Hunt Mirage Stalkers and Sand Djinns in Mirage Canyon—may the canyon breeze keep you swift!"
        }
      ]
    }
  ],
  'stage:quest_mirage_relics:deliver_mirage_prisms': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Four glowing Mirage Sun-Prisms for the oasis shrine, Zahra!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Pure desert starlight! Wear this Sunfire Signet Band with the gratitude of every oasis nomad, {playerName}!",
      replies: [
        {
          id: 'mirage_done_ok',
          label: "It's shining with desert fire—thank you!",
          playerLine: "What a ring—thank you, Zahra!",
          npcReaction: "May its warmth guard you even on the frozen peaks of Frostpeak!"
        }
      ]
    }
  ],

  'accept:quest_glacier_shards': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Want armor forged from eternal ice, {playerName}? Head east onto Glacier Ridge, shatter 4 Permafrost Core Shards off its Rime Knights and Wyrms, and I'll fit you in a Frostguard Cuirass!",
      replies: [
        {
          id: 'glaciershard_acc_go',
          label: "Four Permafrost Shards coming right up!",
          playerLine: "A Frostguard Cuirass? Say no more, Eirik—I'm heading onto Glacier Ridge!",
          npcReaction: "Keep your feet moving against their freeze waves and bring back 4 Permafrost Core Shards!"
        }
      ]
    }
  ],
  'stage:quest_glacier_shards:deliver_glacier_shards': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Four Permafrost Core Shards right off Glacier Ridge, Eirik—still freezing cold!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Flawless rime-crystal! This Frostguard Cuirass will hold back even the fires of the Caldera, {playerName}!",
      replies: [
        {
          id: 'glaciershard_done_ok',
          label: 'Heavy, cold, and unbreakable—thanks, Eirik!',
          playerLine: "Now THAT feels like real endgame armor—thank you, Eirik!",
          npcReaction: "Wear it proudly into the volcanic depths!"
        }
      ]
    }
  ],

  'accept:quest_caldera_heart': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Listen close, {playerName}—my forge fire burns hot, but nothing tempers legendaries like volcanic heart-stone! Slay Ash Sentinels and Infernal Behemoths inside Caldera Core for 5 Caldera Ember Cores, and I'll trade you Obsidian Bars and my rarest Masterwork Legend Scroll!",
      replies: [
        {
          id: 'ember_acc_go',
          label: "Five Caldera Ember Cores—I'll bring the volcano to your anvil!",
          playerLine: "A Masterwork Legend Scroll and Obsidian Bars?! I'm diving straight into Caldera Core, Orin!",
          npcReaction: "Haha—that's my favorite {classTitle}! Watch the magma pools in Caldera Core and bring me 5 glowing Ember Cores!"
        }
      ]
    }
  ],
  'stage:quest_caldera_heart:deliver_ember_cores': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Stand back, Orin—five blazing Caldera Ember Cores straight from Caldera Core!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "By the stars—feel that heat! My whole anvil is humming! Take these Obsidian Bars and my rarest 10% Masterwork Legend Scroll, {playerName}—you're a smith's dream hero!",
      replies: [
        {
          id: 'ember_done_ok',
          label: "Let's forge something legendary!",
          playerLine: "Can't wait to put these Obsidian Bars and Legend Scroll to work, Orin!",
          npcReaction: "My forge is always lit for you, champion!"
        }
      ]
    }
  ],

  'accept:quest_ignis_reckoning': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "This is the final trial of the Caldera, {playerName}. Infernal Behemoths are tearing open a volcanic rift inside Caldera Core. Slay 3 Infernal Behemoths, attune a sealing rune at any Arcane Altar, and return to claim the Caldera Heart Amulet!",
      replies: [
        {
          id: 'ignis_acc_go',
          label: "I'll slay the Behemoths and seal the rift!",
          playerLine: "Valenhold won't burn on my watch, Lyra—I'll defeat 3 Infernal Behemoths and attune the sealing rune!",
          npcReaction: "All of Valenhold stands behind you, {classTitle}. Bring down 3 Infernal Behemoths in Caldera Core, craft 1 rune at any Arcane Altar, and return victorious!"
        },
        {
          id: 'ignis_acc_fate',
          label: 'What happens if the volcanic rift stays open?',
          playerLine: "How bad is this rift inside Caldera Core, Lyra?",
          npcReaction: "Left unchecked, molten tremors would crack Glacier Ridge and spill ash straight across the Heartland. Fell 3 Infernal Behemoths, bind a sealing rune at an Arcane Altar, and close it for good!"
        }
      ]
    }
  ],
  'stage:quest_ignis_reckoning:return_lyra_caldera': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Three Infernal Behemoths felled and the sealing rune is cast—the volcanic rift in Caldera Core is sealed, Lyra!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "All of Valenhold owes you an eternal debt, {playerName}! Accept this Caldera Heart Amulet—true Sovereign of the Realm!",
      replies: [
        {
          id: 'ignis_done_hero',
          label: 'From Starfall Isle all the way to the Caldera!',
          playerLine: "What a journey—from my first slime outside Valenhold to sealing the Caldera rift!",
          npcReaction: "And your legend has only begun, {playerName}. Every tavern from Mirrorlake to Frostpeak will sing your name!"
        },
        {
          id: 'ignis_done_endgame',
          label: 'What challenges still await a Sovereign?',
          playerLine: "Now that the Caldera rift is sealed, where does a {classTitle} test their limits next?",
          npcReaction: "Challenge Mythic Rifts, hunt World Bosses across the eras, master every Zone Diary, and forge Masterwork relics at the Master Foundry!"
        }
      ]
    }
  ],

  'accept:quest_msq_ashen_vanguard': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Good steel arrives at last, {playerName}! Orc Marauders and Ember Imps have overrun Ashen Ruins, and Dreadblades hold Ashen Citadel to the south—cutting off our caravan road to Sunscorched Dunes. Will you spearhead the breakthrough?",
      replies: [
        {
          id: 'ashen_msq_acc_go',
          label: "Count me in—I'll break the blockade!",
          playerLine: "I'm ready, Marshal Kaelen! Tell me where to hit the Ruins and Citadel vanguard first.",
          npcReaction: "Break 8 Orc Marauders or Ember Imps here in Ashen Ruins, then push south into Ashen Citadel to crush 6 Dreadblades or Golems. Report back once the eastern road is clear!"
        },
        {
          id: 'ashen_msq_acc_reward',
          label: 'What is holding the eastern caravan road?',
          playerLine: "Why are Dreadblades reinforcing Ashen Citadel so heavily right now?",
          npcReaction: "They've forged a war-core out of molten titan slag to seal the pass to Sunscorched Dunes. Shatter their lines in the Ruins and Citadel, and I'll hand you our captured Emberforged Titan Core!"
        }
      ]
    }
  ],
  'stage:quest_msq_ashen_vanguard:report_kaelen_vanguard': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Both Ashen Ruins and the Ashen Citadel blockade are broken, Marshal Kaelen—the road to Sunscorched Dunes stands open!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Masterfully fought, {playerName}! Our desert couriers are already saddling up for Sunscorched Dunes. Take this Emberforged Titan Core and Vanguard cache—Lyra at Valenhold Guild Hall has urgent word from Nomad Sage Zahra!",
      replies: [
        {
          id: 'ashen_msq_done_forge',
          label: "I'll take this Titan Core straight to the Master Foundry!",
          playerLine: "An Emberforged Titan Core! Orin's Master Foundry is going to roar with this!",
          npcReaction: "Pair it with Mithril Bars at a Tier 3 Master Foundry to forge an Ashen Sovereign weapon—it'll serve you well in the desert sands ahead!"
        },
        {
          id: 'ashen_msq_done_dunes',
          label: "I'll check in with Lyra and ride for the Dunes.",
          playerLine: "Good to see the vanguard holding strong, Kaelen. I'll head back to Lyra and see what Zahra needs!",
          npcReaction: "Safe travels, {classTitle}—and check the Ruins Quest Board anytime you want extra contracts out here on the front!"
        }
      ]
    }
  ],

  'accept:quest_hunt_outpost_catacombs': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "POSTED BY SCOUT CAPTAIN DREN: Goblin raiders keep swarming the timber stockade, {playerName}! Defeat 25 monsters in Goblin Outpost and return to this board for your frontier payout.",
      replies: [
        {
          id: 'hunt_outpost_go',
          label: "I'll clear 25 raiders at Goblin Outpost!",
          playerLine: "Consider the stockade cleared—I'll take down 25 Goblin Outpost raiders and claim the bounty.",
          npcReaction: "Warrant pinned! Defeat 25 foes in Goblin Outpost and return to the Outpost Bounty Board for your reward."
        },
        {
          id: 'hunt_outpost_tips',
          label: 'Any tips for hunting here?',
          playerLine: "Anything to watch out for around the Goblin Outpost trenches?",
          npcReaction: "Keep an eye on Goblin Scouts sniping from range and pair this warrant with daily board contracts to double your XP!"
        }
      ]
    }
  ],
  'stage:quest_hunt_outpost_catacombs:claim_outpost_board': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Twenty-five Goblin Outpost raiders cleared out—turning in the frontier warrant!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Warrant verified by Captain Dren's mark, {playerName}! Collect your Era 2 Hero XP, gold, Starlight Stones, and 60% Weapon Scroll from the bounty chest.",
      replies: [
        {
          id: 'hunt_outpost_done_ok',
          label: 'Great haul—on to Sunken Catacombs!',
          playerLine: "Solid bounty—time to push deeper into the frontier!",
          npcReaction: "The timber roads stay clear thanks to heroes like you, {classTitle}!"
        },
        {
          id: 'hunt_outpost_done_more',
          label: "I'll grab a daily contract while I'm here.",
          playerLine: "Let's see what other contracts are pinned to the Outpost Board today!",
          npcReaction: "Fresh contracts rotate daily—check back anytime!"
        }
      ]
    }
  ],

  'accept:quest_hunt_ruins_citadel': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "POSTED BY MARSHAL KAELEN: Orc warbands and Ember Imps are choking the ruins courtyard, {playerName}. Defeat 25 monsters in Ashen Ruins and report back to this warboard!",
      replies: [
        {
          id: 'hunt_ruins_go',
          label: "I'll break 25 warband foes in Ashen Ruins!",
          playerLine: "I'll push those Orc Marauders and Ember Imps straight back—25 kills coming right up.",
          npcReaction: "Warfront order signed! Defeat 25 foes in Ashen Ruins and return to the Shattered Citadel Warboard to collect your payout."
        },
        {
          id: 'hunt_ruins_tips',
          label: 'What makes the Ashen Ruins warband dangerous?',
          playerLine: "Should I pack anything special for the Orc Marauders and Ember Imps?",
          npcReaction: "Orc Marauders cleave hard in packs while Ember Imps hurl fire bolts—bring strong potions and check Marshal Kaelen's quest while you're out there!"
        }
      ]
    }
  ],
  'stage:quest_hunt_ruins_citadel:claim_ruins_board': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Twenty-five Ashen Ruins warband foes defeated—signing off on Marshal Kaelen's warfront warrant!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Warfront seal stamped, {playerName}! Marshal Kaelen authorizes your Era 3 Hero XP, gold, Starlight Stones, and Warding Charm!",
      replies: [
        {
          id: 'hunt_ruins_done_ok',
          label: 'The Ruins courtyard is ours!',
          playerLine: "Good fight out there—ready to march toward Ashen Citadel and the Dunes!",
          npcReaction: "Valenhold's vanguard stands stronger for every blade you shatter, {classTitle}!"
        },
        {
          id: 'hunt_ruins_done_forge',
          label: "Time to put these Starlight Stones to work!",
          playerLine: "These Starlight Stones and Warding Charm will go straight into upgrading my gear!",
          npcReaction: "Sharp steel wins wars—return to the Warboard anytime for fresh Era 3 contracts!"
        }
      ]
    }
  ],

  'accept:quest_lair_mill_cellar': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Thank the stars—someone with a real weapon! Cellar Gnawers burrowed straight under my Old Mill and started tearing through my flour sacks. Could you duck down the cellar doors behind me and clear out 6 of 'em, {playerName}?",
      replies: [
        {
          id: 'mill_cellar_acc_go',
          label: "Count on me—I'll clear out those Cellar Gnawers!",
          playerLine: "Leave it to me, Tobias! I'll climb down into the Old Mill Cellar and deal with 6 Cellar Gnawers.",
          npcReaction: "You're a lifesaver, {playerName}! The cellar doors are right behind me—watch your boots in the dark and come back when the grain's safe!"
        }
      ]
    }
  ],
  'stage:quest_lair_mill_cellar:report_miller_tobias': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Your cellar's quiet again, Tobias—cleared out 6 Cellar Gnawers from between the grain crates!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Bless your blade, {playerName}! Not a single gnawer left chewing my harvest! Here—take this coin, fresh grilled perch, and healing potions for the road.",
      replies: [
        {
          id: 'mill_cellar_done_ok',
          label: 'Happy to help out the Old Mill!',
          playerLine: "Glad to save the flour stores, Tobias! Always happy to lend a hand.",
          npcReaction: "Safe travels across Whispering Meadows, {playerName}—and stop by Slime Crack down southwest if you're looking for another lively cave!"
        }
      ]
    }
  ],

  'accept:quest_lair_prospector_shaft': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "See that timbered drift right behind me, {playerName}? My Collapsed Mine Pocket is overrun with Cavern Swoopers and a big Quarry Moss Golem. Drive off 5 swoopers and shatter that golem, and I'll split my prospector stash with you!",
      replies: [
        {
          id: 'prospector_acc_go',
          label: "I'll clear your Collapsed Mine Pocket!",
          playerLine: "Sounds like my kind of fight, Durn! I'll head into the shaft, clear 5 Cavern Swoopers, and crack that Moss Golem.",
          npcReaction: "Hah—spoken like a fearless {classTitle}! Keep your lantern high and watch for diving wings in the dark!"
        }
      ]
    }
  ],
  'stage:quest_lair_prospector_shaft:report_prospector_durn': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The shaft is yours again, Durn—scattered the Cavern Swoopers and shattered the Quarry Moss Golem!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "By my pickaxe, you actually cracked that moss-backed boulder wide open! Take these Starlight Stones and a 60% Weapon Scroll—you earned every ounce of 'em, {playerName}!",
      replies: [
        {
          id: 'prospector_done_ok',
          label: 'Good luck pulling ore out of that vein!',
          playerLine: "Thanks, Durn! Those Starlight Stones and scroll will come in handy—happy prospecting!",
          npcReaction: "Swing by anytime you want to mine that pocket or spar with the cave critters, {playerName}!"
        }
      ]
    }
  ],

  'accept:quest_lair_goblin_hut': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Glad you're here, {playerName}. A gang of Goblin Looters hammered together a smoky Raider Hut on the east ridge and started hitting our Sunbrook supply wagons. Ready to raid their hut and rout 6 Goblin Looters?",
      replies: [
        {
          id: 'goblin_hut_acc_go',
          label: "Let's break up their Raider Hut!",
          playerLine: "No goblin gang is robbing Heartland caravans on my watch, Mara—I'll clear 6 Goblin Looters inside their hut!",
          npcReaction: "Love the spirit, {classTitle}! Head east past the bridge to the crooked timber hut and hit 'em hard before they scatter!"
        }
      ]
    }
  ],
  'stage:quest_lair_goblin_hut:report_scout_mara': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Six Goblin Looters sent packing inside their Raider Hut—the Sunbrook road is clear, Mara!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Crisp work, {playerName}! Our river carts can cross Sunbrook safely again. Here's your full watch bounty, seared trout, and scholar elixirs!",
      replies: [
        {
          id: 'goblin_hut_done_ok',
          label: 'Glad to keep Sunbrook Crossing safe!',
          playerLine: "Always happy to clear out raiders, Mara—keep an eye on that ridge!",
          npcReaction: "Count on it, {playerName}. Safe roads to Briarwood and beyond!"
        }
      ]
    }
  ],

  'accept:quest_lair_spider_hollow': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "See those silver strands drifting down the east King's Road from Briarwood Chapel & Hollow, {playerName}? A huge Broodspinner dug into Spider Hollow past the ruined chapel and her brood is creeping onto the road. Thin out 5 Briar Spiders inside the hollow and take down the Broodspinner!",
      replies: [
        {
          id: 'spider_hollow_acc_go',
          label: "I'll clear Spider Hollow and face the Broodspinner!",
          playerLine: "Point me east toward the chapel grounds, Kaelen—I'll cut through 5 Briar Spiders and bring down the Broodspinner.",
          npcReaction: "Stay light on your feet inside the hollow, {playerName}. Don't let her venom trap you against the stone columns!"
        }
      ]
    }
  ],
  'stage:quest_lair_spider_hollow:report_ranger_kaelen': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Spider Hollow is clear, Kaelen—the brood is thinned out and the Broodspinner won't threaten the road again!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Cleanest hunt I've seen in Briarwood all season, {playerName}! Take these Starlight Stones, a Warding Charm, and your full Ranger bounty.",
      replies: [
        {
          id: 'spider_hollow_done_ok',
          label: "Briarwood's trails are open again!",
          playerLine: "Glad the King's Road is clear, Kaelen—I'll put this Warding Charm to good use!",
          npcReaction: "Good hunting ahead, {classTitle}—keep your bow or blade ready for Blightwood Outskirts and Blightwood Heart!"
        }
      ]
    }
  ],

  'accept:quest_lair_blight_burrow': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Feel the spores drifting west out of Blightwood Heart, {playerName}? Blight Spore Wardens have rooted inside the Blighted Root Cavern on the far east ridge and are poisoning our ancient elderwoods. Press east past my ward-ring, descend beneath the roots, and purge 4 Blight Spore Wardens!",
      replies: [
        {
          id: 'blight_burrow_acc_go',
          label: "I'll descend into the Root Cavern and purge the blight!",
          playerLine: "I won't let the ancient glade wither, Sylvi—I'll head east into Blightwood Heart, enter the Blighted Root Cavern, and defeat 4 Blight Spore Wardens.",
          npcReaction: "May clean flame guide your strikes, {playerName}. Purge 4 Spore Wardens beneath the roots and return to my ward-camp here in Blightwood Outskirts!"
        }
      ]
    }
  ],
  'stage:quest_lair_blight_burrow:report_warden_sylvi': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Four Blight Spore Wardens purged inside the Blighted Root Cavern—the air down there is already clearing, Sylvi!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "You can feel the ancient elderwoods breathing again! Accept these Starlight Stones, Waystone Runes, and a 60% Armor Scroll—the whole glade thanks you, {playerName}.",
      replies: [
        {
          id: 'blight_burrow_done_ok',
          label: 'Honored to protect Blightwood!',
          playerLine: "Glad the elderwoods are safe, Sylvi—onward to the Frontier!",
          npcReaction: "Walk tall beyond Heartland, {playerName}—you are more than ready for the Guarded Frontier Gate!"
        }
      ]
    }
  ],

  // === Era 1 Cross-Skill & Exploration Quests (Hearth & Hunt, Slime Crack Delve, Heartwood Masterwork) ===
  'accept:quest_era1_hearth_and_hunt': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Smell that woodsmoke drifting out from Valenhold's ovens, {playerName}? Ever since the Wild Boars started rooting up the north meadow, I've been dreaming of a proper Hearty Boar Roast—boar haunch, fresh Sunleaf herbs, and oak fire. Think you're up for hunting, foraging, and cooking one?",
      replies: [
        {
          id: 'hearth_hunt_acc_cook',
          label: "Hunt boars, pick herbs, and roast dinner? Count me in!",
          playerLine: "Hunting, foraging, and cooking all in one run—sounds like my kind of afternoon, Tobias! What do I need?",
          npcReaction: "Hah, that's the spirit! Bring down 3 Wild Boars here in Whispering Meadows for a Wild Boar Haunch, pick 2 Sunleaf Herbs, and sear a Hearty Boar Roast at any Tier 2+ Brick Kitchen (Hilda's Bakery, Valenhold's Tavern Kitchen, Mirrorlake, or Whisperwood)!"
        },
        {
          id: 'hearth_hunt_acc_why',
          label: 'Is a Boar Roast really stronger than fish?',
          playerLine: "Why go through all that trouble when I can grill a perch on a stick?",
          npcReaction: "Perch patches a scrape, {classTitle}, sure—but a Herb-Seared Skewer speeds up all your gathering, and a Hearty Boar Roast gives +10 ATK/MAG, +8 DEF, and steady regen! Monsters and skills feed right into each other out here."
        }
      ]
    }
  ],
  'stage:quest_era1_hearth_and_hunt:report_tobias_roast': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "You weren't kidding, Tobias—that Hearty Boar Roast came off the brick hearth smelling incredible!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "I could smell the Sunleaf sear all the way from the Old Mill, {playerName}! Take this coin, a pair of Herb-Seared Perch Skewers for your next gathering trip, and extra Boar Roast platters for the road.",
      replies: [
        {
          id: 'hearth_hunt_done_ok',
          label: 'Nothing beats fighting on a full stomach!',
          playerLine: "Much appreciated, Tobias! I'll keep an eye out for monster reagents whenever I'm hunting now.",
          npcReaction: "Smart {classTitle}! Wait till you try Woodsman's Fish Chowder or a full Heartland Banquet at Valenhold's Tavern Kitchen!"
        }
      ]
    }
  ],

  'accept:quest_era1_slime_crack_delve': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "{playerName}, a moment? Rangers patrolling Whispering Meadows found a glowing fissure along the southwest cliffs—they call it Slime Crack. The Crystal Slimes down inside drop pure Viscous Slime Gel that turns ordinary Sunleaf into a Prospector's Fortune Tonic!",
      replies: [
        {
          id: 'slime_delve_acc_go',
          label: "I'll find Slime Crack and brew the tonic!",
          playerLine: "A hidden cavern and a gathering tonic? Tell me where to look, Sister Elara!",
          npcReaction: "Follow the southwest rock shelf in Whispering Meadows until you spot the glowing crack. Clear 4 Crystal Slimes inside, collect Viscous Slime Gel, then brew 1 Prospector's Fortune Tonic inside the Sanctuary Apothecary right beside us!"
        },
        {
          id: 'slime_delve_acc_perk',
          label: "What does a Prospector's Fortune Tonic do?",
          playerLine: "What makes this Prospector's Tonic worth delving into a slime cave for?",
          npcReaction: "One sip speeds up Fishing, Woodcutting, Mining, Herblore, and Enchanting by 15% AND boosts your Double Harvest chance by 18%—and because it's an elixir, it stacks right on top of cooked food!"
        }
      ]
    }
  ],
  'stage:quest_era1_slime_crack_delve:report_elara_slime_crack': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Found Slime Crack, cleared the Crystal Slimes, and brewed a fresh Prospector's Fortune Tonic inside the Sanctuary Apothecary, Sister Elara!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Look at that emerald shimmer in the flask—flawless brewing, {playerName}! Keep two extra Prospector's Tonics and these Starlight Stones from the Sanctuary stores.",
      replies: [
        {
          id: 'slime_delve_done_ok',
          label: "Time to stack this with food and hit the quarry!",
          playerLine: "Thanks, Sister Elara! Now my fishing, mining, and woodcutting trips are going to fly.",
          npcReaction: "And remember, {playerName}—every secret lair hidden across Heartland Valleys holds its own special reagent and a first-discovery cache. Keep exploring!"
        }
      ]
    }
  ],

  'accept:quest_era1_heartwood_masterwork': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "You've grown strong across the Heartland, {playerName}—strong enough for an ancient craft few remember. Beneath Blightwood Glade's east ridge lies the Blighted Root Cavern, and within its guardians—or Elder Blightwood himself—beats an Elder Blightwood Heartcore.",
      replies: [
        {
          id: 'heartwood_mw_acc_forge',
          label: "I'll recover a Heartcore and forge a Masterwork!",
          playerLine: "An Elder Blightwood Heartcore? Tell me what Masterwork Orin and I can forge from it!",
          npcReaction: "Any of the Heartland Sovereign Masterworks—Greatsword, Warbow, Runestaff, or Sovereign Mantle! Uncover the Blighted Root Cavern, bring a Heartcore to Orin inside his Valenhold Grand Smithy, and temper your own Masterwork at his Tier 3 Indoor Foundry!"
        },
        {
          id: 'heartwood_mw_acc_sources',
          label: 'Where else can I earn a Blightwood Heartcore?',
          playerLine: "Where should I hunt if I want to earn an Elder Blightwood Heartcore?",
          npcReaction: "Elder Blightwood always drops one on defeat, and both the Blight Spore Wardens inside Blighted Root Cavern and the Crypt Warden in Moonlit Crypt can yield one too. You'll also need Iron Bars, Silver Birch, Silk or Golem Shards from across Heartland!"
        }
      ]
    }
  ],
  'stage:quest_era1_heartwood_masterwork:deliver_heartcore_to_orin': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Forgemaster Orin! Warden Sylvi sent me—take a look at this Elder Blightwood Heartcore!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "BWAHAHA! By the bellows, {playerName}, it's still humming with ancient sap-fire! No outdoor quarry anvil could hold that heat—good thing you brought it straight to my Tier 3 Indoor Grand Foundry! Keep that Heartcore in your pack, step up to my Grand Anvil right here, and forge your Heartland Sovereign Masterwork!",
      replies: [
        {
          id: 'heartwood_orin_ready',
          label: "Let's fire up the Grand Foundry!",
          playerLine: "Time to put every ore, log, and monster trophy I gathered in Heartland to work!",
          npcReaction: "Hammer true, {classTitle}! Once it's cooled and gleaming, take it back to Warden Sylvi in Blightwood Glade!"
        }
      ]
    }
  ],
  'stage:quest_era1_heartwood_masterwork:report_sylvi_masterwork': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "It's finished, Warden Sylvi—tempered right in Orin's Tier 3 Grand Foundry using the Blightwood Heartcore!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Magnificent... the living grain of the elderwoods sings along the edge! You have truly mastered combat, exploration, and craft across all of Heartland Valleys, {playerName}. Take this Masterwork cache—you are ready for the Frontiers beyond!",
      replies: [
        {
          id: 'heartwood_done_ok',
          label: 'Heartland forged me for whatever comes next!',
          playerLine: "Thank you, Warden Sylvi—this Heartwood Masterwork will carry me straight into Era 2!",
          npcReaction: "Walk proud, Sovereign of the Heartland! And if you pair your weapon with the Heartwood Sovereign Mantle, the full 2-piece set bonus will awaken!"
        }
      ]
    }
  ],

  // === Regional Town Quest Board Hunt Warrants (Mirrorlake, Ironpeak, Dunes, Frostpeak, Caldera) ===
  'accept:quest_hunt_mirrorlake_haul': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "LAKESIDE FISHERMAN’S CONTRACT: Haul 10 fresh catches from Mirrorlake Shores and grill 5 fish meals at the lakeside kitchen—claim gold, Cooking & Fishing XP, and Starlight Stones right at the Mirrorlake Pier Board!",
      replies: [
        {
          id: 'ml_haul_accept',
          label: "Pin my name to it—I'll bring in the catch!",
          playerLine: "10 catches and 5 grilled meals? Consider Mirrorlake’s pier stocked!",
          npcReaction: "Contract stamped for {playerName}. Tight lines off the crescent piers!"
        }
      ]
    }
  ],
  'stage:quest_hunt_mirrorlake_haul:claim_mirrorlake_board': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Ten fresh Mirrorlake catches hauled in and five hot meals off the brick hearth—signing off the Pier Board warrant!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Mirrorlake Pier Board stamped PAID: the lakeside smokehouse is overflowing! Your gold, Fishing & Cooking XP, and Starlight Stones are ready, {playerName}.",
      replies: [
        {
          id: 'ml_haul_done',
          label: 'Check the daily contracts next!',
          playerLine: "Easy gold and skill XP—I'll keep an eye on this pier board!",
          npcReaction: "Fresh lakeside notices rotate on the Mirrorlake Pier Board every UTC midnight."
        }
      ]
    }
  ],

  'accept:quest_hunt_ironpeak_depths': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "QUARRY FOREMAN’S WARRANT: Mine 10 ore seams across Ironpeak, then push into Ironpeak Deep Shafts and clear 18 cavern monsters crowding the galleries. Big Mining XP, Starlight Stones, and a 60% Weapon Scroll await!",
      replies: [
        {
          id: 'ip_depths_accept',
          label: "Pickaxe and blade ready—I'll clear the shafts!",
          playerLine: "Ten ore seams and eighteen cavern beasts—signing the Ironpeak Quarry warrant!",
          npcReaction: "Warrant logged for {playerName}. Watch your lantern in the deep galleries!"
        }
      ]
    }
  ],
  'stage:quest_hunt_ironpeak_depths:claim_ironpeak_board': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Ores hauled and eighteen Deep Shafts monsters cleared—turning in my Ironpeak Quarry warrant!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Ironpeak Quarry Board stamped PAID: the lower veins are open for mining once more! Collect your Mining XP, Starlight Stones, 60% Weapon Scroll, and gold, {playerName}.",
      replies: [
        {
          id: 'ip_depths_done',
          label: 'Time to smelt at the Blast Furnace!',
          playerLine: "That ore and scroll will make a serious upgrade at the forge!",
          npcReaction: "New quarry contracts pin to the slate every dawn."
        }
      ]
    }
  ],

  'accept:quest_hunt_dunes_mirage': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "CARAVAN GUARD WARRANT: Desert stalkers and Sand Djinns are ambushing spice trains across Sunscorched Dunes. Put down 25 desert foes and return to the Oasis Caravan Quest Board for heavy gold, XP, and forge stones!",
      replies: [
        {
          id: 'dunes_hunt_accept',
          label: "I'll clear the caravan trails!",
          playerLine: "Twenty-five desert beasts? Consider the oasis routes secured!",
          npcReaction: "Warrant sealed in sun-wax for {playerName}. Stay hydrated past the palms!"
        }
      ]
    }
  ],
  'stage:quest_hunt_dunes_mirage:claim_dunes_board': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Twenty-five desert foes cleared across Sunscorched Dunes—claiming the Oasis Caravan bounty!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Oasis Caravan Quest Board stamped PAID: the merchant trains roll freely again! Claim your Starlight Stones, Warding Charm, and gold, {playerName}.",
      replies: [
        {
          id: 'dunes_hunt_done',
          label: 'Ready for the Mirage Canyon push!',
          playerLine: "Great payout—onward deeper into the red sands!",
          npcReaction: "Fresh caravan contracts arrive at the Oasis board every dawn."
        }
      ]
    }
  ],

  'accept:quest_hunt_frostpeak_vanguard': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "SUMMIT WATCH WARRANT: Frost Yetis and Glacier Wyrms are pressing down toward the alpine camp. Clear 25 Summit foes and collect your Frostpeak Watch payout of Starlight Stones, scrolls, and massive Hero XP!",
      replies: [
        {
          id: 'frost_hunt_accept',
          label: "Taking the Summit Watch warrant!",
          playerLine: "Twenty-five alpine beasts won't slow me down—signing the Frostpeak warrant!",
          npcReaction: "Warrant pinned for {playerName}. Keep the summit fire at your back!"
        }
      ]
    }
  ],
  'stage:quest_hunt_frostpeak_vanguard:claim_frostpeak_board': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Twenty-five alpine foes cleared on Frostpeak Summit—reporting to the Frostpeak Watch Board!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Frostpeak Watch Board stamped PAID: the summit ridge holds firm! Claim your Starlight Stones, 60% Weapon Scroll, and gold, {playerName}.",
      replies: [
        {
          id: 'frost_hunt_done',
          label: 'Onto Glacier Ridge!',
          playerLine: "Those stones and XP hit the spot—heading for the higher peaks!",
          npcReaction: "Fresh alpine patrol notices pin to the Watch Board every dawn."
        }
      ]
    }
  ],

  'accept:quest_hunt_caldera_dominion': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "CALDERA WATCH WARRANT: Magma Hounds and Pyro Acolytes surge along the obsidian rim. Banish 25 volcanic foes across Obsidian Caldera and claim high-tier Starlight Stones, Warding Charms, and apex Hero XP!",
      replies: [
        {
          id: 'caldera_hunt_accept',
          label: "Claiming the Caldera Watch warrant!",
          playerLine: "Twenty-five volcanic foes? Let’s turn up the heat!",
          npcReaction: "Basalt warrant etched for {playerName}. Stand firm against the magma!"
        }
      ]
    }
  ],
  'stage:quest_hunt_caldera_dominion:claim_caldera_board': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Twenty-five volcanic foes banished across Obsidian Caldera—collecting the Caldera Watch bounty!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Caldera Watch Board stamped PAID: the volcanic rim bows to your mastery! Claim your Starlight Stones, Warding Charms, and gold, {playerName}.",
      replies: [
        {
          id: 'caldera_hunt_done',
          label: 'Nothing in the Caldera can stop me!',
          playerLine: "Massive haul—ready for the Caldera Core!",
          npcReaction: "New volcanic contracts ignite on the Caldera Watch Board every dawn."
        }
      ]
    }
  ],

  // === Era 1 Mainland Smithing Bridge: Forged for the Thicket ===
  'accept:quest_era1_forged_for_briar': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Hold up a second, {playerName}—let me tap the edge of what you're carrying. Still wearing light starter kit? That'll clear Whispering Meadows fine, sure, but Briarwood wolves and spiders chew straight through thin gear. Want to forge your first true mainland upgrade right here?",
      replies: [
        {
          id: 'briar_forge_acc_go',
          label: "Let's do it—what do I need to gather and forge?",
          playerLine: "Sounds like exactly what I need before crossing into Briarwood! Where do I start, Orin?",
          npcReaction: "Head north-west up to Ironpeak Quarry and crack 6 fresh Copper Ore off the lower seams. Smelt Bronze Bars right at Torin's furnace or mine, then hammer yourself a Bronze Pioneer armor piece or one of my Lv.5 mainland weapons!"
        },
        {
          id: 'briar_forge_acc_profit',
          label: "What happens when I outgrow the gear I forge?",
          playerLine: "Once I've hammered my own set to wear, is there still a reason to keep forging?",
          npcReaction: "Every reason in the ledger! Wear your best set into quests and Party Quests, and whenever you smelt extra ore for Smithing levels, hammer spare blades or armor and sell them to Bram or on Aurelia's Grand Exchange for clean profit—now go haul 6 Copper Ore from Ironpeak!"
        }
      ]
    }
  ],
  'stage:quest_era1_forged_for_briar:report_orin_forged': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Take a look, Orin—hauled Ironpeak copper off the cliffs and forged fresh mainland gear right on the anvil!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "BWAHAHA! Hear that clean ring off the metal, {playerName}? No thin starter tin there—that piece will carry you straight past the Meadows and into Briarwood Thicket with your chin up!",
      replies: [
        {
          id: 'briar_forge_done_wear',
          label: "Feels solid—time to finish my set and test it!",
          playerLine: "I can feel the weight difference already! Think I'll complete the full set before pushing deeper.",
          npcReaction: "Smart {classTitle}! Take these 3 spare Bronze Bars, 2 Starlight Stones, and coin—finish out your set to wear, and hammer extras to sell whenever your purse runs thin."
        },
        {
          id: 'briar_forge_done_sell',
          label: "And extra pieces I smith sell for real gold?",
          playerLine: "So while I'm training Mining and Smithing toward Iron at Lv.12, spare crafts fund my scrolls and potions?",
          npcReaction: "Dead right! Wear your best set, sell your surplus across Bram's counter or Aurelia's Grand Exchange, and come back at Smithing Lv.8 for Heartland Forged Mail and Lv.12 for Tempered Iron weapons!"
        }
      ]
    }
  ],

  // === Starfall Ch. 1: Waking on the Shore ===
  'accept:quest_tut_01_awakening': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Easy there, {playerName}—your fingers are blue from the surf! That violet squall snapped the Dawnrunner's mast on our reef before dawn. Step up to the brazier for a dry cloak.",
      replies: [
        {
          id: 'tut1_acc_yes',
          label: "Gladly—I can barely feel my shoulders after that swim.",
          playerLine: "Thank you, Elder Lyra—a warm fire and a dry cloak sound like heaven right now.",
          npcReaction: "Come stand by the watchhouse hearth whenever you're steady—I pulled a fresh Starfall Novice Cape straight out of the cedar chest for you."
        }
      ]
    }
  ],
  'stage:quest_tut_01_awakening:meet_lyra': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Made it up from the wreckage, Elder Lyra—still shaking reef sand out of my boots."
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Bless you, {playerName}—you took the worst of that squall and still walked up! I tucked a wool Starfall Novice Cape into your Bag and listed every camp needing help in my ledger.",
      replies: [
        {
          id: 'tut1_meet_bag',
          label: "I'll slip the cloak on right now.",
          playerLine: "Thank you, Elder Lyra—let me pull this cloak out of my Bag and get warm.",
          npcReaction: "Salt-cured trim over heavy island wool—it'll keep the chill off and add +2 Defense and +12 Max HP the second you fasten the clasp!"
        }
      ]
    }
  ],
  'stage:quest_tut_01_awakening:report_lyra_gear': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Warm already—and I checked the Watchhouse Ledger in my Quests journal so I know who needs a hand along the road."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Color back in your cheeks already! Take these coins for the road, {playerName}. Captain Garrick sent word from the Training Yard: the Dawnrunner's supply casks washed into Tidepool Cove.",
      replies: [
        {
          id: 'tut1_done_garrick',
          label: "If our ferry's supplies are down there, I'll go see Captain Garrick.",
          playerLine: "Appreciate everything, Elder Lyra—I'll head north-east and help Captain Garrick clear the cove.",
          npcReaction: "Don't let his bark fool you—he'll drill your stance before letting you near snapping crabs, and he's proud whenever a recruit sails for Valenhold."
        }
      ]
    }
  ],

  // === Starfall Ch. 2: Stick, Step & Survival ===
  'accept:quest_tut_02_training_yard': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Glad Lyra sent you, {playerName}! Tidepool Slimes and Sand Crabs swarmed the Dawnrunner's supply casks in Tidepool Cove. Show me your balance on my straw dummies before wading in!",
      replies: [
        {
          id: 'tut2_acc_go',
          label: "Point me at the dummies—then let's take the beach back!",
          playerLine: "Fair enough, Captain—check my stance first, then I'll help push those critters off the wreckage.",
          npcReaction: "HA! Now THAT'S grit! Give my Straw Practice Dummies four honest strikes—I'll call out your dodge, ability aim, and points from there!"
        },
        {
          id: 'tut2_acc_controls',
          label: "Are those crabs and slimes really holding up the whole salvage?",
          playerLine: "A handful of crabs and slimes pinned your salvage boys off the cove?",
          npcReaction: "Two of my runners got clipped hauling a salt-beef barrel! Show me you can Step past a claw and land a clean shot, then we'll drive six off the sand."
        }
      ]
    }
  ],
  'stage:quest_tut_02_training_yard:report_garrick': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Tidepool Cove is clear, Captain—your crew can haul those casks off the sand! Though my knuckles sure know this driftwood isn't real steel."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "HA! My boys are already rolling the dry barrels to high ground! You earned proper Starter Armor and my Starfall Training Gloves off the rack, {playerName}."
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Slip 'em on, then take the east road to Starfall Grove—Old Reed twisted his knee in the gale and Pip's camp kitchen is scraping empty barrels.",
      replies: [
        {
          id: 'tut2_done_grove',
          label: "Real armor at last—I'll head east to help Starfall Grove!",
          playerLine: "Thanks for the armor, gloves, and the drill, Captain! I'll put these on and head east to find Old Reed and Pip.",
          npcReaction: "Once you've got hot food in your pack, climb up to Copper Bluff too—young Bramwell will trade that wet driftwood for real forged bronze!"
        }
      ]
    }
  ],

  // === Starfall Ch. 3: Shore, Timber & Hearth (Old Reed -> Forester Callum -> Pip) ===
  'accept:quest_tut_03_grove_survival': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "I'm Old Reed—twisted my knee in that violet surge, and Pip's larder hit empty! Open Bag (I), tap my Practice Net → To Tool Belt, peek at Character (C) → Belt once, then haul 4 Silver Perch!",
      replies: [
        {
          id: 'tut3_acc_borrow',
          label: "Wait—I can wear a fishing net without unequipping my weapon?",
          playerLine: "Happy to help stock Pip's kettle, Reed! Wait—how does your net fit alongside my weapon?",
          npcReaction: "Tap my Practice Net in Bag (I) and hit To Tool Belt, then peek at Character (C) → Belt once to see all 8 slots. Belted tools auto-draw while your weapon stays in your fist!"
        },
        {
          id: 'tut3_acc_pouch',
          label: "Rest that knee—I'll equip your net from Bag and pull the catch!",
          playerLine: "Stay off that knee, Reed! I'll clip your Practice Net to my Tool Belt from Bag (I) and haul 4 fresh perch for Pip.",
          npcReaction: "Bless you, {playerName}! Peek at Character (C) → Belt once after clipping it on so you know all your tool slots, then watch the ripples along the bank—shoals drift gently around the pond!"
        }
      ]
    }
  ],
  'stage:quest_tut_03_grove_survival:meet_woodsman_callum': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Hey Callum—Old Reed's knee is still banged up from the storm, so I pulled fresh perch for Pip. Heard your woodshed took a hit too?"
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "A whole oak limb came through the roof and soaked every split cord! Pip's coals won't last till supper without dry heartwood, {playerName}."
    },
    {
      speaker: 'npc',
      mood: 'greet',
      text: "I slipped my Practice Hatchet into your Bag: open Bag (I), hit To Tool Belt, split 4 Oak Logs here, then peek inside Bag (I) → Pouches!",
      replies: [
        {
          id: 'tut3_callum_axe',
          label: "I'll clip your hatchet from Bag and split dry oak for Pip's hearth!",
          playerLine: "Say no more, Callum—I'll clip your hatchet straight from Bag to my Tool Belt and get Pip four dry Oak Logs.",
          npcReaction: "Easy as that! Keep a steady rhythm—you'll split clean billets before a tree falls, and every log tucks neatly into your Resource Pouches so your Backpack stays light!"
        }
      ]
    }
  ],
  'stage:quest_tut_03_grove_survival:meet_cook_pip': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Brought reinforcements, Pip! Fresh silver perch off Reed's pier and dry oak logs from Callum's copse—all tucked cleanly in my Resource Pouches!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "OH, BLESS YOUR BOOTS, {playerName}! Fresh perch and bone-dry oak—now the ferry crew won't chew through my apron! Roast 2 Grilled Silver Perch at my kitchen and bind them to Quickslot (Q)!",
      replies: [
        {
          id: 'tut3_pip_cook',
          label: "Let's get those coals roaring and roast some perch!",
          playerLine: "Let's cook, Pip! I'll grill 2 Silver Perch and bind them to Quickslot Q for HP healing.",
          npcReaction: "Let the embers do their honest work—good cooking takes a few steady seconds per dish, and you can queue a whole batch at once while the butter crackles!"
        }
      ]
    }
  ],
  'stage:quest_tut_03_grove_survival:report_pip': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Smell that—two golden Grilled Silver Perch straight off the grate, and my Food Quickslot (Q) is packed and ready!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "CRISP SKIN AND NOT A SCORCHED FIN! Take two extra Grilled Perch on the house, {playerName}. Ready to ditch that driftwood stick?"
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Take the north mine arch to Copper Cut Quarry—the storm split open a rich copper vein right behind Prospector Taggart's busted cart!",
      replies: [
        {
          id: 'tut3_done_bluff',
          label: "Hot food on Q and real copper ahead—north to the quarry!",
          playerLine: "Thanks, Pip! Heading north to help Prospector Taggart and finally forge a real Bronze weapon with Bramwell.",
          npcReaction: "Tap Q whenever anything hits hard up ahead—and don't let Taggart talk your ear off about his broken axle!"
        }
      ]
    }
  ],

  // === Starfall Ch. 4: Quarry & Bronze Anvil (Prospector Taggart -> Apprentice Bramwell) ===
  'accept:quest_tut_04_copper_and_anvil': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Pip sent you up, {playerName}? That storm split open a rich Starfall Copper vein behind my busted cart! Equip my Practice Pickaxe to your Tool Belt from Bag (I) and mine 6 Copper Ore!",
      replies: [
        {
          id: 'tut4_acc_mine',
          label: "I'll clip your pickaxe from Bag and clear that copper vein!",
          playerLine: "I'll save that seam before the scree covers it—equipping your pickaxe to my Tool Belt from Bag (I) now!",
          npcReaction: "That's the spirit! Every swing rings bright when you hit true ore—once you've pulled 6 chunks into your Pouch, haul 'em east across the ridge to Bramwell's forge!"
        },
        {
          id: 'tut4_acc_veins',
          label: "Who's waiting east along the bluff with the furnace?",
          playerLine: "Once I pull 6 chunks of Copper Ore free, who's running the forge east of here?",
          npcReaction: "Apprentice Bramwell! Master Orin sent him out from Valenhold, and he's been stuck hammering nails. Bring fresh copper and he'll forge a proper Bronze weapon for a {classTitle}!"
        }
      ]
    }
  ],
  'stage:quest_tut_04_copper_and_anvil:meet_smith_bramwell': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Brought good news from Taggart's cut, Bramwell—six clean chunks of storm-split Starfall Copper, ready to retire this shipwreck stick!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "BY ORIN'S BEARD—LOOK AT THAT ORE! I cleared both core stations around my furnace: the Anvil for steel blades & armor, and the Fletching & Woodcraft Bench for bows, arrows & oak caster staves!"
    },
    {
      speaker: 'npc',
      mood: 'greet',
      text: "I tossed two seasoned oak blanks into your Pouch—smelt 2 Bronze Bars at my Quarry Forge first, then craft your weapon at your class bench, equip it, and peek at the Skills Unlock Guide!",
      replies: [
        {
          id: 'tut4_bramwell_which',
          label: 'Which bench makes my weapon—and what does the other one do?',
          playerLine: "Between the Anvil and the Fletching & Woodcraft Bench, which one crafts a {classTitle}'s weapon?",
          npcReaction: "Knights forge the Bronze Shortsword at the Anvil, while Bowmen carve the Cured Oak Shortbow and Wizards bind the wooden Runed Oak Staff at the Fletching & Woodcraft Bench!"
        },
        {
          id: 'tut4_bramwell_forge',
          label: "Let's light the furnace and craft real gear!",
          playerLine: "Time to earn your journeyman's mark and my first real weapon—firing up the Quarry Forge, Bramwell!",
          npcReaction: "Smelt 2 Bronze Bars first—then head right to your bench (Anvil for Knight, Fletching & Woodcraft Bench for Bowman or Wizard) and watch the upgrade jump!"
        }
      ]
    }
  ],
  'stage:quest_tut_04_copper_and_anvil:report_bramwell': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Feel the balance on this, Bramwell—mined Taggart's copper, poured the Bronze Bars, and crafted my own real weapon right in your workshop!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "HOLD STILL—look at that balance and finish! Master Orin is going to laugh straight through his beard! Take this Starfall Bronze Ring I hammered at sunrise."
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Carry that new weapon east to Starfall Ruin Glade right away—Mystic Talia's sanctuary lanterns flickered violet during the squall and she hasn't sent word since dawn.",
      replies: [
        {
          id: 'tut4_done_ruins',
          label: "If Mystic Talia's in trouble in the ruins, I'm heading east now!",
          playerLine: "Thank you for the Bronze Ring and workshop tour, Bramwell—I'll head straight east to check on Mystic Talia!",
          npcReaction: "Watch your step past the mossy arch, {playerName}—if that violet storm rattled her stones like our quarry, she'll be glad to see your new gear!"
        }
      ]
    }
  ],

  // === Starfall Ch. 5: Ruin Glade Proving Ground (Quickslot E, Battle Elixirs & Cracked Harbor Wards!) ===
  'accept:quest_tut_05_herbs_and_runes': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Thank the stars Bramwell outfitted you, {playerName}! A violet bolt cracked our northern ward-stones—armored Starfall Beetles broke loose while Moss Wisps are fogging Starfall Harbor!",
      replies: [
        {
          id: 'tut5_acc_learn',
          label: "I'll drive off the beetles and steady the wards—what's the plan?",
          playerLine: "If the fog traps Voss's boat and beetles overrun the glade, the whole island suffers. What do we do first?",
          npcReaction: "I tucked 3 Sapphire Mana Potions and a fresh Elixir of Might into your Bag! Bind Sapphire Potion to MP Quickslot (E), drink the Elixir from Bag (I), and clear 4 Starfall Beetles and 3 Moss Wisps!"
        },
        {
          id: 'tut5_acc_test',
          label: "Why do we need potions before marching through the northern arch?",
          playerLine: "I've got my crafted weapon and Pip's Grilled Perch on Q—how will potions and elixirs help?",
          npcReaction: "Food on Q mends HP, yet wisps sap Mana while beetles shrug off bare strikes! Bind my Sapphire Potions to MP Quickslot (E), drink the Elixir of Might straight from Bag (I), and watch how hard your strikes hit!"
        }
      ]
    }
  ],
  'stage:quest_tut_05_herbs_and_runes:report_talia': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The northern ruins are clear, Talia! Four beetles driven back, three Moss Wisps dispersed—and the Elixir of Might plus Sapphire Potions on E kept me swinging nonstop!"
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Listen... the trembling stopped, and the white reef-fog is lifting off Starfall Harbor! You opened the sea-lane for Voss's sloop, {playerName}."
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Take spare Sapphire Potions and another Elixir of Might for Pinch Cove—and once you land in Valenhold, visit Herbalist Maren, Archmage Selene, and Clerk Pippa to unlock Herblore, Enchanting, and Crafting!",
      replies: [
        {
          id: 'tut5_done_harbor',
          label: "I'll remember that—now on to Harbormaster Voss!",
          playerLine: "Glad your wards held, Talia! I'll unlock Herblore and Enchanting once I land in Valenhold!",
          npcReaction: "Fair winds, {playerName}—keep food on Q, Mana Potions on E, and battle Elixirs in your Bag!"
        }
      ]
    }
  ],

  // === Starfall Ch. 6: Harbor Town, Task Board & Pinch Cove ===
  'accept:quest_tut_06_harbor_trial': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Ahoy, {playerName}! King Pinch stole my brass storm-sextant! Sight Valenhold on World Map (M), visit Maren's Shop, try the Harbor Task Board beside me, and clear Pinch Cove!",
      replies: [
        {
          id: 'tut6_acc_boss',
          label: "Chart Valenhold, visit Maren, try the Task Board, and crack King Pinch!",
          playerLine: "Sounds like a plan, Harbormaster! I'll sight Valenhold on my World Map, visit Maren's Shop, pick up a slip on the Harbor Task Board, and pry your sextant back!",
          npcReaction: "THAT'S the grit! Check World Map (M), visit Maren to trade our salvaged goblet, then grab a paid Local Request off the Harbor Task Board to learn your HUD Task Tracker!"
        },
        {
          id: 'tut6_acc_prep',
          label: "Why check the Harbor Task Board and Maren's Shop before Pinch Cove?",
          playerLine: "How do the town shop and Harbor Task Board fit together before I head up to Pinch Cove?",
          npcReaction: "Maren shows Selling, Buyback, and supplies—and our Task Board teaches paid town work: grab a slip, track up to 4 tasks on your HUD, finish it, and turn in right here for XP & Gold!"
        }
      ]
    }
  ],
  'stage:quest_tut_06_harbor_trial:visit_harbor_merchant': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Hi Maren! Harbormaster Voss sent me across Harbor Town Square to trade in salvage and stock supplies before Pinch Cove."
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Welcome to Harbor Town Square, {playerName}! Voss's crew fished this Reef-Washed Silver Goblet from the Dawnrunner—it's in your Bag. Open my Sell tab for 35 Gold, then buy a road supply!",
      replies: [
        {
          id: 'tut6_maren_sell',
          label: "I'll open your Shop, sell the goblet, and grab a supply!",
          playerLine: "Awesome—so I use the Sell tab to turn loot into Gold and Shop Stock to gear up?",
          npcReaction: "You've got it! If you ever sell something by mistake, my Buyback tab refunds it at exact price—and Lock favorite gear in your Bag so Sell All never touches it!"
        },
        {
          id: 'tut6_maren_scroll',
          label: "What's the best thing to buy first from Shop Stock?",
          playerLine: "With my gold and the 35g from the goblet, what should I grab from your shelves?",
          npcReaction: "A Town Return Scroll (35g) is a lifesaver on the mainland—or grab a potion, arrows, or Starlight Stone! Sell the goblet in my Sell tab first, then pick what suits your {classTitle}!"
        }
      ]
    }
  ],
  'stage:quest_tut_06_harbor_trial:stamp_passage_charter': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Pinch Cove is clear—King Pinch and his Reef Hatchlings are back in the surf, and here's your brass storm-sextant, glass still shining!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "BY THE TIDES, MY SEXTANT—NOT EVEN A SCRATCH! Your Passage Charter is stamped, {playerName}, plus three extra Grilled Perch and two Starlight Stones for landing!"
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Every weapon, ring, cloak, herb, potion, and coin you earned sails with you—and when we dock at Mirrorlake Harbor Pier, the whole Heartland is wide open to explore at your own pace!",
      replies: [
        {
          id: 'tut6_done_sail',
          label: "Set sail for Valenhold Haven!",
          playerLine: "Thanks for everything, Harbormaster Voss—tell Elder Lyra, Maren, and the whole island I won't forget Starfall!",
          npcReaction: "Fair winds and sharp steel, {playerName}! Step down the east pier onto the Valenhold Caravel whenever you're ready to cross the strait!"
        }
      ]
    }
  ],

  // === Optional Valenhold Side Quest: Valenhold Landmarks Tour (De-duplicated from Ch. 1) ===
  'accept:quest_valenhold_grand_tour': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Glad to see you in Valenhold, {playerName}! Yes, Elder Lyra on Starfall is my grandmother—small world! Since Bram shows you the Bank, Exchange, and Forge, want a quick tour of the other landmarks?",
      replies: [
        {
          id: 'vh_tour_acc_yes',
          label: "Sure—show me the Pet Sanctuary, Library, Quest Board & Class Hall!",
          playerLine: "Haha, small world! Point me to the first stop, Lyra—I haven't checked out the Pet Sanctuary or Library yet.",
          npcReaction: "Start at the south-west corner of town and step inside the Pet Sanctuary to say hello to Keeper Willow!"
        }
      ]
    }
  ],
  'stage:quest_valenhold_grand_tour:meet_willow': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Hi Keeper Willow! Lyra sent me by on the Valenhold Landmarks Tour!"
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Welcome to the Pet Sanctuary, {playerName}! Whenever you earn companion pets or swift mounts, summon and care for them here. Next stop: Archivist Aldous in the Grand Library south of the square!",
      replies: [
        {
          id: 'vh_tour_willow_ok',
          label: "Awesome—heading over to the Grand Library next!",
          playerLine: "I can't wait to earn my first pet and mount! Off to meet Archivist Aldous.",
          npcReaction: "See you soon, {playerName}!"
        }
      ]
    }
  ],
  'stage:quest_valenhold_grand_tour:meet_aldous': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Hello Archivist Aldous! Stopping by the Grand Library on Lyra's Valenhold Landmarks Tour."
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Splendid to meet a thoughtful {classTitle}, {playerName}! Our Bestiary Codex tracks every monster you slay—hit 100 kills to reveal every drop rate. Next, inspect the Valenhold Quest Board by Fountain Plaza!",
      replies: [
        {
          id: 'vh_tour_aldous_ok',
          label: "Great—I'll check the Valenhold Quest Board next!",
          playerLine: "That Bestiary Codex is going to be super helpful! Stepping out to Fountain Plaza to check the Quest Board.",
          npcReaction: "Happy hunting and happy reading, {playerName}!"
        }
      ]
    }
  ],
  'stage:quest_valenhold_grand_tour:check_quest_board': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Look at all these local hunting and gathering contracts posted on the Valenhold Quest Board!"
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Daily Hunt Warrants and gathering contracts post here every day—finish 3 for a Bonus Supply Chest! Final stop on Lyra's tour: introduce yourself to your Class Hall Master!",
      replies: [
        {
          id: 'vh_tour_board_ok',
          label: "Off to visit my Class Hall Master!",
          playerLine: "I'll grab contracts here whenever I head out! Time to find my Class Hall Master.",
          npcReaction: "Good hunting, {playerName}!"
        }
      ]
    }
  ],
  'stage:quest_valenhold_grand_tour:meet_class_master': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Greetings! Lyra sent me by on the Valenhold Landmarks Tour so I know where my Class Hall stands."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Well met, {playerName}! Train across the Heartland and return here at Level 10 for your 1st Job Trial—and at Level 30 for your 2nd Job specialization. Report back to Lyra in the plaza!",
      replies: [
        {
          id: 'vh_tour_master_ok',
          label: "I'll be back at Level 10—returning to Lyra!",
          playerLine: "Looking forward to earning my 1st Job here! I'll report back to Lyra now.",
          npcReaction: "Keep your discipline sharp, {playerName}!"
        }
      ]
    }
  ],
  'stage:quest_valenhold_grand_tour:report_lyra_tour': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Visited the Pet Sanctuary, Grand Library, Quest Board, and my Class Hall! Valenhold already feels like home."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "There you go, {playerName}—now you know every service inside Valenhold's walls! Here's your Quest Point, gold, and Starlight Stones. Talk to me anytime for Party Quests!",
      replies: [
        {
          id: 'vh_tour_done',
          label: "Thanks, Lyra—time to explore the Heartland!",
          playerLine: "Thanks for the warm welcome, Lyra! Time to dive into the Heartland adventures!",
          npcReaction: "Go make Elder Lyra proud, {playerName}!"
        }
      ]
    }
  ],

  // === Wave 1 OSRS Adventure 1: The Missing Grain Ledger ===
  'accept:quest_osrs_missing_grain_ledger': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Oh, thank goodness a sharp-eyed {classTitle} stepped through my door, {playerName}! Someone pilfered my Royal Grain Ledger last night—yet the bakery bolt wasn't even forced! Only flour-dusted bootprints trailing straight out the East Gate toward the Old Millhouse...",
      replies: [
        {
          id: 'osrs_grain_acc_yes',
          label: "I'll follow the flour trail to the Old Millhouse!",
          playerLine: "No broken lock and flour prints heading east? Leave it to me, Hilda—I'll inspect the Old Millhouse in Whispering Meadows.",
          npcReaction: "Bless you, {playerName}! Check the grain sacks inside the Old Millhouse first—whoever slipped in here left flour dust all over their sleeves!"
        },
        {
          id: 'osrs_grain_acc_ask',
          label: 'Why would anyone steal a grain ledger instead of gold?',
          playerLine: "Odd target for a midnight thief—what's so valuable in your grain ledger?",
          npcReaction: "Every wheat shipment, flour weight, and tax seal for Valenhold's East Watch! Without it the Royal Clerks won't release next week's grain. Check the flour sacks inside the Old Millhouse out east and see what clue they dropped!"
        }
      ]
    }
  ],
  'stage:quest_osrs_missing_grain_ledger:return_ledger_hilda': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Found it, Hilda! A hungry goblin named Sneaky Snag was rifling through the Old Mill sacks for bread—he stashed your Royal Grain Ledger beneath a loose oak floorboard!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "A goblin after warm sourdough?! Hah—I'm just thrilled every tally column is still crisp and legible, {playerName}! Even with a smudge of mill dust on the cover!",
      replies: [
        {
          id: 'osrs_grain_fin_mitts',
          label: 'Glad your ovens can stay roaring, Hilda!',
          playerLine: "Happy to keep Valenhold fed—your bakery smells far too good to go cold!",
          npcReaction: "And I'm not letting you leave empty-handed! Wear my spare Baker's Hearth Mitts whenever you cook—they cut your chance of scorching food by a full ten percent!"
        },
        {
          id: 'osrs_grain_fin_snag',
          label: 'Snag promised to keep his paws off the flour sacks.',
          playerLine: "Don't worry—Sneaky Snag got a stern talk about the Valenhold Watch. Your flour deliveries are safe!",
          npcReaction: "Spoken like a true {classTitle}! Put these Baker's Hearth Mitts to work at my brick oven anytime—you'll barely ever burn a catch again!"
        }
      ]
    }
  ],

  // === Wave 1 OSRS Adventure 2: Whispers in the Stacks ===
  'accept:quest_osrs_whispers_in_stacks': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "Ah, a curious mind—just who I hoped would walk through the library doors, {playerName}! I've been restoring Valenhold's First Charter, and its margin notes hint at a hidden Founder's Signet... if only the matching cipher page hadn't slipped behind our Eastern Archive Stacks.",
      replies: [
        {
          id: 'osrs_stacks_acc_yes',
          label: "I'll comb the Eastern Archive Stacks and decode the cipher!",
          playerLine: "A lost Founder's Signet hidden right under Valenhold's nose? I'll search the Eastern Archive Stacks right now, Aldous!",
          npcReaction: "Splendid spirit! Check the tall Eastern Archive Stacks in the northeast corner of this hall—once you pull the torn cipher loose, bring its verse straight back to my lectern!"
        },
        {
          id: 'osrs_stacks_acc_ask',
          label: 'Why did the Founders hide their signet behind a riddle?',
          playerLine: "If the First Charter is public history, why tuck the signet away behind a cipher?",
          npcReaction: "Old Valenhold archivists loved testing whether future citizens actually read the city's records! Search the Eastern Archive Stacks right over there and let's see what verse they left us."
        }
      ]
    }
  ],
  'stage:quest_osrs_whispers_in_stacks:return_signet_aldous': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Archivist Aldous! The bank manifest pointed straight across Whisperwood's Silver Stream—and sure enough, the Valenhold Founder's Signet was tucked right inside a mossy carved stump!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "By the First Charter—the brass crest is untouched by moss or time, {playerName}! You read the cipher, checked the treasury manifest, and traced the founders' footsteps across the grove!",
      replies: [
        {
          id: 'osrs_stacks_fin_specs',
          label: 'That was a proper treasure hunt—glad to bring it home!',
          playerLine: "Following real clues from the library to the vault to the woods felt amazing—glad it's safe in your archive!",
          npcReaction: "A scholar's keen eye deserves a scholar's tools! Please accept my brass-rimmed Archivist's Reading Spectacles—they sharpen arcane focus and look dignified on any {classTitle}."
        },
        {
          id: 'osrs_stacks_fin_lore',
          label: 'Keep me posted if you uncover any more old ciphers!',
          playerLine: "If any more charter riddles turn up in your stacks, you know where to find me!",
          npcReaction: "Count on it, {playerName}! Wear these Archivist's Reading Spectacles with pride—our library doors are always open to you."
        }
      ]
    }
  ],

  // === Wave 1 OSRS Adventure 3: The Silent Bell of Mirrorlake ===
  'accept:quest_osrs_silent_bell': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Hear how eerie-quiet the water is outside, {playerName}? Last winter's ice-gale snapped the iron tongue clean out of Mirrorlake's Fog-Bell! When evening mist rolls across the cove, skiffs can't tell which way the pier lies.",
      replies: [
        {
          id: 'osrs_bell_acc_yes',
          label: "I'll check Orin's blueprints and cast a new clapper!",
          playerLine: "We can't leave Mirrorlake's anglers navigating blind in the fog—where can I find the specs for a replacement clapper?",
          npcReaction: "You're a lifesaver! Master Orin cast the original bell inside Valenhold's Grand Foundry—slip into his smithy and read Orin's Foundry Blueprints beside the coal bin to see the exact alloy!"
        },
        {
          id: 'osrs_bell_acc_metal',
          label: 'Will regular iron work, or does a fog-bell need special metal?',
          playerLine: "Any special alloy needed so the chime carries across the whole lake?",
          npcReaction: "Ordinary iron dulls in lake mist—Orin used a resonant bronze-copper pour! Check Orin's Foundry Blueprints inside Valenhold Forge and pour a fresh Tempered Bell Clapper in his casting mold."
        }
      ]
    }
  ],
  'stage:quest_osrs_silent_bell:report_finn_bell': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Finn! I poured a fresh bronze clapper in Orin's casting mold, bolted it into the East Pier Fog-Bell, and rang it clear across the lake!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "I heard that golden chime rattle every oar on my wall rack, {playerName}! Barnaby nearly dropped his teacup smiling—no skiff will ever miss Mirrorlake Pier in the mist again!",
      replies: [
        {
          id: 'osrs_bell_fin_lure',
          label: 'That bell rings like a cathedral—happy to help!',
          playerLine: "Hearing that ring echo across Mirrorlake made the foundry heat worth every second!",
          npcReaction: "Every angler on these shores owes you one! Here—I filed down a Bellkeeper's Brass Lure from the leftover bell bronze. Wear it as a charm and the lake will treat you kindly!"
        },
        {
          id: 'osrs_bell_fin_fish',
          label: 'Save me a spot on the East Pier for evening fishing!',
          playerLine: "Just make sure the perch stay biting off the pier when I come back with my rod!",
          npcReaction: "The whole East Pier is yours whenever you cast, {playerName}! Take this Bellkeeper's Brass Lure with Mirrorlake's thanks!"
        }
      ]
    }
  ],

  // === Wave 1 OSRS Adventure 4: Shadow of the Briar ===
  'accept:quest_osrs_shadow_of_briar': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Thank the light a capable {classTitle} stepped inside, {playerName}. A freezing violet mist has coiled around the old Ruined Chapel in northern Briarwood Thicket—woodcutters whisper Lord Malrik's wraith has woken, and ordinary steel barely scratches his shadow shroud!",
      replies: [
        {
          id: 'osrs_briar_acc_yes',
          label: "Tell me how to shatter his ward—I'll banish him!",
          playerLine: "If ordinary iron bounces off his shroud, tell me what breaks it—I'll clear that chapel myself.",
          npcReaction: "Bring 1× Sunleaf Herb to our Consecrated Herbal Mortar right here in the Sanctuary Apothecary to press Sunleaf Oil. Then carry that oil to Orin in the Grand Foundry—he'll bind it onto a Silvered Briar Stake!"
        },
        {
          id: 'osrs_briar_acc_who',
          label: 'Who was Lord Malrik, and why did his chapel fall to ruin?',
          playerLine: "What woke inside Briarwood Ruined Chapel to turn the mist violet?",
          npcReaction: "Malrik swore an oath to guard the eastern road and broke it in bitter pride. Only consecrated Sunleaf light and a lit Ward Brazier can strip away his shadow veil! Start by pressing 1× Sunleaf Herb at our Sanctuary Mortar."
        }
      ]
    }
  ],
  'stage:quest_osrs_shadow_of_briar:orin_silver_stake': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Master Orin! Herbalist Maren sent me from the Sanctuary Apothecary with freshly pressed Consecrated Sunleaf Oil—she said you can bind it onto a Silvered Briar Stake for Lord Malrik!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "*HSSSSS!* Hoo—listen to that silver core sing when the Sunleaf Oil hits the quench, {playerName}! Look at that pale gold sheen running clean down the grain—no wraith-shroud in Briarwood can turn this aside!",
      replies: [
        {
          id: 'osrs_briar_orin_go',
          label: 'Anything else I should carry into the Ruined Chapel?',
          playerLine: "That stake feels warm right through my gloves—anything else I'll need inside the chapel?",
          npcReaction: "Pack 1× Oak Log in your bag! Soon as you step inside Briarwood Ruined Chapel north of the thicket, kindle the Ancient Ward Brazier before trading blows with Malrik—his shadow veil will shatter wide open!"
        },
        {
          id: 'osrs_briar_orin_ready',
          label: "I'm marching straight for Briarwood Ruined Chapel!",
          playerLine: "Obliged, Orin—I'll light the Ward Brazier and put Lord Malrik to rest!",
          npcReaction: "Keep an Oak Log handy for the chapel brazier, steady your blade, and bring Maren proof from the altar reliquary when the wraith falls!"
        }
      ]
    }
  ],
  'stage:quest_osrs_shadow_of_briar:return_maren_signet': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Herbalist Maren—the Ward Brazier is blazing inside Briarwood Ruined Chapel, Lord Malrik is banished, and I recovered his Shattered Signet from the altar reliquary."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Already the eastern breeze smells of pine instead of frost, {playerName}! You brewed the oil, carried Orin's silver into the dark, and broke a curse that has haunted Briarwood for generations.",
      replies: [
        {
          id: 'osrs_briar_fin_pendant',
          label: 'Glad the Briarwood road is safe again, Maren!',
          playerLine: "Woodcutters and travelers won't have to fear that ruined chapel any longer.",
          npcReaction: "Wear this Wraithbane Sanctuary Pendant with our deepest gratitude—blessed with Sunleaf and silver, it will watch over you on every perilous trail ahead!"
        },
        {
          id: 'osrs_briar_fin_next',
          label: 'That Ward Brazier trick turned the whole fight!',
          playerLine: "Lighting the Ward Brazier tore right through Malrik's shroud—preparation really wins fights!",
          npcReaction: "Wisdom and courage in equal measure—that's the mark of a true {classTitle}! Take this Wraithbane Sanctuary Pendant, {playerName}; you earned every glint of it."
        }
      ]
    }
  ],

  // === Era 2: Frontier & Crypts Quest Conversations (16 Multi-Stage Quests) ===
  'accept:quest_e2_bastion_arrival': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Marshal Vance raised Frontier Bastion right beyond our eastern gate, {playerName}! Carry my scout ledger into the Command Hall & Vault and help break the Ironfang Bruisers pressing the road.",
      replies: [
        {
          id: 'e2_bastion_acc_1',
          label: "I'll deliver your dispatch to Marshal Vance.",
          playerLine: "Hand me the dispatch, Captain Dren—I'm heading east into Frontier Bastion.",
          npcReaction: "Good boots! You'll find a Vault, a Tier 3 Field Foundry, and the Iron Mug Mess Hall waiting inside the walls."
        },
        {
          id: 'e2_bastion_acc_2',
          label: 'How heavy are the Bruiser patrols?',
          playerLine: "What should a {classTitle} expect from Ironfang Bruisers along the road?",
          npcReaction: "Heavy cleaver swings with a clear windup—sidestep their Ironfang Cleave and punish them fast!"
        }
      ]
    }
  ],
  'stage:quest_e2_bastion_arrival:report_marshal_vance': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Marshal Vance, I brought Scout Captain Dren's frontier patrol ledger from Goblin Outpost."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Right on schedule, {playerName}! Restock at our Vault and Foundry whenever you need, then drive back 8 Ironfang Bruisers pressing our timber roads.",
      replies: [
        {
          id: 'e2_bastion_mid_1',
          label: "I'll push the Ironfang Bruisers off the road.",
          playerLine: "Consider the eastern approach covered, Marshal.",
          npcReaction: "Good hunting! Report back inside the Command Hall once 8 Bruisers are down."
        },
        {
          id: 'e2_bastion_mid_2',
          label: 'Where are the Bruisers gathering?',
          playerLine: 'Which stretch of road are the Bruisers raiding hardest?',
          npcReaction: 'You will spot them along Goblin Outpost and just south in Ironfang Timberlands. Watch for their heavy cleaver windup!'
        }
      ]
    }
  ],
  'stage:quest_e2_bastion_arrival:finish_vance_banner': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Marshal Vance, the Ironfang Bruiser patrols along the road are scattered and Frontier Bastion's eastern approach is clear."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Fine steelwork, {playerName}! With the Bastion gates secure, you've earned an Ironfang Vanguard Greathelm and full garrison pay.",
      replies: [
        {
          id: 'e2_bastion_fin_1',
          label: 'Happy to hold the line for Frontier Bastion.',
          playerLine: "Valenhold's northern road stays open as long as we hold here.",
          npcReaction: "Spoken like a true {classTitle}! Check in with Kora, Bren, and Sergeant Torv outside whenever you're ready for deeper Era 2 campaigns."
        }
      ]
    }
  ],
  'accept:quest_e2_timberland_scouts': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Timberland Direwolves and Frontier Grizzlies tore up two logging carts this morning, {playerName}. Help thin their packs and bring me 4 Timberwolf Pelts for our scout cloaks!",
      replies: [
        {
          id: 'e2_timber_acc_1',
          label: "I'll clear the hunting lanes, Halen.",
          playerLine: "Count me in—I'll drive off the Direwolves and Grizzlies and bring those pelts.",
          npcReaction: "Sidestep the Direwolf lunge and watch for the Grizzly maul—good hunting!"
        },
        {
          id: 'e2_timber_acc_2',
          label: 'Where do the Grizzlies roam?',
          playerLine: "Which part of Ironfang Timberlands are the Grizzlies holding?",
          npcReaction: "Down in the southern clearing and near the eastern river bridges—hard to miss once they roar!"
        }
      ]
    }
  ],
  'stage:quest_e2_timberland_scouts:deliver_pelts_halen': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Here are 4 fresh Timberwolf Pelts, Halen—and the Direwolf and Grizzly packs won't bother your logging crews."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Sturdy pelts and clean trails—you've got sharp hunter's eyes, {playerName}! Take these Timberland Stalker Treads.",
      replies: [
        {
          id: 'e2_timber_fin_1',
          label: 'Glad the Timberlands road is clear!',
          playerLine: "Light boots for long forest patrols—much appreciated, Halen.",
          npcReaction: "Watch out for the Collapsed Ironfang Drift across the east bridge when you're ready for tougher prey!"
        }
      ]
    }
  ],
  'accept:quest_e2_war_tunnel_sabotage': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Ironfang Sappers dug a hidden Goblin War-Tunnel right under our southeast stockade, {playerName}! Drop down into their burrow and shut down their demolition crew before our walls blow.",
      replies: [
        {
          id: 'e2_tunnel_acc_1',
          label: "I'll head straight into the War-Tunnel!",
          playerLine: "No sapper is blowing up our palisade on my watch—I'm going down there.",
          npcReaction: "Look in the southeast corner of Goblin Outpost for the tunnel entrance. Hit hard and keep moving!"
        },
        {
          id: 'e2_tunnel_acc_2',
          label: 'What enemies are packed inside?',
          playerLine: "Who's guarding that tunnel besides the Sappers?",
          npcReaction: "Ironfang Bruisers and Hex-Shamans backing up their bomb-throwers—pack potions and sweep them clean."
        }
      ]
    }
  ],
  'stage:quest_e2_war_tunnel_sabotage:report_dren_tunnel': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Captain Dren—the Goblin War-Tunnel beneath the southeast palisade is cleared and their sapper crew is finished."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "You just saved half our timber wall, {playerName}! Take this Cutthroat Lucky Signet and Starlight Stones with our thanks.",
      replies: [
        {
          id: 'e2_tunnel_fin_1',
          label: 'Always glad to keep the stockade standing.',
          playerLine: "Those Sappers won't be tunneling under Goblin Outpost again.",
          npcReaction: "Keep an eye on the Outpost Bounty Board too—plenty of fresh Era 2 contracts posted daily!"
        }
      ]
    }
  ],
  'accept:quest_e2_foundry_requisition': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "Help me break in Frontier Bastion's new Tier 3 Field Foundry, {playerName}! Mine 6 frontier veins, smelt or forge 4 items, and bring me 4 Iron Bars—I'll reward you with a Frontier Artisan Hood!",
      replies: [
        {
          id: 'e2_foundry_acc_1',
          label: "I'll fire up the bellows and bring the Iron Bars.",
          playerLine: "Sounds like a solid forge run, Kora—I'll get mining and smelting right away.",
          npcReaction: "Iron seams line Ironfang Timberlands and Goblin War-Tunnel—see you back at the anvil!"
        },
        {
          id: 'e2_foundry_acc_2',
          label: 'What bonus does the Frontier Artisan set give?',
          playerLine: "Tell me about that Frontier Artisan skilling set.",
          npcReaction: "Pair the Hood, Coat, and Prospector's Ring for huge Skilling XP, double-gather luck, and faster trail speed!"
        }
      ]
    }
  ],
  'stage:quest_e2_foundry_requisition:deliver_kora_bars': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Four freshly smelted Iron Bars as ordered, Forgemaster Kora—your Field Foundry runs like a dream."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Not a bubble of slag in the batch, {playerName}! Wear this Frontier Artisan Hood with pride on every mining and logging run.",
      replies: [
        {
          id: 'e2_foundry_fin_1',
          label: 'Thanks, Kora—see you when I bring Mithril!',
          playerLine: "I'll be back once I pull Mithril and Boss Cores from the Fortress.",
          npcReaction: "My crucibles stay white-hot day and night for a skilled {classTitle}!"
        }
      ]
    }
  ],
  'accept:quest_e2_hex_totems': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Ironfang Hex-Shamans have been cursing the Timberlands water with venom totems, {playerName}. Defeat 8 Hex-Shamans and gather 5 Emberroot sprigs so I can purify the stream!",
      replies: [
        {
          id: 'e2_hex_acc_1',
          label: "I'll stop the Hex-Shamans and bring Emberroot.",
          playerLine: "Leave the shamans to me, Sister Lydia—I'll bring back clean Emberroot.",
          npcReaction: "May the Bastion light watch over you—Emberroot grows across southern Timberlands and Bonechill Barrows."
        },
        {
          id: 'e2_hex_acc_2',
          label: 'How do Hex-Shamans fight?',
          playerLine: "What should I watch out for against Ironfang Hex-Shamans?",
          npcReaction: "Three-bolt venom spreads—sidestep between bolts and close in swiftly!"
        }
      ]
    }
  ],
  'stage:quest_e2_hex_totems:deliver_lydia_emberroot': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The Hex-Shamans are scattered, Sister Lydia, and here are 5 fresh Emberroot sprigs for your cleansing tonics."
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Bless your steady hands, {playerName}! The river mist is already clearing—please accept this Hexweave Cowl and Purity Cleanse Draughts.",
      replies: [
        {
          id: 'e2_hex_fin_1',
          label: 'Glad to keep the Bastion water pure.',
          playerLine: "Those Cleanse Draughts will come in handy in Bonechill Barrows.",
          npcReaction: "Keep them slotted against crypt frost and venom—walk in peace, {playerName}."
        }
      ]
    }
  ],
  'accept:quest_e2_ironfang_warfront_pq': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Ready for Era 2's flagship expedition, {playerName}? Storm all 6 connected chambers of the Ironfang Warfront PQ—solo or with up to 4 heroes—topple Siege-Captain Grak and Overlord Vragh, and loot the Spoils Vault!",
      replies: [
        {
          id: 'e2_pq_acc_1',
          label: "I'm ready to breach the Ironfang Warfront PQ!",
          playerLine: "Sign me up, Sergeant Torv—I'll fight through all six chambers and bring Vragh down.",
          npcReaction: "Remember: shatter both Shield Pylons in Chamber 3 to strip Captain Grak's barrier, then silence all 3 War-Beacons in Chamber 4!"
        },
        {
          id: 'e2_pq_acc_2',
          label: 'What milestone rewards come from repeat clears?',
          playerLine: "What do veterans unlock by clearing Ironfang Warfront multiple times?",
          npcReaction: "Scout Goggles at 3 clears, repeatable Epic Tactician Visors every 10 clears, and the Mythic Sovereign Ironfang Visor at 25 clears!"
        }
      ]
    }
  ],
  'stage:quest_e2_ironfang_warfront_pq:report_torv_warfront': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Sergeant Torv—Overlord Vragh is defeated, all six Warfront chambers are cleared, and we raided the Ironfang Spoils Vault!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "OUTSTANDING work, {playerName}! Take these Epic Warfront Siegebreaker Gauntlets, PQ Tokens, and Starlight Stones—you ran that siege line like a veteran commander!",
      replies: [
        {
          id: 'e2_pq_fin_1',
          label: "I'll be back for those 10-clear Visor milestones!",
          playerLine: "Six chambers of non-stop action—count on seeing me in the Warfront queue again.",
          npcReaction: "The portal stays hot whenever you're ready for another run, {classTitle}!"
        }
      ]
    }
  ],
  'accept:quest_e2_ironfang_mine_lair': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Across the east bridge in Ironfang Timberlands lies the Collapsed Ironfang Drift, {playerName}. Deep-Drift Broodlings and Siegebreakers overran its Mithril seams—descend and clear 10 monsters inside!",
      replies: [
        {
          id: 'e2_mine_acc_1',
          label: "I'll clear out the Collapsed Ironfang Drift.",
          playerLine: "Point me across the east bridge, Halen—I'll reclaim that mine.",
          npcReaction: "Mind the venomous Broodlings in the back chamber—and grab that Mithril vein once the dust settles!"
        },
        {
          id: 'e2_mine_acc_2',
          label: 'Is the Mithril seam reachable inside?',
          playerLine: "Can miners safely reach the Mithril vein once I clear the broodlings?",
          npcReaction: "Right along the northeastern drift wall—rich ore waiting for steady picks."
        }
      ]
    }
  ],
  'stage:quest_e2_ironfang_mine_lair:report_halen_mine': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The Collapsed Ironfang Drift is cleared, Halen—the Deep-Drift Broodlings and Siegebreakers are gone."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Now Frontier Bastion's miners can haul Mithril straight out of the Timberlands, {playerName}! Take this Timberland Stalker Quiver and gold bounty.",
      replies: [
        {
          id: 'e2_mine_fin_1',
          label: 'Glad to open up another Mithril line!',
          playerLine: "Forgemaster Kora will be thrilled to see more Mithril coming through the gate.",
          npcReaction: "You've done the whole Bastion proud, {playerName}!"
        }
      ]
    }
  ],
  'accept:quest_e2_quartermaster_feast': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "My garrison pantry is down to dry hardtack, {playerName}! Catch 6 river fish, cook 6 hearty meals over our Mess Kitchen oven, and drop off 6 Willow Logs to keep the hearth blazing!",
      replies: [
        {
          id: 'e2_feast_acc_1',
          label: "I'll restock the Iron Mug Mess Hall, Bren.",
          playerLine: "Fresh fish, hot meals, and dry Willow Logs—consider the pantry stocked.",
          npcReaction: "You keep every dish you cook too—just bring me 6 Willow Logs for the stove!"
        },
        {
          id: 'e2_feast_acc_2',
          label: 'Where can I catch fish fastest around here?',
          playerLine: "Which waters near Frontier Bastion bite fastest?",
          npcReaction: "Head straight south into Ironfang Timberlands—the east river has both Fly Rod trout and Spear Rapid shoals!"
        }
      ]
    }
  ],
  'stage:quest_e2_quartermaster_feast:deliver_bren_willow': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Six fresh Willow Logs for the oven, Bren—and the Mess Kitchen is stocked with hot rations."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Nothing lifts morale like hot fish stew after a patrol, {playerName}! Take this Frontier Timberland Coat—two pieces closer to full Frontier Artisan mastery!",
      replies: [
        {
          id: 'e2_feast_fin_1',
          label: 'Happy to keep the Bastion well-fed!',
          playerLine: "I'll drop by the Iron Mug anytime I need potions or hearth-fire.",
          npcReaction: "Table's always warm for you, {classTitle}!"
        }
      ]
    }
  ],
  'accept:quest_e2_siegebreaker_wall': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Ironfang Siegebreakers are rolling battering rams out of Ironfang Fortress west of the Timberlands, {playerName}. Scout the Fortress, shatter 8 Siegebreakers, and report back to my Command Hall!",
      replies: [
        {
          id: 'e2_siege_acc_1',
          label: "I'm marching on Ironfang Fortress now.",
          playerLine: "Their battering rams won't make it past the courtyard—I'll break those Siegebreakers.",
          npcReaction: "Look for Siege-Breaker Garrik at the north Fortress gate—he'll watch your back while you thin their ranks!"
        },
        {
          id: 'e2_siege_acc_2',
          label: 'What tactic works best on Siegebreakers?',
          playerLine: "How should I handle an Ironfang Siegebreaker's charge?",
          npcReaction: "Sidestep the Siege Ram telegraph lane—frost and arcane damage cut right through their thick iron plates."
        }
      ]
    }
  ],
  'stage:quest_e2_siegebreaker_wall:report_vance_siege': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Marshal Vance—Ironfang Fortress is scouted and eight of Warlord Krag's Siegebreakers are down."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Splendid work, {playerName}! Without their Siegebreakers, Krag can't march on Frontier Bastion. Wear this Ironfang Vanguard Cuirass!",
      replies: [
        {
          id: 'e2_siege_fin_1',
          label: "Next stop is Warlord Krag's inner yard.",
          playerLine: "We've got the momentum now—I'm ready to push deeper into Ironfang Fortress.",
          npcReaction: "Keep sharpening your steel; once you reach Lv.36, come back to me for the Warlord's final warrant!"
        }
      ]
    }
  ],
  'accept:quest_e2_barrow_vigil': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "The mist over Bonechill Barrows grows thicker by the hour, {playerName}. Barrow Ghouls and Bonechill Wraiths are ambushing travelers along the cairn road—help me put them back to rest!",
      replies: [
        {
          id: 'e2_barrow_acc_1',
          label: "I'll quiet the Bonechill cairns, Orla.",
          playerLine: "I'll clear 8 Barrow Ghouls and 6 Bonechill Wraiths from the barrows.",
          npcReaction: "Carry Radiant or Fire spells if you have them—and keep moving when Wraith frost bolts fly!"
        },
        {
          id: 'e2_barrow_acc_2',
          label: 'What caused the Barrows to awaken?',
          playerLine: "Why are these ancient cairns stirring all at once?",
          npcReaction: "Necromancers from Sunken Catacombs shattered our ward-stones—quiet the patrols first, and Archivist Mira will need you next."
        }
      ]
    }
  ],
  'stage:quest_e2_barrow_vigil:report_orla_vigil': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The Barrow Ghouls and Bonechill Wraiths are driven back beneath the cairns, Gravewarden Orla."
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Even the wind feels warmer along the north stones now, {playerName}. Take this Epic Barrowbound Deathmask and Purity Cleanse Draughts!",
      replies: [
        {
          id: 'e2_barrow_fin_1',
          label: 'Keep the vigil lanterns lit, Orla.',
          playerLine: "I'll keep patrolling the barrows and catacombs until every seal holds.",
          npcReaction: "The Frontier owes you a quiet night's watch, {classTitle}."
        }
      ]
    }
  ],
  'accept:quest_e2_necromancer_grimoire': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "The Pale Choir's Crypt Necromancers are channeling dark rituals across Bonechill Barrows and Sunken Catacombs, {playerName}! Defeat 8 Crypt Necromancers and bring me 8 Rune Essence so I can lock their wards shut.",
      replies: [
        {
          id: 'e2_necro_acc_1',
          label: "I'll silence the Necromancers and gather Rune Essence.",
          playerLine: "I'll break the Pale Choir's coven and chip fresh Rune Essence from the monoliths.",
          npcReaction: "Close past their 3-orb volleys swiftly—and harvest the Barrow or Catacomb Rune Monoliths on your way back!"
        },
        {
          id: 'e2_necro_acc_2',
          label: 'Where are the Rune Monoliths located?',
          playerLine: "Where can I mine Rune Essence fastest in Era 2?",
          npcReaction: "East rim of Bonechill Barrows, southern Sunken Catacombs, or inside the Sealed Bone Reliquary!"
        }
      ]
    }
  ],
  'stage:quest_e2_necromancer_grimoire:deliver_mira_essence': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Eight Crypt Necromancers silenced, Archivist Mira—and here are 8 shards of pure Rune Essence for your counter-wards."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Brilliant clarity in every crystal, {playerName}! That seals the Pale Choir's ritual circles for good. Take this Epic Barrowbound Soulband!",
      replies: [
        {
          id: 'e2_necro_fin_1',
          label: 'Glad to shut down the Pale Choir.',
          playerLine: "Now Sunken Catacombs and Bonechill Barrows can breathe easier.",
          npcReaction: "Whenever you're ready to strike their master, ask me about the Sunken Sanctum trial!"
        }
      ]
    }
  ],
  'accept:quest_e2_sunken_sanctum_trial': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "At the bottom of Sunken Catacombs rests the Abyssal Archlich inside the Sunken Sanctum PQ, {playerName}. Align the Astral Rune Plates, vanquish the Archlich, and report your triumph back to me!",
      replies: [
        {
          id: 'e2_sanctum_acc_1',
          label: "I'll conquer the Sunken Sanctum PQ!",
          playerLine: "I'll rally into Sunken Sanctum PQ and put the Abyssal Archlich to rest.",
          npcReaction: "Watch for its Archlich Phylactery Core drop too—Forgemaster Kora can forge Lv.36 Phylactery Masterworks from it!"
        },
        {
          id: 'e2_sanctum_acc_2',
          label: 'How does the Astral Rune puzzle work?',
          playerLine: "Any hint for solving the 3-Plate Astral Rune Combination inside?",
          npcReaction: "Tap the 3 plates and watch the X/3 feedback toast—lock each matching rune and you'll crack the seal in seconds!"
        }
      ]
    }
  ],
  'stage:quest_e2_sunken_sanctum_trial:report_mira_sanctum': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Archivist Mira—we solved the Astral Rune seals and vanquished the Abyssal Archlich inside Sunken Sanctum!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "A victory worthy of Valenhold's finest chronicles, {playerName}! Accept this Epic Barrowbound Revenant Shroud and Starlight Stones.",
      replies: [
        {
          id: 'e2_sanctum_fin_1',
          label: 'That Archlich fight was a true 2nd Job test!',
          playerLine: "Nothing beats cracking a boss dungeon and walking out with Era 2 loot.",
          npcReaction: "Your name will stand tall in the Grand Library archives, {classTitle}!"
        }
      ]
    }
  ],
  'accept:quest_e2_bone_reliquary_lair': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "A sealed ossuary chamber—the Sealed Bone Reliquary—cracked open along Sunken Catacombs' northern wall, {playerName}. Ossuary Reavers are massing inside; descend and purge 10 undead foes!",
      replies: [
        {
          id: 'e2_reliq_acc_1',
          label: "I'll infiltrate the Sealed Bone Reliquary.",
          playerLine: "I'll head north inside Sunken Catacombs and clear that ossuary vault.",
          npcReaction: "Ossuary Reavers hit hard and dash fast—keep Radiant steel ready and don't let them surround you!"
        },
        {
          id: 'e2_reliq_acc_2',
          label: 'Do Ossuary Reavers drop rare loot?',
          playerLine: "What treasure are those Ossuary Reavers guarding down there?",
          npcReaction: "Mithril Bars, Warlord Ironfang pieces, and even rare Archlich Phylactery Cores!"
        }
      ]
    }
  ],
  'stage:quest_e2_bone_reliquary_lair:report_orla_reliquary': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Gravewarden Orla—the Sealed Bone Reliquary beneath Sunken Catacombs has been purged of its Reavers and Wraiths."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Few heroes walk back out of that vault unscathed, {playerName}! Take these Epic Barrowbound Greaves—your 4-piece Revenant set is within reach.",
      replies: [
        {
          id: 'e2_reliq_fin_1',
          label: 'The Catacombs vaults are quiet again.',
          playerLine: "Now we can turn full focus onto Warlord Krag in Ironfang Fortress!",
          npcReaction: "Go break his siege yard, {classTitle}—the Barrows stand behind you!"
        }
      ]
    }
  ],
  'accept:quest_e2_fortress_assault': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Time to crack Ironfang Fortress wide open, {playerName}! Clear 8 Ironfang Warhounds and 8 Crypt Legionnaires right here in the courtyard so our vanguard can claim the center arena!",
      replies: [
        {
          id: 'e2_gates_acc_1',
          label: "Let's breach the courtyard, Garrik!",
          playerLine: "Watch the north gate—I'm cutting straight through the Warhounds and Legionnaires.",
          npcReaction: "Watch for Warhound pounces and Legion Halberd Sweeps—use my campfire if you need to cook fresh food!"
        },
        {
          id: 'e2_gates_acc_2',
          label: 'Any tips for Crypt Legionnaires?',
          playerLine: "What breaks through Crypt Legionnaire halberd walls fastest?",
          npcReaction: "Bait their circular halberd sweep, step back in, and punish with Arcane or Radiant bursts!"
        }
      ]
    }
  ],
  'stage:quest_e2_fortress_assault:report_garrik_gates': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Siege-Breaker Garrik—the Ironfang Warhounds and Crypt Legionnaires are broken, and the central Siege Yard is open!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "HAH! Look at that clear arena—now we can meet Warlord Krag head-on, {playerName}! Strap on this Epic Warfront Siegebreaker Helm!",
      replies: [
        {
          id: 'e2_gates_fin_1',
          label: 'Sound the horn whenever Krag shows his face!',
          playerLine: "I'll be right in this courtyard when the Era 2 World Boss spawns.",
          npcReaction: "Stand tall beside the Bastion banner, {classTitle}—glory awaits!"
        }
      ]
    }
  ],
  'accept:quest_e2_warlord_crown': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "This is the decisive battle of Era 2, {playerName}! Cut down 6 Ossuary Reavers guarding Ironfang Fortress, then present a Warlord Ironfang Core—dropped by World Boss Warlord Krag or Overlord Vragh—right here in my Command Hall!",
      replies: [
        {
          id: 'e2_warlord_acc_1',
          label: "I'll shatter the Ironfang Sovereign and bring proof!",
          playerLine: "Consider Warlord Krag's reign over, Marshal Vance—I'm marching on the Fortress.",
          npcReaction: "Remember—you KEEP your Warlord Ironfang Core after showing it to me so Forgemaster Kora can forge your Lv.36–38 Masterwork!"
        },
        {
          id: 'e2_warlord_acc_2',
          label: 'Can I earn the Core from either World Boss or Warfront PQ?',
          playerLine: "Where can I claim a Warlord Ironfang Core?",
          npcReaction: "Warlord Krag drops one guaranteed in Ironfang Fortress—and Overlord Vragh at the end of Ironfang Warfront PQ can drop one too!"
        }
      ]
    }
  ],
  'stage:quest_e2_warlord_crown:show_warlord_core': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Marshal Vance—the Ossuary Reaver guard is broken, and here is the Warlord Ironfang Core as proof of the Ironfang Sovereign's defeat!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "BY VALENHOLD'S CROWN—YOU DID IT, {playerName}! Keep that blazing Core for Forgemaster Kora's Tier 3 Foundry, and accept this Epic Warlord's Ironfang Mantle and Warding Charm!",
      replies: [
        {
          id: 'e2_warlord_fin_1',
          label: 'Frontier & Crypts stands free!',
          playerLine: "Era 2 belongs to Frontier Bastion now—Ashen Borderlands is next.",
          npcReaction: "Every soldier in this garrison salutes you, {classTitle}!"
        }
      ]
    }
  ],
  'accept:quest_e2_frontier_masterwork': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Before you march west into Era 3's Ashen Borderlands, {playerName}, let's prove your mastery of Second-Era Mithril! Mine 6 ore veins, temper 1 piece of equipment, and bring me 5 Mithril Bars.",
      replies: [
        {
          id: 'e2_mw_acc_1',
          label: "I'll mine Mithril and temper my steel, Kora!",
          playerLine: "Let's forge Era 2's finest steel—I'll bring those 5 Mithril Bars right back.",
          npcReaction: "Mithril seams gleam across Ironfang Timberlands, Bonechill Barrows, Ironfang Fortress, and the Collapsed Drift!"
        },
        {
          id: 'e2_mw_acc_2',
          label: 'What completes my Frontier Artisan skilling set?',
          playerLine: "Will this quest finish my Frontier Artisan skilling gear?",
          npcReaction: "Aye—you'll earn the Frontier Prospector's Ring plus Starlight Stones to carry straight into Ashen Ruins!"
        }
      ]
    }
  ],
  'stage:quest_e2_frontier_masterwork:deliver_kora_mithril': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Five shimmering Mithril Bars and freshly tempered battle gear—just as ordered, Forgemaster Kora!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Finest Mithril metallurgy this side of Ironpeak, {playerName}! Take this Frontier Prospector's Ring and 4 Starlight Stones—go show Ashen Ruins what Frontier Bastion steel can do!",
      replies: [
        {
          id: 'e2_mw_fin_1',
          label: "Onward to Era 3's Ashen Borderlands!",
          playerLine: "Thank you for everything, Kora—this Field Foundry made Era 2 unforgettable.",
          npcReaction: "My anvil is always yours whenever you return from the front, {classTitle}!"
        }
      ]
    }
  ],

  // === Era 1 Starloom Main Storyline (Ch. 1, 2, 4, 5, 7) ===
  'accept:quest_e1_ch1_landfall_bell': [
    {
      speaker: 'npc',
      mood: 'curious',
      text: "Easy footing on the planks, {playerName}! Strange week on Mirrorlake—the same night a violet squall shook Starfall Reef, our old Fog-Bell snapped clean off its iron mount with purple scorch rings left behind. Step inside my Boathouse to check it with Dockhand Finn, then warn Lyra the Gatekeeper in Valenhold!",
      replies: [
        {
          id: 'e1_ch1_acc_1',
          label: "A violet squall wrecked my ship too—I'll inspect the bell!",
          playerLine: "That exact violet squall shattered the Dawnrunner off Starfall Isle. I'll see Finn right away!",
          npcReaction: "Well I'll be salted—that's no coincidence! Duck inside Barnaby's Boathouse on the north shore."
        },
        {
          id: 'e1_ch1_acc_2',
          label: 'Why would a harbor bell matter to Valenhold?',
          playerLine: "Is Mirrorlake's Fog-Bell more than just a harbor safety bell?",
          npcReaction: "Old sailors swear the First Guilds cast it from Starlight bronze to keep lake-mist calm. Lyra in Valenhold will know!"
        }
      ]
    }
  ],
  'stage:quest_e1_ch1_landfall_bell:speak_finn_bell': [
    {
      speaker: 'player',
      mood: 'curious',
      text: "Dockhand Finn, Barnaby mentioned purple scorch marks on the snapped Fog-Bell mount—may I take a look?"
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "See those lilac rings in the bronze, {playerName}? Cold as winter frost! Stranger still, a polite traveler in a pale starlight cloak was sketching the bell right before the squall hit. Take this charcoal rubbing east to Lyra the Gatekeeper in Valenhold Haven!",
      replies: [
        {
          id: 'e1_ch1_finn_1',
          label: "I'll carry this rubbing straight to Valenhold Haven.",
          playerLine: "A pale-cloaked stranger right before the storm… I'll bring this rubbing to Lyra at once.",
          npcReaction: "Follow the stone road east out of Mirrorlake straight into Valenhold's central plaza!"
        }
      ]
    }
  ],
  'stage:quest_e1_ch1_landfall_bell:report_lyra_scorch': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Lyra the Gatekeeper! Dockhand Finn took this rubbing of violet scorch marks on Mirrorlake's snapped Fog-Bell—just like the violet squall off Starfall Isle."
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Aunt Lyra's reef on Starfall, and now Mirrorlake's Fog-Bell? That violet energy is no ordinary storm, {playerName}. Take these potions and visit Archivist Aldous inside our Grand Library—he's restoring Valenhold's First Charter right now!",
      replies: [
        {
          id: 'e1_ch1_lyra_1',
          label: "I'll head to Valenhold Grand Library next.",
          playerLine: "Elder Lyra on Starfall is your aunt? Good to be in safe hands—I'll go speak with Archivist Aldous!",
          npcReaction: "Small world, big mystery! Aldous's Grand Library stands on the southeast side of Valenhold."
        }
      ]
    }
  ],

  'accept:quest_e1_ch2_first_charter': [
    {
      speaker: 'npc',
      mood: 'curious',
      text: "Fascinating timing, {playerName}! Lyra sent word of your violet scorch rubbing—and just this morning a charming visiting cartographer named Vesper asked to inspect Valenhold's First Charter! Chat with Vesper by our western tables, then clear storm-fallen trees off the First Guild cairn in Whisperwood Grove.",
      replies: [
        {
          id: 'e1_ch2_acc_1',
          label: "I'll introduce myself to Vesper and inspect Whisperwood.",
          playerLine: "A traveling cartographer studying the First Charter? Let me talk to Vesper and check that cairn!",
          npcReaction: "Splendid! Vesper is right over by the western globe, and Whisperwood Grove lies just north of town."
        },
        {
          id: 'e1_ch2_acc_2',
          label: 'What does the First Charter say about the Heartland?',
          playerLine: "Why do the First Guilds matter to what happened at Mirrorlake?",
          npcReaction: "The Charter mentions seven ancient Anchor-Pins holding Lutik's ley-lines steady—let's see if Whisperwood's boundary stone still holds!"
        }
      ]
    }
  ],
  'stage:quest_e1_ch2_first_charter:meet_vesper_stacks': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Archivist Aldous mentioned you're studying First Guild maps—I'm tracing strange violet scorch marks from Starfall and Mirrorlake."
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "How wonderful to meet a sharp-eyed {classTitle}, {playerName}! Those First Guild builders were clever—stitching the whole realm together with seven tuning-pins called the Starloom. Go clear that cairn in Whisperwood, and if you ever pass Briarwood's old chapel, do note if its stones hum at dusk.",
      replies: [
        {
          id: 'e1_ch2_vesp_1',
          label: "Thanks, Vesper—I'll head north to Whisperwood Grove.",
          playerLine: "Seven tuning-pins… I'll remember that, Vesper. Off to Whisperwood!",
          npcReaction: "Safe trails, friend. Do give old Aldous my warmest regards."
        }
      ]
    }
  ],
  'stage:quest_e1_ch2_first_charter:report_aldous_charter': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Archivist Aldous! Beneath the fallen Whisperwood timber, the First Guild cairn really does show seven linked Anchor-Pins—the Starloom!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "By the founders' ink—so the Starloom is real, {playerName}! If someone is tampering with Anchor #1 here in the Heartland, we'll need sharp blades and ward-oils. Temper steel with Orin and check in with Herbalist Maren whenever Briarwood grows restless!",
      replies: [
        {
          id: 'e1_ch2_fin_1',
          label: "I'll gear up and keep watching the valley.",
          playerLine: "Count on me, Aldous—I'll keep my eyes open east of Valenhold.",
          npcReaction: "Take these Starlight Stones and scholarly stipends—history is waking up around us!"
        }
      ]
    }
  ],

  'accept:quest_e1_ch4_briar_reckoning': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Thank goodness you're here, {playerName}! A chill violet mist is curling out of Briarwood's old Ruined Chapel and driving the thicket wild. Forage 3 fresh herbs for my ward lantern, carry it to Ranger Kaelen in Briarwood Thicket, and help him trace who woke that mist!",
      replies: [
        {
          id: 'e1_ch4_acc_1',
          label: "Violet mist again? I'll forage herbs and carry your lantern!",
          playerLine: "First Starfall, then Mirrorlake, now Briarwood Chapel—I'll get those 3 herbs right away, Maren!",
          npcReaction: "Bless you! Any wild herb patch in the Heartland will charge the lantern—then run it straight east to Ranger Kaelen."
        },
        {
          id: 'e1_ch4_acc_2',
          label: 'Should I brew any extra potions before Briarwood?',
          playerLine: "Anything else from the apothecary helpful against Briarwood Spiders?",
          npcReaction: "An Elixir of Might or Anointed Briar Ward-Oil works wonders in the brambles!"
        }
      ]
    }
  ],
  'stage:quest_e1_ch4_briar_reckoning:brief_kaelen_briar': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Ranger Kaelen! I brought Herbalist Maren's consecrated ward lantern to push back this violet mist."
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Just in time, {playerName}! Before the fog rolled in, a polite traveler in a pale cloak stepped out of the Ruined Chapel carrying scroll tubes. Help me clear 6 Briar Spiders crowding the chapel trail so we can search the grounds!",
      replies: [
        {
          id: 'e1_ch4_kael_1',
          label: "A pale-cloaked scholar?! Let's clear those spiders!",
          playerLine: "Pale cloak and scroll tubes—that sounds way too familiar. I'll clear 6 Briar Spiders now!",
          npcReaction: "Stay sharp out there—watch their venom spits and bring back anything that stranger dropped!"
        }
      ]
    }
  ],
  'stage:quest_e1_ch4_briar_reckoning:report_kaelen_seal': [
    {
      speaker: 'player',
      mood: 'warn',
      text: "Ranger Kaelen, the chapel trail is clear—and look what was pressed into the mud: a violet-wax survey seal stamped with a fractured bell!"
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "A fractured bell crest in violet wax… whoever visited Valenhold's Library wasn't just admiring old parchment, {playerName}! Earn your 1st Job promotion and warn Warden Sylvi in Blightwood Glade—the ground's been humming north toward Ironpeak all day!",
      replies: [
        {
          id: 'e1_ch4_fin_1',
          label: "I'll warn Warden Sylvi in Blightwood Glade!",
          playerLine: "We're getting close to the truth, Kaelen—stay safe on the Briarwood line.",
          npcReaction: "You too, {classTitle}! One day I'll trade this thicket camp for the southern vanguard myself—take these elixirs!"
        }
      ]
    }
  ],

  'accept:quest_e1_ch5_blighted_root': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Feel that low hum beneath your boots, {playerName}? The violet pulse from Briarwood is shaking the elderwood roots all the way into Ironpeak Deep Shafts! Scout the Deep Shafts, mine 4 resonance-charged ore veins, and calm 6 frenzied Moss Trolls here in Blightwood Glade.",
      replies: [
        {
          id: 'e1_ch5_acc_1',
          label: "I'll trace the tremor through Ironpeak and Blightwood!",
          playerLine: "We need to find Anchor #1 before it cracks—I'll scout Ironpeak Deep Shafts and gather those ore readings.",
          npcReaction: "Bring back the samples and watch out for Moss Troll slams in the glade!"
        },
        {
          id: 'e1_ch5_acc_2',
          label: 'Is Elder Blightwood stirred by the same tremor?',
          playerLine: "Are the elderwoods themselves reacting to the violet pulse?",
          npcReaction: "Aye—even ancient Elder Blightwood grows restless whenever the Heartland's Anchor-Chime falls out of tune."
        }
      ]
    }
  ],
  'stage:quest_e1_ch5_blighted_root:report_sylvi_belfry_key': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Warden Sylvi! The ore seams in Ironpeak Deep Shafts are humming in perfect rhythm with Blightwood's roots—everything points straight to the Fractured Belfry!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Then Anchor #1 really is the Fractured Belfry clocktower, {playerName}! Hurry back to Lyra the Gatekeeper in Valenhold for Echoes of the Belfry—climb those 9 chambers and calm Horologium before the valley's first seal snaps!",
      replies: [
        {
          id: 'e1_ch5_fin_1',
          label: "To Valenhold and the Fractured Belfry!",
          playerLine: "Thank you, Sylvi—I'll bring these Starlight Stones and climb the Belfry!",
          npcReaction: "May the elderwoods guard your stride, {classTitle}!"
        }
      ]
    }
  ],

  'accept:quest_e1_ch7_road_south': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "The Heartland's tremor has quieted at last, {playerName}—yet Kaelen's violet-wax seal still leads straight back to Vesper in our Grand Library! Go check on Archivist Aldous right away and confront our mysterious cartographer.",
      replies: [
        {
          id: 'e1_ch7_acc_1',
          label: "Time to get answers from Vesper in the Grand Library.",
          playerLine: "No more riddles—I'm heading straight to Valenhold Grand Library to see Aldous and Vesper!",
          npcReaction: "Be cautious, {classTitle}—someone who can rattle an Anchor-Pin won't be caught off guard easily."
        },
        {
          id: 'e1_ch7_acc_2',
          label: 'Are the Heartland’s seals safe for now?',
          playerLine: "Will Valenhold hold steady if Vesper moved on to another region?",
          npcReaction: "Anchor #1 is singing cleanly again—now we need to learn where Vesper is striking next!"
        }
      ]
    }
  ],
  'stage:quest_e1_ch7_road_south:confront_aldous_vesper': [
    {
      speaker: 'player',
      mood: 'warn',
      text: "Archivist Aldous! We traced the Briarwood violet-wax seal straight to Vesper—is he still in the stacks?"
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Gone before sunrise, {playerName}! Vesper left only a polite thank-you note—'A marvelous bell, though six pins remain'—and dropped this cracked Crypt Seal from the southern frontier! Hurry outside and warn Vex the Slayer Master!",
      replies: [
        {
          id: 'e1_ch7_aldous_1',
          label: "Six pins remain… I'll warn Vex immediately!",
          playerLine: "So Vesper is hunting all seven Anchor-Pins of the Starloom! I'll show Vex this Crypt Seal now!",
          npcReaction: "May the First Charter guide you—Vex is right outside by the Slayer Camp!"
        }
      ]
    }
  ],
  'stage:quest_e1_ch7_road_south:warn_vex_south': [
    {
      speaker: 'player',
      mood: 'warn',
      text: "Vex! Vesper fled Valenhold's Library with copies of the First Charter and dropped this cracked southern Crypt Seal!"
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Ha! That explains why Warlord Krag's Ironfang clans suddenly flooded Goblin Outpost and why bone-wraiths are pouring out of Sunken Catacombs! Marshal Vance just fortified Frontier Bastion east of the Outpost. Report back to Lyra—the Era 2 campaign starts now!",
      replies: [
        {
          id: 'e1_ch7_vex_1',
          label: "I'll report to Lyra and march south to Frontier Bastion!",
          playerLine: "Vesper won't break Anchor #2 on my watch—reporting back to Lyra now!",
          npcReaction: "That's the fire I like to hear, {classTitle}!"
        }
      ]
    }
  ],
  'stage:quest_e1_ch7_road_south:finish_lyra_era1': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Lyra—Vesper fled south toward the Frontier crypts, leaving word that six Anchor-Pins of the Starloom remain. Vex and Marshal Vance are rallying at Frontier Bastion."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "From a shipwrecked castaway on Aunt Lyra's reef to Steward of the Heartland, {playerName}! Take these Starlight Stones and Warding Charm—march south past Briarwood into Goblin Outpost and Frontier Bastion, and protect Anchor #2 before Vesper unravels the frontier!",
      replies: [
        {
          id: 'e1_ch7_fin_1',
          label: "Heartland stands safe—onward to Frontier & Crypts!",
          playerLine: "Thank you, Lyra. I'll track Vesper across every Era until the Starloom is whole!",
          npcReaction: "Valenhold's hearth and lantern will always burn bright for you, {classTitle}!"
        }
      ]
    }
  ],

  // === Era 2 Starloom Main Storyline — Act 2: The Broken Crypt Seal (Ch. 1–5) ===
  'accept:quest_e2_ch1_broken_seal': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Fresh down the Briarwood trail, {playerName}? A polite scholar in a pale starlight cloak rode past this palisade two nights back—and hours later Warlord Krag's Ironfang raiders swarmed out of the woods! Help me punch through 6 Goblin Footmen choking the east road, then get to Marshal Vance inside Frontier Bastion!",
      replies: [
        {
          id: 'e2_ch1_acc_1',
          label: "That pale-cloaked scholar is Vesper—I'll clear the road!",
          playerLine: "That was Vesper, the Pale Cartographer—he fled Valenhold heading for Anchor #2! I'll break these Goblin Footmen and warn Marshal Vance!",
          npcReaction: "Then we're already behind schedule—cut through the eastern palisade and head straight into Frontier Bastion!"
        },
        {
          id: 'e2_ch1_acc_2',
          label: 'Where is Marshal Vance stationed?',
          playerLine: "How do I find Marshal Vance once I break through the roadblock?",
          npcReaction: "Take the east gate straight into Frontier Bastion, then step inside the Command Hall & Vault on the north terrace!"
        }
      ]
    }
  ],
  'stage:quest_e2_ch1_broken_seal:brief_vance_vesper': [
    {
      speaker: 'player',
      mood: 'warn',
      text: "Marshal Vance! Vesper—the cartographer who rattled Valenhold's Belfry—crossed Goblin Outpost two nights ago hunting Anchor #2 beneath the Frontier!"
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "So that soft-spoken 'envoy' who handed Warlord Krag our patrol maps wasn't a goblin spy at all, {playerName}! Archivist Mira out on the square just intercepted a violet-wax dispatch from an Ironfang courier—go speak with her at once!",
      replies: [
        {
          id: 'e2_ch1_vance_1',
          label: "I'll check that violet-wax dispatch with Archivist Mira!",
          playerLine: "Violet wax is Vesper's signature—I'll speak with Archivist Mira outside right away!",
          npcReaction: "Glad Valenhold sent a veteran {classTitle}. Frontier Bastion is counting on you!"
        }
      ]
    }
  ],

  'accept:quest_e2_ch2_vespers_whisper': [
    {
      speaker: 'npc',
      mood: 'curious',
      text: "Archivist Aldous trained me to spot First Guild ink at ten paces, {playerName}—and this captured dispatch bears Vesper's exact violet seal! He bribed Ironfang Sappers to blast the mithril ledges feeding Anchor #2. Head south to Tracker Halen in Ironfang Timberlands, inspect 4 ore veins, and halt 6 Sappers!",
      replies: [
        {
          id: 'e2_ch2_acc_1',
          label: "On my way to Tracker Halen in Ironfang Timberlands!",
          playerLine: "If Vesper's sappers crack the frontier ley-veins, the crypts below will wake! Heading south to Tracker Halen now!",
          npcReaction: "Watch the treeline—direwolves and sappers both hunt along that river bridge!"
        },
        {
          id: 'e2_ch2_acc_2',
          label: 'What exactly is Anchor #2?',
          playerLine: "Aldous's First Charter only showed the Belfry—what is the second Anchor-Pin?",
          npcReaction: "The Crypt Seals beneath Bonechill Barrows and Sunken Catacombs—bring me ore samples from the bluffs and I'll prove if they're cracking!"
        }
      ]
    }
  ],
  'stage:quest_e2_ch2_vespers_whisper:meet_halen_timberlands': [
    {
      speaker: 'player',
      mood: 'warn',
      text: "Tracker Halen! Archivist Mira decoded a violet-wax dispatch—Vesper bribed Ironfang Sappers to blast the ley-veins right beneath these bluffs!"
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Explains why every mithril ledge in the Timberlands has been humming with freezing purple static since midnight, {playerName}! Mine 4 ore veins so Mira gets her readings, and knock out 6 Ironfang Sappers before they collapse the ridge!",
      replies: [
        {
          id: 'e2_ch2_halen_1',
          label: "I'll sample the veins and shut down the Sappers!",
          playerLine: "Four ore samples and six Sappers—consider the bluffs secured, Halen!",
          npcReaction: "Keep your footing near the drift mouth, {classTitle}!"
        }
      ]
    }
  ],
  'stage:quest_e2_ch2_vespers_whisper:report_mira_anchor2': [
    {
      speaker: 'player',
      mood: 'warn',
      text: "Archivist Mira—the Timberland ore is cold with violet static, identical to Mirrorlake's Bell and Ironpeak's shafts!"
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Then Anchor #2—the Crypt Seals—has already fractured, {playerName}! Worse yet, Overlord Vragh is marching siege engines down the Ironfang Warfront to pin our garrison in place while Vesper slips into Bonechill Barrows. Hurry back inside Command Hall to Marshal Vance!",
      replies: [
        {
          id: 'e2_ch2_mira_1',
          label: "I'll report the breach to Marshal Vance right away!",
          playerLine: "We won't let Vragh's siege trap Frontier Bastion—heading straight to Marshal Vance!",
          npcReaction: "Thank you, Steward—may your steel hold true!"
        }
      ]
    }
  ],

  'accept:quest_e2_ch3_warfront_breach': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Vesper timed his gambit to the hour, {playerName}—while he slips into the tombs, Overlord Vragh is hammering our western siege line! Check in with Sergeant Torv outside on the square, storm the 6-chamber Ironfang Warfront PQ, and break Vragh's command keep!",
      replies: [
        {
          id: 'e2_ch3_acc_1',
          label: "I'll rally with Sergeant Torv and break the Warfront!",
          playerLine: "Six chambers or sixty—Overlord Vragh's siege ends today! Heading out to Sergeant Torv!",
          npcReaction: "Bring back Vragh's siege banner and we'll push straight into Bonechill Barrows!"
        },
        {
          id: 'e2_ch3_acc_2',
          label: 'Can I bring a party into the Ironfang Warfront?',
          playerLine: "Should I gather allies at the Party Finder before storming the Warfront?",
          npcReaction: "A tight squad makes short work of Twin Shield Pylons and War-Horn Beacons—though a bold 2nd Job hero can lead the charge too!"
        }
      ]
    }
  ],
  'stage:quest_e2_ch3_warfront_breach:brief_torv_assault': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Sergeant Torv! Marshal Vance ordered a full counter-assault on Overlord Vragh's siege line—open the Ironfang Warfront gate!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Now you're talking, {playerName}! Six one-way chambers—smash the Outer Barricade, raid the Munitions Yard, crack Captain Grak's Shield Pylons, silence the War-Horns, and topple Overlord Vragh! Give me the signal whenever your squad is ready!",
      replies: [
        {
          id: 'e2_ch3_torv_1',
          label: "Let's storm the Ironfang Warfront PQ!",
          playerLine: "We'll smash straight through to Overlord Vragh and clear the way to the Barrows!",
          npcReaction: "Give 'em iron, {classTitle}!"
        }
      ]
    }
  ],
  'stage:quest_e2_ch3_warfront_breach:report_vance_breakthrough': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Marshal Vance—Overlord Vragh has fallen and the Ironfang Warfront siege line is broken!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Outstanding, {playerName}! Frontier Bastion can breathe again—take this Weapon Scroll and Starlight Stones, then race west into Bonechill Barrows and help Gravewarden Orla stop Vesper before Anchor #2 shatters!",
      replies: [
        {
          id: 'e2_ch3_fin_1',
          label: "Next stop: Gravewarden Orla in Bonechill Barrows!",
          playerLine: "No rest until Anchor #2 is safe—marching west to Bonechill Barrows now!",
          npcReaction: "The entire garrison salutes you, Steward!"
        }
      ]
    }
  ],

  'accept:quest_e2_ch4_anchor_of_bones': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "You made it through the siege, {playerName}—praise the lanterns! Vesper stood by our barrow monolith barely an hour ago, chiming a violet note that split the Crypt Seals and roused Archlich Malakor's coven! Help me banish 6 Bonechill Wraiths and 6 Crypt Necromancers before the second Anchor snaps!",
      replies: [
        {
          id: 'e2_ch4_acc_1',
          label: "I'll silence the Wraiths and Necromancers!",
          playerLine: "Vesper won't pull Anchor #2 loose—I'll cleanse the Barrows right now!",
          npcReaction: "Stay near the cairn-fire if the frost mist thickens, {classTitle}!"
        },
        {
          id: 'e2_ch4_acc_2',
          label: 'Which way did Vesper flee?',
          playerLine: "Did you see where the Pale Cartographer went after cracking the seal?",
          npcReaction: "Clear the coven first so the monolith stops howling—then we'll trace every shred he left behind!"
        }
      ]
    }
  ],
  'stage:quest_e2_ch4_anchor_of_bones:report_orla_cipher_trail': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Gravewarden Orla—the Wraiths and Necromancers are broken, the barrow monolith is quieting, and I found a violet ribbon pointing south toward Ironfang Fortress!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Anchor #2 is holding steady again, {playerName}! Vesper already slipped west toward the Ashen border, but his courier dropped a bronze Founders' Half-Cipher inside Warlord Krag's inner keep! Hurry south to Siege-Breaker Garrik at Ironfang Fortress before Krag melts it down!",
      replies: [
        {
          id: 'e2_ch4_fin_1',
          label: "I'll meet Siege-Breaker Garrik at Ironfang Fortress!",
          playerLine: "If that Half-Cipher maps the remaining Starloom Anchors, we're getting it back—onward to Ironfang Fortress!",
          npcReaction: "Walk with warm lanterns, Steward!"
        }
      ]
    }
  ],

  'accept:quest_e2_ch5_founders_cipher': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Orla's scout beat you up the crag by five minutes, {playerName}! Warlord Krag's Crypt Legionnaires are guarding the strongbox where Vesper left a bronze Founders' Half-Cipher! Break 6 Crypt Legionnaires right here in Ironfang Fortress, reclaim that cipher, and race it back to Archivist Mira!",
      replies: [
        {
          id: 'e2_ch5_acc_1',
          label: "Time to raid Ironfang Fortress and claim the Half-Cipher!",
          playerLine: "Six Crypt Legionnaires won't keep Vesper's map from us—storming the fortress now!",
          npcReaction: "Watch out for Warlord Krag if his war-horns sound on the ridge!"
        },
        {
          id: 'e2_ch5_acc_2',
          label: 'Why did Vesper leave the Half-Cipher behind?',
          playerLine: "Why would someone as careful as Vesper stash a Founders' Cipher in Krag's keep?",
          npcReaction: "Because he already memorized Anchor #3 and paid Krag to keep us busy—let's make him regret it!"
        }
      ]
    }
  ],
  'stage:quest_e2_ch5_founders_cipher:decode_cipher_mira': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Archivist Mira! I fought through Ironfang Fortress and recovered Vesper's bronze Founders' Half-Cipher!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "By the First Guilds, {playerName}—laid beside Aldous's Charter, this bronze wheel maps ALL SEVEN Anchor-Pins of the Starloom! Anchor #2 is steady now, and Vesper's trail burns straight west to Anchor #3: the Ash Crucible! Carry this cipher past Sunken Catacombs to Vanguard Marshal Kaelen in Ashen Ruins!",
      replies: [
        {
          id: 'e2_ch5_mira_1',
          label: "Wait—Ranger Kaelen from Briarwood is now Vanguard Marshal?!",
          playerLine: "Kaelen from Briarwood Thicket? He earned Vanguard Marshal—I'll bring him the Half-Cipher right away!",
          npcReaction: "The very same! Take the western passage through Sunken Catacombs straight into Ashen Ruins!"
        }
      ]
    }
  ],
  'stage:quest_e2_ch5_founders_cipher:handoff_kaelen_ashen': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Marshal Kaelen! Long way from Briarwood Thicket—Archivist Mira and I decoded Vesper's bronze Half-Cipher. He's hunting Anchor #3: the Ash Crucible!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Hah—look how far we've both climbed since chasing spiders in Briarwood, {playerName}! You steadied the Heartland, shattered the Ironfang siege, saved Anchor #2, and handed the Vanguard the map of the Starloom. Take these spoils—our Era 3 stand at the Ashen Borderlands starts here!",
      replies: [
        {
          id: 'e2_ch5_fin_1',
          label: "Frontier & Crypts stands safe—ready for Ashen Borderlands!",
          playerLine: "Good to fight beside you again, Marshal Kaelen. Vesper won't take Anchor #3 either!",
          npcReaction: "To the First Guilds and the Starloom, Steward!"
        }
      ]
    }
  ],

  // ============================================================================
  // ACT 3 STARLOOM MAIN STORYLINE & ERA 3 ASHEN BORDERLANDS QUEST DIALOGUES
  // ============================================================================
  'accept:quest_e3_ch1_ashwatch_rally': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Vesper's Choir struck before our mortar crews finished digging in, {playerName}! Ashen Axe-Raiders are pressing the aqueduct while smoke curls over the First Foundry. Clear 6 Ashen Axe-Raiders right here in Ashen Ruins, march north into Ashwatch Vanguard Camp, and brief Scout Torva!",
      replies: [
        {
          id: 'e3_ch1_acc_1',
          label: "I'll break the raiders and carry your dispatch to Ashwatch!",
          playerLine: "Leave the aqueduct raiders to me, Marshal—I'll be at Ashwatch Camp before dusk.",
          npcReaction: "That's the Briarwood grit I remember! Tell Torva and Selina we're holding the south bridge!"
        },
        {
          id: 'e3_ch1_acc_2',
          label: "What's inside Ashwatch Vanguard Camp?",
          playerLine: "Tell me what facilities are up inside Ashwatch Vanguard Camp.",
          npcReaction: "Full safe hub—Bank Vault, Archivist Selina, Forgemaster Brek's Tier 3 Crucible Foundry, Mirella's Canteen, and Raid Herald Valen!"
        }
      ]
    }
  ],
  'stage:quest_e3_ch1_ashwatch_rally:brief_torva_selina': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Scout Torva! The Ashen Ruins aqueduct is clear—Marshal Kaelen sent his Anchor #3 dispatch straight from the south bridge."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Right on cue, {playerName}! Archivist Selina just finished translating a charred First-Foundry tablet inside Command Hall—step inside and hear what Vesper is stoking beneath Ashen Citadel!",
      replies: [
        {
          id: 'e3_ch1_fin_1',
          label: "I'll head into Ashwatch Command Hall and meet Archivist Selina.",
          playerLine: "Good to know the camp is braced—heading in to see Selina now!",
          npcReaction: "Take this Ashwatch Sentinel Visor and hot War-Stew first—you earned them!"
        }
      ]
    }
  ],

  'accept:quest_e3_ch2_foundry_blueprints': [
    {
      speaker: 'npc',
      mood: 'curious',
      text: "This First-Foundry tablet confirms our worst suspicion, {playerName}: Anchor #3 is the subterranean Crucible Engine beneath Ashen Citadel! Meet Crucible Engineer Dain out in Cinder Flats, dismantle 6 Foundry Crucible Automatons on Foundry Viaduct for their core schematics, and rush them to Forgemaster Brek!",
      replies: [
        {
          id: 'e3_ch2_acc_1',
          label: "Heading to Cinder Flats to meet Engineer Dain!",
          playerLine: "If those brass Automatons hold the Anchor schematics, I'll pry them loose myself!",
          npcReaction: "Watch for thermal vents in Cinder Flats—and bring Lightning skills if you have them!"
        },
        {
          id: 'e3_ch2_acc_2',
          label: "Why would the First Foundry build Anchor #3 as a crucible?",
          playerLine: "Why is Anchor #3 an engine instead of a bell like Heartland's?",
          npcReaction: "The First Smiths forged the Starloom's volcanic pressure valves—without Anchor #3 steady, the entire western ridge could fracture!"
        }
      ]
    }
  ],
  'stage:quest_e3_ch2_foundry_blueprints:consult_engineer_dain': [
    {
      speaker: 'player',
      mood: 'curious',
      text: "Crucible Engineer Dain? Archivist Selina sent me—we need the First Foundry Anchor #3 schematics before Vesper overloads the Citadel."
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "You're right on time, {playerName}! The Choir reprogrammed our brass Foundry Crucible Automatons along Foundry Viaduct just east of here—dismantle 6 of them and pull their core schematic plates!",
      replies: [
        {
          id: 'e3_ch2_dain_1',
          label: "Marching east onto Foundry Viaduct right now!",
          playerLine: "Six brass Automatons won't stop me—I'll bring those plates straight to Forgemaster Brek.",
          npcReaction: "Strike fast before their vents superheat!"
        }
      ]
    }
  ],
  'stage:quest_e3_ch2_foundry_blueprints:deliver_schematics_brek': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Forgemaster Brek! Here are the First Foundry schematic plates pulled straight off Foundry Viaduct!"
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "By the anvil, {playerName}—look at these feeder valves! Vesper's Choir is channeling raw trench-fire out of Slag Siege Trenches straight into Ashen Citadel's core! We've got to snap those conduits before the Citadel pops!",
      replies: [
        {
          id: 'e3_ch2_fin_1',
          label: "Forge what we need—I'll cut the trench siphon myself!",
          playerLine: "Tell me how to quench those conduits and I'll march on Slag Siege Trenches next.",
          npcReaction: "Grab these Foundry Artificer Goggles—I'm hammering quenching spikes right now!"
        }
      ]
    }
  ],

  'accept:quest_e3_ch3_trench_sabotage': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Quenching spikes are red-hot and ready, {playerName}! Carry them east from Ashwatch Camp into Slag Siege Trenches to Trench Warden Varek, crush 6 Choir Emberblade Zealots and 5 Siege Bombardiers guarding the ritual braziers, and snap that siphon clean!",
      replies: [
        {
          id: 'e3_ch3_acc_1',
          label: "Taking the quenching spikes straight to Warden Varek!",
          playerLine: "Choir zealots and mortar batteries won't hold those trenches once Varek and I hit them!",
          npcReaction: "Keep your Thermal Ward Flasks on your belt—those Bombardiers pack a scorch!"
        },
        {
          id: 'e3_ch3_acc_2',
          label: "Will cutting the siphon weaken Malakor inside Ashen Citadel?",
          playerLine: "Once the trench braziers go dark, will the Obsidian Gate finally open?",
          npcReaction: "It'll cut half the Choir's outer barrier and give Marshal Kaelen's horn the opening we've waited weeks for!"
        }
      ]
    }
  ],
  'stage:quest_e3_ch3_trench_sabotage:meet_warden_varek': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Trench Warden Varek! Forgemaster Brek sent quenching spikes to collapse the Choir's thermal siphon."
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Music to my ears, {playerName}! Clear 6 Choir Emberblade Zealots off the eastern brazier line and silence 5 Siege Bombardiers shelling our ridge—then we drive Brek's spikes home!",
      replies: [
        {
          id: 'e3_ch3_varek_1',
          label: "On it—breaking the Emberblades and Bombardiers now!",
          playerLine: "Keep your sappers ready, Warden—I'll clear the whole battery!",
          npcReaction: "Vanguard holds! Strike true!"
        }
      ]
    }
  ],
  'stage:quest_e3_ch3_trench_sabotage:confirm_siphon_cut': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The Emberblades and Siege Bombardiers are down, Warden—and Brek's quenching spikes cracked the siphon wide open!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Look south, {playerName}—the violet flames across the Citadel's outer battlements are guttering out! Marshal Kaelen just sounded the advance horn back in Ashen Ruins—get to him for the Citadel assault!",
      replies: [
        {
          id: 'e3_ch3_fin_1',
          label: "Rushing back to Marshal Kaelen in Ashen Ruins!",
          playerLine: "Let's finish what we started at Anchor #3—heading to Kaelen now!",
          npcReaction: "Take these Slag-Iron Crush Gauntlets for the breach!"
        }
      ]
    }
  ],

  'accept:quest_e3_ch4_emberforged_crucible': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Varek's signal flare turned the whole ash-sky gold, {playerName}! Vesper retreated inside Ashen Citadel's vault and awakened Ignis-Forged Sovereign Malakor to shield Anchor #3. Coordinate with Raid Herald Valen in Ashwatch Camp, break 5 Choir Citadel Inquisitors and 5 Obsidian Vanguards inside Ashen Citadel, and link up with Siege Captain Rourke!",
      replies: [
        {
          id: 'e3_ch4_acc_1',
          label: "Time to storm Ashen Citadel and unbar the Obsidian Gate!",
          playerLine: "Checking in with Raid Herald Valen now—then we break straight into Ashen Citadel!",
          npcReaction: "Every banner in Ashwatch marches behind you, Steward!"
        },
        {
          id: 'e3_ch4_acc_2',
          label: "Who is Ignis-Forged Sovereign Malakor?",
          playerLine: "What kind of guardian did Vesper wake inside the Citadel vault?",
          npcReaction: "An ancient First-Foundry warlord bound in living magma—only an 8-player Guild Raid or a truly hardened champion can bring him down!"
        }
      ]
    }
  ],
  'stage:quest_e3_ch4_emberforged_crucible:rally_raid_herald': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Raid Herald Valen! Marshal Kaelen ordered the Citadel breach—how do we unbar the Obsidian Raid Gate?"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Clean and decisive, {playerName}: march into Ashen Citadel, silence 5 Choir Citadel Inquisitors chanting at the inner gate, break 5 Obsidian Honor Vanguards, and signal Siege Captain Rourke beside the Obsidian Arch!",
      replies: [
        {
          id: 'e3_ch4_valen_1',
          label: "Marching straight into Ashen Citadel!",
          playerLine: "Tell Rourke to keep his raid keys warm—I'll clear the inner causeway!",
          npcReaction: "For Ashwatch and the Starloom!"
        }
      ]
    }
  ],
  'stage:quest_e3_ch4_emberforged_crucible:link_captain_rourke': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Siege Captain Rourke! The Choir Inquisitors and Obsidian Vanguards are broken—the Obsidian Gate is ours!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "The seals just shattered, {playerName}! Below our boots roars Malakor's crucible—and the Third Starloom Anchor hangs in the balance. Muster your guildmates or allies and speak to me when you're ready for the Act 3 Finale!",
      replies: [
        {
          id: 'e3_ch4_fin_1',
          label: "Ready to claim the Third Anchor and topple Malakor!",
          playerLine: "Let me check my Raid Elixirs and I'll step straight into the Ashen Citadel Raid!",
          npcReaction: "Take this Citadel Siege-Lord Medallion and two Raid Elixirs first—you'll need every ounce of steel!"
        }
      ]
    }
  ],

  'accept:quest_e3_ch5_third_anchor': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "This is the decisive hour of Act 3, {playerName}! Ignis-Forged Sovereign Malakor is overloading Anchor #3 inside the Obsidian Vault while Vesper slips east toward the Sunscorched Desert. Clear the 8-Player Ashen Citadel Raid, report Anchor #3 safe to Marshal Kaelen, and ride east through the Citadel gate to warn Nomad Sage Zahra!",
      replies: [
        {
          id: 'e3_ch5_acc_1',
          label: "Blow the war-horns—we're taking down Malakor!",
          playerLine: "Anchor #3 stays standing, and Vesper won't escape the Desert either!",
          npcReaction: "Rally up to 8 guildmates right here or with Valen in Ashwatch—glory awaits inside!"
        },
        {
          id: 'e3_ch5_acc_2',
          label: "What happens after we stabilize Anchor #3?",
          playerLine: "Where does Vesper's trail lead once Ashen Citadel is won?",
          npcReaction: "Straight through our eastern bastion gate into Era 4's Sunscorched Dunes—where Nomad Sage Zahra guards the path to Anchor #4 and 3rd Job Awakening!"
        }
      ]
    }
  ],
  'stage:quest_e3_ch5_third_anchor:deliver_anchor_kaelen': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Marshal Kaelen! Ignis-Forged Sovereign Malakor has fallen inside the Citadel Raid—Anchor #3 is steady and glowing clear!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "I felt the volcanic tremor settle all the way out on the aqueduct, {playerName}! Three Anchors saved—Heartland, Frontier, and now the Ashen Borderlands! Vesper's hoofprints head straight east through Ashen Citadel into Sunscorched Dunes. Ride east and warn Nomad Sage Zahra!",
      replies: [
        {
          id: 'e3_ch5_kaelen_1',
          label: "Riding east into Sunscorched Dunes to meet Zahra!",
          playerLine: "Hold Ashwatch strong, Marshal—I'll catch Vesper before he touches Anchor #4!",
          npcReaction: "Walk tall, Steward of the Starloom!"
        }
      ]
    }
  ],
  'stage:quest_e3_ch5_third_anchor:handoff_zahra_desert': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Nomad Sage Zahra! Marshal Kaelen sent me straight from Ashen Citadel—Anchor #3 is safe, but Vesper fled east into your dunes!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Even the desert heat cooled the moment Malakor fell, {playerName}. Welcome to the Sunscorched Dunes! Rest beneath our oasis banners—with Anchor #3 secure and a Heart of the Ignis Sovereign in hand, your Era 4 chapter and road to Lv.70 3rd Job Awakening begin!",
      replies: [
        {
          id: 'e3_ch5_fin_1',
          label: "Act 3 complete—onward into Era 4 Sunscorched Desert!",
          playerLine: "Thank you, Sage Zahra. We'll protect Anchor #4 just as we held Ashen Citadel!",
          npcReaction: "May the desert stars guide your blade, Steward!"
        }
      ]
    }
  ],

  // === Era 3 Regional, Hidden Lair, Skilling & Raid Side Quests ===
  'accept:quest_e3_ruins_aqueduct_sweep': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Ashwatch supply carts coming out of Sunken Catacombs keep getting jumped by Cinderjaw Ash-Hounds and Orc Marauders, {playerName}! Clear 6 Cinderjaw Ash-Hounds and 5 Orc Marauders along Ashen Ruins and report back.",
      replies: [
        {
          id: 'e3_sweep_acc_1',
          label: "I'll clear the aqueduct road for your caravans!",
          playerLine: "Six Ash-Hounds and five Orc Marauders—the supply lane will be open shortly!",
          npcReaction: "Clean sweep, hero—Ashwatch Sentinel Greaves are waiting when you return!"
        },
        {
          id: 'e3_sweep_acc_2',
          label: "Where do the Ash-Hounds prowl?",
          playerLine: "Which part of Ashen Ruins are the hounds ambushing?",
          npcReaction: "Mostly around the western aqueduct arches and broken stone piers!"
        }
      ]
    }
  ],
  'stage:quest_e3_ruins_aqueduct_sweep:return_kaelen_sweep': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The Ash-Hounds and Orc Marauders are cleared off the aqueduct, Marshal Kaelen!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Already see our timber wagons rolling north, {playerName}! Take these Ashwatch Sentinel Greaves with the Vanguard's thanks!",
      replies: [
        {
          id: 'e3_sweep_fin_1',
          label: "Glad to keep the borderlands roads open!",
          playerLine: "Anytime, Marshal—onward to the next objective.",
          npcReaction: "Keep your boots steady on the slag!"
        }
      ]
    }
  ],

  'accept:quest_e3_ashwatch_rampart_drill': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "Think you can outrun Choir mortar fire, {playerName}? Prove it on our 3-post Ashwatch Rampart Wayfaring Circuit right here in camp—complete one full lap and report back!",
      replies: [
        {
          id: 'e3_drill_acc_1',
          label: "Challenge accepted—starting the Rampart Circuit!",
          playerLine: "West Parapet, Watchtower, East Signal Post—watch me set a camp record!",
          npcReaction: "Go, go, go! I'm counting every second!"
        },
        {
          id: 'e3_drill_acc_2',
          label: "What Wayfaring level does the Rampart Circuit require?",
          playerLine: "Do I need high Wayfaring for these parapets?",
          npcReaction: "Lv.42 Wayfaring unlocks the posts—or build up on the Frontier Bastion wall-run first!"
        }
      ]
    }
  ],
  'stage:quest_e3_ashwatch_rampart_drill:return_torva_drill': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "All three Ashwatch Rampart posts vaulted in one clean lap, Scout Torva!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Fastest parapet sprint all month, {playerName}! Take these Wayfarer Marks and Foundry Overclock Serums!",
      replies: [
        {
          id: 'e3_drill_fin_1',
          label: "Ready to dodge Malakor's fire now!",
          playerLine: "Great course, Torva—my footwork feels sharper already.",
          npcReaction: "Run it whenever you need quick Wayfaring XP!"
        }
      ]
    }
  ],

  'accept:quest_e3_cinder_vault_delve': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "My outriders saw Choir Cinder-Pyromancers slipping into a hidden drain on the southwest rim of Ashen Ruins—the Sunken Cinder Vault! Uncover that secret lair, defeat 6 Choir Cinder-Pyromancers inside, and report back, {playerName}.",
      replies: [
        {
          id: 'e3_vault_acc_1',
          label: "I'll hunt down the Sunken Cinder Vault!",
          playerLine: "Southwest Ashen Ruins—I'll flush those pyromancers out of their hideout.",
          npcReaction: "Stay low when their cinder-orbs flare!"
        },
        {
          id: 'e3_vault_acc_2',
          label: "What are the Choir hiding inside the vault?",
          playerLine: "Why are pyromancers stashing caches beneath Ashen Ruins?",
          npcReaction: "Probably spare fire-salts to ambush our rear flank—clear them out and keep whatever gear you claim!"
        }
      ]
    }
  ],
  'stage:quest_e3_cinder_vault_delve:return_torva_vault': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Found the Sunken Cinder Vault beneath southwest Ashen Ruins and cleared all 6 Choir Cinder-Pyromancers!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "One less Choir ambush nest behind our banners, {playerName}! Take this Cinderstep Stalker Hood!",
      replies: [
        {
          id: 'e3_vault_fin_1',
          label: "Nice—now our western flank is secure!",
          playerLine: "Let me know if your scouts spot any more hidden vaults.",
          npcReaction: "Check beneath Foundry Viaduct and northwest Ashen Citadel next!"
        }
      ]
    }
  ],

  'accept:quest_e3_mirella_raid_rations': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Eight hungry guild raiders empty three kettles before the horn even finishes blowing, {playerName}! Forage 5 fresh Emberroot clusters out in the borderlands, cook 3 hot dishes at any hearth or my Tier 3 Canteen Kitchen, and check back with me!",
      replies: [
        {
          id: 'e3_mirella_acc_1',
          label: "I'll gather Emberroot and fire up the Canteen kettles!",
          playerLine: "Five Emberroot clusters and three cooked dishes—consider the mess hall stocked!",
          npcReaction: "Wait till you taste my Sovereign Raid Feast once you're done!"
        },
        {
          id: 'e3_mirella_acc_2',
          label: "Does your Tier 3 Canteen Kitchen boost Cooking?",
          playerLine: "Can I cook Era 3 War-Stew and Sovereign Feasts right beside your counter?",
          npcReaction: "Of course—my Tier 3 Kitchen handles every dish in Lutik with crisp bonus Cooking yield!"
        }
      ]
    }
  ],
  'stage:quest_e3_mirella_raid_rations:return_mirella_rations': [
    {
      speaker: 'player',
      mood: 'warm',
      text: "Emberroot gathered and three fresh batches of rations cooked hot, Ash-Chef Mirella!"
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Now THAT smells like victory, {playerName}! Pack these Ashwatch War-Stews and Sovereign Raid Feasts for your next Citadel push!",
      replies: [
        {
          id: 'e3_mirella_fin_1',
          label: "Nothing beats hot raid food before a boss pull!",
          playerLine: "Thanks, Mirella—my guildmates will love these feasts.",
          npcReaction: "Come back anytime your pots run dry!"
        }
      ]
    }
  ],

  'accept:quest_e3_cinder_spring_survey': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Ash-Veil Stalkers and Molten Slag Golems keep trampling my thermal gauges around the Cinder Flats hot springs, {playerName}! Clear 6 Ash-Veil Stalkers and 5 Molten Slag Golems here in Cinder Flats so I can finish my conduit survey.",
      replies: [
        {
          id: 'e3_survey_acc_1',
          label: "I'll clear the stalkers and golems around the springs!",
          playerLine: "Keep your instruments safe, Dain—I'll sweep Cinder Flats clean.",
          npcReaction: "Watch out when the Stalkers fade into the steam!"
        },
        {
          id: 'e3_survey_acc_2',
          label: "Why are Molten Slag Golems drawn to the hot springs?",
          playerLine: "What keeps pulling Slag Golems into Cinder Flats?",
          npcReaction: "The mineral vents pulse with First-Foundry heat—clearing them lets our anglers and herbalists work safely too!"
        }
      ]
    }
  ],
  'stage:quest_e3_cinder_spring_survey:return_dain_survey': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Six Ash-Veil Stalkers and five Molten Slag Golems down—your Cinder Flats hot-spring gauges are clear, Dain!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Readings are steady across every spring, {playerName}! Take this Cinderstep Stalker Jerkin I pulled from the reserve locker!",
      replies: [
        {
          id: 'e3_survey_fin_1',
          label: "Glad the survey is back on track!",
          playerLine: "Great craftsmanship—I'll put this jerkin to work.",
          npcReaction: "Stay sharp around the viaduct piers!"
        }
      ]
    }
  ],

  'accept:quest_e3_healer_tessa_ember_balm': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Yesterday's viaduct skirmish nearly drained our triage chests, {playerName}! Brew 3 Herblore potions or Thermal Ward Flasks at our Ashwatch Field Cauldron and report back so I can restock our medics.",
      replies: [
        {
          id: 'e3_tessa_acc_1',
          label: "I'll brew 3 Herblore flasks at the Field Cauldron!",
          playerLine: "Count on me, Tessa—I'll have fresh flasks simmering in no time.",
          npcReaction: "Thank you, hero—I've set aside Thermal Ward Flasks and a Cinderforge Imbue Rune for you!"
        },
        {
          id: 'e3_tessa_acc_2',
          label: "Do any Era 2 or Era 3 Herblore recipes count?",
          playerLine: "Which brews can I make to help restock your triage crates?",
          npcReaction: "Any 3 Herblore elixirs or ward flasks brewed at a Cauldron will keep our scouts fighting!"
        }
      ]
    }
  ],
  'stage:quest_e3_healer_tessa_ember_balm:return_tessa_balm': [
    {
      speaker: 'player',
      mood: 'warm',
      text: "Fresh batch of Herblore brews ready for the triage tent, Vanguard Healer Tessa!"
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Bless your steady hands, {playerName}! Take these Ashwatch Thermal Ward Flasks and a Cinderforge Imbue Rune for your own kit!",
      replies: [
        {
          id: 'e3_tessa_fin_1',
          label: "Glad to keep Ashwatch triage stocked!",
          playerLine: "These flasks and imbue rune will come in huge for the trenches.",
          npcReaction: "Stay safe out past the ramparts!"
        }
      ]
    }
  ],

  'accept:quest_e3_brek_crucible_steel': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "Volcanic mithril makes spearheads that shear right through Choir bronze, {playerName}! Mine 6 ore veins across Cinder Flats or Foundry Viaduct, smelt or forge 3 items right here in my Tier 3 Crucible Foundry, and show me your temper!",
      replies: [
        {
          id: 'e3_brek_acc_1',
          label: "Grabbing my pickaxe—I'll mine and forge at your Foundry!",
          playerLine: "Six ore veins and three smithed pieces coming right up, Forgemaster!",
          npcReaction: "Show me clean hammer-marks and zero slag inclusions!"
        },
        {
          id: 'e3_brek_acc_2',
          label: "What reward do you have for master smiths?",
          playerLine: "What are you hammering on the side anvil there, Brek?",
          npcReaction: "A pair of Foundry Artificer Tongs-Gloves and 4 crisp Mithril Bars—all yours once you pass my drill!"
        }
      ]
    }
  ],
  'stage:quest_e3_brek_crucible_steel:return_brek_steel': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Six borderlands ore seams mined and three fresh pieces forged on your Crucible anvil, Forgemaster Brek!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Ring like silver bells and zero bubbles in the grain, {playerName}! Take these Foundry Artificer Tongs-Gloves and 4 Mithril Bars!",
      replies: [
        {
          id: 'e3_brek_fin_1',
          label: "Best Tier 3 Foundry in Lutik!",
          playerLine: "Thanks, Brek—I'll be back the moment I claim a Heart of the Ignis Sovereign.",
          npcReaction: "My bellows stay hot day and night!"
        }
      ]
    }
  ],

  'accept:quest_e3_selina_foundry_codex': [
    {
      speaker: 'npc',
      mood: 'curious',
      text: "Choir Smelter Priests chanting along Foundry Viaduct carry brass hymn-plates detailing how Vesper bends Starloom fire, {playerName}. Defeat 6 Choir Smelter Priests on Foundry Viaduct and bring those cipher-notes back to Command Hall!",
      replies: [
        {
          id: 'e3_codex_acc_1',
          label: "I'll recover the Smelter Choir hymn-plates for you!",
          playerLine: "Six Choir Smelter Priests on Foundry Viaduct—I'll bring back every brass plate.",
          npcReaction: "Be careful around their flame-chants—Ice spells break their cadence fast!"
        },
        {
          id: 'e3_codex_acc_2',
          label: "What can you learn from the Choir's hymns?",
          playerLine: "How will those hymn-plates help us inside Ashen Citadel?",
          npcReaction: "They expose the resonance pattern of the Choir Ritual Obelisks inside Chamber 4 of the Raid!"
        }
      ]
    }
  ],
  'stage:quest_e3_selina_foundry_codex:return_selina_codex': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Recovered the Choir's brass hymn-plates from six Smelter Priests along Foundry Viaduct, Archivist Selina!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Brilliant work, {playerName}—now our raid heralds know every counter-chord! Take this Choir Emberweaver Signet from the archive vault!",
      replies: [
        {
          id: 'e3_codex_fin_1',
          label: "Knowledge and firepower both—thank you, Selina!",
          playerLine: "Let me know if you uncover any more First Foundry records.",
          npcReaction: "Stay tuned—the Sealed Ash Reliquary holds even deeper secrets!"
        }
      ]
    }
  ],

  'accept:quest_e3_slag_kiln_breach': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "My pressure valves just spiked red, {playerName}! The Choir built an illegal Subterranean Slag Kiln right beneath the southeast piers of Foundry Viaduct! Uncover that hidden lair, dismantle 5 Foundry Crucible Automatons and 5 Choir Smelter Priests, and shut it down!",
      replies: [
        {
          id: 'e3_kiln_acc_1',
          label: "I'll find the Subterranean Slag Kiln and cool it down!",
          playerLine: "Southeast Foundry Viaduct—I'll smash their secret furnace and report back.",
          npcReaction: "Watch your footing inside—those slag channels glow white-hot!"
        },
        {
          id: 'e3_kiln_acc_2',
          label: "What happens if the Slag Kiln keeps over-pressurizing?",
          playerLine: "Why is that hidden kiln so dangerous to Cinder Flats?",
          npcReaction: "It could blow the whole viaduct span right into the magma gorge—shut it down and my Slag-Iron Juggernaut Greathelm is yours!"
        }
      ]
    }
  ],
  'stage:quest_e3_slag_kiln_breach:return_dain_kiln': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Found the Subterranean Slag Kiln beneath Foundry Viaduct and cleared its Automatons and Smelter Priests, Engineer Dain!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Conduit pressure just dropped forty percent across the entire gorge, {playerName}! Take this Slag-Iron Juggernaut Greathelm!",
      replies: [
        {
          id: 'e3_kiln_fin_1',
          label: "That viaduct span will hold for another century!",
          playerLine: "Thanks, Dain—this greathelm feels solid as basalt.",
          npcReaction: "Best engineering partner Ashwatch could ask for!"
        }
      ]
    }
  ],

  'accept:quest_e3_viaduct_wyrm_hunt': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Basalt Magma Wyrmlings keep diving out of the gorge smoke to roast our signal couriers, {playerName}! Clip the wings of 6 Basalt Magma Wyrmlings along Foundry Viaduct or Slag Siege Trenches and check back with me.",
      replies: [
        {
          id: 'e3_wyrm_acc_1',
          label: "I'll clear those Basalt Magma Wyrmlings out of the skies!",
          playerLine: "Six Magma Wyrmlings—your couriers will fly clear before you know it.",
          npcReaction: "Hit them with frost or piercing arrows before they swoop!"
        },
        {
          id: 'e3_wyrm_acc_2',
          label: "Are those wyrmlings nesting in the trenches too?",
          playerLine: "Where do Basalt Magma Wyrmlings spawn thickest?",
          npcReaction: "Both along the eastern half of Foundry Viaduct and the western rim of Slag Siege Trenches!"
        }
      ]
    }
  ],
  'stage:quest_e3_viaduct_wyrm_hunt:return_varek_wyrms': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Six Basalt Magma Wyrmlings brought down, Warden Varek—the gorge air lanes are open!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Two supply riders just galloped through unscathed, {playerName}! Take these Cinderstep Prowler Boots and Starlight Stones!",
      replies: [
        {
          id: 'e3_wyrm_fin_1',
          label: "Always glad to clear the skies for the Vanguard!",
          playerLine: "Great boots—ready for the heavy trench lines next.",
          npcReaction: "Stay low when the Colossi march!"
        }
      ]
    }
  ],

  'accept:quest_e3_trench_artillery_check': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Every time our Vanguard pushes south toward Ashen Citadel, towering Slag-Trench Colossi lock iron shields across the choke-point, {playerName}! Topple 6 Slag-Trench Colossi right here in Slag Siege Trenches and break their wall!",
      replies: [
        {
          id: 'e3_colossi_acc_1',
          label: "I'll shatter those 6 Slag-Trench Colossi!",
          playerLine: "Shield wall or not, six Colossi won't keep us out of Ashen Citadel!",
          npcReaction: "Smash their knees and dodge the molten slam—a Slag-Iron Juggernaut Cuirass waits for you!"
        },
        {
          id: 'e3_colossi_acc_2',
          label: "What's the best way to crack a Slag-Trench Colossus?",
          playerLine: "Do those iron Colossi have an elemental weak spot?",
          npcReaction: "Lightning cracks their slag plating wide open, and Ice slows their heavy swing!"
        }
      ]
    }
  ],
  'stage:quest_e3_trench_artillery_check:return_varek_colossi': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Six Slag-Trench Colossi toppled—the Choir shield-wall across the southern approach is shattered, Warden!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "You punched a lane wide enough for an entire raid regiment, {playerName}! Wear this Slag-Iron Juggernaut Cuirass with pride!",
      replies: [
        {
          id: 'e3_colossi_fin_1',
          label: "The road to Ashen Citadel is wide open!",
          playerLine: "Thank you, Warden Varek—see you at the Obsidian Gate!",
          npcReaction: "Give Malakor hell for the trench squad!"
        }
      ]
    }
  ],

  'accept:quest_e3_ash_reliquary_seals': [
    {
      speaker: 'npc',
      mood: 'curious',
      text: "Beneath the northwestern colonnade of Ashen Citadel lies a hidden chamber—the Sealed Ash Reliquary—where First-Foundry spirits were bound when Vesper corrupted Anchor #3, {playerName}. Uncover that secret lair, grant rest to 6 Ash-Reliquary Wraiths, and return to me.",
      replies: [
        {
          id: 'e3_reliq_acc_1',
          label: "I'll uncover the Sealed Ash Reliquary and free those spirits!",
          playerLine: "Northwest Ashen Citadel—I'll bring peace to the First-Foundry wraiths.",
          npcReaction: "Holy and Fire magic calm their restless ash quickly—stay vigilant!"
        },
        {
          id: 'e3_reliq_acc_2',
          label: "Why were the First-Foundry smiths trapped inside?",
          playerLine: "How did those spirits get sealed beneath Ashen Citadel?",
          npcReaction: "They locked the Vault of Keys from the inside centuries ago rather than yield the Starloom to dark hands."
        }
      ]
    }
  ],
  'stage:quest_e3_ash_reliquary_seals:return_selina_reliquary': [
    {
      speaker: 'player',
      mood: 'warm',
      text: "I uncovered the Sealed Ash Reliquary and laid six Ash-Reliquary Wraiths to rest, Archivist Selina."
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "May the First Smiths rest in Starloom light at last, {playerName}. Take this Choir Emberweaver Circlet and Obsidian Sovereign Imbue Rune in their honor!",
      replies: [
        {
          id: 'e3_reliq_fin_1',
          label: "An honor to free them—this Imbue Rune is incredible!",
          playerLine: "Thank you, Selina. Their Crucible won't fall to Vesper.",
          npcReaction: "With heroes like you, it never will!"
        }
      ]
    }
  ],

  'accept:quest_e3_citadel_honor_guard': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Guild squads rallying toward the Obsidian Raid Gate keep getting jumped along the inner causeway, {playerName}! Break 5 Crypt Dreadblades and 5 Ashen Golems right here in Ashen Citadel so our raid staging stays clear.",
      replies: [
        {
          id: 'e3_guard_acc_1',
          label: "I'll clear the Dreadblades and Ashen Golems off the causeway!",
          playerLine: "Five Dreadblades and five Ashen Golems—your raid staging will be safe.",
          npcReaction: "Clear that square and this Citadel Siege-Lord Barbute is yours!"
        },
        {
          id: 'e3_guard_acc_2',
          label: "How tough are the monsters inside Ashen Citadel?",
          playerLine: "What level range should I expect along the inner causeway?",
          npcReaction: "Lv.52 to Lv.59 elites—bring top-tier rations, imbued gear, or a party buddy!"
        }
      ]
    }
  ],
  'stage:quest_e3_citadel_honor_guard:return_rourke_guard': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Five Crypt Dreadblades and five Ashen Golems cleared off the Citadel causeway, Captain Rourke!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Every guild squad marching up to the Obsidian Gate owes you one, {playerName}! Take this Citadel Siege-Lord Barbute!",
      replies: [
        {
          id: 'e3_guard_fin_1',
          label: "Ready to rally 8 players for the Raid itself!",
          playerLine: "Thanks, Captain—keep the Obsidian Gate unbarred!",
          npcReaction: "Whenever your raid team gives the word!"
        }
      ]
    }
  ],

  'accept:quest_e3_raid_herald_mustering': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "History in the making, {playerName}! For the first time in Lutik, our war-horns muster up to EIGHT guildmates and party allies into a single raid wing! Conquer all 6 chambers of the Ashen Citadel Raid and return to me for a Raid Captain's Cache!",
      replies: [
        {
          id: 'e3_muster_acc_1',
          label: "Rallying the squad—we're clearing the Ashen Citadel Raid!",
          playerLine: "Crucible Warden Kael-Vorn and Ignis Sovereign Malakor won't know what hit them!",
          npcReaction: "Remember: your first clear every 7 days guarantees a Heart of the Ignis Sovereign Raid Core!"
        },
        {
          id: 'e3_muster_acc_2',
          label: "Can we practice the raid again after our weekly bonus?",
          playerLine: "What happens if we run the Ashen Citadel Raid multiple times in one week?",
          npcReaction: "Practice clears stay open all week for regular Raid XP, Gold, Tokens, and Milestone progress!"
        }
      ]
    }
  ],
  'stage:quest_e3_raid_herald_mustering:return_valen_muster': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Raid Herald Valen! All six chambers of the Ashen Citadel Raid are conquered—Malakor has fallen!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Bards from Valenhold to Frontier Bastion will sing of your raid for ten eras, {playerName}! Claim this Emberforged Sovereign Signet and two Warding Charms!",
      replies: [
        {
          id: 'e3_muster_fin_1',
          label: "Best guild raid night in Lutik!",
          playerLine: "Already looking forward to next week's Raid Core lockout!",
          npcReaction: "My war-horn stands ready whenever your guild calls!"
        }
      ]
    }
  ],

  'accept:quest_e3_sovereign_core_legacy': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Every master smith dreams of hammering a true Heart of the Ignis Sovereign, {playerName}! March into the Ashen Citadel Raid, bring down Ignis-Forged Sovereign Malakor himself, and return to my Crucible Foundry for a masterwork mantle!",
      replies: [
        {
          id: 'e3_legacy_acc_1',
          label: "I'll fell Ignis Sovereign Malakor and claim his legacy!",
          playerLine: "Keep the Tier 3 furnace blazing, Brek—I'm bringing Malakor's title back to Ashwatch!",
          npcReaction: "Aim for his cracked chestplate once Phase 2 ignites!"
        },
        {
          id: 'e3_legacy_acc_2',
          label: "What gear can I craft from Malakor's Raid Core?",
          playerLine: "Which Lv.58 weapons and armor open up at your Foundry?",
          npcReaction: "Sovereign Ashblade, Sovereign Cinderstaff, Sovereign Basalt Recurve, and Emberforged Sovereign Warplate!"
        }
      ]
    }
  ],
  'stage:quest_e3_sovereign_core_legacy:return_brek_legacy': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Ignis-Forged Sovereign Malakor lies defeated in the Obsidian Vault, Forgemaster Brek!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Ha! I felt the crucible hearth roar in salute, {playerName}! Wear this Emberforged Sovereign Mantle and take 4 Starlight Bullion—every Raid Masterwork blueprint in my Tier 3 Foundry is yours!",
      replies: [
        {
          id: 'e3_legacy_fin_1',
          label: "Time to forge a Lv.58 Sovereign Weapon!",
          playerLine: "Couldn't have done it without Ashwatch's finest Forgemaster!",
          npcReaction: "Strike true and let the sparks fly, champion!"
        }
      ]
    }
  ],

  // === Lv.70 3rd Job Awakening Quests (6 Subclass Ascensions) ===
  'accept:quest_3rd_job_paladin': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "The Starloom Monolith beneath the Sunscorched Dunes is answering your Paladin oath, {playerName}! Consult Sir Gareth in Valenhold, enter the solo Mirror Sanctum to vanquish your Starloom Templar Phantom, then return to me to seal your Lv.70 3rd Job Awakening.",
      replies: [
        {
          id: 'q3_pld_acc_1',
          label: "I'm ready to face my Starloom Templar Phantom!",
          playerLine: "I'll speak with Sir Gareth and prove my shield inside the Mirror Sanctum.",
          npcReaction: "Stand steady against Solar Hammerfall—Sanctuary Dome and Unbreakable Bulwark await!"
        },
        {
          id: 'q3_pld_acc_2',
          label: "What powers come with Starloom Templar?",
          playerLine: "What changes once I awaken beyond Paladin?",
          npcReaction: "You gain Solar Hammerfall, an 8-player Sanctuary Dome, the Unbreakable Bulwark keystone, and +5 bonus Ability Points!"
        }
      ]
    }
  ],
  'accept:quest_3rd_job_berserker': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "The desert sands tremble with your Berserker fury, {playerName}! Meet Sir Gareth in Valenhold to attune the Starloom Mirror, crush your Crimson Warlord Phantom in solo combat, then return to me for the Rite of Awakening.",
      replies: [
        {
          id: 'q3_bsk_acc_1',
          label: "Point me to the Mirror Trial—I'll break the Phantom!",
          playerLine: "No shadow copy matches real steel. I'll consult Sir Gareth right away!",
          npcReaction: "Watch its Sunder Earth shockwave, then claim Avatar of Fury and Blood-Forged Momentum!"
        },
        {
          id: 'q3_bsk_acc_2',
          label: "What does Crimson Warlord unlock?",
          playerLine: "How does Crimson Warlord elevate my Berserker kit?",
          npcReaction: "Sunder Earth shatters raid armor, Avatar of Fury grants lifesteal and Unstoppable haste, plus +5 bonus Ability Points!"
        }
      ]
    }
  ],
  'accept:quest_3rd_job_pyromancer': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Even the desert sun bends toward your Pyromancer flame, {playerName}! Consult Archmage Selene in Valenhold, overcome the Solar Archmage Phantom inside your solo Mirror Trial, and return to me to awaken your Lv.70 3rd Job.",
      replies: [
        {
          id: 'q3_pyro_acc_1',
          label: "I'll attune with Archmage Selene and face the Sunfire Phantom!",
          playerLine: "Let's test whose solar flame burns brighter inside the Mirror Sanctum.",
          npcReaction: "Time your dodge around its Supernova Pillar—Solar Singularity and Thermal Cascade will be yours!"
        },
        {
          id: 'q3_pyro_acc_2',
          label: "What spells define the Solar Archmage?",
          playerLine: "Tell me what Solar Archmage brings to 8-player raids.",
          npcReaction: "Supernova Pillar detonates Burns, Solar Singularity pulls adds with +12% Magic Vulnerability, and every 3rd Fire spell drops an ember pool!"
        }
      ]
    }
  ],
  'accept:quest_3rd_job_cryomancer': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Frost crystals form around your boots even on scorching dunes, {playerName}! Speak with Archmage Selene in Valenhold, conquer the Glacial Archmage Phantom inside the solo Mirror Trial, then return here to ascend.",
      replies: [
        {
          id: 'q3_cryo_acc_1',
          label: "I'll see Archmage Selene and shatter the Glacial Phantom!",
          playerLine: "No desert heat—and no mirror phantom—can thaw my Cryomancer focus.",
          npcReaction: "Keep moving when it channels Rime Tempest, and Absolute Zero Lance will answer your call!"
        },
        {
          id: 'q3_cryo_acc_2',
          label: "What powers unlock as Glacial Archmage?",
          playerLine: "How does Glacial Archmage strengthen my group utility?",
          npcReaction: "Absolute Zero Lance pierces Chilled foes for +40% damage, Rime Tempest boosts 8-player Crit Damage, and Shatter Resonance restores MP!"
        }
      ]
    }
  ],
  'accept:quest_3rd_job_sniper': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Your Marksman eye pierces every heat shimmer across the dunes, {playerName}! Consult Huntmaster Cael in Valenhold, outshoot your Starlight Marksman Phantom inside the solo Mirror Sanctum, and return to me to awaken.",
      replies: [
        {
          id: 'q3_snp_acc_1',
          label: "I'll meet Huntmaster Cael and take the duel!",
          playerLine: "One true shot decides a sniper duel—I'm heading to Valenhold now.",
          npcReaction: "Sidestep its Piercing Starbolt line, and True-Sight Volley will belong to you!"
        },
        {
          id: 'q3_snp_acc_2',
          label: "What does Starlight Marksman bring to raids?",
          playerLine: "What new abilities unlock at 3rd Job?",
          npcReaction: "True-Sight Volley paints an 8-player Raid Mark (+10% Crit, +15% Weak-Point DMG), Piercing Starbolt guarantees Crits on marked targets, plus Ballistic Cadence!"
        }
      ]
    }
  ],
  'accept:quest_3rd_job_warden': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Desert wind and twilight shadow answer your Warden stride, {playerName}! Meet Huntmaster Cael in Valenhold to open the Starloom Mirror, best your Eclipse Pathfinder Phantom in single combat, then return to me to claim your 3rd Job.",
      replies: [
        {
          id: 'q3_wrd_acc_1',
          label: "Let's test my agility against the Eclipse Pathfinder Phantom!",
          playerLine: "I'll consult Huntmaster Cael and bring back the Mirror Seal.",
          npcReaction: "Stay nimble against its Blightstorm Arrows—Gale Banner and Shadow-Step Reflex await!"
        },
        {
          id: 'q3_wrd_acc_2',
          label: "What defines the Eclipse Pathfinder?",
          playerLine: "What does 3rd Job Awakening add to Shadow Warden?",
          npcReaction: "Blightstorm Arrows spreads poison across packs, Gale Banner grants 8-player haste and dash CDR, and Shadow-Step Reflex fires twin bolts on every dodge!"
        }
      ]
    }
  ],
  'stage:quest_3rd_job_paladin:attune_gareth_templar': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Sir Gareth! Nomad Sage Zahra sent me to attune my Paladin oath to the Starloom Monolith."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Your shield has weathered every battle from Starfall Isle to the Sunscorched Dunes, {playerName}! Take this Starloom Mirror Crest—enter the Mirror Sanctum Trial and best your Starloom Templar Phantom!",
      replies: [
        {
          id: 'q3_pld_st1_1',
          label: "Entering the Starloom Mirror Trial!",
          playerLine: "I won't flinch before my own shadow, Sir Gareth.",
          npcReaction: "Block its Hammerfall and strike back with sacred steel!"
        }
      ]
    }
  ],
  'stage:quest_3rd_job_paladin:rite_zahra_templar': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The Starloom Templar Phantom yielded inside the Mirror Sanctum, Sage Zahra!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Rise, {playerName}, Starloom Templar! Solar Hammerfall, your 8-player Sanctuary Dome, Unbreakable Bulwark, and +5 bonus Ability Points are yours!",
      replies: [
        {
          id: 'q3_pld_fin_1',
          label: "Ascend as Starloom Templar!",
          playerLine: "I'll carry this radiance into every raid ahead!",
          npcReaction: "May the golden shield never falter!"
        }
      ]
    }
  ],
  'stage:quest_3rd_job_berserker:attune_gareth_warlord': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Sir Gareth! Zahra bade me attune my Berserker steel for the Crimson Warlord Mirror Trial."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Few knights survive the fury you've tamed, {playerName}. Here is your Starloom Mirror Crest—step into the Mirror Sanctum and shatter the Crimson Warlord Phantom!",
      replies: [
        {
          id: 'q3_bsk_st1_1',
          label: "Time to duel the Crimson Warlord Phantom!",
          playerLine: "I'll cleave straight through that phantom!",
          npcReaction: "Keep your guard up when it sunders the stone!"
        }
      ]
    }
  ],
  'stage:quest_3rd_job_berserker:rite_zahra_warlord': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The Crimson Warlord Phantom is broken, Sage Zahra—I hold the Mirror Seal!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Stand tall, {playerName}, Crimson Warlord! Sunder Earth, Avatar of Fury, Blood-Forged Momentum, and +5 bonus Ability Points awaken within you!",
      replies: [
        {
          id: 'q3_bsk_fin_1',
          label: "Ascend as Crimson Warlord!",
          playerLine: "Let the desert and every raid boss hear our war-cry!",
          npcReaction: "Unstoppable and unbroken—ride on, Warlord!"
        }
      ]
    }
  ],
  'stage:quest_3rd_job_pyromancer:attune_selene_fire': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Archmage Selene! Nomad Sage Zahra sent me to attune my Pyromancer flame for the Mirror Sanctum."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Your control over solar fire is breathtaking, {playerName}. Accept this Starloom Mirror Crest—enter your solo Mirror Trial and outburn the Solar Archmage Phantom!",
      replies: [
        {
          id: 'q3_pyro_st1_1',
          label: "Ready to face the Solar Archmage Phantom!",
          playerLine: "I'll meet fire with brighter fire inside the Sanctum.",
          npcReaction: "Blink clear of its Supernova Pillar and strike!"
        }
      ]
    }
  ],
  'stage:quest_3rd_job_pyromancer:rite_zahra_fire': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The Solar Archmage Phantom faded to embers, Sage Zahra!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Behold your awakening, {playerName}, Solar Archmage! Supernova Pillar, Solar Singularity, Thermal Cascade, and +5 bonus Ability Points ignite at your fingertips!",
      replies: [
        {
          id: 'q3_pyro_fin_1',
          label: "Ascend as Solar Archmage!",
          playerLine: "The stars themselves answer my staff now!",
          npcReaction: "Burn bright across the Sunscorched Desert!"
        }
      ]
    }
  ],
  'stage:quest_3rd_job_cryomancer:attune_selene_ice': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Archmage Selene! Sage Zahra sent me to attune my Cryomancer weave to the Starloom Mirror."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Even desert sun yields to your crystal clarity, {playerName}. Take this Mirror Crest—enter the Mirror Sanctum and freeze the Glacial Archmage Phantom in its tracks!",
      replies: [
        {
          id: 'q3_cryo_st1_1',
          label: "Entering the Glacial Mirror Trial!",
          playerLine: "I'll shatter the phantom with absolute calm.",
          npcReaction: "Watch its Rime Tempest field and time your Shatter!"
        }
      ]
    }
  ],
  'stage:quest_3rd_job_cryomancer:rite_zahra_ice': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The Glacial Archmage Phantom shattered into starlight, Sage Zahra!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Awaken, {playerName}, Glacial Archmage! Absolute Zero Lance, 8-player Rime Tempest, Shatter Resonance, and +5 bonus Ability Points are yours!",
      replies: [
        {
          id: 'q3_cryo_fin_1',
          label: "Ascend as Glacial Archmage!",
          playerLine: "No raid tempest will outlast my frost!",
          npcReaction: "Walk serene as winter starlight!"
        }
      ]
    }
  ],
  'stage:quest_3rd_job_sniper:attune_cael_marksman': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Huntmaster Cael! Sage Zahra sent me to attune my bowstring for the Starlight Marksman Trial."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Steady hands and eagle sight—you've outgrown every range in Valenhold, {playerName}. Take this Starloom Crest and best your Starlight Marksman Phantom inside the Mirror Sanctum!",
      replies: [
        {
          id: 'q3_snp_st1_1',
          label: "Entering the Starlight Marksman duel!",
          playerLine: "I'll draw first and aim true.",
          npcReaction: "Sidestep its Piercing Starbolt line!"
        }
      ]
    }
  ],
  'stage:quest_3rd_job_sniper:rite_zahra_marksman': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "My arrow found its mark—the Starlight Marksman Phantom has fallen, Sage Zahra!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Step forth, {playerName}, Starlight Marksman! Piercing Starbolt, 8-player True-Sight Volley, Ballistic Cadence, and +5 bonus Ability Points are yours!",
      replies: [
        {
          id: 'q3_snp_fin_1',
          label: "Ascend as Starlight Marksman!",
          playerLine: "Every raid target is painted—not a shot wasted!",
          npcReaction: "May your quiver never run dry!"
        }
      ]
    }
  ],
  'stage:quest_3rd_job_warden:attune_cael_pathfinder': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Huntmaster Cael! Zahra sent me to attune my Warden trailcraft for the Eclipse Pathfinder Trial."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Swift as desert wind and silent as twilight, {playerName}. Take this Mirror Crest—enter the Mirror Sanctum and outmaneuver your Eclipse Pathfinder Phantom!",
      replies: [
        {
          id: 'q3_wrd_st1_1',
          label: "Entering the Eclipse Pathfinder Trial!",
          playerLine: "I'll outpace my own shadow and claim the seal.",
          npcReaction: "Dodge its Blightstorm volley and counter-strike!"
        }
      ]
    }
  ],
  'stage:quest_3rd_job_warden:rite_zahra_pathfinder': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The Eclipse Pathfinder Phantom could not keep pace—here is the Mirror Seal, Sage Zahra!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Rise, {playerName}, Eclipse Pathfinder! Blightstorm Arrows, 8-player Gale Banner, Shadow-Step Reflex, and +5 bonus Ability Points are yours!",
      replies: [
        {
          id: 'q3_wrd_fin_1',
          label: "Ascend as Eclipse Pathfinder!",
          playerLine: "We'll carry the whole raid's momentum across the dunes!",
          npcReaction: "Swift steps and sharp arrows, Pathfinder!"
        }
      ]
    }
  ],

  // === Era 4: Act 4 Main Storyline (5 Chapters) ===
  'accept:quest_e4_ch1_oasis_sanctuary': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "The Sunfire Compass points north to Sunspire Oasis, {playerName}! Travel up the caravan road to meet Dune Scout Nadia, thin the Dune Hyenas harassing our water-bearers, and report to Sun-Herald Tariq.",
      replies: [
        {
          id: 'e4_ch1_acc_1',
          label: "I'll secure the oasis road right away.",
          playerLine: "I'll march north to Sunspire Oasis and drive off those Dune Hyenas.",
          npcReaction: "Safe footing beneath the palms—Nadia is watching the plaza!"
        },
        {
          id: 'e4_ch1_acc_2',
          label: 'Is Sunspire Oasis a full safe hub?',
          playerLine: "Can I bank, forge, and cook inside Sunspire Oasis?",
          npcReaction: "Aye! Caravanserai Vault, Tier 3 Sunforge, and Tier 3 Spice Hall all stand safe inside its walls!"
        }
      ]
    }
  ],
  'stage:quest_e4_ch1_oasis_sanctuary:meet_nadia_oasis': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Dune Scout Nadia! Nomad Sage Zahra sent me north with word of Vesper’s flight into the desert."
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Welcome to Sunspire Oasis, {playerName}! Before we chase Vesper east along the aqueduct, packs of Dune Hyenas are snapping at our water carts south of the gate. Clear 6 Dune Hyenas in Sunscorched Dunes and report to Sun-Herald Tariq!",
      replies: [
        {
          id: 'e4_ch1_st1_1',
          label: 'Consider the hyena packs cleared.',
          playerLine: "I'll head back south into the dunes and thin out six hyenas right now.",
          npcReaction: "Keep your waterskin full—Tariq will be waiting by the spring!"
        }
      ]
    }
  ],
  'stage:quest_e4_ch1_oasis_sanctuary:report_tariq_oasis': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Sun-Herald Tariq! Six Dune Hyenas are down and the water carts are rolling safely into Sunspire Oasis."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Splendid steel, {playerName}! Take this Oasis Nomad Tunic and spiced tagines—next, Dune Scout Nadia has urgent word from the eastern Caravan Road!",
      replies: [
        {
          id: 'e4_ch1_st2_1',
          label: "I'll speak with Nadia for Chapter 2.",
          playerLine: "Thank you, Tariq—I'll check in with Nadia right away.",
          npcReaction: "Walk in sunlight, Steward!"
        }
      ]
    }
  ],

  'accept:quest_e4_ch2_caravan_ambush': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Trouble east on Dune Caravan Road, {playerName}! Brigands ambushed Caravan Master Rashid’s spice train and woke the old Sandstone Automatons beneath the aqueduct arches!",
      replies: [
        {
          id: 'e4_ch2_acc_1',
          label: "I'll ride east and relieve Rashid’s caravan.",
          playerLine: "I'm heading through the east gate to Dune Caravan Road immediately.",
          npcReaction: "Rashid holds the northern stone overlook—strike fast!"
        },
        {
          id: 'e4_ch2_acc_2',
          label: 'Are Vesper’s agents behind the brigands?',
          playerLine: "Do you think Vesper paid off those brigands to choke our supply line?",
          npcReaction: "Guaranteed—reopen the aqueduct and see what orders their captain carried!"
        }
      ]
    }
  ],
  'stage:quest_e4_ch2_caravan_ambush:meet_rashid_road': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Caravan Master Rashid! Dune Scout Nadia sent me from Sunspire Oasis—how bad is the ambush?"
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Two cracked axles and awakened stone giants, {playerName}! Drive off 6 Caravan Brigands and dismantle 5 Sandstone Automatons so my wagons can clear the aqueduct!",
      replies: [
        {
          id: 'e4_ch2_st1_1',
          label: "Hold the overlook—I'll clear the road.",
          playerLine: "Six brigands and five Sandstone Automatons—consider the road reopened.",
          npcReaction: "May your blows ring louder than sandstone!"
        }
      ]
    }
  ],
  'stage:quest_e4_ch2_caravan_ambush:report_rashid_road': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The brigands scattered and the Sandstone Automatons are rubble, Rashid—Dune Caravan Road is clear!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "You saved a season’s spice harvest, {playerName}! And look what the brigands dropped—prism-lens orders pointing south into Mirage Canyon! Take this Caravan Outrider Coat and speak with me again to aid Surveyor Leila.",
      replies: [
        {
          id: 'e4_ch2_st2_1',
          label: 'South to Mirage Canyon next.',
          playerLine: "We're closing in on Vesper's trail—thank you for the coat, Rashid!",
          npcReaction: "Fair winds across the red gorge, hero!"
        }
      ]
    }
  ],

  'accept:quest_e4_ch3_mirage_lenses': [
    {
      speaker: 'npc',
      mood: 'curious',
      text: "Mirage Surveyor Leila sent up a mirror-flare from Mirage Canyon south of the aqueduct, {playerName}. Canyon Wyverns and Mirage Sirens are twisting the desert sun into lethal traps!",
      replies: [
        {
          id: 'e4_ch3_acc_1',
          label: "I'll head south into Mirage Canyon.",
          playerLine: "I'll find Surveyor Leila on the red canyon rim and dispel the mirages.",
          npcReaction: "Trust your blade over the heat-shimmer down there!"
        },
        {
          id: 'e4_ch3_acc_2',
          label: 'What is Leila trying to locate?',
          playerLine: "Why are those canyon mirrors so important to finding Anchor #4?",
          npcReaction: "Once aligned, they shoot a beam straight toward the buried solar monoliths!"
        }
      ]
    }
  ],
  'stage:quest_e4_ch3_mirage_lenses:meet_leila_canyon': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Mirage Surveyor Leila! Rashid sent me south—what’s distorting your solar lenses?"
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Canyon Wyverns clipped my tripod and Mirage Sirens are singing the lenses out of phase, {playerName}! Defeat 5 Canyon Wyverns and 5 Mirage Sirens so I can lock the sightline!",
      replies: [
        {
          id: 'e4_ch3_st1_1',
          label: "I'll clear the cliffs and silence the sirens.",
          playerLine: "Keep your tripod steady—five wyverns and five sirens coming right up.",
          npcReaction: "Watch the red spires when the wyverns swoop!"
        }
      ]
    }
  ],
  'stage:quest_e4_ch3_mirage_lenses:report_leila_canyon': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The mirages cleared, Leila—five Canyon Wyverns and five Mirage Sirens are down!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Look at that clean golden beam, {playerName}—it aims straight into Sunken Obelisk Basin! Wear this Mirage Weaver Silk Robe, and speak with me again when you're ready to carry my triangulation to Scholar Farid.",
      replies: [
        {
          id: 'e4_ch3_st2_1',
          label: 'Onward to Sunken Obelisk Basin.',
          playerLine: "Anchor #4 can't hide much longer—thank you, Leila!",
          npcReaction: "Clear lenses and steady steps, Steward!"
        }
      ]
    }
  ],

  'accept:quest_e4_ch4_sunken_obelisks': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "My mirror-triangulation confirms Vesper’s Solar Acolytes have already seized Sunken Obelisk Basin, {playerName}! Ride east past Dune Caravan Road to meet Obelisk Scholar Farid before they lock the pyramid gate!",
      replies: [
        {
          id: 'e4_ch4_acc_1',
          label: "I'll race to Sunken Obelisk Basin.",
          playerLine: "I'll deliver your mirror readings to Scholar Farid immediately.",
          npcReaction: "Farid camps along the north ridge overlooking the sunken court!"
        },
        {
          id: 'e4_ch4_acc_2',
          label: 'What opens the Sunspire Raid Gate?',
          playerLine: "Does Farid know how to unbar the Sunspire Pyramid?",
          npcReaction: "Aye—the basin monoliths hold the Solar Key-Cipher Pyramid Warden Kadir needs!"
        }
      ]
    }
  ],
  'stage:quest_e4_ch4_sunken_obelisks:meet_farid_basin': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Obelisk Scholar Farid! Mirage Surveyor Leila sent her solar mirror triangulation from Mirage Canyon."
    },
    {
      speaker: 'npc',
      mood: 'curious',
      text: "Brilliant accuracy, {playerName}! Every monolith in this court links to the Sunspire Pyramid south of us—clear 6 Obelisk Sentinels and 6 Solar Acolytes so I can copy the Solar Cipher for Warden Kadir!",
      replies: [
        {
          id: 'e4_ch4_st1_1',
          label: "I'll sweep the obelisk court.",
          playerLine: "Six Sentinels and six Solar Acolytes—have that cipher parchment ready!",
          npcReaction: "Beware the acolytes’ solar lances—they burn fierce!"
        }
      ]
    }
  ],
  'stage:quest_e4_ch4_sunken_obelisks:report_kadir_approaches': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Pyramid Warden Kadir! I cleared Sunken Obelisk Basin and brought Scholar Farid’s Solar Key-Cipher."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "The gilded gates of Sunspire Vault groan open, {playerName}! Equip this Obelisk Warden Amulet and Sunspire Zenith Elixirs—speak with me again when your 8-player raiding company is ready to topple Archon Solarius!",
      replies: [
        {
          id: 'e4_ch4_st2_1',
          label: 'We are ready for the Sunspire Vault Finale.',
          playerLine: "Anchor #4 will be ours, Warden Kadir!",
          npcReaction: "Rally your guildmates—Chapter 5 awaits!"
        }
      ]
    }
  ],

  'accept:quest_e4_ch5_fourth_anchor': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "This is the climax of the desert war, {playerName}! Sunspire Archon Solarius is scorching the Fourth Starloom Anchor inside the 8-Player Sunspire Vault Raid. Conquer all six chambers, report to Sun-Herald Tariq, and bring word to Sage Zahra!",
      replies: [
        {
          id: 'e4_ch5_acc_1',
          label: "I'll lead the breach into Sunspire Vault!",
          playerLine: "Shatter the Twin Prism Pylons and topple Archon Solarius—count on me.",
          npcReaction: "Glory to your banner, Steward! Open the Raid Finder with me or Tariq whenever you're ready!"
        },
        {
          id: 'e4_ch5_acc_2',
          label: 'Where did Vesper flee?',
          playerLine: "Will Vesper be waiting inside the Apex Sanctuary?",
          npcReaction: "Solarius holds the rear guard while Vesper slips north toward Frostpeak’s glaciers—stabilize Anchor #4 first!"
        }
      ]
    }
  ],
  'stage:quest_e4_ch5_fourth_anchor:deliver_anchor_tariq': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Sun-Herald Tariq! Solar Sentinel Khepri and Sunspire Archon Solarius have fallen—Anchor #4 is stabilized!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Hear the cheers across the oasis, {playerName}! Take this Heart of the Sunspire Archon south to Nomad Sage Zahra in Sunscorched Dunes—she says the northern trail to Frostpeak is calling!",
      replies: [
        {
          id: 'e4_ch5_st1_1',
          label: "I'll bring the good news to Sage Zahra.",
          playerLine: "Four Anchors steady—onward to Sage Zahra in the dunes!",
          npcReaction: "Sunspire Oasis will sing your name for ages!"
        }
      ]
    }
  ],
  'stage:quest_e4_ch5_fourth_anchor:handoff_zahra_frostpeak': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Nomad Sage Zahra! Archon Solarius is vanquished and the Fourth Starloom Anchor burns clear and gentle."
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Blessings upon your blade, {playerName}! The desert breathes in peace—and look at the Sunfire Compass trembling north toward Frostpeak Summit. Whenever you’re ready for Era 5, speak with me to begin Crown of Frostpeak!",
      replies: [
        {
          id: 'e4_ch5_st2_1',
          label: 'Act 4 complete—to Frostpeak next!',
          playerLine: "Thank you for guiding me across the sands, Sage Zahra.",
          npcReaction: "May cool winds carry you up the frozen peaks, Steward!"
        }
      ]
    }
  ],

  // === Era 4: 12 Regional, Lair, Skilling & Raid Side Quests ===
  'accept:quest_e4_scarab_vault_delve': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Sun Scarabs carved a hidden catacomb beneath southeastern Sunscorched Dunes, {playerName}! Descend into the Buried Scarab Vault, clear 6 Sun Scarabs, and slay the Scarab Broodmother.",
      replies: [
        {
          id: 'e4_scarab_acc_1',
          label: "I'll clear out the Scarab Vault.",
          playerLine: "I'll find the hidden entrance in the southeast dunes and stop the Broodmother.",
          npcReaction: "Bring heavy strikes—her chitin gleams like bronze!"
        },
        {
          id: 'e4_scarab_acc_2',
          label: 'What reward are the nomad armorers offering?',
          playerLine: "Will the armorers craft gear from the chitin?",
          npcReaction: "A full Lv.68 Scarab Carapace Breastplate awaits you!"
        }
      ]
    }
  ],
  'stage:quest_e4_scarab_vault_delve:report_zahra_scarab': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The Scarab Broodmother is defeated and the Buried Scarab Vault is quiet, Sage Zahra."
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Our saffron beds are safe at last, {playerName}! Wear this gilded Scarab Carapace Breastplate with our gratitude.",
      replies: [
        {
          id: 'e4_scarab_fin_1',
          label: 'Glad to protect the oasis fields.',
          playerLine: "This carapace armor feels tough as sandstone—thank you!",
          npcReaction: "Peace walk beside you across the dunes!"
        }
      ]
    }
  ],

  'accept:quest_e4_oasis_palm_circuit': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "Think you’ve got desert legs, {playerName}? Run 1 clean lap of our 3-post Sunspire Palm Circuit inside Sunspire Oasis and I’ll award you Oasis Nomad Sandals!",
      replies: [
        {
          id: 'e4_palm_acc_1',
          label: "Watch me fly across all three posts.",
          playerLine: "Posts I, II, and III in order—easy work!",
          npcReaction: "Keep your stride crisp around the caravan awnings!"
        },
        {
          id: 'e4_palm_acc_2',
          label: 'Does it award Wayfaring XP too?',
          playerLine: "Will this circuit help level my Wayfaring skill?",
          npcReaction: "Huge Lv.62 Wayfaring XP plus a guaranteed Wayfarer Mark every lap!"
        }
      ]
    }
  ],
  'stage:quest_e4_oasis_palm_circuit:report_nadia_circuit': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "One full lap of the Sunspire Palm Circuit complete, Nadia—barely kicked up dust!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Fastest run I’ve clocked all month, {playerName}! Lace up these Oasis Nomad Sandals and enjoy the bonus Wayfaring XP.",
      replies: [
        {
          id: 'e4_palm_fin_1',
          label: 'Great training course!',
          playerLine: "These sandals feel weightless—thanks, Nadia!",
          npcReaction: "Stay quick out on the aqueduct!"
        }
      ]
    }
  ],

  'accept:quest_e4_amara_sun_salve': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Our oasis infirmary is nearly out of saffron cooling salve, {playerName}. Could you gather 4 Desert Saffron tufts and brew 1 elixir at our Oasis Spice Cauldron?",
      replies: [
        {
          id: 'e4_salve_acc_1',
          label: "I'll gather the saffron and brew a batch.",
          playerLine: "Four Desert Saffron and one cauldron brew—I'm on it, Amara.",
          npcReaction: "Thank you, dear friend—I’ll share three Oasis Mirage Tonics in return!"
        },
        {
          id: 'e4_salve_acc_2',
          label: 'Where does Desert Saffron grow?',
          playerLine: "Where are the closest saffron tufts?",
          npcReaction: "Right outside the south gate in Sunscorched Dunes and east along Dune Caravan Road!"
        }
      ]
    }
  ],
  'stage:quest_e4_amara_sun_salve:report_amara_salve': [
    {
      speaker: 'player',
      mood: 'warm',
      text: "Fresh Desert Saffron harvested and distilled at the cauldron, Amara!"
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Pure golden aroma, {playerName}! That will soothe every scout returning from the canyons—take these three Oasis Mirage Tonics for your pack!",
      replies: [
        {
          id: 'e4_salve_fin_1',
          label: 'Happy to keep the infirmary stocked.',
          playerLine: "These Mirage Tonics will come in handy on the pyramid causeway!",
          npcReaction: "May the oasis spring cool your journey!"
        }
      ]
    }
  ],

  'accept:quest_e4_chef_spice_feast': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Step up to my Tier 3 Spice Hall Kitchen, {playerName}! Cook 2 hot dishes for our raiding caravans and I’ll gift you three Sunspire Raid Feasts!",
      replies: [
        {
          id: 'e4_chef_acc_1',
          label: "Let's fire up the Tier 3 clay ovens!",
          playerLine: "Two hot dishes coming right off your Spice Hall range, Layla.",
          npcReaction: "Add a pinch of saffron if you want the raiders to weep with joy!"
        },
        {
          id: 'e4_chef_acc_2',
          label: 'Can I cook Oasis Spiced Tagines here?',
          playerLine: "What desert specialties can I cook at your Tier 3 kitchen?",
          npcReaction: "Lv.64 Oasis Spiced Tagines and Lv.74 Sunspire Raid Feasts—zero hassle!"
        }
      ]
    }
  ],
  'stage:quest_e4_chef_spice_feast:report_layla_feast': [
    {
      speaker: 'player',
      mood: 'warm',
      text: "Two steaming dishes cooked fresh at your Tier 3 Spice Hall Kitchen, Chef Layla!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Masterful timing and spice, {playerName}! Pack these three Sunspire Raid Feasts before you face Archon Solarius!",
      replies: [
        {
          id: 'e4_chef_fin_1',
          label: 'Best kitchen in the desert!',
          playerLine: "Thank you, Layla—my party is going to love these feasts.",
          npcReaction: "Come back hungry anytime!"
        }
      ]
    }
  ],

  'accept:quest_e4_smith_sunsteel_temper': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "My Tier 3 solar mirrors are white-hot and hungry for desert ore, {playerName}! Mine 4 ore veins across the desert and bring me a purity report here in Oasis Sunforge.",
      replies: [
        {
          id: 'e4_smith_acc_1',
          label: "I'll mine four veins for the Sunforge.",
          playerLine: "Give me a few minutes with my pickaxe and I'll bring your ore survey.",
          npcReaction: "Strike true—I'll hammer out a Scarab Carapace Greathelm while you're out!"
        },
        {
          id: 'e4_smith_acc_2',
          label: 'Which zones have the best veins?',
          playerLine: "Where can I find Mithril and Starlight veins nearby?",
          npcReaction: "Dune Caravan Road, Mirage Canyon, and Sunken Obelisk Basin are brimming with seams!"
        }
      ]
    }
  ],
  'stage:quest_e4_smith_sunsteel_temper:report_khalil_sunsteel': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Four desert ore veins mined and surveyed, Sun-Smith Khalil—plenty of Mithril and Starlight out there!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Music to a smith’s ears, {playerName}! Take this Scarab Carapace Greathelm—and remember my Tier 3 Sunforge whenever you win a Heart of the Sunspire Archon!",
      replies: [
        {
          id: 'e4_smith_fin_1',
          label: "I'll be back with Raid Cores soon.",
          playerLine: "Appreciate the Greathelm, Khalil!",
          npcReaction: "Keep your edge mirror-bright!"
        }
      ]
    }
  ],

  'accept:quest_e4_rashid_aqueduct_toll': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Dune Flameweavers are still torching caravan tarps along the eastern aqueduct arches, {playerName}! Defeat 6 Dune Flameweavers on Dune Caravan Road for a Caravan Outrider Signet.",
      replies: [
        {
          id: 'e4_rashid_acc_1',
          label: "I'll put out those Flameweavers.",
          playerLine: "Six Dune Flameweavers on Dune Caravan Road—consider it handled.",
          npcReaction: "Watch their fire-waves along the narrow stone piers!"
        },
        {
          id: 'e4_rashid_acc_2',
          label: 'Does the Signet complete the Outrider set?',
          playerLine: "Is that ring part of the Caravan Outrider set?",
          npcReaction: "Aye! Pairs right with the Caravan Outrider Coat and Gloves!"
        }
      ]
    }
  ],
  'stage:quest_e4_rashid_aqueduct_toll:report_rashid_flames': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Six Dune Flameweavers extinguished along the aqueduct, Rashid!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Cool shade and safe wagons at last, {playerName}! Slip on this Caravan Outrider Signet—you earned every carat of it.",
      replies: [
        {
          id: 'e4_rashid_fin_1',
          label: 'Safe travels along the aqueduct.',
          playerLine: "Thank you, Rashid—keep the spice trains rolling!",
          npcReaction: "We owe the whole route to you, hero!"
        }
      ]
    }
  ],

  'accept:quest_e4_leila_mirage_cistern': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Beneath southeastern Mirage Canyon lies the Sunken Mirage Cistern, {playerName}—and a monstrous Cistern Leviathan guards its prism waters! Clear 4 Mirage Sirens and slay the Cistern Leviathan.",
      replies: [
        {
          id: 'e4_cistern_acc_1',
          label: "I'll delve into the Mirage Cistern.",
          playerLine: "I'll find the lair breach in southeastern Mirage Canyon and hunt the Leviathan.",
          npcReaction: "Stay nimble when its pressurized tide surges!"
        },
        {
          id: 'e4_cistern_acc_2',
          label: 'Are there Starlight veins inside the cistern?',
          playerLine: "Is it worth bringing my pickaxe into the lair?",
          npcReaction: "Definitely—there’s a gleaming Starlight seam and Pure Essence spire inside!"
        }
      ]
    }
  ],
  'stage:quest_e4_leila_mirage_cistern:report_leila_cistern': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The Cistern Leviathan is defeated and the Mirage Cistern waters are calm, Leila!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "The heat-haze dropped ten degrees the moment it fell, {playerName}! Accept this Mirage Weaver Prism Veil!",
      replies: [
        {
          id: 'e4_cistern_fin_1',
          label: 'A worthy battle beneath the canyon.',
          playerLine: "Thank you, Leila—this Prism Veil pairs cleanly with the Silk Robe!",
          npcReaction: "Clear skies across the red gorge!"
        }
      ]
    }
  ],

  'accept:quest_e4_farid_obelisk_glyphs': [
    {
      speaker: 'npc',
      mood: 'curious',
      text: "Howling Sandstorm Elementals keep ripping my obelisk rubbings right out of my hands, {playerName}! Disperse 6 Sandstorm Elementals in Sunken Obelisk Basin so I can finish transcribing the monoliths.",
      replies: [
        {
          id: 'e4_storm_acc_1',
          label: "I'll calm the basin sandstorms.",
          playerLine: "Six Sandstorm Elementals dispersed—hold onto your parchment, Farid.",
          npcReaction: "Wonderful! I found a pair of Sandstorm Stalker Boots saved just for you!"
        },
        {
          id: 'e4_storm_acc_2',
          label: 'What are Sandstorm Elementals weak against?',
          playerLine: "Any tactical advice for fighting those living sandstorms?",
          npcReaction: "Ice and arcane strikes crystallize their swirling grit in seconds!"
        }
      ]
    }
  ],
  'stage:quest_e4_farid_obelisk_glyphs:report_farid_storm': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Six Sandstorm Elementals dispersed—the air across Sunken Obelisk Basin is calm, Farid!"
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Not a stray grain of grit on my ink, {playerName}! Please take these Sandstorm Stalker Boots as my thanks.",
      replies: [
        {
          id: 'e4_storm_fin_1',
          label: 'Happy translating, Scholar.',
          playerLine: "These Stalker Boots fit like a charm—thank you, Farid!",
          npcReaction: "May wisdom light every obelisk you pass!"
        }
      ]
    }
  ],

  'accept:quest_e4_sunspire_crypt_seals': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "An ancient Crypt Pharaoh Shade has awakened inside Sunspire Pharaoh Crypt beneath southeastern Obelisk Basin, {playerName}! Slay 4 Anubis Guards and lay the Pharaoh Shade to rest.",
      replies: [
        {
          id: 'e4_crypt_acc_1',
          label: "I'll cleanse the Pharaoh Crypt.",
          playerLine: "I'll descend the southeastern crypt steps and banish the Pharaoh Shade.",
          npcReaction: "He commands fierce solar curses—keep your cooldowns sharp!"
        },
        {
          id: 'e4_crypt_acc_2',
          label: 'Will this weaken the pyramid defenses?',
          playerLine: "Does clearing the crypt help squads marching to Sunspire Approaches?",
          npcReaction: "Yes—it severs his necromantic tether to the pyramid garrison!"
        }
      ]
    }
  ],
  'stage:quest_e4_sunspire_crypt_seals:report_farid_crypt': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The Crypt Pharaoh Shade has faded into golden dust and the crypt is cleansed, Farid!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "A millennia-old shadow laid gently to rest, {playerName}! Accept this Obelisk Warden Sun-Crown—no hero in Lutik deserves it more.",
      replies: [
        {
          id: 'e4_crypt_fin_1',
          label: 'Honor to the fallen dynasty.',
          playerLine: "Thank you, Farid—this Sun-Crown radiates pure Starloom power!",
          npcReaction: "Walk proudly toward the Sunspire!"
        }
      ]
    }
  ],

  'accept:quest_e4_archivist_starloom_scrolls': [
    {
      speaker: 'npc',
      mood: 'curious',
      text: "I uncovered papyri detailing the Era 4 Sunspire Zenith Imbue Rune, {playerName}! Cross-check my harmonic notes with Scholar Farid in Sunken Obelisk Basin, attune 2 runes at any Starloom Altar, and I’ll gift you a finished Zenith Imbue Rune!",
      replies: [
        {
          id: 'e4_papyri_acc_1',
          label: "I'll verify the papyri with Farid.",
          playerLine: "I'll run these notes east to Obelisk Scholar Farid and test the resonance.",
          npcReaction: "A finished Sunspire Zenith Imbue Rune awaits your return!"
        },
        {
          id: 'e4_papyri_acc_2',
          label: 'Which Starloom Altar is closest?',
          playerLine: "Can I attune the runes right in Sunspire Oasis or Obelisk Basin?",
          npcReaction: "Either! Both Sunspire Oasis and Sunken Obelisk Basin boast live Starloom Altars!"
        }
      ]
    }
  ],
  'stage:quest_e4_archivist_starloom_scrolls:consult_farid_papyri': [
    {
      speaker: 'player',
      mood: 'curious',
      text: "Scholar Farid! Archivist Samir asked me to cross-check these Fourth Anchor imbue papyri against your basin monoliths."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Samir’s ratios match the sunken plinths to the decimal, {playerName}! Attune 2 runes at any Starloom Altar to verify the resonance, then carry my seal back to Samir in Sunspire Caravanserai!",
      replies: [
        {
          id: 'e4_papyri_st1_1',
          label: "I'll attune two runes and return to Samir.",
          playerLine: "There's a Solar Altar right in the center of the court—I'll test it now!",
          npcReaction: "Brilliant! Give Samir my warm regards!"
        }
      ]
    }
  ],
  'stage:quest_e4_archivist_starloom_scrolls:report_samir_papyri': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Farid verified your cipher and the Starloom resonance held across two fresh runes, Archivist Samir!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Magnificent scholarship, {playerName}! Socket this Sunspire Zenith Imbue Rune into your finest Lv.75+ gear—+28 ATK/MAG and +10% Crit!",
      replies: [
        {
          id: 'e4_papyri_fin_1',
          label: 'Incredible imbue power—thank you!',
          playerLine: "This Zenith Imbue Rune will melt Archon Solarius’s Solar Ward!",
          npcReaction: "May knowledge and steel prevail together!"
        }
      ]
    }
  ],

  'accept:quest_e4_tariq_raid_muster': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Raiding companies marching down Sunspire Approaches keep getting ambushed before they reach the Raid Gate, {playerName}! Clear 5 Anubis Guards and 5 Sunspire Pyromancers on the causeway, then report to Pyramid Warden Kadir.",
      replies: [
        {
          id: 'e4_muster_acc_1',
          label: "I'll sweep the pyramid causeway.",
          playerLine: "Five Anubis Guards and five Pyromancers—I'll clear the road for the guild squads.",
          npcReaction: "Kadir stands at the top of the steps with Sunspire Templar Gauntlets waiting!"
        },
        {
          id: 'e4_muster_acc_2',
          label: 'Which direction reaches Sunspire Approaches?',
          playerLine: "How do I reach Sunspire Approaches from here?",
          npcReaction: "Go east through Mirage Canyon or south from Sunken Obelisk Basin!"
        }
      ]
    }
  ],
  'stage:quest_e4_tariq_raid_muster:report_kadir_muster': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Pyramid Warden Kadir! Five Anubis Guards and five Sunspire Pyromancers are down—the causeway is open."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Clean sweep, {playerName}! Guild banners can march unopposed to the Raid Gate now—equip these Sunspire Templar Gauntlets before you step inside!",
      replies: [
        {
          id: 'e4_muster_fin_1',
          label: 'The causeway is ours.',
          playerLine: "Thank you, Kadir—see you inside the Sunspire Vault!",
          npcReaction: "Strike down Khepri and Solarius!"
        }
      ]
    }
  ],

  'accept:quest_e4_archon_core_legacy': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Sun-Smith Khalil needs firsthand observations of Archon Solarius’s Zenith Supernova to perfect Tier-3 Sunspire forging, {playerName}! Vanquish Sunspire Archon Solarius inside the 8-Player Sunspire Vault Raid and report back to Khalil in Oasis Sunforge.",
      replies: [
        {
          id: 'e4_legacy_acc_1',
          label: "I'll bring Solarius down for Khalil.",
          playerLine: "Once Archon Solarius falls in Chamber 5, I'll head straight to Oasis Sunforge.",
          npcReaction: "Watch his Phase 3 Solar Ward below 25% HP—interrupt Zenith Supernova!"
        },
        {
          id: 'e4_legacy_acc_2',
          label: 'Can this be completed alongside Act 4 Ch. 5?',
          playerLine: "Will one Sunspire Vault Raid clear count for both quests?",
          npcReaction: "Yes! Slaying Solarius inside the raid advances both in a single triumphant run!"
        }
      ]
    }
  ],
  'stage:quest_e4_archon_core_legacy:report_khalil_archon': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Sun-Smith Khalil! We broke Archon Solarius’s Zenith Supernova and vanquished him inside the Apex Sanctuary."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "By the twin suns—that golden quench rhythm solves every mystery of Tier-3 Sunsteel, {playerName}! Accept this Sunspire Templar Signet and five Starlight Stones!",
      replies: [
        {
          id: 'e4_legacy_fin_1',
          label: 'Time to forge a Tier-3 Masterwork!',
          playerLine: "Thank you, Khalil—let's put your Tier 3 Sunforge to work!",
          npcReaction: "Strike hot and strike true, Champion of the Sunspire!"
        }
      ]
    }
  ]
};

/**
 * Context-aware opening lines used when the hero ALREADY chatted or finished a first-meeting intro
 * with this NPC during the SAME conversation session—so the NPC picks up smoothly without repeating
 * a cold greeting or re-introducing themselves.
 */
export const QUEST_CONTINUATION_OPENERS: Record<string, string> = {
  // Valenhold Ch. 1–3 & Forge Bridge
  'accept:quest_msq_01_valenhold_call':
    "Since we've got the hellos out of the way, {playerName}, let me introduce you around the square before you step past the East Gate—Cedric at the Royal Bank, Aurelia at the Grand Exchange, and Orin at his Smithy—then we'll send you into Whispering Meadows.",
  'stage:quest_msq_01_valenhold_call:meet_bram':
    "Now that we're properly acquainted, {playerName}, let's make sure you know who keeps this town turning before you march out the East Gate.",
  'stage:quest_msq_01_valenhold_call:meet_cedric_bank':
    "Bram actually sent me over so I know where to stash my loot before heading into Whispering Meadows.",
  'stage:quest_msq_01_valenhold_call:meet_aurelia_exchange':
    "Bram and Cedric sent me over—I wanted to see how the Grand Exchange works before heading past the East Gate.",
  'stage:quest_msq_01_valenhold_call:meet_orin_smithy':
    "Bram, Cedric, and Aurelia all told me to stop by your Smithy next before heading out to Whispering Meadows!",
  'stage:quest_msq_01_valenhold_call:deliver_gel_elara':
    "I actually came straight from Whispering Meadows, Sister Elara—I cleared 15 Emerald Slimes and brought you 6 fresh Meadow Slime Cores.",
  'accept:quest_msq_02_tools_of_trade':
    "Which brings me to the real reason I'm glad you're standing here, {playerName}—I tested those six Meadow Slime Cores in pure sanctuary water, and the violet glow drifted straight to the bottom like cold ash. Something beneath Heartland is stirring.",
  'stage:quest_msq_02_tools_of_trade:meet_barnaby':
    "Sister Elara sent me over from Valenhold with her field survey, Barnaby—the slime cores outside the East Gate are glowing cold-violet, and she thinks the water's souring.",
  'stage:quest_msq_02_tools_of_trade:visit_finn_boathouse':
    "Barnaby actually sent me inside to look at that jar of cold silt—and to borrow his spare Driftwood Rod so we can test the shallow shoals.",
  'stage:quest_msq_02_tools_of_trade:meet_rowan':
    "Actually, Rowan—Old Barnaby sent me up from Mirrorlake. Freezing ash-silt washed right down your northern stream and coated his deep nets.",
  'stage:quest_msq_02_tools_of_trade:meet_torin':
    "I've been tracking a cold violet trail for Sister Elara from the Meadows through Mirrorlake and Whisperwood, Torin—Rowan said your shafts run right under the headwaters.",
  'accept:quest_msq_03_forge_and_fang':
    "Actually, {playerName}, a strange violet resonance out of Ironpeak's deeper seams is already driving the Timber Wolves and Briar Spiders in Briarwood Thicket wild—let's temper a piece of your gear +1 at my anvil before you cross the brook.",
  'accept:quest_era1_forged_for_briar':
    "While you've got your hands warm by the hearth, {playerName}, let me take a closer look at your kit—if you're gearing up for Briarwood wolves and spiders, let's get you mining Ironpeak copper and forging real mainland steel right here.",

  // Heartland Skilling, Skill Unlocks, Lairs & Exploration Quests
  'accept:quest_line_and_lure':
    "If you're itching to wet a line of your own, {playerName}, I'd rig you a pole right now—only Emerald Slimes crept onto my drying rack last night and gulped down half my brass spoons, and my linen line went brittle in the cold.",
  'accept:quest_woodsmans_edge':
    "If you want to swing a true Timber Guild hatchet instead of splitting bargain iron on Whisperwood oak, {playerName}, let's build yours properly from head to grip.",
  'accept:quest_pick_and_spark':
    "Since you're ready to put a pick to Ironpeak rock, {playerName}, a stubborn shelf sheared two of my spare picks clean off the haft this week—help me outfit a fresh bronze head and hide-bound grip, and the pickaxe is yours.",
  'accept:quest_herbalist_mortar':
    "I'd be glad to teach you, {playerName}! My copper cauldron is simmering and wild Sunleaf grows right outside—ready to unlock Herblore and brew your first battle elixir?",
  'accept:quest_runic_attunement':
    "Ashen Citadel's molten strikes chew through unwarded steel, {playerName}! Ride north to Ironpeak Foothills for 3 raw Rune Essence and bring my dispatch to Archmage Selene inside Valenhold's Wizard Tower to unlock Enchanting!",
  'accept:quest_unlock_crafting':
    "See our polished Jeweler & Crafting Bench on the east wall, {playerName}? Take an Uncut Sapphire on the house and cut your first gem—I'll show you how Crafting unlocks rings and necklaces for every class!",
  'accept:quest_unlock_wayfaring':
    "Glad you asked, {playerName}! We built the Heartland Runner's Trail right outside in West Meadows—finish one full lap and I'll unlock Wayfaring for permanent movement speed and shorter dash cooldowns!",
  'accept:quest_unlock_farming':
    "Glad you asked, {playerName}! Valenhold's sunny SW Homestead Quarter has personal Garden Plots waiting—take 2 Golden Wheat Seeds, grow your first crop in real time, and I'll unlock Farming for you!",
  'accept:quest_unlock_ranching':
    "Welcome back from the frontier, {playerName}! Now that you're Level 20+, I've opened Valenhold's sunny SW Homestead Pastures for you—I'll waive your first Meadow Hen Flock fee to unlock cozy, non-violent Ranching!",
  'accept:quest_unlock_slayer':
    "Good—Vex only inducts seasoned Level 20+ frontier fighters into the Slayer Guild, {playerName}. Clear 5 Goblin Cutthroats right here in Goblin Outpost and carry my Frontier Writ north to Vex in Valenhold!",
  'accept:quest_msq_04b_belfry_echoes':
    "Glad you're back in full 1st Job colors, {playerName}—a strange violet tremor from Ironpeak's deeper seams is echoing straight down from Ironpeak Deep Mines, Blightwood Heart, and the Fractured Belfry clocktower!",
  'accept:quest_starlight_cove':
    "Since you carry both rod and axe now, {playerName}, there is a quiet Valenhold secret I can finally share—the sealed crossing on Mirrorlake's southern pier opens onto Starlight Cove.",
  'accept:quest_valenhold_grand_tour':
    "I'd be happy to show you around, {playerName}! Since Bram already points out the Bank, Exchange, and Forge, want a quick loop around the Pet Sanctuary, Grand Library, Quest Board, and your Class Hall for gold and Starlight Stones?",
  'accept:quest_era1_hearth_and_hunt':
    "Actually, {playerName}, Wild Boars have been rooting up the north meadow—pair a fresh boar haunch with Sunleaf Herbs over a brick hearth and you've got a Hearty Boar Roast that outshines plain fish every time. Want to try hunting and cooking one?",
  'accept:quest_era1_slime_crack_delve':
    "Actually, {playerName}, yes—rangers patrolling West Meadows found a glowing fissure along the southwest cliffs called Slime Crack. The Crystal Slimes inside drop pure gel that turns Sunleaf into Prospector's Fortune Tonics.",
  'accept:quest_era1_heartwood_masterwork':
    "There is an ancient craft I've been waiting to share with a seasoned adventurer, {playerName}—beneath Blightwood Heart's east ridge lies the Blighted Root Cavern, where guardians guard an Elder Blightwood Heartcore that Orin can forge into a Sovereign Masterwork.",
  'accept:quest_lair_mill_cellar':
    "Actually, {playerName}, I could really use a hand—Cellar Gnawers crept under my old floorboards and are tearing right through my flour sacks downstairs. Think you could duck down the hatch behind me and clear 6 of 'em?",
  'accept:quest_lair_prospector_shaft':
    "I sure could use an extra blade, {playerName}—Cavern Swoopers and a Quarry Moss Golem took over the north drift behind me! Drive off 5 Swoopers and shatter that Golem inside my Collapsed Mine Pocket, and I'll split my lucky stash with you!",
  'accept:quest_lair_goblin_hut':
    "Since you've got steady hands, {playerName}, a band of Goblin Looters hammered together a smoky Raider Hut up on the east ridge—ready to break up their hideout and rout 6 of 'em?",
  'accept:quest_lair_spider_hollow':
    "I could use a steady blade east along the King's Road, {playerName}—thick webs are spilling out of Spider Hollow in Briarwood Chapel & Hollow. Thin out 5 Briar Spiders inside and bring down the Broodspinner!",
  'accept:quest_lair_blight_burrow':
    "The elderwoods need your aid, {playerName}—blight is creeping east out of Blightwood Heart from the Blighted Root Cavern beneath the trees. Press east past my ward-ring and purge 4 Blight Spore Wardens!",

  // Wave 1 OSRS Adventures
  'accept:quest_osrs_missing_grain_ledger':
    "Oh, I'm so glad you asked, {playerName}! Someone pilfered my Royal Grain Ledger last night—yet the bakery bolt wasn't even forced! Only flour-dusted bootprints trailing straight out the East Gate toward the Old Millhouse...",
  'accept:quest_osrs_whispers_in_stacks':
    "Actually, {playerName}, a keen pair of eyes is just what I need! I've been restoring Valenhold's First Charter, and its margin notes hint at a hidden Founder's Signet—if only the matching cipher page hadn't slipped behind our Eastern Archive Stacks.",
  'accept:quest_osrs_silent_bell':
    "Actually, {playerName}, hear how eerie-quiet the water is outside? Last winter's ice-gale snapped the iron tongue clean out of Mirrorlake's Fog-Bell—when evening mist rolls across the cove, skiffs can't tell which way the pier lies.",
  'accept:quest_osrs_shadow_of_briar':
    "I'm grateful you asked, {playerName}—a freezing violet mist has coiled around the old Ruined Chapel in northern Briarwood Thicket. Woodcutters whisper Lord Malrik's wraith has woken, and ordinary steel barely scratches his shadow shroud!",

  // Starfall Archipelago Ch. 1–6
  'accept:quest_tut_01_awakening':
    "First things first, {playerName}—let's get you out of those salt-soaked sleeves and into a dry Starfall Novice Cape by the watchhouse hearth.",
  'stage:quest_tut_01_awakening:meet_lyra':
    "Still shivering from that reef crossing, Elder Lyra—did you say you had a dry cloak and a list of who needs help?",
  'accept:quest_tut_02_training_yard':
    "Let's test your footing on my straw dummies before wading after the Dawnrunner's supply casks in Tidepool Cove!",
  'accept:quest_tut_03_grove_survival':
    "Bless you for sparing my knee, {playerName}! Equip my Practice Net to your Tool Belt from Bag (I), peek at Character (C) → Belt once, and haul 4 Silver Perch!",
  'stage:quest_tut_03_grove_survival:meet_woodsman_callum':
    "Brought perch off Reed's pier, {playerName}? Pip needs dry wood fast! Equip my Practice Hatchet to your Tool Belt from Bag (I) and split 4 Oak Logs here.",
  'stage:quest_tut_03_grove_survival:meet_cook_pip':
    "Fresh silver perch and dry oak billets—you saved supper, {playerName}! Roast 2 Grilled Perch at my kitchen and bind them to Quickslot (Q)!",
  'accept:quest_tut_04_copper_and_anvil':
    "Appreciate the rescue, {playerName}! Equip my Practice Pickaxe to your Tool Belt from Bag (I) and chip 6 Copper Ore from that storm-split seam!",
  'stage:quest_tut_04_copper_and_anvil:meet_smith_bramwell':
    "Pure Starfall copper from Taggart's cut, {playerName}! I tossed oak blanks into your Pouch—smelt 2 Bronze Bars at my forge and craft your first real Bronze Weapon!",
  'accept:quest_tut_05_herbs_and_runes':
    "Take my Sapphire Mana Potions and Elixir of Might, {playerName}! Bind a Sapphire Potion to Quickslot (E), drink the Elixir from your Bag (I), and clear 4 Starfall Beetles off the ward-stones!",
  'accept:quest_tut_06_harbor_trial':
    "Let's win my sextant back and cast off, {playerName}! Sight Valenhold on your World Map (M), visit Shopkeeper Maren, then march north to Pinch Cove!",
  'stage:quest_tut_06_harbor_trial:visit_harbor_merchant':
    "Harbormaster Voss sent me across Harbor Town Square, Maren—he said you have a salvaged goblet from the Dawnrunner for me to trade in!"
};

/**
 * Topic-specific continuations keyed by `<questScriptKey>` -> `<introReplyTopic>`.
 * When the player picks a specific reply during an NPC's introduction or chat and then accepts
 * or advances a quest in the same session, the NPC explicitly picks up on what the player JUST said!
 */
const QUEST_TOPIC_CONTINUATIONS: Record<string, Record<string, string>> = {
  'accept:quest_msq_01_valenhold_call': {
    town: "Since you wanted to know how Valenhold runs, {playerName}, let's walk the square properly—meet Cedric inside the Royal Bank, Aurelia at the Grand Exchange, and Orin in his Smithy, then head out to Whispering Meadows.",
    work: "You asked for real work right off the planks, {playerName}—and I've got it! Meet Cedric, Aurelia, and Orin around the square so your bank, market, and forge are set, then help clear the Emerald Slimes outside the East Gate.",
    explore: "Before you wander out toward the meadows and wilds you asked about, {playerName}, take five minutes to meet Cedric at the Royal Bank, Aurelia at the Grand Exchange, and Orin at his Smithy—then march straight through the East Gate!"
  },
  'stage:quest_msq_01_valenhold_call:meet_bram': {
    town: "Since you're curious how Valenhold holds together, {playerName}, let's start with the three doors every adventurer leans on before stepping outside the East Gate.",
    work: "You asked for honest work right away, {playerName}—let's get you introduced to Cedric, Aurelia, and Orin around the square first, then Orin will point you straight at the slimes outside the East Gate!",
    explore: "Eager to see what lies past the walls, huh? Meet Cedric, Aurelia, and Orin right here in town first so you've got a vault, a market counter, and a forge ready—then Whispering Meadows is all yours!"
  },
  'stage:quest_msq_01_valenhold_call:meet_cedric_bank': {
    store: "Good to hear my raw ores and fish fit right in—Bram actually sent me up to open my vault before I head into Whispering Meadows.",
    safe: "Glad nothing gets lost if a boar knocks me flat! Bram sent me up to get my Royal Vault set up before I head out the East Gate."
  },
  'stage:quest_msq_01_valenhold_call:meet_aurelia_exchange': {
    trade: "Sounds like the Grand Exchange will keep my smithing runs profitable—Bram and Cedric sent me by so I know the counter before heading to Whispering Meadows.",
    rich: "I'll definitely keep an eye out for Starlight Stones and spare crafted gear! Bram and Cedric sent me over to learn the ropes here before I visit Orin."
  },
  'stage:quest_msq_01_valenhold_call:meet_orin_smithy': {
    smith: "Hearing how craftwork turns into real gear and profit makes me glad Bram, Cedric, and Aurelia sent me up here before the East Gate!",
    upgrade: "Can't wait to start tempering with Starlight Stones once I earn them—Bram and Aurelia sent me by your Smithy as my last stop before Whispering Meadows!"
  },
  'accept:quest_era1_forged_for_briar': {
    smith: "Since you were just asking about smelting and forging here, {playerName}, let's put a hammer in your fist right now—haul 6 Copper Ore from Ironpeak Quarry and forge yourself a Bronze Pioneer piece or Lv.5 mainland weapon!",
    upgrade: "Before we even spend Starlight Stones tempering your steel, {playerName}, let's make sure the base metal is worthy of Briarwood—mine 6 Copper Ore in Ironpeak and forge a proper mainland upgrade on my anvil!"
  },
  'accept:quest_era1_slime_crack_delve': {
    fountain: "Since you asked about our sanctuary waters, {playerName}, rangers patrolling Whispering Meadows found a glowing fissure along the southwest cliffs called Slime Crack—the Crystal Slimes inside drop pure gel that turns Sunleaf into Prospector's Fortune Tonics.",
    roads: "Speaking of the roads outside Valenhold, {playerName}—rangers patrolling Whispering Meadows found a glowing fissure along the southwest cliffs called Slime Crack. The Crystal Slimes inside drop pure gel that turns Sunleaf into Prospector's Fortune Tonics."
  },
  'accept:quest_era1_hearth_and_hunt': {
    meadows: "Speaking of those Wild Boars rooting up the north meadow, {playerName}—pair a fresh boar haunch with Sunleaf Herbs over a brick hearth and you've got a Hearty Boar Roast that outshines plain fish every time. Want to try hunting and cooking one?",
    cellar: "And once you're done worrying about my cellar, {playerName}, those Wild Boars rooting up the north meadow make an incredible Hearty Boar Roast with fresh Sunleaf Herbs—want to try hunting and cooking one?"
  },
  'accept:quest_lair_mill_cellar': {
    cellar: "Speaking of my mill trouble, {playerName}—those Cellar Gnawers are tearing right through my flour sacks downstairs. Think you could duck down the hatch behind me and clear 6 of 'em?",
    meadows: "Before you even march deeper into the meadow, {playerName}, I've got trouble right under my floorboards—Cellar Gnawers are tearing through my flour sacks. Think you could duck down the hatch behind me and clear 6 of 'em?"
  },
  'accept:quest_lair_prospector_shaft': {
    shaft: "Speaking of that north drift behind me, {playerName}—drive off 5 Cavern Swoopers and shatter that Quarry Moss Golem inside my Collapsed Mine Pocket, and I'll split my lucky stash with you!",
    mining: "If you want to clear out the richest vein in Ironpeak, {playerName}, drive off 5 Cavern Swoopers and shatter that Quarry Moss Golem inside my Collapsed Mine Pocket behind me—and I'll split my lucky stash with you!"
  },
  'accept:quest_lair_goblin_hut': {
    raiders: "Speaking of those raiders, {playerName}—a band of Goblin Looters hammered together a smoky Raider Hut up on the east ridge. Ready to break up their hideout and rout 6 of 'em?",
    valley: "If you want to help keep Sunbrook Valley safe, {playerName}, a band of Goblin Looters hammered together a smoky Raider Hut up on the east ridge—ready to break up their hideout and rout 6 of 'em?"
  },
  'accept:quest_lair_spider_hollow': {
    hollow: "Now about those webs drifting in from Briarwood Chapel & Hollow to the east, {playerName}—thin out 5 Briar Spiders inside Spider Hollow and bring down the Broodspinner before her brood blocks the King's Road.",
    woods: "Since you're already braving Briarwood's thickets, {playerName}, ride east into Briarwood Chapel & Hollow, thin out 5 Briar Spiders inside Spider Hollow, and bring down the Broodspinner."
  },
  'accept:quest_lair_blight_burrow': {
    blight: "As for the blight creeping out of Blightwood Heart to the east, {playerName}—press past my ward-ring into the Blighted Root Cavern beneath the elderwoods and purge 4 Blight Spore Wardens before the roots choke.",
    ring: "While our ward-ring here at the outskirts keeps the worst spores at bay, {playerName}, the root of the blight lies east in Blightwood Heart's Blighted Root Cavern—descend and purge 4 Blight Spore Wardens before the elderwoods choke."
  },
  'accept:quest_unlock_farming': {
    town: "Since you're getting to know Valenhold, {playerName}, stop by our SW Homestead Quarter—take 2 Golden Wheat Seeds, grow your first crop in real time, and I'll unlock Farming for you!",
    work: "Looking for productive work right inside the walls, {playerName}? Take 2 Golden Wheat Seeds over to Valenhold's SW Homestead Garden Plots, grow your first crop, and unlock Farming!"
  },
  'accept:quest_unlock_ranching': {
    pets: "Welcome back at Level 20+, {playerName}! If you love caring for companions, wait till you see our sunny Homestead Pastures right south of here—I'll waive your first Meadow Hen Flock adoption fee so you can unlock cozy, non-violent Ranching!",
    mounts: "Welcome back at Level 20+, {playerName}! While you work toward swift frontier mounts, our sunny Homestead Pastures right south of here are open too—I'll waive your first Meadow Hen Flock adoption fee so you can unlock cozy, non-violent Ranching!"
  },
  'accept:quest_unlock_slayer': {
    scout: "Since you're already scouting past the Frontier Gate, {playerName}, prove yourself on 5 Goblin Cutthroats right here in Goblin Outpost and I'll sign your Slayer Frontier Writ straight to Vex in Valenhold!",
    ready: "Love that frontier grit, {playerName}! Clear 5 Goblin Cutthroats right here in Goblin Outpost and carry my signed Slayer Writ north to Vex in Valenhold to join the Slayer Guild!"
  },
  'accept:quest_runic_attunement': {
    warfront: "Since you see how hard Ashen Citadel hits, {playerName}, ride north to Era 1 Ironpeak Foothills for 3 raw Rune Essence and bring my dispatch to Archmage Selene inside Valenhold's Wizard Tower to unlock Enchanting!",
    titan: "Before you square up with the Emberforged Titan, {playerName}, you'll want enchanted wards—ride north to Ironpeak Foothills for 3 raw Rune Essence and bring my dispatch to Archmage Selene in Valenhold's Wizard Tower!"
  },
  'accept:quest_unlock_wayfaring': {
    pq: "Before you even dive into Party Quests behind my gate, {playerName}, run one full lap of the Heartland Runner's Trail right outside in West Meadows to unlock Wayfaring—faster stride and shorter dashes save lives in dungeons!",
    ready: "Love that hustle, {playerName}! Put those quick feet to work on the Heartland Runner's Trail right outside in West Meadows—finish one full lap and I'll unlock Wayfaring for you!"
  },
  'accept:quest_osrs_whispers_in_stacks': {
    drops: "Since you appreciate sharp records, {playerName}, I've been restoring Valenhold's First Charter, and its margin notes hint at a hidden Founder's Signet—if only the matching cipher page hadn't slipped behind our Eastern Archive Stacks.",
    collect: "Speaking of hidden treasures in our archive, {playerName}—Valenhold's First Charter hints at a lost Founder's Signet, if only the matching cipher page hadn't slipped behind our Eastern Archive Stacks!"
  },
  'accept:quest_osrs_silent_bell': {
    cabin: "Speaking of gear hanging quiet around the boathouse, {playerName}—last winter's ice-gale snapped the iron tongue clean out of Mirrorlake's Fog-Bell! When evening mist rolls across the cove, skiffs can't tell which way the pier lies.",
    silt: "Cold lake mist is already eerie enough without a silent bell, {playerName}—last winter's ice-gale snapped the iron tongue clean out of Mirrorlake's Fog-Bell, and skiffs need its chime to find the pier!"
  },
  'accept:quest_line_and_lure': {
    fish: "Since you're already eager to learn Mirrorlake's waters, {playerName}, I'd rig you a pole right now—only Emerald Slimes crept onto my drying rack last night and gulped down half my brass spoons!",
    cook: "If you want to keep that brick hearth fed with fresh perch and trout like we were just talking about, {playerName}, we'll need to rig you a proper Ash Fishing Pole first—only Emerald Slimes swallowed my spare brass spoons last night!"
  },
  'accept:quest_woodsmans_edge': {
    wood: "If you want to haul the Oak and Birch for those bows, staves, and handles we were just talking about, {playerName}, let's forge you a real Timber Guild hatchet from head to grip.",
    grove: "Since you're already eying that wild timberline toward Briarwood, {playerName}, let's make sure you're carrying a proper Timber Guild hatchet—and we'll put Briar Spider Silk straight into the handle wrap!"
  },
  'accept:quest_pick_and_spark': {
    smelt: "If you want to keep my Blast Smelter fed with clean ore like we were just talking about, {playerName}, help me outfit a fresh heavy bronze pick head and hide-bound grip—and the pickaxe is yours!",
    veins: "Since you're ready to work those lower Copper seams we were just talking about, {playerName}, let's get a real Bronze Pickaxe onto your Tool Belt—Orin casts the heavy heads down in Valenhold."
  },
  'accept:quest_tut_01_awakening': {
    stranded: "First step to shaking off that violet squall, {playerName}, is trading damp sleeves for a warm Starfall Novice Cape—come stand by the watchhouse hearth.",
    valenhold: "Before we get Voss's sloop bound for Valenhold Haven, {playerName}, let's wrap a dry Starfall Novice Cape over your shoulders and check the watchhouse ledger."
  },
  'accept:quest_tut_02_training_yard': {
    fight: "Let's put that grit we just talked about onto the dirt before heading for the Dawnrunner's supply casks, {playerName}! Give my straw dummies four honest strikes first, then we'll clear Tidepool Cove.",
    stronger: "Good—let's put that fresh Level 2 edge to work before wading into Tidepool Cove, {playerName}! Run my dummy and dodge drills first so those crabs don't clip your heels around the wreckage."
  },
  'accept:quest_tut_03_grove_survival': {
    fish: "Since you've already got an eye on those drifting pond shoals, {playerName}, I tucked my lucky Practice Net into your Bag—equip it to your Tool Belt from Bag (I), peek at Character (C) → Belt once, and haul 4 fresh perch off the pier!",
    belt: "Let's put that 8-slot Tool Belt we just talked about to work and rest my bad knee, {playerName}! Equip my Practice Net from Bag (I) → To Tool Belt, inspect Character (C) → Belt once, and haul 4 Silver Perch off my pier!"
  },
  'stage:quest_tut_03_grove_survival:meet_woodsman_callum': {
    wood: "Since you're ready to split dry heartwood for Pip's hearth, {playerName}, I tucked my Practice Hatchet into your Bag—equip it to your Tool Belt straight from Bag (I) and chop 4 dry Oak Logs right here in my copse!",
    pouch: "Ready to see those Resource Pouches keep fish and timber tidy? Equip my Practice Hatchet to your Tool Belt from Bag (I), split 4 dry Oak Logs from these trees, then pop open Bag (I) → Pouches!"
  },
  'stage:quest_tut_03_grove_survival:meet_cook_pip': {
    food: "Ready to see why hot cooked food rules your HP bar, {playerName}? Step up to my Hearthside Kitchen behind me, roast 2 Grilled Silver Perch for the crew, and bind hot food straight to Quickslot Q!",
    hearth: "Let's wake up these dying coals then, {playerName}! Step up to my brick hearth—it pulls your raw perch and dry oak straight from your Pouches—roast 2 Grilled Perch and bind them to Quickslot Q!"
  },
  'accept:quest_tut_04_copper_and_anvil': {
    ore: "Since you've got an eye on that storm-split copper vein, {playerName}, take my Practice Pickaxe—equip it to your Tool Belt straight from Bag (I) and chip 6 Copper Ore free before rain washes mud back over it!",
    pick: "Let's clip that Practice Pickaxe straight into your Tool Belt while I brace my busted cart, {playerName}! Equip it straight from Bag (I) → To Tool Belt, chip 6 Copper Ore free, and haul 'em east to Bramwell!"
  },
  'stage:quest_tut_04_copper_and_anvil:meet_smith_bramwell': {
    weapon: "Let's retire that wet beach stick and put Taggart's fresh copper to proper use, {playerName}! I tossed two seasoned oak blanks into your Pouch—pour 2 Bronze Bars at my forge and craft your first real Bronze Weapon!",
    armor: "Before we hammer a full Bronze Pioneer set, {playerName}, let's craft your class's Bronze Weapon from Taggart's new vein first—pour 2 clean Bronze Bars at my forge right beside me!"
  },
  'accept:quest_tut_05_herbs_and_runes': {
    ruins: "Ready to test your battle supplies and steady the ward-stones, {playerName}? Bind my Sapphire Mana Potions to Quickslot (E), drink that Elixir of Might from Bag (I), and clear 4 Starfall Beetles off the ruins!",
    mainland: "Valenhold's masters will teach you full Herblore and Enchanting once you cross the strait, {playerName}! For now, bind my Sapphire Potions to Quickslot (E), drink the Elixir of Might from Bag (I), and clear 4 Starfall Beetles!"
  },
  'accept:quest_tut_06_harbor_trial': {
    sail: "To cast off for Valenhold, {playerName}, sight Valenhold on your World Map (M), visit Shopkeeper Maren across Harbor Square to gear up, then pry my brass sextant back from King Pinch!",
    pinch: "Ready for King Pinch, {playerName}? Check World Map (M) and swing by Maren's shop across Harbor Square to trade Dawnrunner salvage first—then crack King Pinch's shell!"
  },
  'stage:quest_tut_06_harbor_trial:visit_harbor_merchant': {
    sell: "Glad you mentioned the Sell tab, Maren—Voss sent me across Harbor Square to sell that salvaged Dawnrunner silver goblet and stock up before Pinch Cove!",
    shop: "Town Return Scrolls and supplies sound perfect, Maren—Voss sent me across Harbor Square to trade in that Dawnrunner goblet and learn the counter!"
  }
};

function applyOpenerOverride(
  baseBeats: DialogueBeat[],
  opener: string,
  player: Pick<PlayerState, 'name' | 'classId'>
): DialogueBeat[] {
  if (baseBeats.length === 0) return baseBeats;
  const first = baseBeats[0];
  return [
    {
      ...first,
      text: formatText(opener, player)
    },
    ...baseBeats.slice(1)
  ];
}

/**
 * Fallback anti-repetition trimmer for quests without a bespoke continuation opener:
 * strips cold-open salutations ("Welcome to ...!", "Ahoy, ...!", "Hello ...!") when
 * continuing straight from an intro or casual chat in the same conversation session.
 */
function stripColdGreetingFromBeats(baseBeats: DialogueBeat[]): DialogueBeat[] {
  if (baseBeats.length === 0) return baseBeats;
  const first = baseBeats[0];
  const trimmed = first.text
    .replace(
      /^(?:Welcome(?: back)?(?: to [^!.,?]+)?|Ahoy|Ho there|Hello|Good day|Good to see you|Greetings|Stand tall|Hey there|Easy there)[,!\s—-]+(?:[A-Z][a-zA-Z0-9_' -]{0,24}[,!\s—-]+)?/i,
      ''
    )
    .trim();
  if (!trimmed || trimmed === first.text || trimmed.length < 24) {
    return baseBeats;
  }
  const capitalized = trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
  return [{ ...first, text: capitalized }, ...baseBeats.slice(1)];
}

export function hasPlayerMetNpc(
  player: Pick<PlayerState, 'metNpcIds'>,
  npcId: string
): boolean {
  return Array.isArray(player.metNpcIds) && player.metNpcIds.includes(npcId);
}

export function getNpcFirstMeetingBeats(
  player: DialoguePlayerContext,
  npcId: string
): DialogueBeat[] | undefined {
  if (hasPlayerMetNpc(player, npcId)) return undefined;
  const script = NPC_CHARACTER_SCRIPTS[npcId];
  if (!script) return undefined;

  if (hasSkippedStarfall(player)) {
    if (npcId === 'npc_merchant') {
      return hydrateDialogueBeats(
        [
          {
            ...script.firstMeeting[0],
            text: "Hold on—road dust on your cloak and fresh fire in your eyes! You've got to be {playerName}. Welcome inside the walls of Valenhold Haven. I'm Bram—I keep Market Square stocked and half the watch fed."
          },
          ...script.firstMeeting.slice(1)
        ],
        player
      );
    }
    if (npcId === 'npc_pq') {
      const base = script.firstMeeting[0];
      return hydrateDialogueBeats(
        [
          {
            ...base,
            text: "Easy there, {playerName}—feel that cool draft curling off the stone arch? I'm Lyra the Gatekeeper. I guard Valenhold's Guild Gate and keep the old dungeon seals steady.",
            replies: base.replies?.map((r) =>
              r.id === 'lyra_intro_pq'
                ? {
                    ...r,
                    playerLine: 'Good to meet you, Lyra! What kind of trials wait behind your gate?'
                  }
                : r.id === 'lyra_intro_ready'
                  ? {
                      ...r,
                      npcReaction:
                        "Hah—that's the fire I like in a fresh {classTitle}! Forge solid armor, pack hot food, and come find me whenever you're ready to test your mettle against the Crypt Warden."
                    }
                  : r
            )
          },
          ...script.firstMeeting.slice(1)
        ],
        player
      );
    }
  }

  return hydrateDialogueBeats(script.firstMeeting, player);
}

export function getNpcCasualChatBeats(
  player: DialoguePlayerContext,
  npcId: string
): DialogueBeat[] | undefined {
  const script = NPC_CHARACTER_SCRIPTS[npcId];
  if (!script) return undefined;
  if (script.progressedChats && script.progressedChats.length > 0) {
    const matched = script.progressedChats.find((variant) => variant.when(player));
    if (matched) {
      return hydrateDialogueBeats(matched.beats, player);
    }
  }
  return hydrateDialogueBeats(script.casualChat, player);
}

export function getNpcAfterIntroGreeting(
  player: DialoguePlayerContext,
  npcId: string,
  primaryQuestName?: string
): string {
  const script = NPC_CHARACTER_SCRIPTS[npcId];
  if (script?.afterIntroGreeting) {
    return formatText(script.afterIntroGreeting, player);
  }
  if (primaryQuestName) {
    return formatText(`So—ready to talk about "${primaryQuestName}", {playerName}, or need anything else?`, player);
  }
  return formatText(`So, {playerName}—what can I help you with while you're here?`, player);
}

export function getQuestAcceptConversation(
  player: DialoguePlayerContext,
  questId: string
): DialogueBeat[] | undefined {
  const raw = QUEST_CONVERSATION_SCRIPTS[`accept:${questId}`];
  if (!raw) return undefined;

  if (questId === 'quest_valenhold_grand_tour' && hasSkippedStarfall(player)) {
    const first = raw[0];
    return hydrateDialogueBeats(
      [
        {
          ...first,
          text: "Glad to see you walking Valenhold's stones, {playerName}! Since Bram already shows you the Bank, Exchange, and Forge, want a quick tour of the Pet Sanctuary, Library, Quest Board, and your Class Hall?",
          replies: first.replies?.map((r) =>
            r.id === 'vh_tour_acc_yes'
              ? {
                  ...r,
                  playerLine: "Sure thing, Lyra! Point me to the first stop—I haven't checked out the Pet Sanctuary or Library yet."
                }
              : r
          )
        },
        ...raw.slice(1)
      ],
      player
    );
  }

  if (questId === 'quest_line_and_lure' && hasCh2FieldTool(player, 'barnaby_driftwood_rod')) {
    const first = raw[0];
    return hydrateDialogueBeats(
      [
        {
          ...first,
          text: "That Driftwood Rod served you well off the East Pier, {playerName}! Ready to earn your full Angler's Guild charter and unlock my proper Ash Fishing Pole, Cast Nets, Fly Rods, and Spears? Only hitch—Emerald Slimes crept onto my drying rack last night and gulped down half my brass spoons!"
        },
        ...raw.slice(1)
      ],
      player
    );
  }

  if (questId === 'quest_woodsmans_edge' && hasCh2FieldTool(player, 'rowan_field_hatchet')) {
    const first = raw[0];
    return hydrateDialogueBeats(
      [
        {
          ...first,
          text: "My Field Hatchet handles soft oak well enough, {playerName}—but once you tackle deep Silver Birch and Elderwood, you'll want a true Timber Guild Iron Hatchet and access to Steel & Runic axes. Let's build yours the old way."
        },
        ...raw.slice(1)
      ],
      player
    );
  }

  if (questId === 'quest_pick_and_spark' && hasCh2FieldTool(player, 'torin_prospector_pick')) {
    const first = raw[0];
    return hydrateDialogueBeats(
      [
        {
          ...first,
          text: "You've got a good swing with that Prospector Pick, {playerName}—ready to earn your full Quarry Guild charter and unlock Iron, Mithril, and Starlight picks? A stubborn shelf sheared two of my heavy picks clean off the haft; help me outfit a fresh bronze head and wolf-hide wrap, and my whole outfitter stock opens!"
        },
        ...raw.slice(1)
      ],
      player
    );
  }

  return hydrateDialogueBeats(raw, player);
}

export function getQuestStageConversation(
  player: DialoguePlayerContext,
  questId: string,
  stageId: string
): DialogueBeat[] | undefined {
  const raw = QUEST_CONVERSATION_SCRIPTS[`stage:${questId}:${stageId}`];
  if (!raw) return undefined;

  if (questId === 'quest_valenhold_grand_tour' && hasSkippedStarfall(player)) {
    if (stageId === 'report_lyra_tour' && raw.length >= 2) {
      return hydrateDialogueBeats(
        [
          raw[0],
          {
            ...raw[1],
            replies: raw[1].replies?.map((r) =>
              r.id === 'vh_tour_done'
                ? { ...r, npcReaction: 'Go make your mark across the Heartland, {playerName}!' }
                : r
            )
          },
          ...raw.slice(2)
        ],
        player
      );
    }
  }

  return hydrateDialogueBeats(raw, player);
}

export function getQuestAcceptContinuation(
  player: DialoguePlayerContext,
  questId: string,
  baseBeats: DialogueBeat[]
): {
  continuationConversation: DialogueBeat[];
  topicContinuations?: Record<string, DialogueBeat[]>;
} {
  const key = `accept:${questId}`;
  const fieldToolOverride =
    questId === 'quest_line_and_lure' && hasCh2FieldTool(player, 'barnaby_driftwood_rod')
      ? "And since that Driftwood Rod served you well off the pier, {playerName}, ready to earn your full Angler's Guild charter and unlock my proper Ash Rod, Nets, Fly Rods, and Spears? Emerald Slimes swallowed my spare brass spoons last night!"
      : questId === 'quest_woodsmans_edge' && hasCh2FieldTool(player, 'rowan_field_hatchet')
        ? "And while my Field Hatchet handles soft oak fine, {playerName}, once you step up to Silver Birch and Elderwood you'll want a true Timber Guild Iron Hatchet—let's build yours properly from head to grip."
        : questId === 'quest_pick_and_spark' && hasCh2FieldTool(player, 'torin_prospector_pick')
          ? "And since you're already swinging that Prospector Pick like a natural, {playerName}, ready to earn your Quarry Guild charter and unlock Iron, Mithril, and Starlight picks? Help me outfit a fresh heavy bronze head and hide-bound grip!"
          : undefined;
  const opener = fieldToolOverride ?? QUEST_CONTINUATION_OPENERS[key];
  const continuationConversation = opener
    ? applyOpenerOverride(baseBeats, opener, player)
    : stripColdGreetingFromBeats(baseBeats);

  const rawTopics = QUEST_TOPIC_CONTINUATIONS[key];
  let topicContinuations: Record<string, DialogueBeat[]> | undefined;
  if (rawTopics) {
    topicContinuations = {};
    for (const [topic, topicOpener] of Object.entries(rawTopics)) {
      topicContinuations[topic] = applyOpenerOverride(baseBeats, fieldToolOverride ?? topicOpener, player);
    }
  }
  return { continuationConversation, topicContinuations };
}

export function getQuestStageContinuation(
  player: DialoguePlayerContext,
  questId: string,
  stageId: string,
  baseBeats: DialogueBeat[]
): {
  continuationConversation: DialogueBeat[];
  topicContinuations?: Record<string, DialogueBeat[]>;
} {
  const key = `stage:${questId}:${stageId}`;
  const opener = QUEST_CONTINUATION_OPENERS[key];
  const continuationConversation = opener
    ? applyOpenerOverride(baseBeats, opener, player)
    : stripColdGreetingFromBeats(baseBeats);

  const rawTopics = QUEST_TOPIC_CONTINUATIONS[key];
  let topicContinuations: Record<string, DialogueBeat[]> | undefined;
  if (rawTopics) {
    topicContinuations = {};
    for (const [topic, topicOpener] of Object.entries(rawTopics)) {
      topicContinuations[topic] = applyOpenerOverride(baseBeats, topicOpener, player);
    }
  }
  return { continuationConversation, topicContinuations };
}

/**
 * Guarantees EVERY quest in Lutik has a rich two-sided conversation when accepting it—
 * uses handcrafted scripts when present, and automatically synthesizes an engaging
 * hero-and-NPC exchange from the quest's own briefing & first objective otherwise.
 */
export function buildQuestAcceptConversation(
  player: DialoguePlayerContext,
  quest: {
    id: string;
    name: string;
    acceptDialogue: { greeting: string; acceptedReply: string };
    stages: Array<{ objectiveLabel: string }>;
  }
): DialogueBeat[] {
  const handcrafted = getQuestAcceptConversation(player, quest.id);
  if (handcrafted && handcrafted.length > 0) return handcrafted;

  const firstObjective = quest.stages[0]?.objectiveLabel;
  const detailedReaction = firstObjective
    ? `Here's the short of it, {playerName}: start with ${firstObjective.charAt(0).toLowerCase()}${firstObjective.slice(1)}.`
    : `Fair question, {playerName}—take it one step at a time and check back in once you've made progress.`;

  return hydrateDialogueBeats(
    [
      {
        speaker: 'npc',
        mood: 'greet',
        text: quest.acceptDialogue.greeting,
        replies: [
          {
            id: `auto_acc_go_${quest.id}`,
            label: "Count me in—I'll handle it!",
            playerLine: "Count me in—I'll get right on it!",
            npcReaction: quest.acceptDialogue.acceptedReply
          },
          {
            id: `auto_acc_info_${quest.id}`,
            label: 'Walk me through what you need first.',
            playerLine: "I'm listening—what exactly do you need a {classTitle} to take care of first?",
            npcReaction: detailedReaction,
            npcFollowUp: `Once you've got that handled, come straight back here and we'll take care of the rest.`
          }
        ]
      }
    ],
    player
  );
}

/**
 * Guarantees EVERY quest handoff / delivery / completion stage plays a two-sided
 * conversation where your hero speaks aloud and the NPC reacts (plus a closing
 * hero reply on quest completion!).
 */
export function buildQuestStageConversation(
  player: DialoguePlayerContext,
  quest: { id: string; name: string },
  stage: {
    id: string;
    objectiveLabel: string;
    objective: { kind: string; buttonLabel?: string; npcReply?: string; count?: number };
  },
  isFinalStage: boolean
): DialogueBeat[] {
  const handcrafted = getQuestStageConversation(player, quest.id, stage.id);
  if (handcrafted && handcrafted.length > 0) return handcrafted;

  const cleanAction = (stage.objective.buttonLabel || stage.objectiveLabel)
    .replace(/^\[[^\]]+\]\s*/, '')
    .trim();
  const heroLine =
    stage.objective.kind === 'deliver_item'
      ? "I brought everything you asked for—ready to hand it over!"
      : isFinalStage
        ? "All taken care of—I'm back to report in!"
        : `Checking in—I'm here to ${cleanAction.charAt(0).toLowerCase()}${cleanAction.slice(1)}.`;

  const npcReply =
    stage.objective.npcReply ||
    (isFinalStage
      ? `Outstanding work, {playerName}! You've wrapped that up cleanly—take your hard-earned rewards!`
      : `Good timing, {playerName}! That keeps everything moving right along.`);

  const beats: DialogueBeat[] = [
    {
      speaker: 'player',
      mood: isFinalStage ? 'proud' : 'greet',
      text: heroLine
    },
    isFinalStage
      ? {
          speaker: 'npc',
          mood: 'proud',
          text: npcReply,
          replies: [
            {
              id: `auto_fin_glad_${quest.id}`,
              label: 'Happy to help!',
              playerLine: `Glad I could help out—always good working with you!`,
              npcReaction: `Safe travels out there, {playerName}! Stop by anytime you're looking for your next adventure.`
            },
            {
              id: `auto_fin_next_${quest.id}`,
              label: "On to the next challenge!",
              playerLine: `That was great practice—ready for whatever comes next!`,
              npcReaction: `Spoken like a true {classTitle}! Put those rewards to good use, {playerName}.`
            }
          ]
        }
      : {
          speaker: 'npc',
          mood: 'warm',
          text: npcReply
        }
  ];

  return hydrateDialogueBeats(beats, player);
}

/**
 * Two-sided mid-quest check-in conversation when talking to an NPC while still
 * working through an active quest (either the quest giver OR an ally whose part
 * you already finished on a multi-stage quest!). Always speaks cleanly in
 * second person—never reading the hero's first-person journal entry out loud!
 */
export function buildQuestProgressConversation(
  player: Pick<PlayerState, 'name' | 'classId'>,
  quest: { id: string; name: string },
  stage: { objectiveLabel: string; journalEntry: string },
  progressSuffix: string,
  mode: 'giver' | 'past_ally' = 'giver'
): DialogueBeat[] {
  const cleanObjective = stage.objectiveLabel.trim().replace(/[.!?]+$/, '');
  if (mode === 'past_ally') {
    return hydrateDialogueBeats(
      [
        {
          speaker: 'player',
          mood: 'greet',
          text: `Hey—checking in on "${quest.name}". Did I miss anything on your end?`
        },
        {
          speaker: 'npc',
          mood: 'warm',
          text: `We already wrapped up our part of "${quest.name}", {playerName}! Your next step is: ${cleanObjective}${progressSuffix}.`,
          replies: [
            {
              id: `prog_ally_gotit_${quest.id}`,
              label: "Good to know—I'll head there next!",
              playerLine: `Thanks for the nudge—I'll head straight for my next step!`,
              npcReaction: `Safe roads ahead, {playerName}! Keep your gear sharp and stop back by whenever you've got a spare moment.`
            }
          ]
        }
      ],
      player
    );
  }

  return hydrateDialogueBeats(
    [
      {
        speaker: 'player',
        mood: 'greet',
        text: `Hey—checking in on "${quest.name}". Remind me what I still need to do?`
      },
      {
        speaker: 'npc',
        mood: 'warm',
        text: `You're making good headway on "${quest.name}", {playerName}. Next up for you: ${cleanObjective}${progressSuffix}.`,
        replies: [
          {
            id: `prog_gotit_${quest.id}`,
            label: "Got it—I'm right on it!",
            playerLine: `Got it! I'll go knock that out and report right back.`,
            npcReaction: `Steady hands and sharp eyes out there, {playerName}. Take it one step at a time—you know where to find me if you need a hand.`
          }
        ]
      }
    ],
    player
  );
}

/**
 * Builds a standalone first-meeting conversation payload for utility/service NPCs
 * (Banker, Grand Exchange Clerk, Royal Stylist, Pet Keeper, Librarian, Slayer Master)
 * who don't currently have a quest dialogue open, so they still introduce themselves
 * on your first meeting and then open their service cleanly!
 */
export function buildServiceFirstMeetingDialogue(
  player: DialoguePlayerContext,
  npc: NpcState
): NpcDialoguePayload | null {
  const introBeats = getNpcFirstMeetingBeats(player, npc.id);
  if (!introBeats || introBeats.length === 0) return null;
  const chatBeats = getNpcCasualChatBeats(player, npc.id);
  return {
    npc,
    greeting: npc.dialogue,
    afterIntroGreeting: getNpcAfterIntroGreeting(player, npc.id),
    questBadge: 'First Meeting',
    introBeats,
    chatBeats,
    isFirstMeeting: true,
    autoOpenService: true,
    choices: [
      {
        id: 'open_service',
        label: `Continue to ${npc.name.split('(')[0].trim()}`,
        action: 'open_service',
        tone: 'primary'
      },
      {
        id: 'close',
        label: 'Farewell',
        action: 'close',
        tone: 'secondary'
      }
    ]
  };
}

const TUTORIAL_QUEST_OFFER_LABELS: Record<string, string> = {
  quest_tut_01_awakening: 'Speak with Elder Lyra',
  quest_tut_02_training_yard: 'Begin Combat Training',
  quest_tut_03_grove_survival: 'Help Old Reed at the pier',
  quest_tut_04_copper_and_anvil: 'Help Taggart at the copper seam',
  quest_tut_05_herbs_and_runes: 'Help Talia at the northern ruins',
  quest_tut_06_harbor_trial: 'Ask Voss about the Harbor Trial'
};

/**
 * Returns a natural, non-spoiler prompt label for starting a quest conversation.
 * Prevents first-meeting and menu buttons from saying "Accept: ..." or referencing
 * secret plot details before the NPC has actually pitched the quest!
 */
export function getQuestOfferPromptLabel(
  quest: { id: string; name: string; isTutorialQuest?: boolean; acceptDialogue: { acceptLabel: string } },
  _isFirstMeeting = false
): string {
  if (quest.isTutorialQuest) {
    return TUTORIAL_QUEST_OFFER_LABELS[quest.id] ?? quest.acceptDialogue.acceptLabel;
  }
  return `Ask about: ${quest.name}`;
}

function getNpcSpokenName(npc: { id: string; name: string }): string {
  const base = npc.name
    .split('(')[0]
    .split(/\s+the\s+/i)[0]
    .trim();
  if (/^(Sister|Brother|Elder|Archmage|Captain|Harbormaster|Old)\s+/i.test(base)) {
    return base;
  }
  const stripped = base
    .replace(
      /^(Vaultkeeper|Clerk|Sir|Dame|Lady|Lord|Huntmaster|Slayer\s+Master|Master|Keeper|Stylist|Librarian|Archivist|Angler|Woodsman|Forester|Miner|Quartermaster|Blacksmith|Apprentice|Mystic|Dockhand|Prospector|Shopkeeper|Baker|Miller|Scout|Ranger|Warden|Herbalist|Nomad\s+Sage|Frostwarden)\s+/i,
      ''
    )
    .trim();
  return stripped || base || npc.name;
}

const QUEST_FIRST_MEETING_BRIDGE_BODY: Record<string, string> = {
  // Skill unlock quests (natural for a traveler visiting a guild master/trainer)
  quest_herbalist_mortar: 'I heard you teach Herblore here—could you show me how to brew my first elixir?',
  quest_runic_attunement: "I heard you're sending seasoned fighters to learn Enchanting—how do I get started?",
  quest_unlock_crafting: 'I spotted your Jeweler & Crafting Bench—could you teach me how Crafting works?',
  quest_unlock_wayfaring: 'I heard you train scouts in Wayfaring—how do I earn my stride?',
  quest_unlock_farming: "I've heard Valenhold has Homestead Garden plots—could you teach me Farming?",
  quest_unlock_ranching: "Now that I've reached Level 20+, I'd love to unlock the Homestead Ranch Pastures—could you teach me Ranching?",
  quest_unlock_slayer: "I've reached Level 20+ on the frontier and want to join the Slayer Guild—how do I earn my writ for Vex?",
  // Starfall tutorial quests (the mentor's intro already frames the immediate situation)
  quest_tut_01_awakening: 'I barely made it ashore from that wreck—what should we do first?',
  quest_tut_02_training_yard: "I'm ready to shake off the salt and get my footing—where do we start?",
  quest_tut_03_grove_survival: "I'd be happy to lend a hand at the pier—what do you need me to catch?",
  quest_tut_04_copper_and_anvil: 'Sounds like you could use an extra pickaxe on that copper seam—count me in.',
  quest_tut_05_herbs_and_runes: "Sounds like the northern ward-stones need help right away—what's the plan?",
  quest_tut_06_harbor_trial: "I'm eager to sail for Valenhold—what do I need to handle for the Harbor Trial?",
  // Job trials & town tour
  quest_first_job_trial: "I'm here to ask about my 1st Job Trial—am I ready to prove myself?",
  quest_second_job_trial: "I've trained across the realm and I'm ready to hear about the 2nd Job Trial.",
  quest_valenhold_grand_tour: "I'm still getting my bearings in town—got a moment to point out the local landmarks?",
  // Gathering guild quests
  quest_line_and_lure: "I'm hoping to get a proper fishing pole—need a hand around the pier?",
  quest_woodsmans_edge: "I'm looking to earn a true Timber Guild hatchet—anything I can help you with?",
  quest_pick_and_spark: "I'm hoping to outfit a real quarry pickaxe—need an extra pair of hands up here?"
};

/**
 * Builds a natural hero line spoken when the player picks a quest offer straight off an NPC's
 * first-meeting introduction—always introducing `{playerName}` if the NPC didn't already know it,
 * and never spoiling plot details the NPC hasn't shared yet.
 */
export function buildQuestFirstMeetingBridgeLine(
  player: DialoguePlayerContext,
  quest: { id: string; name: string; isTutorialQuest?: boolean },
  npc: { id: string; name: string },
  introText: string
): string {
  const npcAddr = getNpcSpokenName(npc);
  const npcKnowsName = Boolean(player.name && introText.includes(player.name));
  const greeting = npcKnowsName
    ? `Good to meet you, ${npcAddr}!`
    : `Nice to meet you, ${npcAddr}—I'm {playerName}.`;
  const body =
    QUEST_FIRST_MEETING_BRIDGE_BODY[quest.id] ??
    'Looked like you had something on your mind—is there anything I can help you with?';
  return formatText(`${greeting} ${body}`, player);
}

/**
 * Builds a concise hero bridge line when chaining a first-meeting intro directly into a ready
 * quest stage whose script begins with the NPC speaking (so the hero still greets/introduces
 * themselves before the NPC responds by name).
 */
export function buildStageFirstMeetingBridgeLine(
  player: DialoguePlayerContext,
  quest: { id: string; name: string },
  npc: { id: string; name: string },
  introText: string
): string {
  const npcAddr = getNpcSpokenName(npc);
  const npcKnowsName = Boolean(player.name && introText.includes(player.name));
  const greeting = npcKnowsName
    ? `Good to meet you, ${npcAddr}!`
    : `Nice to meet you, ${npcAddr}—I'm {playerName}.`;
  return formatText(`${greeting} I actually came by about "${quest.name}".`, player);
}

