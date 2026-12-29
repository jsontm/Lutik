export type PlayerReportReason =
  | 'harassment'
  | 'hate_speech'
  | 'spam'
  | 'inappropriate_name'
  | 'cheating';

export interface PlayerReportReasonMeta {
  id: PlayerReportReason;
  label: string;
  description: string;
}

export const PLAYER_REPORT_REASONS: readonly PlayerReportReasonMeta[] = [
  {
    id: 'harassment',
    label: 'Harassment or Bullying',
    description: 'Targeted abuse, threats, or repeated unwanted behavior.'
  },
  {
    id: 'hate_speech',
    label: 'Hate Speech or Slurs',
    description: 'Slurs, discriminatory attacks, or severe offensive language.'
  },
  {
    id: 'spam',
    label: 'Spam or Scamming',
    description: 'Chat flooding, scam links, or deceptive trade messages.'
  },
  {
    id: 'inappropriate_name',
    label: 'Inappropriate Name or Guild',
    description: 'Offensive character name, guild name, tag, or message of the day.'
  },
  {
    id: 'cheating',
    label: 'Exploiting or Cheating',
    description: 'Suspected bug abuse, automation, or unfair gameplay.'
  }
] as const;

export const VALID_REPORT_REASONS = new Set<PlayerReportReason>(
  PLAYER_REPORT_REASONS.map((r) => r.id)
);

export interface PlayerReportRecord {
  id: string;
  reporterAccountId: string | null;
  reporterCharId: string;
  reporterName: string;
  targetName: string;
  targetCharId: string | null;
  reason: PlayerReportReason;
  details: string;
  chatSnippet: string;
  zoneId: string;
  createdAt: number;
}

// Severe hate-speech slurs matched even when embedded inside compound names or obfuscated text
const SEVERE_SUBSTRING_TERMS: readonly string[] = [
  'nigger',
  'nigga',
  'faggot',
  'kike',
  'chink',
  'spic',
  'wetback',
  'tranny',
  'retard',
  'nazi',
  'hitler',
  'rape',
  'rapist',
  'pedophile',
  'pedo'
];

// Standard profanity terms matched on word boundaries (prevents false positives like knight, class, brass, shell, assassin)
const WORD_BOUNDARY_TERMS: readonly string[] = [
  'fuck',
  'fucker',
  'fucking',
  'fucked',
  'motherfucker',
  'shit',
  'shitty',
  'bullshit',
  'bitch',
  'bitches',
  'asshole',
  'dumbass',
  'jackass',
  'bastard',
  'cunt',
  'dick',
  'dickhead',
  'cock',
  'pussy',
  'whore',
  'slut',
  'wanker',
  'twat',
  'prick',
  'blowjob',
  'handjob',
  'porn',
  'porno',
  'hentai',
  'kys'
];

const LEET_MAP: Record<string, string> = {
  '0': 'o',
  '1': 'i',
  '!': 'i',
  '3': 'e',
  '4': 'a',
  '@': 'a',
  '5': 's',
  '$': 's',
  '7': 't',
  '8': 'b',
  '+': 't'
};

function stripInvisibleAndDiacritics(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '');
}

function normalizeTokenForModeration(raw: string): string {
  const cleaned = stripInvisibleAndDiacritics(raw).toLowerCase();
  let mapped = '';
  for (const ch of cleaned) {
    if (LEET_MAP[ch]) {
      mapped += LEET_MAP[ch];
    } else if (ch >= 'a' && ch <= 'z') {
      mapped += ch;
    }
  }
  return mapped;
}

function collapseRuns(lettersOnly: string): string {
  // Collapse 3+ repeated letters ("fuuuuck" -> "fuck", "shiiiit" -> "shit")
  return lettersOnly.replace(/([a-z])\1{2,}/g, '$1');
}

function collapsePairs(lettersOnly: string): string {
  // Collapse all consecutive duplicate letters ("ffuucckk" -> "fuck")
  return lettersOnly.replace(/([a-z])\1+/g, '$1');
}

const WORD_BOUNDARY_SET = new Set(WORD_BOUNDARY_TERMS);
const COLLAPSED_WORD_SET = new Set(WORD_BOUNDARY_TERMS.map((t) => collapsePairs(t)));

function matchesSevereSubstring(normalizedLetters: string): boolean {
  if (!normalizedLetters) return false;
  const runCollapsed = collapseRuns(normalizedLetters);
  for (const slur of SEVERE_SUBSTRING_TERMS) {
    if (normalizedLetters.includes(slur) || runCollapsed.includes(slur)) {
      return true;
    }
  }
  return false;
}

function isTokenProfane(rawToken: string): boolean {
  const norm = normalizeTokenForModeration(rawToken);
  if (norm.length < 3) return false;
  if (matchesSevereSubstring(norm)) return true;
  if (WORD_BOUNDARY_SET.has(norm)) return true;
  const runCollapsed = collapseRuns(norm);
  if (WORD_BOUNDARY_SET.has(runCollapsed)) return true;
  // Guard against false positives like "class" -> "clas" or "pass" -> "pas" by only matching collapsed pairs >= 4 chars
  const pairCollapsed = collapsePairs(norm);
  if (pairCollapsed.length >= 4 && COLLAPSED_WORD_SET.has(pairCollapsed)) {
    // Exclude benign English/RPG words whose pair-collapse might collide
    if (norm === 'assassin' || norm === 'assassins' || norm === 'compass' || norm === 'class' || norm === 'classic' || norm === 'glass' || norm === 'grass' || norm === 'brass' || norm === 'pass' || norm === 'passed' || norm === 'passage' || norm === 'knight' || norm === 'knights') {
      return false;
    }
    return true;
  }
  return false;
}

