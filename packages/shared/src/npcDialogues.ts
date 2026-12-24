import type { DialogueBeat, DialogueReplyOption, NpcDialoguePayload, NpcState, PlayerState } from './types.js';

export interface NpcCharacterScript {
  /** Personal introduction played the very first time the hero meets this NPC */
  firstMeeting: DialogueBeat[];
  /** Casual town-lore / character conversation available anytime via "Chat" */
  casualChat: DialogueBeat[];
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
 * Handcrafted first-meeting introductions & casual lore chats for Valenhold Haven
 * and the surrounding Heartland skilling mentors. Every NPC introduces themselves
 * and invites a real back-and-forth reply from the player's hero!
 */
export const NPC_CHARACTER_SCRIPTS: Record<string, NpcCharacterScript> = {
  npc_merchant: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Hold on—salt on your boots and Starfall sand on your cloak! You must be {playerName}. Welcome to Valenhold Haven! I'm Bram, Quartermaster of Market Square.",
        replies: [
          {
            id: 'bram_intro_eager',
            label: "Good to meet you, Bram. What's happening in town?",
            playerLine: "Good to meet you, Bram! Just got off the Starfall ferry—what's going on around Valenhold?",
            npcReaction: "Hah, eager already—I like that! Valenhold's peaceful inside the walls, but Emerald Slimes and wild boars have been creeping closer to the East Gate all week.",
            npcFollowUp: "Stop by my stall whenever you need potions, scrolls, or tools—and whenever you're ready for honest work, I've always got contracts."
          },
          {
            id: 'bram_intro_gear',
            label: "I'm looking for work—and better gear.",
            playerLine: "Name's {playerName}. I'm looking for real work—and something stronger than starter gear.",
            npcReaction: "Straight to business! A {classTitle} after my own heart. You'll earn gold fast out in Whispering Meadows, and Orin's Forge is right up the square.",
            npcFollowUp: "I stock potions, gathering tools, and upgrade scrolls right here. Come talk to me when you want your first contract!"
          },
          {
            id: 'bram_intro_look',
            label: 'Just getting my bearings around Valenhold.',
            playerLine: "Just taking a look around town first. Valenhold's a lot bigger than Starfall Isle!",
            npcReaction: "Wait 'til you see the roads beyond the gates—Briarwood, Ironpeak Quarry, even the Dunes past the ruins. Take your time and meet the folks here.",
            npcFollowUp: "Whenever you need supplies or a contract to get started, you know where to find me, {playerName}."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Business is booming, {playerName}, though my caravan runners swear the goblins in Briarwood are getting bolder every sunset.",
        replies: [
          {
            id: 'bram_chat_tip',
            label: 'Any tips for making gold early?',
            playerLine: "Got any merchant's advice for making gold fast around the Heartland?",
            npcReaction: "Don't sleep on gathering! Fish from Mirrorlake, timber from Whisperwood, and spare gear sets fetch a pretty penny on Aurelia's Grand Exchange."
          },
          {
            id: 'bram_chat_gear',
            label: 'Where do the best early gear sets drop?',
            playerLine: "Where should I hunt if I want to build a real gear set?",
            npcReaction: "Even Emerald Slimes and Wild Boars drop their own themed sets now—and Orin can forge Bronze Bulwark or Runewoven gear if you bring bars and essence!"
          }
        ]
      }
    ]
  },

