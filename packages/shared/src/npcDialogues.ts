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
        text: "Whoa there—don't spook the perch! Hah, just teasing, {playerName}! I'm Old Barnaby, Mirrorlake's resident angler.",
        replies: [
          {
            id: 'barnaby_intro_fish',
            label: 'The lake looks packed with fish!',
            playerLine: "Nice to meet you, Barnaby! I can actually see schools swimming right under the water!",
            npcReaction: "Aye! Rod pools, net shoals, fly eddies, even deep harpoon waters—every spot takes the right tool, and cooked fish heals better than half the potions in town!"
          },
          {
            id: 'barnaby_intro_cook',
            label: 'Can I cook what I catch?',
            playerLine: "Good to meet you, Barnaby! Do I cook my catches right by the shore?",
            npcReaction: "You bet! There's a Field Kitchen right up the bank, or Valenhold's big Plaza Kitchen for bigger buff feasts. Tight lines, {playerName}!"
          }
        ]
      }
    ],
    casualChat: [
      {
        speaker: 'npc',
        mood: 'warm',
        text: "Patience wins the biggest lunkers, {playerName}. Wait for the tug on your line and you'll haul in rare catches before you know it!",
        replies: [
          {
            id: 'barnaby_chat_ok',
            label: 'Tight lines, Barnaby!',
            playerLine: "Thanks for the tips, Barnaby—I'll cast a line!",
            npcReaction: "May your net stay heavy and your boots stay dry!"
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
  }
};

/**
 * Rich two-sided story conversations for Era 1 Main Story Chapters 1–5.
 * Keys:
 *  - `accept:<questId>` -> played when accepting that Main Story chapter
 *  - `stage:<questId>:<stageId>` -> played when advancing/turning in that stage
 */
export const QUEST_CONVERSATION_SCRIPTS: Record<string, DialogueBeat[]> = {
  // === Main Story Ch. 1: A Stranger in Valenhold ===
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
      mood: 'warm',
      text: "Bless you, {playerName}! These cores are still shimmering—I'll have enough healing salve for the whole town guard tonight.",
      replies: [
        {
          id: 'msq1_elara_glad',
          label: 'Happy to help Valenhold!',
          playerLine: "Glad to pitch in! What should I learn next to get stronger?",
          npcReaction: "Take this Traveler's Cloak and potions as thanks! When you catch your breath, talk to me again—I want to introduce you to Valenhold's finest gatherers and smiths."
        },
        {
          id: 'msq1_elara_next',
          label: 'Those slimes barely slowed me down.',
          playerLine: "Those slimes were good practice—ready for whatever comes next!",
          npcReaction: "Spoken like a true {classTitle}! Wear this Traveler's Cloak with pride, and speak with me when you're ready for Chapter 2—combat steel needs skilling craft behind it!"
        }
      ]
    }
  ],

  // === Main Story Ch. 2: Tools of the Trade ===
  'accept:quest_msq_02_tools_of_trade': [
    {
      speaker: 'npc',
      mood: 'warm',
      text: "You handled yourself wonderfully against the slimes, {playerName}. Before you push into Briarwood, every great hero learns to live off the land.",
      replies: [
        {
          id: 'msq2_accept_yes',
          label: 'Who should I meet first?',
          playerLine: "Makes sense—good food and forged gear will keep me alive. Who should I visit?",
          npcReaction: "Visit Old Barnaby at Mirrorlake, Forester Rowan in Whisperwood, and Master Miner Torin at Ironpeak Quarry—then bring Torin's ore sample to Orin at the Forge!"
        },
        {
          id: 'msq2_accept_craft',
          label: 'I want to craft my own gear too!',
          playerLine: "I definitely want to fish, mine, and forge my own sets!",
          npcReaction: "Then you'll love this tour! Meet Barnaby, Rowan, and Torin around the Heartland, and deliver Torin's sample to Orin the Forgemaster."
        }
      ]
    }
  ],
  'stage:quest_msq_02_tools_of_trade:meet_barnaby': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Sister Elara sent me over, Barnaby! I'm learning the Heartland's trades."
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Hah! Good woman, that Elara! Remember, {playerName}: match your fishing tool to the water spot, cook your catch at a kitchen, and you'll never run short on healing food. Head north to Forester Rowan in Whisperwood next!"
    }
  ],
  'stage:quest_msq_02_tools_of_trade:meet_rowan': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Forester Rowan! Barnaby sent me north from Mirrorlake."
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "Welcome to Whisperwood, {playerName}! Oak and Birch here fuel cooking hearths, bowcraft, and Runewoven gear alike. Next, head west to Ironpeak Quarry and introduce yourself to Master Miner Torin!"
    }
  ],
  'stage:quest_msq_02_tools_of_trade:meet_torin': [
    {
      speaker: 'player',
      mood: 'greet',
      text: "Master Torin! I'm making the rounds for Sister Elara and Rowan—ready to see the Quarry."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "A hero who actually respects the pickaxe! Here, {playerName}—take this gleaming Ironpeak Ore Sample back to Orin at Valenhold Forge. He'll put a real hammer in your hands!"
    }
  ],
  'stage:quest_msq_02_tools_of_trade:deliver_sample_orin': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Orin! Master Torin sent me back from Ironpeak Quarry with this rich ore sample for you."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "WHOA—look at the luster on this vein! Torin wasn't kidding about you, {playerName}!",
      replies: [
        {
          id: 'msq2_orin_ready',
          label: 'Ready to forge something real!',
          playerLine: "Now that I've met all the mentors, show me how to temper real gear!",
          npcReaction: "That's what I like to hear! Take this starter metalworking haul, and talk to me again when you're ready for Chapter 3—Forge & Fang!"
        },
        {
          id: 'msq2_orin_thanks',
          label: 'Good to know where all the materials are.',
          playerLine: "Fish, timber, ore—I feel like I actually know the whole valley now!",
          npcReaction: "And that knowledge will carry you all the way to Lv. 200 Masterworks! Catch your breath, then ask me about Chapter 3 when you're ready to temper steel."
        }
      ]
    }
  ],

  // === Main Story Ch. 3: Forge & Fang ===
  'accept:quest_msq_03_forge_and_fang': [
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Alright, {playerName}—time to test your steel! Upgrade any piece of gear at my anvil, then march into Briarwood Thicket and thin out the wild beasts crowding the road.",
      replies: [
        {
          id: 'msq3_accept_go',
          label: "I'll temper my gear and head into Briarwood!",
          playerLine: "Let's fire up the anvil—Briarwood's beasts won't know what hit them!",
          npcReaction: "Hah! Once you've tempered your gear and pushed back the Briarwood packs, report straight to Vex the Slayer Master in Valenhold's North Plaza."
        },
        {
          id: 'msq3_accept_warn',
          label: 'What monsters lurk in Briarwood?',
          playerLine: "What's waiting for me past Whispering Meadows?",
          npcReaction: "Web-slinging Briar Spiders, fast Timber Wolves, and heavy Briar Brutes—and they drop killer Briarstalker and Timberwolf gear! Report to Vex once you clear them."
        }
      ]
    }
  ],
  'stage:quest_msq_03_forge_and_fang:report_vex': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Vex! Orin sent me—I tempered my gear and pushed back the Briarwood packs."
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Not a scratch—well, maybe a few spider webs. Not bad at all, {playerName}. You're starting to look like a real hunter.",
      replies: [
        {
          id: 'msq3_vex_next',
          label: "What's the bigger threat out there?",
          playerLine: "Those wolves seemed spooked—is something bigger pushing them toward town?",
          npcReaction: "Sharp instincts. Goblin raiders have fortified an outpost past Briarwood and they're looting Valenhold's supply trains. Speak to me again when you're ready for Chapter 4."
        },
        {
          id: 'msq3_vex_ready',
          label: 'Give me the next target!',
          playerLine: "Point me at the next threat, Vex—I'm warmed up now!",
          npcReaction: "Take your reward first, hotshot. When you're stocked up on potions, talk to me and we'll hit the Goblin Outpost."
        }
      ]
    }
  ],

  // === Main Story Ch. 4: The Goblin Front ===
  'accept:quest_msq_04_goblin_front': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Listen up, {playerName}. Goblin Footmen and Raiders have hijacked Valenhold's supply wagons at the Goblin Outpost. Smash their front line and recover 3 Stolen Supply Crates for Bram.",
      replies: [
        {
          id: 'msq4_accept_go',
          label: "I'll get Bram's supplies back.",
          playerLine: "No goblin steals from Valenhold on my watch—I'm heading to the Outpost!",
          npcReaction: "Keep moving when their Raiders throw daggers, and watch for Goblin Cutthroat gear drops—high crit, high speed. Bring the crates straight to Bram!"
        },
        {
          id: 'msq4_accept_prep',
          label: 'Any combat advice for the Outpost?',
          playerLine: "Do they swarm together at the Outpost?",
          npcReaction: "They try! Pull a couple at a time, dodge their ranged daggers, and use AoE abilities when they clump. Bram will pay handsomely for those 3 crates."
        }
      ]
    }
  ],
  'stage:quest_msq_04_goblin_front:deliver_crates_bram': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Bram! Recovered all 3 Stolen Supply Crates straight from the Goblin Outpost!"
    },
    {
      speaker: 'npc',
      mood: 'warm',
      text: "By the Seven Stars—you actually brought 'em back intact, {playerName}! Valenhold owes you a huge debt!",
      replies: [
        {
          id: 'msq4_bram_crypt',
          label: "The goblins mentioned something in the Crypt...",
          playerLine: "I overheard the goblins panicking about undead spilling out of Sunken Catacombs.",
          npcReaction: "You heard right—Lyra the Gatekeeper by the North Gate has been asking for a proven {classTitle} to investigate the Moonlit Crypt. Go see her for Chapter 5!"
        },
        {
          id: 'msq4_bram_reward',
          label: 'Just doing my job as a Valenhold hero.',
          playerLine: "Always happy to keep Market Square stocked, Bram!",
          npcReaction: "Here's your reward—and when you're ready for your first real dungeon run, Lyra the Gatekeeper needs you for the Moonlit Crypt Expedition!"
        }
      ]
    }
  ],

  // === Main Story Ch. 5: Moonlit Crypt Expedition ===
  'accept:quest_msq_05_crypt_expedition': [
    {
      speaker: 'npc',
      mood: 'warn',
      text: "Bram told me you broke the Goblin front, {playerName}. Now we face the real shadow beneath the valley: the undead in Sunken Catacombs and Lutik's Crypt Warden inside the Moonlit Crypt.",
      replies: [
        {
          id: 'msq5_accept_bold',
          label: "I'm ready to face the Crypt Warden!",
          playerLine: "Point me toward the Catacombs and the Moonlit Crypt—I'll put the Crypt Warden to rest!",
          npcReaction: "That's the courage Valenhold needs! Thin out the undead in Sunken Catacombs, then step through my Party Quest gate—solo or with allies—and clear the Moonlit Crypt!"
        },
        {
          id: 'msq5_accept_solo',
          label: 'Can I clear the Moonlit Crypt solo or in a party?',
          playerLine: "Do I need a full party to clear the Moonlit Crypt, or can I brave it myself?",
          npcReaction: "Either works! A party makes it faster and livelier, or a well-geared solo hero with cooked food and potions can conquer it too. Return to me once the Warden falls!"
        }
      ]
    }
  ],
  'stage:quest_msq_05_crypt_expedition:report_lyra_msq': [
    {
      speaker: 'player',
      mood: 'proud',
      text: "Lyra—the Sunken Catacombs are pushed back, and Lutik's Crypt Warden has fallen!"
    },
    {
      speaker: 'npc',
      mood: 'proud',
      text: "Incredible work, {playerName}! You stepped off the Starfall ferry as a rookie and just conquered Valenhold's first great dungeon!",
      replies: [
        {
          id: 'msq5_lyra_next',
          label: "What's waiting beyond the Heartland?",
          playerLine: "That was a rush! Where does the road lead next?",
          npcReaction: "Your 1st Job Trial at Lv. 10, the Ashen Ruins, Sunscorched Dunes, Frostpeak, and all the Eras up to Lv. 200! Take your Crypt Expedition rewards—you've earned your place as a true Champion of Valenhold!"
        },
        {
          id: 'msq5_lyra_thanks',
          label: "I couldn't have done it without Valenhold's help.",
          playerLine: "Bram, Elara, Orin, Vex—this whole town really had my back.",
          npcReaction: "And now you're one of its finest defenders, {playerName}. Wear your victory proudly—your legend across Lutik has only just begun!"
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