/**
 * Checks whether text contains profanity or slurs, including spaced-out obfuscation
 * like "f u c k" or punctuated bypasses like "f.u.c.k" / "sh1t".
 */
export function containsProfanity(rawText: string): boolean {
  if (typeof rawText !== 'string' || !rawText.trim()) return false;
  const cleaned = stripInvisibleAndDiacritics(rawText);

  // 1. Check whole-string severe slurs after stripping separators (catches "n.i.g.g.e.r" / "n i g g e r")
  const compactAll = normalizeTokenForModeration(cleaned);
  if (matchesSevereSubstring(compactAll)) return true;

  // 2. Check individual whitespace-separated tokens (preserving punctuation inside a token so "f.u.c.k" stays one token!)
  const tokens = cleaned.split(/\s+/);
  for (const token of tokens) {
    if (isTokenProfane(token)) return true;
    // Also check hyphen/underscore/slash separated sub-parts (e.g. "bad_fuck_name")
    const parts = token.split(/[-_/.,:;!?()[\]{}"']+/).filter(Boolean);
    if (parts.length > 1) {
      for (const part of parts) {
        if (isTokenProfane(part)) return true;
      }
    }
  }

  // 3. Catch spaced single-letter evasion ("f u c k", "s h i t")
  const singleLetters = tokens.map((t) => normalizeTokenForModeration(t));
  let run = '';
  for (const s of singleLetters) {
    if (s.length === 1) {
      run += s;
      if (run.length >= 3 && (WORD_BOUNDARY_SET.has(run) || matchesSevereSubstring(run))) {
        return true;
      }
    } else {
      run = '';
    }
  }

  return false;
}

/**
 * Masks profane tokens in chat, whispers, mail, LFG notes, and Guild MOTDs while
 * leaving clean gameplay words untouched.
 */
export function censorProfanity(rawText: string): { text: string; censored: boolean } {
  if (typeof rawText !== 'string' || !rawText) return { text: '', censored: false };
  let censored = false;

  // Replace whitespace-delimited tokens while preserving original spacing & leading/trailing punctuation
  const parts = rawText.split(/(\s+)/);
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (!part || /^\s+$/.test(part)) continue;

    // First check if the whole token (including interior punctuation like "f.u.c.k!") is profane
    const leadingMatch = /^([^a-zA-Z0-9@$!+]*)(.*?)([^a-zA-Z0-9@$!+]*)$/.exec(part);
    const lead = leadingMatch?.[1] ?? '';
    const core = leadingMatch?.[2] ?? part;
    const trail = leadingMatch?.[3] ?? '';

    if (isTokenProfane(core)) {
      parts[i] = `${lead}${'*'.repeat(Math.max(3, Math.min(8, core.length)))}${trail}`;
      censored = true;
      continue;
    }

    // Check hyphen/underscore sub-tokens individually
    const subParts = part.split(/([-_/]+)/);
    if (subParts.length > 1) {
      let subHit = false;
      for (let j = 0; j < subParts.length; j++) {
        if (subParts[j] && !/^[-_/]+$/.test(subParts[j]) && isTokenProfane(subParts[j])) {
          subParts[j] = '*'.repeat(Math.max(3, Math.min(8, subParts[j].length)));
          subHit = true;
        }
      }
      if (subHit) {
        parts[i] = subParts.join('');
        censored = true;
      }
    }
  }

  let result = parts.join('');

  // Catch spaced-out single-character evasion ("f u c k" or severe slur with spaces)
  if (containsProfanity(result)) {
    const wordTokens = result.split(/\s+/);
    let runStart = -1;
    let runBuf = '';
    const maskIndices = new Set<number>();
    for (let i = 0; i <= wordTokens.length; i++) {
      const norm = i < wordTokens.length ? normalizeTokenForModeration(wordTokens[i]) : '';
      if (norm.length === 1) {
        if (runStart < 0) runStart = i;
        runBuf += norm;
      } else {
        if (runStart >= 0 && runBuf.length >= 3 && (WORD_BOUNDARY_SET.has(runBuf) || matchesSevereSubstring(runBuf))) {
          for (let k = runStart; k < i; k++) maskIndices.add(k);
        }
        runStart = -1;
        runBuf = '';
      }
    }
    if (maskIndices.size > 0) {
      result = wordTokens.map((w, idx) => (maskIndices.has(idx) ? '*' : w)).join(' ');
      censored = true;
    } else if (matchesSevereSubstring(normalizeTokenForModeration(result))) {
      // Fallback: mask the whole line if a severe slur was split creatively across arbitrary chunks
      result = '[message filtered]';
      censored = true;
    }
  }

  return { text: result, censored };
}

/**
 * Validates player-chosen identifiers (character names, account display names,
 * guild names/tags, and party names) against profanity & slur policies.
 */
export function checkCleanName(rawName: string): { ok: true } | { ok: false; reason: string } {
  if (typeof rawName !== 'string' || !rawName.trim()) {
    return { ok: false, reason: 'Name is required.' };
  }
  const normalized = normalizeTokenForModeration(rawName);
  if (containsProfanity(rawName) || matchesSevereSubstring(normalized)) {
    return { ok: false, reason: 'Please choose a respectful name without offensive language.' };
  }
  // Also catch compound camelCase / concatenated profanity in names (e.g., "SuperFuckHero" -> "fuck")
  const runCollapsed = collapseRuns(normalized);
  const compoundBlocked = ['fuck', 'shit', 'bitch', 'cunt', 'asshole', 'whore', 'slut', 'porn', 'dickhead'];
  for (const term of compoundBlocked) {
    if (normalized.includes(term) || runCollapsed.includes(term)) {
      return { ok: false, reason: 'Please choose a respectful name without offensive language.' };
    }
  }
  return { ok: true };
}