  npc_healer: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Peace be with you, traveler. You've got the bright eyes of a newcomer from Starfall Isle! I'm Sister Elara—I tend the Sanctuary Fountain here in Valenhold.",
        replies: [
          {
            id: 'elara_intro_warm',
            label: "Nice to meet you, Sister Elara. I'm {playerName}.",
            playerLine: "Nice to meet you, Sister Elara! I'm {playerName}. The fountain feels calming already.",
            npcReaction: "Welcome home to Valenhold, {playerName}. Whenever the wilds leave you bruised or short on mana, step up to me—my blessing is always free.",
            npcFollowUp: "I also brew healing salves from Meadow ingredients and know all the town's craft masters if you ever need guidance."
          },
          {
            id: 'elara_intro_danger',
            label: 'Are the roads outside town dangerous?',
            playerLine: "Are the wilds outside Valenhold rough? I'd rather know what I'm walking into.",
            npcReaction: "Whispering Meadows is gentle enough for a fresh {classTitle}, so long as you watch out for charging Wild Boars. Briarwood beyond it bites much harder!",
            npcFollowUp: "Never hesitate to retreat to my fountain if you're low—a living adventurer fights another day."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "You look stronger than when you first arrived, {playerName}. Remember to eat hearty cooked dishes before tough bosses—good food keeps a hero standing!",
        replies: [
          {
            id: 'elara_chat_thanks',
            label: 'Thanks for keeping everyone patched up.',
            playerLine: "Thanks for watching over everyone in Valenhold, Sister Elara.",
            npcReaction: "It's my joy, {playerName}. A strong town looks after its own—come back anytime your spirit or health runs thin."
          },
          {
            id: 'elara_chat_story',
            label: "What's been troubling the Sanctuary lately?",
            playerLine: "Have you noticed anything strange around the Heartland lately?",
            npcReaction: "The slimes near the East Gate have grown strangely restless, and travelers whisper of cold lantern-light deep inside the Moonlit Crypt."
          }
        ]
      }
    ]
  },

  npc_blacksmith: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "BWAHAHA! Careful where you step, rookie—sparks fly hot in my forge! Name's Orin, Forgemaster of Valenhold. And you are...?",
        replies: [
          {
            id: 'orin_intro_proud',
            label: "I'm {playerName}. Ready to forge real gear!",
            playerLine: "I'm {playerName}! Teach me how to smelt and forge something worth carrying.",
            npcReaction: "NOW you're speaking my language! Bring copper, iron, or mithril from the Quarry—I'll show you how to smelt bars, hammer full armor sets, and temper blades to +10!",
            npcFollowUp: "Mark my words, {playerName}: a hard-forged Masterwork set punches far above ordinary monster scraps."
          },
          {
            id: 'orin_intro_upgrade',
            label: 'Can you upgrade the gear I already have?',
            playerLine: "I'm {playerName}. Can you make the weapons and armor I find stronger?",
            npcReaction: "Can I?! Hand me Starlight Stones and I'll temper any blade or cuirass right here on the anvil—just bring Safe Charms once you push past +5!",
            npcFollowUp: "Whenever you're ready to smith or temper, my anvil is always warm."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Nothing sings like a clean hammer strike on hot bronze, eh {playerName}? Keep mining—the deeper ores in Ironpeak hold true power.",
        replies: [
          {
            id: 'orin_chat_masterwork',
            label: 'Tell me about Masterwork crafting.',
            playerLine: "What makes a Masterwork set stronger than normal drops?",
            npcReaction: "When you blend rare alloys like Mithril, Starlight, and Magma bars—or infuse Boss Cores later on—the steel holds magic normal gear can't dream of!"
          },
          {
            id: 'orin_chat_keep',
            label: "I'll bring you plenty of ore soon.",
            playerLine: "I'll head to Ironpeak Quarry and haul back a full pack of ore.",
            npcReaction: "That's the spirit! Watch your back around the deep veins, and don't forget your pickaxe!"
          }
        ]
      }
    ]
  },

  npc_banker: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Ah—a fresh ledger entry! Good day, {playerName}. I am Vaultkeeper Cedric, custodian of the Valenhold Royal Vaults.",
        replies: [
          {
            id: 'cedric_intro_store',
            label: 'Glad to meet you, Cedric. My bag fills up fast!',
            playerLine: "Good to meet you, Cedric! I've been wondering where to stash extra loot and materials.",
            npcReaction: "Say no more—that is precisely what our reinforced vaults are for! Every ore, log, fish, and spare gear piece stays safe under triple lock here."
          },
          {
            id: 'cedric_intro_safe',
            label: 'Is this vault really monster-proof?',
            playerLine: "Can I trust my best rare drops in here?",
            npcReaction: "Not a single goblin, dragon, or clumsy adventurer has lost a copper coin on my watch, {playerName}. Let me open your vault right away."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Everything accounted for down to the last Starlight Stone, {playerName}. Use 'Deposit Resources' whenever you return from a long skilling run!",
        replies: [
          {
            id: 'cedric_chat_ok',
            label: 'Thanks, Cedric. Always organized.',
            playerLine: "You run the tidiest vault in the realm, Cedric.",
            npcReaction: "Order is the foundation of wealth, my friend!"
          }
        ]
      }
    ]
  },

  npc_exchange: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Welcome to the Grand Exchange, {playerName}! I'm Clerk Aurelia—if an adventurer loots it, catches it, or forges it, you can trade it right here.",
        replies: [
          {
            id: 'aurelia_intro_trade',
            label: 'Awesome—how does player trading work?',
            playerLine: "Nice to meet you, Aurelia! So I can buy and sell gear with other players here?",
            npcReaction: "Exactly! List spare set pieces or crafted materials for gold, or post a Buy Order and let sellers fill it while you're out adventuring."
          },
          {
            id: 'aurelia_intro_rich',
            label: "I'm going to make a fortune here.",
            playerLine: "Sounds like my kind of place—I'm planning to become the richest {classTitle} in Lutik.",
            npcReaction: "Hah! I love the ambition, {playerName}. Keep an eye on rare gear sets and cooked boss food—those always move fast!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Prices are lively today, {playerName}! Crafters are snapping up ores and herbs while dungeon delvers are hunting set pieces.",
        replies: [
          {
            id: 'aurelia_chat_browse',
            label: "I'll check the listings!",
            playerLine: "Let's see what treasures are on the board today.",
            npcReaction: "May every bid land in your favor!"
          }
        ]
      }
    ]
  },

  npc_pq: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Easy there, {playerName}—feel that chill rolling off the archway? I'm Lyra the Gatekeeper. I watch the portals into the realm's Party Quests and dungeons.",
        replies: [
          {
            id: 'lyra_intro_pq',
            label: 'What happens inside Party Quests?',
            playerLine: "Nice to meet you, Lyra! What kind of challenges wait behind that gate?",
            npcReaction: "Timed multi-stage dungeon runs—like the Moonlit Crypt—built for solo heroes or parties! Clear them for PQ Tokens, rare Crypt Warden gear, and huge XP.",
            npcFollowUp: "Train up in the Heartland first, then come see me when you're ready to lead an expedition."
          },
          {
            id: 'lyra_intro_ready',
            label: "Sounds exciting—I want to clear them all!",
            playerLine: "Dungeons and boss loot? Count me in, Lyra!",
            npcReaction: "That's the spark I look for in a {classTitle}! Keep sharpening your skills and gear—the Crypt Warden won't go down easy.",
            npcFollowUp: "Whenever you're ready to queue up or spend PQ Tokens, talk to me."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "The seals on the Moonlit Crypt hum louder every night, {playerName}. Bring friends—or plenty of potions—before stepping through!",
        replies: [
          {
            id: 'lyra_chat_tokens',
            label: 'What can I spend PQ Tokens on?',
            playerLine: "What kind of rewards do you trade for PQ Tokens?",
            npcReaction: "Epic PQ gear with ★ Legendary Aspects, Frostguard and Caldera set pieces, and masterwork upgrade scrolls!"
          }
        ]
      }
    ]
  },

  npc_slayer: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Hmph. Another fresh {classTitle} wandering north of the square? I'm Vex—Valenhold's Slayer Master. I turn rookies into monster hunters.",
        replies: [
          {
            id: 'vex_intro_hunt',
            label: 'Give me monsters to hunt, Vex.',
            playerLine: "I'm {playerName}. Point me at the toughest monsters around and I'll handle them.",
            npcReaction: "Bold words! Take my Slayer assignments and every kill earns Slayer XP, bonus drop luck, and Slayer Points for hunter perks."
          },
          {
            id: 'vex_intro_cautious',
            label: 'How tough are Slayer tasks?',
            playerLine: "I'm {playerName}. Do your tasks match my level?",
            npcReaction: "I don't send greenhorns straight into a dragon's jaws—not usually, anyway. Your contracts scale up with your level and combat grit."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warn',
        text: "Keep your Slayer streak alive, {playerName}. Every fifth and tenth contract pays out hefty bonus Slayer Points.",
        replies: [
          {
            id: 'vex_chat_nod',
            label: "I won't break the streak.",
            playerLine: "Count on it, Vex—I'm keeping that streak rolling.",
            npcReaction: "Good. Now go spill some slime and goblin ink."
          }
        ]
      }
    ]
  },

  npc_stylist: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Oh, darling—look at that travel-worn hair! Welcome to Valenhold, {playerName}! I'm Mira, the Royal Stylist. Heroes deserve to look legendary while saving the realm!",
        replies: [
          {
            id: 'mira_intro_style',
            label: 'Can you change my hair and cloak colors?',
            playerLine: "Ha, fair point! Nice to meet you, Mira—what styles do you offer?",
            npcReaction: "Hairstyles, colors, cloak dyes, even custom floating damage skins! Come visit me anytime you want a fresh look."
          },
          {
            id: 'mira_intro_laugh',
            label: "Hey, muddy boots show I've been busy!",
            playerLine: "Hey now, these boots carried me all the way from Starfall Isle!",
            npcReaction: "And we'll polish you right up into a proper Valenhold legend, {playerName}. Let me show you my mirror!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Looking sharp today, {playerName}! A matching cloak dye can really tie a whole gear set together.",
        replies: [
          {
            id: 'mira_chat_ok',
            label: 'Thanks, Mira!',
            playerLine: "You've got the best eye in town, Mira.",
            npcReaction: "Flattery gets you free styling tips, darling!"
          }
        ]
      }
    ]
  },

  npc_pet_keeper: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Shh—careful, the pups love sniffing new boots! Hello {playerName}, I'm Keeper Willow. I care for Valenhold's loyal pets and riding mounts!",
        replies: [
          {
            id: 'willow_intro_pets',
            label: 'Pets can actually travel with me?',
            playerLine: "Nice to meet you, Willow! Do pets and mounts help out on adventures?",
            npcReaction: "Oh yes! Pets follow beside you, scoop up ground loot automatically, and even feed you potions in a pinch—and mounts carry you swiftly across every road!"
          },
          {
            id: 'willow_intro_mounts',
            label: "I'd love a fast mount someday!",
            playerLine: "The world feels huge already—I'm definitely saving up for a mount!",
            npcReaction: "Nothing beats riding across the Heartland wind with a loyal companion at your heels. Take a peek at who's waiting to meet you!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Every creature in my sanctuary senses a kind heart, {playerName}. Treat your companions well and they'll never leave your side.",
        replies: [
          {
            id: 'willow_chat_ok',
            label: 'I will take good care of them.',
            playerLine: "They're in good hands, Willow.",
            npcReaction: "I knew it the moment you walked through the door!"
          }
        ]
      }
    ]
  },

  npc_librarian: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "Aha! Mind the inkwells—welcome to the Grand Library, {playerName}! I'm Archivist Aldous, keeper of the Realm Bestiary, Drop Tables, and Collection Log.",
        replies: [
          {
            id: 'aldous_intro_lore',
            label: 'Can I look up monster drops here?',
            playerLine: "Nice to meet you, Aldous! So your archives track every monster and rare drop?",
            npcReaction: "Every slime, wolf, boss, and gear set across Lutik! Defeating monsters fills in your Bestiary and unlocks bonus Drop Luck milestones."
          },
          {
            id: 'aldous_intro_collect',
            label: 'I want to fill out the whole Collection Log!',
            playerLine: "A collector's paradise—I'm going to hunt down every rare drop in the book!",
            npcReaction: "Splendid! A true scholar of steel and treasure. Let me lay open the archives for you!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "Have you inspected the new gear sets across the Heartland, {playerName}? Even humble slimes and boars hide clever set bonuses in the margins!",
        replies: [
          {
            id: 'aldous_chat_ok',
            label: "I'll keep filling out the Bestiary!",
            playerLine: "I'll bring back plenty of field research, Aldous.",
            npcReaction: "Wonderful! Knowledge sharpens a blade better than any whetstone."
          }
        ]
      }
    ]
  },

  npc_instructor_knight: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Stand tall, {playerName}! I am Sir Gareth, Commander of the Valenhold Knight's Fortress. Every sworn Paladin and Berserker earns their steel under this roof.",
        replies: [
          {
            id: 'gareth_intro_knight',
            label: 'When can I advance to 1st Job?',
            playerLine: "Honored to meet you, Sir Gareth! How do I earn my real Knight advancement?",
            npcReaction: "Reach Level 10 and prove your resolve in my trial! Once sworn, you'll wield true swords and shields—and at Level 30, choose between Paladin or Berserker."
          },
          {
            id: 'gareth_intro_honor',
            label: "I'll train hard and make Valenhold proud.",
            playerLine: "I won't let Valenhold down, Commander.",
            npcReaction: "That is the heart of a true guardian, {playerName}. Return whenever you are ready to train!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "A sturdy shield buys you time; a well-timed strike ends the fight. Never neglect Defense training, {playerName}.",
        replies: [
          {
            id: 'gareth_chat_ok',
            label: 'Wise words, Sir Gareth.',
            playerLine: "I'll keep my guard up out there, Commander.",
            npcReaction: "Steel and discipline, {playerName}!"
          }
        ]
      }
    ]
  },

  npc_instructor_wizard: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "Step lightly around the summoning chalk, {playerName}! I'm Archmage Selene of the Arcane Tower. I guide promising casters from spark-wands to true elemental mastery.",
        replies: [
          {
            id: 'selene_intro_magic',
            label: 'What magic paths can I master?',
            playerLine: "Nice to meet you, Archmage Selene! What branches of magic do you teach?",
            npcReaction: "At Level 10 you'll unlock true staves and spells—and at Level 30 you can specialize as a blazing Pyromancer or a battlefield-freezing Cryomancer!"
          },
          {
            id: 'selene_intro_power',
            label: 'I want to cast massive AoE spells!',
            playerLine: "I'm ready to light up the whole battlefield with arcane fire and frost!",
            npcReaction: "Hah—careful not to singe the library tapestries! Pair Runewoven or Emberglass gear with your spells and you'll watch your blasts grow huge."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'curious',
        text: "Mana flows smoothest when you weave Runecrafting into your routine, {playerName}. A prepared mind casts twice as fast!",
        replies: [
          {
            id: 'selene_chat_ok',
            label: "I'll study the runes closely.",
            playerLine: "Good tip, Archmage—I'll visit the Runic Altar soon.",
            npcReaction: "May the stars illuminate your casting!"
          }
        ]
      }
    ]
  },

  npc_instructor_ranger: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Quiet footsteps—not bad for someone fresh off the boat! I'm Huntmaster Cael of the Archery Tower. If you aim to master bow and wildcraft, you've found the right place.",
        replies: [
          {
            id: 'cael_intro_bow',
            label: 'Tell me about the Bowman path!',
            playerLine: "Good to meet you, Huntmaster Cael! What unlocks as I level up?",
            npcReaction: "Hit Level 10 and trade that slingshot for a real warbow! At Level 30, choose between a long-range Sniper or a trap-weaving Warden."
          },
          {
            id: 'cael_intro_aim',
            label: 'I love kiting monsters at range.',
            playerLine: "Nothing beats staying nimble and landing crits before they even reach me!",
            npcReaction: "Spoken like a born hunter, {playerName}. Keep an eye out for Briarstalker and Timberwolf gear—speed and crit are your best friends."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Watch the wind and watch your footing, {playerName}. A good dodge movement skill saves more lives than heavy plate ever will.",
        replies: [
          {
            id: 'cael_chat_ok',
            label: 'Always stay moving.',
            playerLine: "Noted, Huntmaster—light on my feet!",
            npcReaction: "Happy hunting out in the thicket."
          }
        ]
      }
    ]
  },

  npc_angler: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Whoa there—don't spook the perch! Hah, just teasing, {playerName}! I'm Old Barnaby. That weathered cabin behind me is my boathouse, and these four piers are my whole kingdom.",
        replies: [
          {
            id: 'barnaby_intro_fish',
            label: 'The lake looks packed with fish!',
            playerLine: "Nice to meet you, Barnaby! I can actually see schools darting right beneath the pier!",
            npcReaction: "Aye, Mirrorlake's been good to Valenhold for forty winters—though the deep shoals have been acting jumpy since last night's chill.",
            npcFollowUp: "Step into my boathouse anytime to say hello to young Finn, or come ask me about proper tackle when you're ready to cast!"
          },
          {
            id: 'barnaby_intro_cook',
            label: 'Do folks cook what they catch right here?',
            playerLine: "Good to meet you, Barnaby! Smells like woodsmoke down the bank—is there a lakeside kitchen?",
            npcReaction: "You bet! Field Kitchen's just down the stone terrace south of the pier. Nothing steadies a {classTitle}'s nerve like fresh grilled perch over hot oak coals."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "You hear that low splash out by the western reeds, {playerName}? Either a trophy bass is hunting, or the deep current's shifting again.",
        replies: [
          {
            id: 'barnaby_chat_ok',
            label: 'How are you and Finn holding up out here?',
            playerLine: "How's the boathouse holding up? Finn keeping those nets mended?",
            npcReaction: "Best dockhand I ever had—even if he insists on bottling every odd pebble and cold silt-clump that washes ashore. Tight lines, {playerName}!"
          },
          {
            id: 'barnaby_chat_spots',
            label: 'Where do the rarer fish bite?',
            playerLine: "Which pier should I try once my fishing arm gets stronger?",
            npcReaction: "Shallow perch hug this East Pier, fly trout love the North Cove eddy, and the deep western dropoff is spear-and-harpoon water. Upgrade your kit with me whenever you're ready!"
          }
        ]
      }
    ]
  },

  npc_finn_boathouse: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Oh—hey! Watch the wet plank by the skiff slip! I'm Finn—I mend Old Barnaby's nets, wax the spare rods, and keep the stove burning in here.",
        replies: [
          {
            id: 'finn_intro_cabin',
            label: "Cozy setup you've got inside this boathouse!",
            playerLine: "Nice to meet you, Finn! I'm {playerName}. Love the smell of cedar and pine pitch in here.",
            npcReaction: "Hah, thanks! Barnaby built this place before Valenhold's south gate even had stone arches. Come warm up by the stove anytime the lake wind bites!"
          },
          {
            id: 'finn_intro_silt',
            label: "What's that pale glowing jar on your workbench?",
            playerLine: "Hey Finn—what's that frosty jar sitting over on your workbench?",
            npcReaction: "Wild, right? Scraped that cold silver silt off the west cove nets this morning. Set it right beside the hearth an hour ago and it STILL feels like winter ice!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Hey {playerName}! Still keeping that Driftwood Rod dry? I've been watching the skiff slip water—ripples keep rolling in from the northern creek even when there's zero wind.",
        replies: [
          {
            id: 'finn_chat_pier',
            label: 'Any luck figuring out the cold silt?',
            playerLine: "Have you figured out what that freezing ash-silt actually is?",
            npcReaction: "Not yet—Sister Elara asked me to keep a sealed sample for her. Whatever's pulsing beneath the valley, I'm glad a {classTitle} like you is tracking it down!"
          },
          {
            id: 'finn_chat_thanks',
            label: 'Thanks again for waxing that rod for me.',
            playerLine: "That Driftwood Rod casts smooth as silk, Finn. Thanks for setting it up!",
            npcReaction: "Anytime! Tell Barnaby I've got fresh cedar floats drying whenever you're ready for bigger fish out on the deep piers."
          }
        ]
      }
    ]
  },

  npc_woodsman: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Timber! Heh—good reflexes, {playerName}. I'm Forester Rowan. I tend Whisperwood Grove and teach newcomers how to read good wood.",
        replies: [
          {
            id: 'rowan_intro_wood',
            label: 'What can I craft with logs?',
            playerLine: "Nice to meet you, Rowan! What are oak and birch logs best used for?",
            npcReaction: "Sturdy bows, quivers, spellstaves, Runewoven gear, and warm cooking fires! Bring a sharp hatchet and these groves will keep you geared for eras."
          },
          {
            id: 'rowan_intro_grove',
            label: 'Whisperwood feels peaceful out here.',
            playerLine: "It's gorgeous out here among the oaks and birches, Rowan.",
            npcReaction: "Peaceful near the camp—just watch the deep edge near Briarwood Thicket, where the spiders and wolves prowl!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Higher-level trees like Willow and Elderwood take sharper axes, {playerName}, but the bows and staves they make are unmatched.",
        replies: [
          {
            id: 'rowan_chat_ok',
            label: "I'll keep chopping!",
            playerLine: "Time to swing the hatchet, Rowan!",
            npcReaction: "Swing true and respect the forest!"
          }
        ]
      }
    ]
  },

  npc_miner: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Hear that ring of stone? Welcome to Ironpeak Quarry, {playerName}! I'm Master Miner Torin. Every great weapon in Valenhold starts right here in the rock.",
        replies: [
          {
            id: 'torin_intro_mine',
            label: 'Can I smelt ore right here in the quarry?',
            playerLine: "Good to meet you, Torin! I noticed a big Blast Smelter right over there.",
            npcReaction: "Sharp eyes! Mine Copper, Iron, or Mithril seams, melt 'em into bars at the Blast Smelter, then forge full armor sets on the Quarry Anvil or back at Orin's!"
          },
          {
            id: 'torin_intro_pick',
            label: 'What ore should I start mining?',
            playerLine: "Where should a rookie miner swing their pickaxe first?",
            npcReaction: "Start on the Copper seams right near the entrance! Once your Mining climbs, Iron and Mithril veins open up—and that's where the real forge sets begin."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Don't rush the swing, {playerName}—every vein yields differently, and sometimes a lucky strike cracks out pure Starlight!",
        replies: [
          {
            id: 'torin_chat_ok',
            label: 'Back to the veins!',
            playerLine: "Appreciate the wisdom, Torin—time to mine!",
            npcReaction: "Strike deep and stay steady!"
          }
        ]
      }
    ]
  },

  npc_zahra: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Shade and cool water to you, {playerName}! Few outlanders cross the Sunscorched Dunes without losing their bearings. I am Nomad Sage Zahra, keeper of the Desert Waystone.",
        replies: [
          {
            id: 'zahra_intro_explore',
            label: "Good to meet you, Zahra! What's out in these dunes?",
            playerLine: "Glad to find a friendly camp out here, Zahra! What dangers should I watch for in the Dunes?",
            npcReaction: "Dune Scorpions ambush from beneath the warm sand, and Sand Djinns whip up blinding cyclones in Mirage Canyon to the south.",
            npcFollowUp: "Bring Cleanse Draughts for scorpion venom, and speak with me whenever you want work—the desert rewards bold travelers."
          },
          {
            id: 'zahra_intro_frost',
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
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Ha! You actually made it up Frostpeak Summit without freezing solid, {playerName}! I'm Frostwarden Eirik—I hold the ridge watch above Glacier Pass.",
        replies: [
          {
            id: 'eirik_intro_cold',
            label: "It's freezing up here—what are we up against?",
            playerLine: "Good to meet you, Eirik! This wind bites right through armor—what roams these peaks?",
            npcReaction: "Frost Yetis, armored Rime Knights, and ancient Glacier Wyrms! Keep moving so their frost chills don't lock your boots to the ice.",
            npcFollowUp: "Clear Glacier Ridge and bring me Permafrost Shards, and I'll outfit you in Frostguard steel strong enough to face the Obsidian Caldera!"
          },
          {
            id: 'eirik_intro_ready',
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
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Whoa there—don't mind the flour dust on my apron! I'm Tobias, keeper of the Old Mill Crossroads. Welcome to Whispering Meadows, {playerName}!",
        replies: [
          {
            id: 'tobias_intro_cellar',
            label: "Nice to meet you, Tobias! What's wrong with the mill?",
            playerLine: "Good to meet you, Tobias! You look like you've got your hands full out here.",
            npcReaction: "You bet I do! Cellar Gnawers chewed right through the floorboards beneath the Old Mill Cellar—and slimes keep creeping out of Slime Crack down by the southwest pond!",
            npcFollowUp: "If you've got a minute to duck down the cellar hatch behind me, I'll pay you well in coin and fresh provisions."
          },
          {
            id: 'tobias_intro_lairs',
            label: 'Are there hidden caves around the Meadows?',
            playerLine: "Are there hidden dens around Whispering Meadows worth exploring?",
            npcReaction: "Sure are! Aside from my Old Mill Cellar right here, there's a glowing rock fissure called Slime Crack down near the southwest pond—great quiet spot to practice fighting without boars interrupting!"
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
            npcReaction: "Check Slime Crack down southwest if you want slimes to yourself, cross the north trail to Sunbrook Crossing when you're stronger, or chop the wild birch and willow along the brook!"
          }
        ]
      }
    ]
  },

  npc_prospector_durn: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Heh—hear that echo from the north drift? Name's Durn, oldest prospector in Ironpeak Quarry! Good to see a sharp-eyed {classTitle} like you, {playerName}.",
        replies: [
          {
            id: 'durn_intro_shaft',
            label: "What's inside that mine shaft behind you?",
            playerLine: "Nice to meet you, Durn! What's hiding inside that timbered shaft?",
            npcReaction: "My old Collapsed Mine Pocket! Used to pull sweet copper and iron out of there until Cavern Swoopers and a big Quarry Moss Golem moved right in.",
            npcFollowUp: "Clear 'em out for me and I'll part with some Starlight Stones and a scroll from my lucky pack!"
          },
          {
            id: 'durn_intro_mining',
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
            npcReaction: "Thick stone hide shrugs off light pokes—burn it with fire or arcane bursts, and dodge back when it winds up its heavy slam!"
          }
        ]
      }
    ]
  },

  npc_scout_mara: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Easy, traveler—friend or raider? Hah, relax! I'm Scout Mara of the Valenhold River Watch. Glad to see {playerName} holding the Sunbrook bridge.",
        replies: [
          {
            id: 'mara_intro_goblins',
            label: "What's the trouble around Sunbrook Crossing?",
            playerLine: "Friend! I'm {playerName}. What are you keeping watch for out here?",
            npcReaction: "Goblin Looters! A sneaky band threw up a smoky Raider Hut on the east ridge and started picking off supply carts at sundown.",
            npcFollowUp: "If you're up for raiding their hideout, come grab my bounty—the valley needs every brave {classTitle} we've got!"
          },
          {
            id: 'mara_intro_valley',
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
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warn',
        text: "Keep your voice low and your eyes on the branches, {playerName}. I'm Ranger Kaelen—I patrol the Briarwood trail between Meadows and the Goblin Outpost.",
        replies: [
          {
            id: 'kaelen_intro_hollow',
            label: "What's lurking deeper in Briarwood?",
            playerLine: "Good to meet you, Kaelen. Something's got you on edge—what's out there?",
            npcReaction: "Spider Hollow, just north of this clearing. A huge Broodspinner dug into the roots and her silk-weavers are spilling onto the King's Road.",
            npcFollowUp: "Help me thin her brood and bring down the Broodspinner, and I'll reward you straight from the Rangers' strongbox."
          },
          {
            id: 'kaelen_intro_woods',
            label: 'Got any survival tips for Briarwood?',
            playerLine: "What should a {classTitle} watch out for in Briarwood Thicket?",
            npcReaction: "Wolves patrol the ridges and Moss Trolls guard the old ruins east of the river—and keep a hatchet handy, because wild Elderwoods grow thick in these clearings."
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
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warn',
        text: "Step gently around the moat, {playerName}. I am Warden Sylvi, caretaker of Blightwood's ancient stone ring—though the blight grows bolder by the hour.",
        replies: [
          {
            id: 'sylvi_intro_burrow',
            label: 'Where is the blight coming from?',
            playerLine: "Nice to meet you, Sylvi! What's causing the strange glow on the east ridge?",
            npcReaction: "The Blighted Root Cavern—an old hollow under the elderwoods now choked with Blight Spore Wardens. Their spores are creeping across the whole glade.",
            npcFollowUp: "If you have the courage to step beneath those roots and purge the Spore Wardens, the grove—and I—will reward you richly."
          },
          {
            id: 'sylvi_intro_ring',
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
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Ah—you're awake! Welcome to Starfall Landing, {playerName}. I'm Elder Lyra; every great {classTitle} of Lutik takes their first steps right here on these golden sands.",
        replies: [
          {
            id: 'lyra_tut_intro_ready',
            label: "Glad to be on solid ground! Where do I start?",
            playerLine: "Good to meet you, Elder Lyra! That tide nearly soaked my boots—where should I begin?",
            npcReaction: "Right here in Starfall Village! Walk along our four island trails from Landing to Harbor, learn your blade, crafts, and sea charts, and we'll get you aboard the Valenhold Sailboat.",
            npcFollowUp: "Take your time—Starfall Isle is safe, welcoming, and yours to explore at your own pace!"
          },
          {
            id: 'lyra_tut_intro_valenhold',
            label: "What's across the sea in Valenhold?",
            playerLine: "Everyone talks about Valenhold Haven—what's waiting for me on the mainland?",
            npcReaction: "A bustling stone capital surrounded by emerald meadows, deep mines, dark forests, and guild halls! Even my granddaughter Lyra tends the plaza gates there.",
            npcFollowUp: "First let's make sure you're geared up and battle-ready before you set sail, {playerName}."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "The sea breeze always feels brightest on Starfall Landing, doesn't it, {playerName}? Come step beside me anytime if your health or mana needs a quick refresh.",
        replies: [
          {
            id: 'lyra_tut_chat_island',
            label: 'How big is Starfall Isle?',
            playerLine: "What else lies east of Starfall Village?",
            npcReaction: "Four sunlit stretches! Captain Garrick's Training Yard and Tidepool Cove here, Pip's Grove and Bramwell's Copper Bluff just east, Mystic Talia's Ruin Glade beyond that, and finally Harbormaster Voss's Harbor."
          }
        ]
      }
    ]
  },

  npc_tut_captain: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "HA! Look at the stride on this one! Name's Captain Garrick, master-at-arms of Starfall Training Yard. Let's see what a fresh {classTitle} like you, {playerName}, can do!",
        replies: [
          {
            id: 'garrick_intro_fight',
            label: "Ready to swing! Teach me how combat works.",
            playerLine: "Ready when you are, Captain! Show me how to fight and dodge properly.",
            npcReaction: "THAT'S the fire I like to hear! Basic strikes build rhythm, Step keeps you out of red boss slams, and aimed abilities tear straight through mobs!"
          },
          {
            id: 'garrick_intro_stats',
            label: "I just hit Level 2—what do Ability & Stat Points do?",
            playerLine: "Elder Lyra's lesson just bumped me to Level 2—how do I spend my new points?",
            npcReaction: "Open Abilities to unlock upgrades in your Ability Tree, and open Stats in your Character sheet to boost your main damage attribute! We'll drill both right here."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "Keep your feet moving, {playerName}! Standing still in a red danger ring is the fastest way to meet the floor—always save a Step dodge when a boss winds up!",
        replies: [
          {
            id: 'garrick_chat_aim',
            label: 'Any tips for aiming abilities?',
            playerLine: "How do I aim my abilities best in the heat of a fight?",
            npcReaction: "Tap for quick auto-aim on the nearest target, or drag/aim right toward where a monster is walking to lead your shot cleanly!"
          }
        ]
      }
    ]
  },

  npc_tut_pip: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "Whoa—watch the sizzling skillet! Welcome to Starfall Grove, {playerName}! I'm Pip the Camp Cook. Nothing beats fresh-netted perch sizzling over oak embers!",
        replies: [
          {
            id: 'pip_intro_food',
            label: "Smells amazing! Why cook when I have potions?",
            playerLine: "That brick kitchen smells incredible, Pip! Is cooked food really better than starter potions?",
            npcReaction: "Oh, a HUNDRED times better! Even a humble Grilled Perch heals 95 HP, and higher-tier feasts pack massive stat buffs for raids and bosses!"
          },
          {
            id: 'pip_intro_tools',
            label: "Do I have to swap away my weapon to fish or chop?",
            playerLine: "Wait—if I want to fish or chop wood, do I have to unequip my weapon?",
            npcReaction: "Not at all! Your Tool Belt holds your Fishing gear, Axe, and Pickaxe automatically—keep your weapon ready and walk straight up to any resource!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Notice how your fish and oak logs glide straight into your Resource Pouches, {playerName}? That keeps your main Bag tidy for shiny loot!",
        replies: [
          {
            id: 'pip_chat_kitchen',
            label: 'Are there bigger kitchens in the world?',
            playerLine: "Are there higher-level cooking stations once I reach Valenhold?",
            npcReaction: "You bet! Campfires handle simple fish, brick hearth kitchens unlock hearty roasts, and grand indoor inns and guild kitchens let master chefs prepare whole banquets!"
          }
        ]
      }
    ]
  },

  npc_tut_smith: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'proud',
        text: "CLANG! Heh—sorry about the sparks, {playerName}! I'm Apprentice Bramwell. Master Orin in Valenhold sent me out to Copper Bluff to teach new arrivals proper ore-to-anvil craft!",
        replies: [
          {
            id: 'bramwell_intro_smith',
            label: "Awesome! Can you craft real combat gear with Smithing?",
            playerLine: "Good to meet you, Bramwell! Can Smithing actually make strong weapons and armor?",
            npcReaction: "Every era of Lutik! From Bronze Bulwark armor and Runed Whetstones at level 1 all the way up to Mithril, Starlight, and Caldera Obsidian masterwork sets!"
          },
          {
            id: 'bramwell_intro_rocks',
            label: "How does mining work on these copper veins?",
            playerLine: "Just walk up and swing my pickaxe at those copper veins?",
            npcReaction: "Walk right up and tap to mine! Some swings glance off tough stone and others crack big chunks free—as your Mining level climbs, your strikes hit cleaner and faster!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Whenever you're curious what new ores, fish, trees, or armor recipes unlock next, open your Skills menu and tap any skill card, {playerName}!",
        replies: [
          {
            id: 'bramwell_chat_orin',
            label: "I'll tell Master Orin you said hello.",
            playerLine: "Once I reach Valenhold, I'll be sure to visit Master Orin's Forge!",
            npcReaction: "Hah, tell him I haven't cracked his spare anvil yet! Wait 'til you see him temper gear up to +10 with Starlight Stones."
          }
        ]
      }
    ]
  },

  npc_tut_mystic: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "A gentle aura follows you into the glade, {playerName}. I am Mystic Talia, keeper of the Starfall Ruin Glade. Here you will taste the quieter arts: Herblore and Runecrafting.",
        replies: [
          {
            id: 'talia_intro_arts',
            label: "What do Herblore and Runecrafting give a {classTitle}?",
            playerLine: "Nice to meet you, Talia! How do elixirs and runes help me in real fights?",
            npcReaction: "Herblore brews potent elixirs that boost Attack, Magic, Defense, and speed for whole minutes—and Runecrafting attunes Waystone teleport runes and combat surge runes!"
          },
          {
            id: 'talia_intro_ruins',
            label: "What are those glowing wisps up in the ruins?",
            playerLine: "I spotted armored beetles and floating wisps north of your sanctuary—are they hostile?",
            npcReaction: "Just playful island spirits and Starfall Beetles! The Moss Wisps fire slow arcane bolts, so they're wonderful practice for dodging ranged attacks."
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Herbs ask for no tool at all—just keen eyes and steady hands, {playerName}. Watch for Moonpetal and Emberroot once you explore the mainland wilds.",
        replies: [
          {
            id: 'talia_chat_runes',
            label: 'Where can I attune runes on the mainland?',
            playerLine: "Where do I find Runic Altars once I leave Starfall Isle?",
            npcReaction: "Look near ancient ruins, sacred groves, and your future Guild Hall! Even Valenhold's explorers keep altars charted on the World Map."
          }
        ]
      }
    ]
  },

  npc_tut_harbormaster: {
    firstMeeting: [
      {
        speaker: 'npc',
        mood: 'greet',
        text: "AHOY, {playerName}! Look at that horizon—on a clear morning you can almost spot Valenhold's watchtowers! I'm Harbormaster Voss, captain of the Starfall crossing.",
        replies: [
          {
            id: 'voss_intro_sail',
            label: "Is that sailboat on the pier bound for Valenhold?",
            playerLine: "Good to meet you, Harbormaster! Is that the ship that takes adventurers to Valenhold Haven?",
            npcReaction: "Sure is—freshly caulked and catching the east wind! Complete my short Harbor Trial up in Pinch Cove and I'll stamp your Passage Charter on the spot!"
          },
          {
            id: 'voss_intro_boss',
            label: "What's up in Pinch Cove?",
            playerLine: "I saw a massive crowned crab skittering around the north beach—is that King Pinch?",
            npcReaction: "Heh—good eyes! King Pinch is Starfall's crowned mini-boss. Watch for his glowing red Tidal Claw Slam ring, Step clean out of it, and snack on your Grilled Perch if he clips you!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Need a breather before tackling King Pinch, {playerName}? Step up to me anytime to patch your wounds, and remember you can always sail straight to Valenhold once your charter is stamped!",
        replies: [
          {
            id: 'voss_chat_tools',
            label: "What happens to Pip & Bramwell's loaned tools?",
            playerLine: "Do I keep these loaned Starfall practice tools when I sail to Valenhold?",
            npcReaction: "Our harbor crew collects the practice gear for the next wave of castaways! Once you reach Valenhold, Old Barnaby, Forester Rowan, and Master Miner Torin will set you up with permanent mainland tools."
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
  // === Main Story Ch. 1: A Stranger in Valenhold ===
  'accept:quest_msq_01_valenhold_call': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "Welcome to Valenhold Haven, {playerName}! Ready to make your name in the Heartland and take on your first official contract?",
      replies: [
        {
          id: 'msq1_acc_yes',
          label: "Count me in—what's my first task?",
          playerLine: "I'm ready, Bram! Point me toward the first job in Valenhold.",
          npcReaction: "Let's start right outside the East Gate—Emerald Slimes have been creeping onto the meadow road. Check in with me for your briefing!"
        },
        {
          id: 'msq1_acc_ready',
          label: 'Lead the way—Valenhold can count on me.',
          playerLine: "I came off Starfall Isle looking for real adventure—sign me up!",
          npcReaction: "That's what I love to hear from a {classTitle}! Report right back to me and I'll send you out to Whispering Meadows."
        }
      ]
    }
  ],
  'stage:quest_msq_01_valenhold_call:meet_bram': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Glad you came straight over, {playerName}! I've got a real job for you right outside the East Gate.",
      replies: [
        {
          id: 'msq1_bram_ask',
          label: "What's happening at the East Gate?",
          playerLine: "What kind of trouble is out there, Bram?",
          npcReaction: "Emerald Slimes have been swarming out of Whispering Meadows right up to our walls. They're chewing through supply carts!",
          npcFollowUp: "Head east, clear out 5 Emerald Slimes, and bring 3 Meadow Slime Cores to Sister Elara by the Fountain—she turns them into healing salves."
        },
        {
          id: 'msq1_bram_bold',
          label: 'Slimes? Easy—consider them cleared!',
          playerLine: "Just slimes? Give me five minutes and the East Gate will be spotless!",
          npcReaction: "Hah! Don't underestimate their poison spit, {classTitle}—keep potions handy! Clear 5 Emerald Slimes and bring 3 Meadow Slime Cores to Sister Elara by the Fountain.",
          npcFollowUp: "Oh, and grab my Slime Tide Cleanup bounty if you want extra gold while you're out there!"
        }
      ]
    }
  ],
  'stage:quest_msq_01_valenhold_call:deliver_gel_elara': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Sister Elara! Bram sent me—I cleared the slimes at the East Gate and brought you 3 fresh Meadow Slime Cores."
    },
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Bless you, {playerName}... wait. Hold one up to the fountain light. Do you see that pale violet vein pulsing inside the gel? Meadow slimes are supposed to glow pure leaf-green.",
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
      text: "I tested those three Meadow Slime Cores in pure sanctuary water, {playerName}. The violet glow didn't fade—it drifted straight to the bottom like cold ash. Something beneath the Heartland is stirring.",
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
          npcFollowUp: "Follow the ravine trail west out of Whisperwood straight into Ironpeak Quarry and ask Torin if the bedrock itself is shaking!"
        },
        {
          id: 'msq2_rowan_torin',
          label: "I'll head west to Ironpeak Quarry and check with Torin.",
          playerLine: "Sounds like Master Miner Torin is closest to whatever's pulsing underground—I'll head to Ironpeak right now.",
          npcReaction: "Take that Field Hatchet with my blessing—and swing back for The Woodsman's Edge whenever you want heavier axes for Silver Birch and Ancient Elderwood. Tell Torin I said watch his ceiling beams!"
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
          npcFollowUp: "Take these 3 Starlight Stones and Barnaby's smoked rations. Catch your breath, then speak with me for Chapter 3—we're tempering your steel before you march east into Briarwood Thicket!"
        },
        {
          id: 'msq2_orin_thanks',
          label: 'At least we have the lake, timber, and steel ready.',
          playerLine: "Barnaby's shallows are clean, Rowan's oak beams are solid, and I've got rod, axe, and pickaxe on my belt—let's sharpen my blade next!",
          npcReaction: "That's the backbone of a real Valenhold defender! Whatever's waking beneath the Sunken Catacombs is already driving the Briarwood beasts mad.",
          npcFollowUp: "Take these 3 Starlight Stones and rations—talk to me again whenever you're ready for Chapter 3 so we temper your gear at my anvil!"
        }
      ]
    }
  ],

  // === Main Story Ch. 3: Forge & Fang ===
  'accept:quest_msq_03_forge_and_fang': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "That Crypt-resonance we pulled out of Torin's ore is already driving the Timber Wolves and Briar Spiders in Briarwood Thicket wild, {playerName}. Before you step past Whispering Meadows, use those Starlight Stones at my anvil to temper any weapon or armor +1!",
      replies: [
        {
          id: 'msq3_accept_go',
          label: "I'll temper my gear and push into Briarwood!",
          playerLine: "Let's fire up the Starlight Forge—once my steel's tempered, I'll head east into Briarwood Thicket!",
          npcReaction: "Hah! Hammer one piece to +1, clear 8 frenzied beasts in Briarwood Thicket, and report straight to Vex the Slayer Master in Valenhold's East Square—he's been tracking what's riling them up!"
        },
        {
          id: 'msq3_accept_warn',
          label: 'What beasts are waiting past Whispering Meadows?',
          playerLine: "What's waiting for me once I cross into Briarwood Thicket?",
          npcReaction: "Web-slinging Briar Spiders, snarling Timber Wolves, and towering Briar Brutes—driven frantic by that underground hum. Temper your gear +1 first, clear 8 of them, and report to Vex!"
        }
      ]
    }
  ],
  'stage:quest_msq_03_forge_and_fang:report_vex': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Vex! Orin sent me—I tempered my steel at his forge and pushed back the frenzied packs in Briarwood Thicket."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Barely a scratch—just a few spider threads on your cloak. Not bad at all, {playerName}. That Starlight temper held true.",
      replies: [
        {
          id: 'msq3_vex_next',
          label: 'The wolves looked spooked—is something pushing them east?',
          playerLine: "Those wolves weren't hunting normally—they were fleeing from deeper down the road. Did your scouts spot who's stirring the woods?",
          npcReaction: "Sharp instincts. Goblin raiders have fortified an outpost south of Briarwood—they're raiding Valenhold's supply trains AND digging straight toward the Sunken Catacombs!",
          npcFollowUp: "Take this 60% Weapon Scroll and Starlight Stones. Visit your Class Master for your 1st Job Trial at Lv. 10, and return to me when you're ready to smash the Goblin Outpost!"
        },
        {
          id: 'msq3_vex_ready',
          label: 'Point me at the next lead!',
          playerLine: "I'm warmed up now, Vex—where does the trail lead past Briarwood?",
          npcReaction: "Goblin Raiders have fortified an outpost past the thicket and they're digging straight toward the Sunken Catacombs. Take your reward, earn your 1st Job Trial, and come back for Chapter 4!"
        }
      ]
    }
  ],

  // === Main Story Ch. 4: The Goblin Front ===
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
          npcReaction: "Keep moving when their Raiders throw daggers, smash 10 raiders, and bring those 4 Stolen Supply Crates straight back to Bram in Market Square!"
        },
        {
          id: 'msq4_accept_prep',
          label: 'Any tactical advice for storming the Outpost?',
          playerLine: "Do they fight in packs at the Goblin Outpost?",
          npcReaction: "They try! Pull a couple at a time, Step-dodge their ranged daggers, and bring cooked Mirrorlake food to stay topped off. Bram's counting on those supply crates!"
        }
      ]
    }
  ],
  'stage:quest_msq_04_goblin_front:deliver_crates_bram': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Bram! Broke the Goblin Outpost line and hauled back your Stolen Supply Crates—not a single barrel missing!"
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "By the Seven Stars—you actually brought 'em back intact, {playerName}! Wait... look at the chalk symbols the goblins scratched onto the lids. That's the seal of the Moonlit Crypt!",
      replies: [
        {
          id: 'msq4_bram_crypt',
          label: 'The goblins were panicking about undead rising...',
          playerLine: "I overheard their raiders panicking about skeletons pouring out of the Sunken Catacombs—the tremor we traced in Ironpeak came from down there!",
          npcReaction: "Everything connects—the violet slimes, Barnaby's cold silt, Torin's trembling quarry! Lyra the Gatekeeper by the North Gate has been waiting for a proven {classTitle} to enter the Moonlit Crypt. Go see her for Chapter 5!"
        },
        {
          id: 'msq4_bram_reward',
          label: 'Time to end whatever is pulsing beneath Valenhold.',
          playerLine: "Glad Market Square is stocked again, Bram—now I'm going to finish what started at the East Gate!",
          npcReaction: "Take your reward with all of Valenhold's gratitude—Lyra the Gatekeeper is waiting at the North Gate to lead you into the Moonlit Crypt Expedition!"
        }
      ]
    }
  ],

  // === Main Story Ch. 5: Moonlit Crypt Expedition ===
  'accept:quest_msq_05_crypt_expedition': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Bram told me you traced the tremor from Mirrorlake all the way to the Goblin Outpost, {playerName}. The source lies right beneath our boots: the restless dead of Sunken Catacombs and Lutik's Crypt Warden waking inside the Moonlit Crypt.",
      replies: [
        {
          id: 'msq5_accept_bold',
          label: "I'll silence the Crypt Warden and quiet the valley!",
          playerLine: "Point me down into the Catacombs and the Moonlit Crypt—I'll put the Crypt Warden back to rest!",
          npcReaction: "That's the courage Valenhold needs! Push back the undead in Sunken Catacombs, then step through my Party Quest gate—solo or with allies—and bring down the Crypt Warden!"
        },
        {
          id: 'msq5_accept_solo',
          label: 'Should I bring allies into the Moonlit Crypt?',
          playerLine: "Do I need a party for the Moonlit Crypt, or can I brave the Warden myself?",
          npcReaction: "Either works! Allies make the crypt halls faster and livelier, or a well-tempered solo {classTitle} stocked with Mirrorlake rations and elixirs can conquer it too. Return to me once the Warden falls!"
        }
      ]
    }
  ],
  'stage:quest_msq_05_crypt_expedition:report_lyra_msq': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Lyra—the Sunken Catacombs are pushed back, and Lutik's Crypt Warden has fallen! The hollow rumble beneath the stone finally stopped."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Can you feel it, {playerName}? Even the breeze off Mirrorlake feels warm again! You arrived as a stranger from Starfall Isle and just saved the entire Heartland!",
      replies: [
        {
          id: 'msq5_lyra_next',
          label: 'Where does the road lead beyond the Heartland?',
          playerLine: "Valenhold is safe—what other frontiers across Lutik need a blade like mine?",
          npcReaction: "The Ashen Ruins, Sunscorched Dunes, Frostpeak Citadel, and deeper realms beyond—every frontier has its own storms waiting. Take your Crypt Expedition rewards, Champion of Valenhold!"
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

  // === Skilling Quest 4: Apothecary's Mortar (Bram) ===
  'accept:quest_herbalist_mortar': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Our apothecary cauldron by the Sanctuary is simmering again, {playerName}! Wild Sunleaf Herbs grow right around Valenhold and Whispering Meadows. Want to learn how to brew real battle elixirs?",
      replies: [
        {
          id: 'herb_accept_go',
          label: "Sure! What do I need to gather and brew?",
          playerLine: "Count me in, Bram—what herbs do I forage, and what am I brewing?",
          npcReaction: "Forage 2 Sunleaf Herbs from the bright green herb patches nearby, then head to the Alchemy Cauldron by Sister Elara's Sanctuary and brew an Elixir of Might!"
        },
        {
          id: 'herb_accept_buff',
          label: 'Do Herblore elixirs really help in combat?',
          playerLine: "Are brewed elixirs strong enough to make a difference against bosses?",
          npcReaction: "Huge difference! Attack power, XP boosts, boss defenses—every top raider carries elixirs. Forage 2 Sunleaf Herbs, brew an Elixir of Might at the cauldron, and bring it back to show me!"
        }
      ]
    }
  ],
  'stage:quest_herbalist_mortar:bram_return': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "All brewed, Bram—one steaming Elixir of Might straight from the Sanctuary cauldron!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Look at that golden shimmer—clean steep, zero sediment! You've got real apothecary hands, {playerName}. Take these Elixirs of the Scholar (+25% All XP!) on the house!",
      replies: [
        {
          id: 'herb_done_thanks',
          label: 'Awesome—these XP elixirs will help a ton!',
          playerLine: "Whoa, +25% XP elixirs?! Thanks, Bram—I'll save these for big grinding sessions!",
          npcReaction: "Smart {classTitle}! Keep foraging rarer herbs as you explore new zones—your cauldron recipes will scale right alongside your combat gear!"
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
          id: 'cove_accept_how',
          label: 'How do we unseal the Moonlit Crossing?',
          playerLine: "Starlight Cove sounds amazing—how do I awaken the crossing's lantern?",
          npcReaction: "Its ward responds only to a warm hearth offering made by your own hands: catch a Raw Silver Perch, chop an Oak Log, grill them into Grilled Silver Perch, and bring it to me!"
        },
        {
          id: 'cove_accept_go',
          label: "I'll fish, chop, and cook the offering myself!",
          playerLine: "A home-cooked Silver Perch to unlock a secret cove? I'm on it, Sister Elara!",
          npcReaction: "Catch a Silver Perch at Mirrorlake, chop Oak in Whisperwood, cook Grilled Silver Perch at any kitchen or hearth, and bring it straight back here!"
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

  // === Job Advancement Trials (1st & 2nd Job Class Instructors) ===
  'accept:quest_first_job_trial': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "You've outgrown beginner drills, {playerName}. To claim your true 1st Job mantle as a full {classTitle}, you must prove your steel in open battle.",
      replies: [
        {
          id: 'job1_accept_ready',
          label: "I'm ready—tell me the trial!",
          playerLine: "I'm ready to leave beginner gear behind—what's my 1st Job Trial?",
          npcReaction: "Defeat 5 foes in Whispering Meadows to warm your stance, then push north into the Ashen Ruins and defeat 3 stronger monsters. Return here victorious to ascend!"
        },
        {
          id: 'job1_accept_unlock',
          label: 'What unlocks when I pass 1st Job?',
          playerLine: "What new powers will I unlock once I complete this trial?",
          npcReaction: "True {classTitle} weapons, your full 1st Job ability tree, and a major combat power leap! Clear 5 Meadows foes and 3 Ashen Ruins foes, then report straight back to me."
        }
      ]
    }
  ],
  'stage:quest_first_job_trial:return_instructor_1st': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "The trial is complete! I cleared Whispering Meadows and defeated the monsters in the Ashen Ruins."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Stand tall, {playerName}! You have proven your discipline and courage. By Valenhold's oath, I hereby elevate you to your 1st Job as a true {classTitle}!",
      replies: [
        {
          id: 'job1_done_honor',
          label: "I won't let the order down!",
          playerLine: "Thank you, Master! I can feel the difference already—time to test my new abilities!",
          npcReaction: "Open your Job & Abilities menu to equip your new {classTitle} skills and weapons. Your true journey begins now!"
        }
      ]
    }
  ],
  'accept:quest_second_job_trial': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Few heroes ever reach Level 30 with this much fire, {playerName}. The Ascendant Rite awaits—pass it, and you will unlock your specialized 2nd Job Subclass!",
      replies: [
        {
          id: 'job2_accept_go',
          label: 'Name the proving grounds—I will conquer them!',
          playerLine: "I'm ready to claim my 2nd Job Subclass! Where does the Ascendant Rite take me?",
          npcReaction: "Defeat 5 foes in the Sunscorched Dunes and 5 beasts on Frostpeak Summit—survive both fire and ice, then return to choose your Ascendant path!"
        }
      ]
    }
  ],
  'stage:quest_second_job_trial:return_instructor_2nd': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Both Sunscorched Dunes and Frostpeak Summit are conquered—I'm ready for my 2nd Job Ascension!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Magnificent, {playerName}! Fire and frost could not break you. Your 2nd Job Subclass paths are now open—step into legend!",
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

  // === Valenhold & Heartland Bounty Hunts ===
  'accept:quest_side_meadow_slime_cull': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "Looking for steady XP, gold, and upgrade stones, {playerName}? Emerald Slimes are multiplying out in Whispering Meadows—I've got a standing bounty on 20 of 'em!",
      replies: [
        {
          id: 'slime_hunt_go',
          label: "20 slimes? Easy XP and loot—I'll take it!",
          playerLine: "Put my name on that bounty, Bram! I'll clear out 20 Emerald Slimes and collect!",
          npcReaction: "That's the spirit! Watch for Slimehide gear set pieces while you hunt—come back when all 20 are down for your gold, Starlight Stones, and potions!"
        }
      ]
    }
  ],
  'stage:quest_side_meadow_slime_cull:report_bram_slime_cull': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Twenty Emerald Slimes cleared out of Whispering Meadows, Bram—the east road is safe again!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Twenty slimes down—the east road looks spotless! Here's your bounty gold, Starlight Stones, and potions, {playerName}. Ready for the Boar bounty next?",
      replies: [
        {
          id: 'slime_hunt_done',
          label: 'Always happy to collect an honest bounty!',
          playerLine: "Nice payout, Bram! I'll keep an eye on the bounty board for more hunts.",
          npcReaction: "Spend those Starlight Stones at Orin's Forge—stronger gear makes the next hunt even faster!"
        }
      ]
    }
  ],
  'accept:quest_side_boar_tusk_bounty': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Wild Boars have been charging right up to our supply fences in Whispering Meadows, {playerName}. Clear 25 Wild Boars and bring me 6 Cracked Boar Tusks—I'm paying out a guaranteed 100% Weapon Scroll!",
      replies: [
        {
          id: 'boar_hunt_go',
          label: 'A 100% Weapon Scroll? Consider those boars hunted!',
          playerLine: "25 Wild Boars and 6 Cracked Tusks for a guaranteed Weapon Scroll? Sign me up, Bram!",
          npcReaction: "Tusks go straight into your Quest tab so they won't clog your bag—and watch out for those boars' Tuskhunter gear drops too!"
        }
      ]
    }
  ],
  'stage:quest_side_boar_tusk_bounty:deliver_boar_tusks': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Twenty-five Wild Boars cleared and 6 Cracked Boar Tusks right here for you, Bram!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Now that's a hunter's haul! Take this 100% Weapon Scroll, Starlight Stones, and gold, {playerName}—you earned every single coin!",
      replies: [
        {
          id: 'boar_hunt_done',
          label: "Time to upgrade my weapon at Orin's Forge!",
          playerLine: "A guaranteed weapon upgrade—thanks, Bram! Heading straight to the anvil!",
          npcReaction: "Orin's going to grin ear to ear when he sees that scroll. Good hunting out there!"
        }
      ]
    }
  ],
  'accept:quest_side_briarwood_purge': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Briarwood Thicket is crawling with spiders, wolves, and brutes, {playerName}—my woodcutters can barely haul timber safely. Thin out 30 Briarwood monsters and I'll reward you with a Warding Charm and Starlight Stones!",
      replies: [
        {
          id: 'briar_hunt_go',
          label: "I'll push those Briarwood packs back for you!",
          playerLine: "Consider the logging road guarded, Rowan—30 Briarwood monsters coming right up!",
          npcReaction: "Keep your eyes peeled for Briarstalker and Timberwolf gear drops out there, and report back to Whisperwood once 30 fall!"
        }
      ]
    }
  ],
  'stage:quest_side_briarwood_purge:report_rowan_briar_purge': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Thirty Briarwood monsters cleared, Rowan—your woodcutters can work in peace again!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Thirty beasts down! My crew can breathe easy again—take this Warding Charm, Starlight Stones, and gold, {playerName}!",
      replies: [
        {
          id: 'briar_hunt_done',
          label: 'Glad to keep Whisperwood safe!',
          playerLine: "Anytime, Rowan—the loot out in Briarwood was worth the fight too!",
          npcReaction: "You're turning into one heck of a {classTitle}. Stop by whenever you need timber or a sharper axe!"
        }
      ]
    }
  ],
  'accept:quest_side_goblin_warfront_cull': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Want a real warm-up for Endgame Slaying, {playerName}? Hit the Goblin Outpost, drop 35 Goblin Raiders, and come back here for a Weapon Scroll and a fat stack of Starlight Stones.",
      replies: [
        {
          id: 'goblin_hunt_go',
          label: "35 goblins? I'll clean out the whole Outpost!",
          playerLine: "Now you're talking, Vex! 35 Goblin Raiders won't last long.",
          npcReaction: "Dodge their dagger volleys, scoop up any Goblin Cutthroat gear they drop, and collect your warfront payout once all 35 are down!"
        }
      ]
    }
  ],
  'stage:quest_side_goblin_warfront_cull:report_vex_goblin_cull': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Thirty-five Goblin Raiders down at the Outpost, Vex—ready for my warfront payout!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Thirty-five goblins laid flat! That's how a real hunter levels up—take your Weapon Scroll, Starlight Stones, and gold, {playerName}!",
      replies: [
        {
          id: 'goblin_hunt_done',
          label: "Bring on the next contract!",
          playerLine: "Solid payout, Vex—I'm ready for bigger prey!",
          npcReaction: "Check my Slayer Contracts whenever you want nonstop monster bounties and Slayer Points!"
        }
      ]
    }
  ],
  'accept:quest_side_catacomb_crusade': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Restless spirits and skeletal guards have overrun the Sunken Catacombs, {playerName}. Will you walk in radiance, put 40 undead to peace, and earn my Sanctuary blessing?",
      replies: [
        {
          id: 'crypt_hunt_go',
          label: "I'll lay those 40 undead to rest, Sister Elara.",
          playerLine: "You can count on me, Sister Elara—I'll clear 40 undead out of the Sunken Catacombs.",
          npcReaction: "May the Sanctuary light steady your hand. Return to me when 40 fall for Starlight Stones, a Warding Charm, and an Armor Scroll!"
        }
      ]
    }
  ],
  'stage:quest_side_catacomb_crusade:report_elara_crusade': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Forty undead laid to rest inside the Sunken Catacombs, Sister Elara!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Forty restless spirits given peace! Take these Starlight Stones, a Warding Charm, and an Armor Scroll, {playerName}—you are truly ready for your 1st Job Trial!",
      replies: [
        {
          id: 'crypt_hunt_done',
          label: 'Thank you, Sister Elara—Valenhold is safer tonight.',
          playerLine: "Glad to help keep the valley safe—and these upgrade scrolls will go straight into my gear!",
          npcReaction: "Walk with grace, {playerName}. Whenever you are weary, my fountain will always restore you."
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
          npcReaction: "Clear 3 Dune Scorpions and 3 Sand Djinns across the Sunscorched Dunes, then hurry back here so we can reopen the compass road!"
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
          npcReaction: "Drive back 3 Frost Yetis and 2 Glacier Wyrms on Frostpeak Summit, attune a fresh rune at any Runic Altar, and bring word straight back to me!"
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
          npcReaction: "Sharp blades, hero! Clear 6 foes inside Goblin Outpost and report back to me for a Briarstalker Hood and bounty gold."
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
      text: "Clean work, {playerName}! Take this Briarstalker Hood and gold bounty—you're ready for deeper crypts now.",
      replies: [
        {
          id: 'raiders_done_ok',
          label: 'Nice hood—thanks, Vex!',
          playerLine: "This Briarstalker Hood fits great—thanks, Vex!",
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
      text: "This is the final trial of the Caldera, {playerName}. Infernal Behemoths are tearing open a volcanic rift inside Caldera Core. Slay 3 Infernal Behemoths, attune a sealing rune at any Runic Altar, and return to claim the Caldera Heart Amulet!",
      replies: [
        {
          id: 'ignis_acc_go',
          label: "I'll slay the Behemoths and seal the rift!",
          playerLine: "Valenhold won't burn on my watch, Lyra—I'll defeat 3 Infernal Behemoths and attune the sealing rune!",
          npcReaction: "All of Valenhold stands behind you, {classTitle}. Bring down 3 Infernal Behemoths in Caldera Core, craft 1 rune at any Runic Altar, and return victorious!"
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
      text: "See those silver strands blowing off the north bluff, {playerName}? A huge Broodspinner dug into Spider Hollow and her brood is creeping toward the King's Road. Thin out 5 Briar Spiders inside the hollow and take down the Broodspinner!",
      replies: [
        {
          id: 'spider_hollow_acc_go',
          label: "I'll clear Spider Hollow and face the Broodspinner!",
          playerLine: "Point me at the webs, Kaelen—I'll cut through 5 Briar Spiders and bring down the Broodspinner.",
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
          npcReaction: "Good hunting ahead, {classTitle}—keep your bow or blade ready for Blightwood Glade!"
        }
      ]
    }
  ],

  'accept:quest_lair_blight_burrow': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Feel the spores drifting off the east ridge, {playerName}? Blight Spore Wardens have rooted inside the Blighted Root Cavern and are poisoning our ancient elderwoods. Descend beneath the roots and purge 4 Blight Spore Wardens!",
      replies: [
        {
          id: 'blight_burrow_acc_go',
          label: "I'll descend into the Root Cavern and purge the blight!",
          playerLine: "I won't let the ancient glade wither, Sylvi—I'll head into the Blighted Root Cavern and defeat 4 Blight Spore Wardens.",
          npcReaction: "May clean flame guide your strikes, {playerName}. Purge 4 Spore Wardens beneath the roots and return to me by the north trail!"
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
          label: 'Honored to protect Blightwood Glade!',
          playerLine: "Glad the elderwoods are safe, Sylvi—onward to the Frontier!",
          npcReaction: "Walk tall beyond Heartland, {playerName}—you are more than ready for what awaits!"
        }
      ]
    }
  ],

  // === Era 1 Cross-Skill & Exploration Quests (Hearth & Hunt, Slime Crack Delve, Heartwood Masterwork) ===
  'accept:quest_era1_hearth_and_hunt': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Smell that woodsmoke drifting off Valenhold Plaza, {playerName}? Ever since the Wild Boars started rooting up the north meadow, I've been dreaming of a proper Hearty Boar Roast—boar haunch, fresh Sunleaf herbs, and oak fire. Think you're up for hunting, foraging, and cooking one?",
      replies: [
        {
          id: 'hearth_hunt_acc_cook',
          label: "Hunt boars, pick herbs, and roast dinner? Count me in!",
          playerLine: "Hunting, foraging, and cooking all in one run—sounds like my kind of afternoon, Tobias! What do I need?",
          npcReaction: "Hah, that's the spirit! Bring down 3 Wild Boars here in Whispering Meadows for a Wild Boar Haunch, pick 2 Sunleaf Herbs, and sear a Hearty Boar Roast at any Tier 2 Brick Kitchen (Valenhold Plaza, Mirrorlake, or Whisperwood)!"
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
          npcReaction: "Follow the southwest rock shelf in Whispering Meadows until you spot the glowing crack. Clear 4 Crystal Slimes inside, collect Viscous Slime Gel, then brew 1 Prospector's Fortune Tonic right at my Sanctuary Cauldron!"
        },
        {
          id: 'slime_delve_acc_perk',
          label: "What does a Prospector's Fortune Tonic do?",
          playerLine: "What makes this Prospector's Tonic worth delving into a slime cave for?",
          npcReaction: "One sip speeds up Fishing, Woodcutting, Mining, Herblore, and Runecrafting by 15% AND boosts your Double Harvest chance by 18%—and because it's an elixir, it stacks right on top of cooked food!"
        }
      ]
    }
  ],
  'stage:quest_era1_slime_crack_delve:report_elara_slime_crack': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Found Slime Crack, cleared the Crystal Slimes, and brewed a fresh Prospector's Fortune Tonic at your cauldron, Sister Elara!"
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
          label: 'Can Orin forge a Heartwood Masterwork from it?',
          playerLine: "An Elder Blightwood Heartcore... if I bring one to Forgemaster Orin, what can we forge?",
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

  // === Starfall Ch. 1: Waking on the Shore ===
  'accept:quest_tut_01_awakening': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Easy there, {playerName}—you made it ashore on Starfall Landing! Let's get a proper cloak on your shoulders before you wander the island.",
      replies: [
        {
          id: 'tut1_acc_yes',
          label: "Sounds good—let's get started!",
          playerLine: "Thanks, Elder Lyra! I'm ready to get my bearings on Starfall Isle.",
          npcReaction: "Splendid! Let's start with your gear—speak with me whenever you're ready for your Starfall Novice Cape."
        }
      ]
    }
  ],
  'stage:quest_tut_01_awakening:meet_lyra': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Hello Elder Lyra! I'm {playerName}—just walked up from the shore. Where do I begin?"
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Wonderful to meet you, {playerName}! First rule of Lutik: never explore bare-backed. I just tucked a Starfall Novice Cape into your Bag—open your Bag (B) or Character menu, tap the cape to equip it, then show me how it fits!",
      replies: [
        {
          id: 'tut1_meet_bag',
          label: "Got it—I'll open my Bag and put the cape on!",
          playerLine: "A real cape already! I'll open my Bag and slip it on right away.",
          npcReaction: "It grants +2 Defense and +12 Max HP—you'll feel sturdier the moment you put it on!"
        }
      ]
    }
  ],
  'stage:quest_tut_01_awakening:report_lyra_gear': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Starfall Novice Cape equipped! Feels much better than damp tunic sleeves."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Look at that posture—a true {classTitle} in the making! Take these Health Potions and a boost of field experience—that should push you straight to Level 2 with fresh Stat Points! Head north-east to Captain Garrick's Training Yard next.",
      replies: [
        {
          id: 'tut1_done_garrick',
          label: "I'll head up to Captain Garrick right now!",
          playerLine: "Level 2 already?! Thanks, Elder Lyra—I'm heading up to the Training Yard to meet Captain Garrick!",
          npcReaction: "Stay light on your feet, {playerName}! Garrick loves putting new recruits through their paces."
        }
      ]
    }
  ],

  // === Starfall Ch. 2: Blade, Spell & Step ===
  'accept:quest_tut_02_training_yard': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Stand tall, {playerName}! Before you ever cross the sea to Valenhold, I want four crisp strikes on my straw dummies, a clean Step dodge, aimed ability hits, your Ability & Stat Points invested, and four Tidepool critters cleared off the south beach!",
      replies: [
        {
          id: 'tut2_acc_go',
          label: "Let's do it—bring on the drills!",
          playerLine: "You've got yourself a recruit, Captain! Point me at those training dummies.",
          npcReaction: "HA! That's the grit! Start with 4 basic weapon swings on the Straw Practice Dummies right behind me!"
        },
        {
          id: 'tut2_acc_controls',
          label: "Walk me through the buttons as we go?",
          playerLine: "I'm game, Captain—just keep the orders one step at a time!",
          npcReaction: "One drill at a time, recruit! Watch your pinned quest box: basic attacks first, then Step dodge, then aimed abilities, then Ability & Stat Points, then live targets!"
        }
      ]
    }
  ],
  'stage:quest_tut_02_training_yard:report_garrick': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Drills complete, Captain! Dummies battered, Step sharp, points spent, and Tidepool Cove is cleared!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Now THAT is combat readiness, {playerName}! You've earned these Starfall Training Gloves—slip them on from your Bag whenever you like. Next, take the east road into Starfall Grove and meet Pip the Camp Cook by the fishing pond!",
      replies: [
        {
          id: 'tut2_done_grove',
          label: "Thanks, Captain! East to Starfall Grove next!",
          playerLine: "Awesome gloves—thanks, Captain Garrick! I'll head east to Starfall Grove and find Pip.",
          npcReaction: "Don't turn down Pip's Grilled Perch—good food wins more fights than stubborn pride!"
        }
      ]
    }
  ],

  // === Starfall Ch. 3: Net, Axe & Hearth ===
  'accept:quest_tut_03_grove_survival': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "Welcome to Starfall Grove, {playerName}! Every seasoned traveler knows you can't live on shop potions alone—want to borrow my Starfall Practice Net and Hatchet onto your Tool Belt and cook your first hot meal?",
      replies: [
        {
          id: 'tut3_acc_borrow',
          label: "Clip them to my Tool Belt—let's fish and cook!",
          playerLine: "Yes please, Pip! Clip that Net and Hatchet to my Tool Belt and teach me how it works.",
          npcReaction: "Done—both tools are snapped onto your Tool Belt so your weapon stays right in hand! Step onto the wooden pier and net 3 fresh fish first!"
        },
        {
          id: 'tut3_acc_pouch',
          label: "Where do fish and logs go when I gather them?",
          playerLine: "I'll gladly learn—just tell me, won't fish and logs clog up my Bag?",
          npcReaction: "Never! Fresh fish and timber glide straight into your dedicated Resource Pouches automatically. Now go haul in 3 fish off the pier!"
        }
      ]
    }
  ],
  'stage:quest_tut_03_grove_survival:report_pip': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Fresh perch netted, oak chopped, and two plates of sizzling Grilled Perch cooked right at the brick hearth!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "WHOA—golden crisp edges and not a single burned scale! Take two extra Grilled Perch for your pack, {playerName}. Next, hike north up the stone path to Copper Bluff and meet Apprentice Bramwell at the forge!",
      replies: [
        {
          id: 'tut3_done_bluff',
          label: "Smells amazing—heading up to Copper Bluff!",
          playerLine: "Cooking at that brick kitchen felt awesome, Pip! I'll head up to Copper Bluff to see Bramwell.",
          npcReaction: "Eat one of those Grilled Perch whenever your HP dips in combat—they're lifesavers!"
        }
      ]
    }
  ],

  // === Starfall Ch. 4: Copper & Anvil ===
  'accept:quest_tut_04_copper_and_anvil': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Ho there, {playerName}! Pip sent you up to Copper Bluff? Grab my loaned Starfall Practice Pickaxe onto your Tool Belt—let's crack 3 Copper Ore, smelt a Bronze Bar, forge a Runed Whetstone, and show you the Skills Unlock Guide!",
      replies: [
        {
          id: 'tut4_acc_mine',
          label: "Hand over the pickaxe—let's smelt some metal!",
          playerLine: "Ready to swing a pickaxe, Bramwell! Let's turn Copper Ore into real gear.",
          npcReaction: "Slotted straight onto your Tool Belt! Walk over to those gleaming copper seams and mine 3 Copper Ore first!"
        }
      ]
    }
  ],
  'stage:quest_tut_04_copper_and_anvil:report_bramwell': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Copper mined, Bronze Bar smelted, Runed Whetstone forged, and I checked the Skills Unlock Guide!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Clean hammer work, {playerName}! Keep this Starfall Bronze Ring I hammered this morning—equip it from your Bag for extra Defense, HP, and Crit! Follow the east road into Starfall Ruin Glade to meet Mystic Talia next!",
      replies: [
        {
          id: 'tut4_done_ruins',
          label: "Thanks, Bramwell! Off to Starfall Ruin Glade!",
          playerLine: "A hand-forged Bronze Ring?! Thanks, Bramwell—I'll head east to meet Mystic Talia!",
          npcReaction: "Keep that Runed Whetstone handy for King Pinch over at the Harbor—it'll make your strikes sing!"
        }
      ]
    }
  ],

  // === Starfall Ch. 5: Potions, Runes & Ruins ===
  'accept:quest_tut_05_herbs_and_runes': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Welcome to Starfall Ruin Glade, {playerName}. Let's teach your hands the arcane crafts: forage 2 Sunleaf Herbs, brew an Elixir at my cauldron, chip 2 Rune Essence, attune Waystone Runes, and clear 4 Beetles or Moss Wisps north of here.",
      replies: [
        {
          id: 'tut5_acc_learn',
          label: "Teach me Herblore and Runecrafting!",
          playerLine: "I'm ready, Mystic Talia—show me how elixirs and runes come together!",
          npcReaction: "Begin by gathering 2 Sunleaf Herbs blooming right around my glade—no tool is needed, just walk up and harvest!"
        }
      ]
    }
  ],
  'stage:quest_tut_05_herbs_and_runes:report_talia': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Elixir brewed, Waystone Runes attuned, and the Beetles and Moss Wisps in the northern ruins are handled!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Radiant work, {playerName}! Every pillar of Lutik's skills now answers to your hands. Take these Mana Potions and follow the east road to Starfall Harbor—Harbormaster Voss awaits beside the Valenhold Sailboat!",
      replies: [
        {
          id: 'tut5_done_harbor',
          label: "Thank you, Talia! Onward to Starfall Harbor!",
          playerLine: "Thank you for everything, Mystic Talia! Starfall Harbor is my last stop before Valenhold!",
          npcReaction: "May the Waystones always guide you home, {playerName}."
        }
      ]
    }
  ],

  // === Starfall Ch. 6: Charting for Valenhold ===
  'accept:quest_tut_06_harbor_trial': [
    {
      speaker: 'npc',
      mood: 'greet',
      text: "Ahoy, {playerName}! Ready for your final graduation trial before sailing to Valenhold Haven? Open your World Map (M) to lay eyes on the mainland, then march north into Pinch Cove and topple King Pinch!",
      replies: [
        {
          id: 'tut6_acc_boss',
          label: "Chart the map and beat King Pinch—count me in!",
          playerLine: "I've trained across the whole island for this, Harbormaster! Let's chart Valenhold and take on King Pinch!",
          npcReaction: "THAT'S the spirit! Open your World Map first, then head north to Pinch Cove—watch for King Pinch's red Tidal Claw Slam ring and Step out in time!"
        }
      ]
    }
  ],
  'stage:quest_tut_06_harbor_trial:stamp_passage_charter': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "King Pinch is down and the sea chart is memorized! Ready to sail for Valenhold Haven!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "BY THE TIDES, YOU TOPPLED KING PINCH! Your Passage Charter is stamped, {playerName}! Take this pouch of gold, Starlight Stones, and Health Potions—my dockhands will collect your loaned practice tools as you board. Walk down the east pier onto the Valenhold Sailboat whenever you're ready!",
      replies: [
        {
          id: 'tut6_done_sail',
          label: "Set sail for Valenhold Haven!",
          playerLine: "Thanks for everything, Harbormaster Voss—I'm heading down the pier to Valenhold!",
          npcReaction: "Fair winds and high loot, {playerName}! Valenhold Haven is all yours once you step ashore!"
        }
      ]
    }
  ],

  // === Optional Valenhold Side Quest: Welcome to Valenhold ===
  'accept:quest_valenhold_grand_tour': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Welcome to Valenhold Haven, {playerName}! Yes, Elder Lyra on Starfall Isle really is my grandmother! Since you have full run of town now, want an optional sightseeing quest to meet Willow, Cedric, Orin, and Aldous for extra gold and Starlight Stones?",
      replies: [
        {
          id: 'vh_tour_acc_yes',
          label: "Sure—I'd love to meet everyone and earn the reward!",
          playerLine: "Haha, small world! Sure, Lyra—point me to the first stop on the Valenhold tour.",
          npcReaction: "Start at the south-west corner of town and step inside the Pet Sanctuary to say hello to Keeper Willow!"
        }
      ]
    }
  ],
  'stage:quest_valenhold_grand_tour:meet_willow': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Hi Keeper Willow! Lyra sent me by on the Valenhold Welcome Tour!"
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Welcome to the Pet Sanctuary, {playerName}! Whenever you earn companion pets or swift mounts on your adventures, summon and care for them right here. Next stop: Vaultkeeper Cedric inside the Royal Bank to the north!",
      replies: [
        {
          id: 'vh_tour_willow_ok',
          label: "Awesome—heading over to the Royal Bank next!",
          playerLine: "I can't wait to earn my first pet and mount! Off to meet Vaultkeeper Cedric.",
          npcReaction: "See you soon, {playerName}!"
        }
      ]
    }
  ],
  'stage:quest_valenhold_grand_tour:meet_cedric': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Good day, Vaultkeeper Cedric! Stopping by on Lyra's Welcome Tour."
    },
    {
      speaker: 'npc',
      mood: 'greet',
      text: "Your 60-slot Royal Vault is ready at a moment's notice, {playerName}! Use 'Deposit Resources' whenever your pouches fill up. Next on Lyra's list is Orin the Forgemaster up in the northern Forge!",
      replies: [
        {
          id: 'vh_tour_cedric_ok',
          label: "Good to know—off to Orin's Forge!",
          playerLine: "Sixty slots will save my bag on long runs! Heading over to Orin's Forge next.",
          npcReaction: "May your ledgers always stay golden, {playerName}!"
        }
      ]
    }
  ],
  'stage:quest_valenhold_grand_tour:meet_orin': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Hey Orin! Bramwell sent his regards from Starfall Isle—and Lyra sent me by to see your forge!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "BWAHAHA! So young Bramwell's still keeping that Copper Bluff anvil singing! Whenever you find Starlight Stones, bring your favorite gear right here to temper it up to +10! Last stop: Archivist Aldous in the Grand Library south of the square!",
      replies: [
        {
          id: 'vh_tour_orin_ok',
          label: "I'll be back with Starlight Stones—off to the Library!",
          playerLine: "Can't wait to temper my gear here, Orin! Heading south to the Grand Library now.",
          npcReaction: "Keep your edge sharp, {playerName}!"
        }
      ]
    }
  ],
  'stage:quest_valenhold_grand_tour:meet_aldous': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Hello Archivist Aldous! Finishing up Lyra's Valenhold Welcome Tour here at the Grand Library."
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Splendid to welcome a thoughtful {classTitle}, {playerName}! Our Bestiary Codex tracks every monster you slay—from 0 kills up to 100 kills where every power level, weakness, and drop rate is unlocked. Head back to Lyra in the plaza for your welcome pouch!",
      replies: [
        {
          id: 'vh_tour_aldous_ok',
          label: "Awesome—returning to Lyra in the plaza!",
          playerLine: "That Bestiary Codex is going to be super helpful! I'll report back to Lyra now.",
          npcReaction: "Happy hunting and happy reading, {playerName}!"
        }
      ]
    }
  ],
  'stage:quest_valenhold_grand_tour:report_lyra_tour': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Met Willow, Cedric, Orin, and Aldous! Valenhold already feels like home."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "There you go, {playerName}—now you know every landmark inside Valenhold's walls! Here's your Quest Point, gold, and Starlight Stones. Whenever you're ready for dungeons, Party Quests, or Rifts, come talk to me right here!",
      replies: [
        {
          id: 'vh_tour_done',
          label: "Thanks, Lyra—time to explore the Heartland!",
          playerLine: "Thanks for the warm welcome, Lyra! Time to dive into the Heartland adventures!",
          npcReaction: "Go make Elder Lyra proud, {playerName}!"
        }
      ]
    }
  ]
};

export function hasPlayerMetNpc(
  player: Pick<PlayerState, 'metNpcIds'>,
  npcId: string
): boolean {
  return Array.isArray(player.metNpcIds) && player.metNpcIds.includes(npcId);
}

export function getNpcFirstMeetingBeats(
  player: Pick<PlayerState, 'name' | 'classId' | 'metNpcIds'>,
  npcId: string
): DialogueBeat[] | undefined {
  if (hasPlayerMetNpc(player, npcId)) return undefined;
  const script = NPC_CHARACTER_SCRIPTS[npcId];
  if (!script) return undefined;
  return hydrateDialogueBeats(script.firstMeeting, player);
}

export function getNpcCasualChatBeats(
  player: Pick<PlayerState, 'name' | 'classId'>,
  npcId: string
): DialogueBeat[] | undefined {
  const script = NPC_CHARACTER_SCRIPTS[npcId];
  if (!script) return undefined;
  return hydrateDialogueBeats(script.casualChat, player);
}

export function getQuestAcceptConversation(
  player: Pick<PlayerState, 'name' | 'classId'>,
  questId: string
): DialogueBeat[] | undefined {
  const raw = QUEST_CONVERSATION_SCRIPTS[`accept:${questId}`];
  return raw ? hydrateDialogueBeats(raw, player) : undefined;
}

export function getQuestStageConversation(
  player: Pick<PlayerState, 'name' | 'classId'>,
  questId: string,
  stageId: string
): DialogueBeat[] | undefined {
  const raw = QUEST_CONVERSATION_SCRIPTS[`stage:${questId}:${stageId}`];
  return raw ? hydrateDialogueBeats(raw, player) : undefined;
}

/**
 * Guarantees EVERY quest in Lutik has a rich two-sided conversation when accepting it—
 * uses handcrafted scripts when present, and automatically synthesizes an engaging
 * hero-and-NPC exchange from the quest's own briefing & first objective otherwise.
 */
export function buildQuestAcceptConversation(
  player: Pick<PlayerState, 'name' | 'classId'>,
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
  const detailsFollowUp = firstObjective
    ? `First step for "${quest.name}": ${firstObjective}. Come right back once you've got it handled, {playerName}!`
    : undefined;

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
            playerLine: `Leave "${quest.name}" to me! Tell me what I need to do first.`,
            npcReaction: quest.acceptDialogue.acceptedReply
          },
          {
            id: `auto_acc_info_${quest.id}`,
            label: 'Walk me through what you need.',
            playerLine: `I'm listening—what exactly do you need from a {classTitle} for "${quest.name}"?`,
            npcReaction: quest.acceptDialogue.acceptedReply,
            npcFollowUp: detailsFollowUp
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
  player: Pick<PlayerState, 'name' | 'classId'>,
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
      ? `I brought everything you asked for—ready to turn in "${quest.name}"!`
      : isFinalStage
        ? `Done and dusted! I'm back to report in on "${quest.name}".`
        : `Checking in on "${quest.name}"—I'm here to ${cleanAction.charAt(0).toLowerCase()}${cleanAction.slice(1)}.`;

  const npcReply =
    stage.objective.npcReply ||
    (isFinalStage
      ? `Outstanding work, {playerName}! You've completed "${quest.name}"—take your hard-earned rewards!`
      : `Good timing, {playerName}! That keeps "${quest.name}" moving right along.`);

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
  player: Pick<PlayerState, 'name' | 'classId' | 'metNpcIds'>,
  npc: NpcState
): NpcDialoguePayload | null {
  const introBeats = getNpcFirstMeetingBeats(player, npc.id);
  if (!introBeats || introBeats.length === 0) return null;
  const chatBeats = getNpcCasualChatBeats(player, npc.id);
  return {
    npc,
    greeting: npc.dialogue,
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
