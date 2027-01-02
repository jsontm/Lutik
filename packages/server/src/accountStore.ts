import { existsSync, readFileSync } from 'node:fs';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Pool, type PoolConfig } from 'pg';
import {
  createNewPlayer,
  generateId,
  getZoneBlueprintById,
  MAX_CHARACTER_SLOTS,
  normalizeLoadedPlayer,
  OVERWORLD_BLUEPRINTS,
  TUTORIAL_ISLAND_BLUEPRINT,
  TUTORIAL_ISLAND_ZONE_ID,
  type AccountProfile,
  type AuthProvider,
  type CharacterSlotSummary,
  type CharacterStore,
  type ClassId,
  type GuildState,
  type ItemInstance,
  type MarketPersistState,
  type PlayerReportRecord,
  type PlayerState,
  type TelemetryEventRecord
} from '@lutik/shared';
import { normalizeEmail } from './auth.js';

export interface AccountRecord {
  id: string;
  email: string;
  displayName: string;
  passwordHash: string | null;
  googleSub: string | null;
  appleSub: string | null;
  maxCharacterSlots: number;
  createdAt: number;
  lastLoginAt: number;
}

export interface StoredCharacterRecord {
  id: string;
  accountId: string;
  slotIndex: number;
  name: string;
  state: PlayerState;
  createdAt: number;
  updatedAt: number;
}

export class StoreError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string
  ) {
    super(message);
    this.name = 'StoreError';
  }
}

export interface AccountStore extends CharacterStore {
  readonly backend: 'postgres' | 'file' | 'memory';
  init(): Promise<void>;
  close(): Promise<void>;
  getAccountById(id: string): Promise<AccountRecord | null>;
  getAccountByEmail(email: string): Promise<AccountRecord | null>;
  getAccountByGoogleSub(googleSub: string): Promise<AccountRecord | null>;
  getAccountByAppleSub(appleSub: string): Promise<AccountRecord | null>;
  createAccount(input: {
    email: string;
    displayName: string;
    passwordHash?: string | null;
    googleSub?: string | null;
    appleSub?: string | null;
  }): Promise<AccountRecord>;
  linkGoogleSub(accountId: string, googleSub: string): Promise<AccountRecord>;
  linkAppleSub(accountId: string, appleSub: string): Promise<AccountRecord>;
  touchLogin(accountId: string): Promise<void>;
  listCharacters(accountId: string): Promise<StoredCharacterRecord[]>;
  getCharacterById(characterId: string): Promise<StoredCharacterRecord | null>;
  createCharacter(input: {
    accountId: string;
    name: string;
    classId: ClassId;
    slotIndex?: number;
    skipTutorial?: boolean;
  }): Promise<StoredCharacterRecord>;
  saveCharacterState(player: PlayerState): Promise<void>;
  deleteCharacter(accountId: string, characterId: string): Promise<boolean>;
  resetAccount(accountId: string): Promise<{ deletedCount: number }>;
  deleteAccount(accountId: string): Promise<{ deletedCharacters: number }>;
  savePlayerReport(report: PlayerReportRecord): Promise<void>;
  listPlayerReports(limit?: number): Promise<PlayerReportRecord[]>;
  saveTelemetryEvent(event: TelemetryEventRecord): Promise<void>;
  listTelemetryEvents(opts?: { sinceMs?: number; limit?: number }): Promise<TelemetryEventRecord[]>;
}

export function toAccountProfile(rec: AccountRecord, isModerator = false): AccountProfile {
  const providers: AuthProvider[] = [];
  if (rec.passwordHash) providers.push('email');
  if (rec.googleSub) providers.push('google');
  if (rec.appleSub) providers.push('apple');
  return {
    id: rec.id,
    email: rec.email,
    displayName: rec.displayName,
    providers,
    maxCharacterSlots: rec.maxCharacterSlots,
    createdAt: rec.createdAt,
    lastLoginAt: rec.lastLoginAt,
    isModerator
  };
}

export function toCharacterSummary(rec: StoredCharacterRecord): CharacterSlotSummary {
  const zoneMeta = getZoneBlueprintById(rec.state.zoneId);
  return {
    id: rec.id,
    slotIndex: rec.slotIndex,
    name: rec.name,
    classId: rec.state.classId,
    jobTier: rec.state.subClass ? 2 : (rec.state.jobTier ?? 0),
    subClass: rec.state.subClass ?? null,
    level: rec.state.level,
    zoneId: rec.state.zoneId,
    zoneName: zoneMeta?.map.name ?? 'Valenhold Haven',
    gold: rec.state.gold,
    weaponUpgrade: rec.state.equipment.weapon?.upgradeLevel ?? 0,
    equipped: {
      weapon: rec.state.equipment.weapon?.templateId,
      offhand: rec.state.equipment.offhand?.templateId,
      armor: rec.state.equipment.armor?.templateId,
      helm: rec.state.equipment.helm?.templateId,
      boots: rec.state.equipment.boots?.templateId,
      ring: rec.state.equipment.ring?.templateId
    },
    updatedAt: rec.updatedAt
  };
}

function cleanStateForSave(player: PlayerState): PlayerState {
  const nowMs = Date.now();
  const cloned = structuredClone(player);
  delete cloned.sharedBank;
  delete cloned.buybackItems;
  delete cloned.deathRecap;
  delete cloned.unreadMarketMailCount;
  const activeBuffs = Array.isArray(cloned.buffs)
    ? cloned.buffs.filter((b) => b && typeof b.expiresAt === 'number' && Number.isFinite(b.expiresAt) && b.expiresAt > nowMs)
    : [];
  const activeCooldowns: Record<string, number> = {};
  if (cloned.spellCooldowns && typeof cloned.spellCooldowns === 'object') {
    for (const [spellId, readyAt] of Object.entries(cloned.spellCooldowns)) {
      if (typeof readyAt === 'number' && Number.isFinite(readyAt) && readyAt > nowMs) {
        activeCooldowns[spellId] = readyAt;
      }
    }
  }
  return {
    ...cloned,
    hp: Math.max(1, cloned.hp),
    targetId: null,
    partyId: null,
    buffs: activeBuffs,
    isAttacking: false,
    spellCooldowns: activeCooldowns
  };
}

function pickAvailableSlot(
  existing: StoredCharacterRecord[],
  maxSlots: number,
  requestedSlot?: number
): number {
  const occupied = new Set(existing.map((c) => c.slotIndex));
  if (requestedSlot !== undefined) {
    if (!Number.isInteger(requestedSlot) || requestedSlot < 0 || requestedSlot >= maxSlots) {
      throw new StoreError(400, `Character slot must be between 1 and ${maxSlots}.`);
    }
    if (occupied.has(requestedSlot)) {
      throw new StoreError(409, 'That character slot is already occupied.');
    }
    return requestedSlot;
  }
  for (let i = 0; i < maxSlots; i++) {
    if (!occupied.has(i)) return i;
  }
  throw new StoreError(409, `All ${maxSlots} character slots are full. Delete a character first.`);
}

// =============================================================================
// 1. IN-MEMORY ACCOUNT STORE (Unit / Integration Tests)
// =============================================================================
export class MemoryAccountStore implements AccountStore {
  public readonly backend: 'postgres' | 'file' | 'memory' = 'memory';
  protected readonly accounts = new Map<string, AccountRecord>();
  protected readonly characters = new Map<string, StoredCharacterRecord>();
  protected readonly guilds = new Map<string, GuildState>();
  protected readonly sharedBanks = new Map<string, ItemInstance[]>();
  protected readonly reports: PlayerReportRecord[] = [];
  protected readonly telemetryEvents: TelemetryEventRecord[] = [];
  protected market: MarketPersistState = {
    listings: [],
    buyOrders: [],
    mailbox: [],
    recentSales: [],
    playerMail: []
  };

  async init(): Promise<void> {}
  async close(): Promise<void> {}

  async getAccountById(id: string): Promise<AccountRecord | null> {
    const rec = this.accounts.get(id);
    return rec ? structuredClone(rec) : null;
  }

  async getAccountByEmail(rawEmail: string): Promise<AccountRecord | null> {
    const email = normalizeEmail(rawEmail);
    for (const acc of this.accounts.values()) {
      if (acc.email === email) return structuredClone(acc);
    }
    return null;
  }

  async getAccountByGoogleSub(googleSub: string): Promise<AccountRecord | null> {
    for (const acc of this.accounts.values()) {
      if (acc.googleSub === googleSub) return structuredClone(acc);
    }
    return null;
  }

  async getAccountByAppleSub(appleSub: string): Promise<AccountRecord | null> {
    for (const acc of this.accounts.values()) {
      if (acc.appleSub === appleSub) return structuredClone(acc);
    }
    return null;
  }

  async createAccount(input: {
    email: string;
    displayName: string;
    passwordHash?: string | null;
    googleSub?: string | null;
    appleSub?: string | null;
  }): Promise<AccountRecord> {
    const email = normalizeEmail(input.email);
    if (await this.getAccountByEmail(email)) {
      throw new StoreError(409, 'An account with this email already exists.');
    }
    if (input.googleSub && (await this.getAccountByGoogleSub(input.googleSub))) {
      throw new StoreError(409, 'This Google account is already registered.');
    }
    if (input.appleSub && (await this.getAccountByAppleSub(input.appleSub))) {
      throw new StoreError(409, 'This Apple account is already registered.');
    }
    const now = Date.now();
    const rec: AccountRecord = {
      id: `acc_${generateId().slice(0, 12)}`,
      email,
      displayName: input.displayName.trim().slice(0, 32) || email.split('@')[0],
      passwordHash: input.passwordHash ?? null,
      googleSub: input.googleSub ?? null,
      appleSub: input.appleSub ?? null,
      maxCharacterSlots: MAX_CHARACTER_SLOTS,
      createdAt: now,
      lastLoginAt: now
    };
    this.accounts.set(rec.id, rec);
    return structuredClone(rec);
  }

  async linkGoogleSub(accountId: string, googleSub: string): Promise<AccountRecord> {
    const acc = this.accounts.get(accountId);
    if (!acc) throw new StoreError(404, 'Account not found.');
    acc.googleSub = googleSub;
    acc.lastLoginAt = Date.now();
    return structuredClone(acc);
  }

  async linkAppleSub(accountId: string, appleSub: string): Promise<AccountRecord> {
    const acc = this.accounts.get(accountId);
    if (!acc) throw new StoreError(404, 'Account not found.');
    acc.appleSub = appleSub;
    acc.lastLoginAt = Date.now();
    return structuredClone(acc);
  }

  async touchLogin(accountId: string): Promise<void> {
    const acc = this.accounts.get(accountId);
    if (acc) acc.lastLoginAt = Date.now();
  }

  async listCharacters(accountId: string): Promise<StoredCharacterRecord[]> {
    const list: StoredCharacterRecord[] = [];
    for (const ch of this.characters.values()) {
      if (ch.accountId === accountId) {
        list.push({
          ...structuredClone(ch),
          state: normalizeLoadedPlayer(structuredClone(ch.state))
        });
      }
    }
    return list.sort((a, b) => a.slotIndex - b.slotIndex);
  }

  async getCharacterById(characterId: string): Promise<StoredCharacterRecord | null> {
    const ch = this.characters.get(characterId);
    if (!ch) return null;
    return {
      ...structuredClone(ch),
      state: normalizeLoadedPlayer(structuredClone(ch.state))
    };
  }

  async createCharacter(input: {
    accountId: string;
    name: string;
    classId: ClassId;
    slotIndex?: number;
    skipTutorial?: boolean;
  }): Promise<StoredCharacterRecord> {
    const acc = this.accounts.get(input.accountId);
    if (!acc) throw new StoreError(404, 'Account not found.');

    const lower = input.name.toLowerCase();
    for (const ch of this.characters.values()) {
      if (ch.name.toLowerCase() === lower) {
        throw new StoreError(409, 'That character name is already taken.');
      }
    }

    const existing = await this.listCharacters(input.accountId);
    const slotIndex = pickAvailableSlot(existing, acc.maxCharacterSlots, input.slotIndex);
    const now = Date.now();
    const state = createNewPlayer(input.name, input.classId, {
      startOnTutorial: true,
      skipTutorial: Boolean(input.skipTutorial)
    });
    state.accountId = input.accountId;
    state.slotIndex = slotIndex;

    const record: StoredCharacterRecord = {
      id: state.id,
      accountId: input.accountId,
      slotIndex,
      name: state.name,
      state: cleanStateForSave(state),
      createdAt: now,
      updatedAt: now
    };
    this.characters.set(record.id, record);
    return structuredClone(record);
  }

  async saveCharacterState(player: PlayerState): Promise<void> {
    const existing = this.characters.get(player.id);
    if (!existing) return;
    existing.state = cleanStateForSave({
      ...player,
      accountId: existing.accountId,
      slotIndex: existing.slotIndex
    });
    existing.updatedAt = Date.now();
  }

  async deleteCharacter(accountId: string, characterId: string): Promise<boolean> {
    const existing = this.characters.get(characterId);
    if (!existing || existing.accountId !== accountId) return false;
    this.characters.delete(characterId);
    return true;
  }

  async resetAccount(accountId: string): Promise<{ deletedCount: number }> {
    let deletedCount = 0;
    for (const [id, ch] of Array.from(this.characters.entries())) {
      if (ch.accountId === accountId) {
        this.characters.delete(id);
        deletedCount++;
      }
    }
    this.sharedBanks.delete(accountId);
    return { deletedCount };
  }

  async deleteAccount(accountId: string): Promise<{ deletedCharacters: number }> {
    let deletedCharacters = 0;
    for (const [id, ch] of Array.from(this.characters.entries())) {
      if (ch.accountId === accountId) {
        this.characters.delete(id);
        deletedCharacters++;
      }
    }
    this.sharedBanks.delete(accountId);
    this.accounts.delete(accountId);
    for (let i = this.telemetryEvents.length - 1; i >= 0; i--) {
      if (this.telemetryEvents[i]?.accountId === accountId) {
        this.telemetryEvents.splice(i, 1);
      }
    }
    return { deletedCharacters };
  }

  async savePlayerReport(report: PlayerReportRecord): Promise<void> {
    this.reports.push(structuredClone(report));
    if (this.reports.length > 5000) {
      this.reports.splice(0, this.reports.length - 5000);
    }
  }

  async listPlayerReports(limit = 100): Promise<PlayerReportRecord[]> {
    const capped = Math.max(1, Math.min(500, Math.floor(limit)));
    return this.reports
      .slice(-capped)
      .reverse()
      .map((r) => structuredClone(r));
  }

  async saveTelemetryEvent(event: TelemetryEventRecord): Promise<void> {
    this.telemetryEvents.push(structuredClone(event));
    if (this.telemetryEvents.length > 20_000) {
      this.telemetryEvents.splice(0, this.telemetryEvents.length - 20_000);
    }
  }

  async listTelemetryEvents(opts?: { sinceMs?: number; limit?: number }): Promise<TelemetryEventRecord[]> {
    const capped = Math.max(1, Math.min(50_000, Math.floor(opts?.limit ?? 20_000)));
    const sinceMs = typeof opts?.sinceMs === 'number' && Number.isFinite(opts.sinceMs) ? opts.sinceMs : 0;
    const filtered = sinceMs > 0
      ? this.telemetryEvents.filter((ev) => ev.createdAt >= sinceMs)
      : this.telemetryEvents;
    return filtered.slice(-capped).map((ev) => structuredClone(ev));
  }

  // CharacterStore compatibility for GameWorld auto-save & direct lookups
  async load(name: string): Promise<PlayerState | null> {
    const lower = name.toLowerCase();
    for (const ch of this.characters.values()) {
      if (ch.name.toLowerCase() === lower) {
        return normalizeLoadedPlayer(structuredClone(ch.state));
      }
    }
    return null;
  }

  async save(player: PlayerState): Promise<void> {
    await this.saveCharacterState(player);
  }

  async loadGuilds(): Promise<GuildState[]> {
    return Array.from(this.guilds.values()).map((g) => structuredClone(g));
  }

  async saveGuilds(guilds: GuildState[]): Promise<void> {
    this.guilds.clear();
    for (const g of guilds) {
      this.guilds.set(g.id, structuredClone(g));
    }
  }

  async loadMarket(): Promise<MarketPersistState> {
    return structuredClone(this.market);
  }

  async saveMarket(state: MarketPersistState): Promise<void> {
    this.market = structuredClone(state);
  }

  async loadSharedBank(accountId: string): Promise<ItemInstance[]> {
    return structuredClone(this.sharedBanks.get(accountId) ?? []);
  }

  async saveSharedBank(accountId: string, items: ItemInstance[]): Promise<void> {
    this.sharedBanks.set(accountId, structuredClone(items));
  }

  async listAllCharacters(): Promise<PlayerState[]> {
    return Array.from(this.characters.values()).map((ch) => normalizeLoadedPlayer(structuredClone(ch.state)));
  }
}

// =============================================================================
// 2. FILE-BACKED ACCOUNT STORE (Local Development Fallback without PostgreSQL)
// =============================================================================
interface FileStorePayload {
  accounts: AccountRecord[];
  characters: StoredCharacterRecord[];
  guilds?: GuildState[];
  market?: MarketPersistState;
  sharedBanks?: Record<string, ItemInstance[]>;
  reports?: PlayerReportRecord[];
  telemetryEvents?: TelemetryEventRecord[];
}

export class FileAccountStore extends MemoryAccountStore {
  public override readonly backend = 'file' as const;
  private readonly filePath: string;
  private writeQueue: Promise<void> = Promise.resolve();

  constructor(private readonly dirPath: string) {
    super();
    this.filePath = join(dirPath, 'lutik-accounts-db.json');
  }

  override async init(): Promise<void> {
    await mkdir(this.dirPath, { recursive: true });
    try {
      const raw = await readFile(this.filePath, 'utf-8');
      const data = JSON.parse(raw) as Partial<FileStorePayload>;
      this.accounts.clear();
      this.characters.clear();
      this.guilds.clear();
      this.sharedBanks.clear();
      this.reports.length = 0;
      this.telemetryEvents.length = 0;
      for (const acc of data.accounts ?? []) {
        this.accounts.set(acc.id, { ...acc, appleSub: acc.appleSub ?? null });
      }
      for (const ch of data.characters ?? []) {
        this.characters.set(ch.id, ch);
      }
      for (const g of data.guilds ?? []) {
        this.guilds.set(g.id, g);
      }
      if (data.sharedBanks && typeof data.sharedBanks === 'object') {
        for (const [accId, items] of Object.entries(data.sharedBanks)) {
          if (Array.isArray(items)) {
            this.sharedBanks.set(accId, items);
          }
        }
      }
      if (Array.isArray(data.reports)) {
        this.reports.push(...data.reports);
      }
      if (Array.isArray(data.telemetryEvents)) {
        this.telemetryEvents.push(...data.telemetryEvents);
      }
      this.market = {
        listings: Array.isArray(data.market?.listings) ? data.market.listings : [],
        buyOrders: Array.isArray(data.market?.buyOrders) ? data.market.buyOrders : [],
        mailbox: Array.isArray(data.market?.mailbox) ? data.market.mailbox : [],
        recentSales: Array.isArray(data.market?.recentSales) ? data.market.recentSales : [],
        playerMail: Array.isArray(data.market?.playerMail) ? data.market.playerMail : []
      };
    } catch {
      // Fresh database file will be created on first write
    }
  }

  private pendingFlushPromise: Promise<void> | null = null;
  private flushScheduled = false;

  private persist(): Promise<void> {
    if (!this.flushScheduled) {
      this.flushScheduled = true;
      this.pendingFlushPromise = this.writeQueue
        .catch(() => {})
        .then(async () => {
          // Wait one microtask so bursts of synchronous/concurrent saveCharacterState calls coalesce into 1 disk write
          await Promise.resolve();
          this.flushScheduled = false;
          const sharedBanksObj: Record<string, ItemInstance[]> = {};
          for (const [accId, items] of this.sharedBanks.entries()) {
            sharedBanksObj[accId] = items;
          }
          const payload: FileStorePayload = {
            accounts: Array.from(this.accounts.values()),
            characters: Array.from(this.characters.values()),
            guilds: Array.from(this.guilds.values()),
            market: this.market,
            sharedBanks: sharedBanksObj,
            reports: this.reports,
            telemetryEvents: this.telemetryEvents
          };
          const serialized = JSON.stringify(payload);
          await mkdir(this.dirPath, { recursive: true });
          const tmp = `${this.filePath}.tmp`;
          await writeFile(tmp, serialized, 'utf-8');
          await rename(tmp, this.filePath);
        });
      this.writeQueue = this.pendingFlushPromise;
    }
    return this.pendingFlushPromise!;
  }

  override async close(): Promise<void> {
    await this.writeQueue.catch(() => {});
  }

  override async createAccount(input: {
    email: string;
    displayName: string;
    passwordHash?: string | null;
    googleSub?: string | null;
    appleSub?: string | null;
  }): Promise<AccountRecord> {
    const res = await super.createAccount(input);
    await this.persist();
    return res;
  }

  override async linkGoogleSub(accountId: string, googleSub: string): Promise<AccountRecord> {
    const res = await super.linkGoogleSub(accountId, googleSub);
    await this.persist();
    return res;
  }

  override async linkAppleSub(accountId: string, appleSub: string): Promise<AccountRecord> {
    const res = await super.linkAppleSub(accountId, appleSub);
    await this.persist();
    return res;
  }

  override async touchLogin(accountId: string): Promise<void> {
    await super.touchLogin(accountId);
    await this.persist();
  }

  override async createCharacter(input: {
    accountId: string;
    name: string;
    classId: ClassId;
    slotIndex?: number;
    skipTutorial?: boolean;
  }): Promise<StoredCharacterRecord> {
    const res = await super.createCharacter(input);
    await this.persist();
    return res;
  }

  override async saveCharacterState(player: PlayerState): Promise<void> {
    await super.saveCharacterState(player);
    await this.persist();
  }

  override async saveGuilds(guilds: GuildState[]): Promise<void> {
    await super.saveGuilds(guilds);
    await this.persist();
  }

  override async saveMarket(state: MarketPersistState): Promise<void> {
    await super.saveMarket(state);
    await this.persist();
  }

  override async saveSharedBank(accountId: string, items: ItemInstance[]): Promise<void> {
    await super.saveSharedBank(accountId, items);
    await this.persist();
  }

  override async deleteCharacter(accountId: string, characterId: string): Promise<boolean> {
    const deleted = await super.deleteCharacter(accountId, characterId);
    if (deleted) await this.persist();
    return deleted;
  }

  override async resetAccount(accountId: string): Promise<{ deletedCount: number }> {
    const res = await super.resetAccount(accountId);
    await this.persist();
    return res;
  }

  override async deleteAccount(accountId: string): Promise<{ deletedCharacters: number }> {
    const res = await super.deleteAccount(accountId);
    await this.persist();
    return res;
  }

  override async savePlayerReport(report: PlayerReportRecord): Promise<void> {
    await super.savePlayerReport(report);
    await this.persist();
  }

  override async saveTelemetryEvent(event: TelemetryEventRecord): Promise<void> {
    await super.saveTelemetryEvent(event);
    await this.persist();
  }
}

// =============================================================================
// 3. POSTGRESQL ACCOUNT STORE (Production AWS RDS PostgreSQL)
// =============================================================================
interface PgAccountRow {
  id: string;
  email: string;
  display_name: string;
  password_hash: string | null;
  google_sub: string | null;
  apple_sub: string | null;
  max_character_slots: number;
  created_at: string | number;
  last_login_at: string | number;
}

interface PgCharacterRow {
  id: string;
  account_id: string;
  slot_index: number;
  name: string;
  state_json: PlayerState;
  created_at: string | number;
  updated_at: string | number;
}

interface PgPlayerReportRow {
  id: string;
  reporter_account_id: string | null;
  reporter_char_id: string;
  reporter_name: string;
  target_name: string;
  target_char_id: string | null;
  reason: string;
  details: string;
  chat_snippet: string;
  zone_id: string;
  created_at: string | number;
}

export const DEFAULT_RDS_CA_BUNDLE_PATH = '/etc/ssl/certs/aws-rds-global-bundle.pem';

/**
 * Resolves PostgreSQL TLS configuration with strict RDS CA certificate verification in production.
 * - Loopback / `PGSSLMODE=disable` -> unencrypted local dev connection
 * - `PGSSLMODE=no-verify` -> explicit opt-out for self-signed staging DBs
 * - `PGSSLROOTCERT` (or baked AWS RDS global CA bundle) -> strict `rejectUnauthorized: true` with pinned CA
 * - `NODE_ENV=production` / `verify-ca` / `verify-full` -> strict `rejectUnauthorized: true`
 */
export function resolvePostgresSslConfig(
  databaseUrl: string,
  env: NodeJS.ProcessEnv = process.env
): PoolConfig['ssl'] {
  const mode = (env.PGSSLMODE ?? '').trim().toLowerCase();
  const isLocal = databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1');
  if (mode === 'disable' || (isLocal && mode !== 'require' && mode !== 'verify-ca' && mode !== 'verify-full')) {
    return undefined;
  }
  if (mode === 'no-verify') {
    return { rejectUnauthorized: false };
  }

  const explicitCertPath = (env.PGSSLROOTCERT ?? '').trim();
  const candidateCertPath = explicitCertPath || DEFAULT_RDS_CA_BUNDLE_PATH;
  if (candidateCertPath && existsSync(candidateCertPath)) {
    return {
      rejectUnauthorized: true,
      ca: readFileSync(candidateCertPath, 'utf-8')
    };
  }
  if (explicitCertPath) {
    throw new Error(`PGSSLROOTCERT file not found: ${explicitCertPath}`);
  }
  if (mode === 'verify-full' || mode === 'verify-ca' || env.NODE_ENV === 'production') {
    return { rejectUnauthorized: true };
  }
  return { rejectUnauthorized: false };
}

export class PostgresAccountStore implements AccountStore {
  public readonly backend = 'postgres' as const;
  private readonly pool: Pool;

  constructor(databaseUrl: string) {
    this.pool = new Pool({
      connectionString: databaseUrl,
      max: 12,
      idleTimeoutMillis: 30_000,
      ssl: resolvePostgresSslConfig(databaseUrl)
    });
  }

  async init(): Promise<void> {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS lutik_accounts (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        display_name TEXT NOT NULL,
        password_hash TEXT,
        google_sub TEXT,
        apple_sub TEXT,
        max_character_slots INTEGER NOT NULL DEFAULT 5,
        created_at BIGINT NOT NULL,
        last_login_at BIGINT NOT NULL
      );
      ALTER TABLE lutik_accounts ADD COLUMN IF NOT EXISTS apple_sub TEXT;
      CREATE UNIQUE INDEX IF NOT EXISTS idx_lutik_accounts_email_lower
        ON lutik_accounts (LOWER(email));
      CREATE UNIQUE INDEX IF NOT EXISTS idx_lutik_accounts_google_sub
        ON lutik_accounts (google_sub) WHERE google_sub IS NOT NULL;
      CREATE UNIQUE INDEX IF NOT EXISTS idx_lutik_accounts_apple_sub
        ON lutik_accounts (apple_sub) WHERE apple_sub IS NOT NULL;

      CREATE TABLE IF NOT EXISTS lutik_characters (
        id TEXT PRIMARY KEY,
        account_id TEXT NOT NULL REFERENCES lutik_accounts(id) ON DELETE CASCADE,
        slot_index INTEGER NOT NULL,
        name TEXT NOT NULL,
        state_json JSONB NOT NULL,
        created_at BIGINT NOT NULL,
        updated_at BIGINT NOT NULL,
        UNIQUE (account_id, slot_index)
      );
      CREATE UNIQUE INDEX IF NOT EXISTS idx_lutik_characters_name_lower
        ON lutik_characters (LOWER(name));
      CREATE INDEX IF NOT EXISTS idx_lutik_characters_account_id
        ON lutik_characters (account_id);

      CREATE TABLE IF NOT EXISTS lutik_guilds (
        id TEXT PRIMARY KEY,
        state_json JSONB NOT NULL,
        updated_at BIGINT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS lutik_market (
        id TEXT PRIMARY KEY,
        state_json JSONB NOT NULL,
        updated_at BIGINT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS lutik_shared_banks (
        account_id TEXT PRIMARY KEY,
        items_json JSONB NOT NULL,
        updated_at BIGINT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS lutik_player_reports (
        id TEXT PRIMARY KEY,
        reporter_account_id TEXT,
        reporter_char_id TEXT NOT NULL,
        reporter_name TEXT NOT NULL,
        target_name TEXT NOT NULL,
        target_char_id TEXT,
        reason TEXT NOT NULL,
        details TEXT NOT NULL DEFAULT '',
        chat_snippet TEXT NOT NULL DEFAULT '',
        zone_id TEXT NOT NULL DEFAULT '',
        created_at BIGINT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_lutik_player_reports_created_at
        ON lutik_player_reports (created_at DESC);

      CREATE TABLE IF NOT EXISTS lutik_telemetry_events (
        id TEXT PRIMARY KEY,
        event_name TEXT NOT NULL,
        account_id TEXT,
        character_id TEXT,
        level INTEGER,
        zone_id TEXT,
        meta_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at BIGINT NOT NULL
      );
      CREATE INDEX IF NOT EXISTS idx_lutik_telemetry_events_created_at
        ON lutik_telemetry_events (created_at DESC);
      CREATE INDEX IF NOT EXISTS idx_lutik_telemetry_events_account_id
        ON lutik_telemetry_events (account_id) WHERE account_id IS NOT NULL;
    `);
  }

  async close(): Promise<void> {
    await Promise.allSettled([
      this.marketWriteQueue,
      this.guildWriteQueue,
      ...this.characterWriteQueues.values(),
      ...this.sharedBankWriteQueues.values()
    ]);
    await this.pool.end();
  }

  private mapAccount(row: PgAccountRow): AccountRecord {
    return {
      id: row.id,
      email: row.email,
      displayName: row.display_name,
      passwordHash: row.password_hash,
      googleSub: row.google_sub,
      appleSub: row.apple_sub ?? null,
      maxCharacterSlots: row.max_character_slots,
      createdAt: Number(row.created_at),
      lastLoginAt: Number(row.last_login_at)
    };
  }

  private mapCharacter(row: PgCharacterRow): StoredCharacterRecord {
    const state = normalizeLoadedPlayer(structuredClone(row.state_json));
    state.accountId = row.account_id;
    state.slotIndex = row.slot_index;
    return {
      id: row.id,
      accountId: row.account_id,
      slotIndex: row.slot_index,
      name: row.name,
      state,
      createdAt: Number(row.created_at),
      updatedAt: Number(row.updated_at)
    };
  }

  async getAccountById(id: string): Promise<AccountRecord | null> {
    const res = await this.pool.query<PgAccountRow>('SELECT * FROM lutik_accounts WHERE id = $1 LIMIT 1', [id]);
    return res.rows[0] ? this.mapAccount(res.rows[0]) : null;
  }

  async getAccountByEmail(rawEmail: string): Promise<AccountRecord | null> {
    const email = normalizeEmail(rawEmail);
    const res = await this.pool.query<PgAccountRow>(
      'SELECT * FROM lutik_accounts WHERE LOWER(email) = LOWER($1) LIMIT 1',
      [email]
    );
    return res.rows[0] ? this.mapAccount(res.rows[0]) : null;
  }

  async getAccountByGoogleSub(googleSub: string): Promise<AccountRecord | null> {
    const res = await this.pool.query<PgAccountRow>(
      'SELECT * FROM lutik_accounts WHERE google_sub = $1 LIMIT 1',
      [googleSub]
    );
    return res.rows[0] ? this.mapAccount(res.rows[0]) : null;
  }

  async getAccountByAppleSub(appleSub: string): Promise<AccountRecord | null> {
    const res = await this.pool.query<PgAccountRow>(
      'SELECT * FROM lutik_accounts WHERE apple_sub = $1 LIMIT 1',
      [appleSub]
    );
    return res.rows[0] ? this.mapAccount(res.rows[0]) : null;
  }

  async createAccount(input: {
    email: string;
    displayName: string;
    passwordHash?: string | null;
    googleSub?: string | null;
    appleSub?: string | null;
  }): Promise<AccountRecord> {
    const email = normalizeEmail(input.email);
    const now = Date.now();
    const id = `acc_${generateId().slice(0, 12)}`;
    const displayName = input.displayName.trim().slice(0, 32) || email.split('@')[0];

    try {
      const res = await this.pool.query<PgAccountRow>(
        `INSERT INTO lutik_accounts
           (id, email, display_name, password_hash, google_sub, apple_sub, max_character_slots, created_at, last_login_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING *`,
        [
          id,
          email,
          displayName,
          input.passwordHash ?? null,
          input.googleSub ?? null,
          input.appleSub ?? null,
          MAX_CHARACTER_SLOTS,
          now,
          now
        ]
      );
      return this.mapAccount(res.rows[0]);
    } catch (err: unknown) {
      const pgErr = err as { code?: string };
      if (pgErr.code === '23505') {
        throw new StoreError(409, 'An account with this email or sign-in provider already exists.');
      }
      throw err;
    }
  }

  async linkGoogleSub(accountId: string, googleSub: string): Promise<AccountRecord> {
    const now = Date.now();
    const res = await this.pool.query<PgAccountRow>(
      `UPDATE lutik_accounts SET google_sub = $1, last_login_at = $2 WHERE id = $3 RETURNING *`,
      [googleSub, now, accountId]
    );
    if (!res.rows[0]) throw new StoreError(404, 'Account not found.');
    return this.mapAccount(res.rows[0]);
  }

  async linkAppleSub(accountId: string, appleSub: string): Promise<AccountRecord> {
    const now = Date.now();
    const res = await this.pool.query<PgAccountRow>(
      `UPDATE lutik_accounts SET apple_sub = $1, last_login_at = $2 WHERE id = $3 RETURNING *`,
      [appleSub, now, accountId]
    );
    if (!res.rows[0]) throw new StoreError(404, 'Account not found.');
    return this.mapAccount(res.rows[0]);
  }

  async touchLogin(accountId: string): Promise<void> {
    await this.pool.query('UPDATE lutik_accounts SET last_login_at = $1 WHERE id = $2', [Date.now(), accountId]);
  }

  async listCharacters(accountId: string): Promise<StoredCharacterRecord[]> {
    const res = await this.pool.query<PgCharacterRow>(
      'SELECT * FROM lutik_characters WHERE account_id = $1 ORDER BY slot_index ASC',
      [accountId]
    );
    return res.rows.map((r) => this.mapCharacter(r));
  }

  async getCharacterById(characterId: string): Promise<StoredCharacterRecord | null> {
    const res = await this.pool.query<PgCharacterRow>('SELECT * FROM lutik_characters WHERE id = $1 LIMIT 1', [
      characterId
    ]);
    return res.rows[0] ? this.mapCharacter(res.rows[0]) : null;
  }

  async createCharacter(input: {
    accountId: string;
    name: string;
    classId: ClassId;
    slotIndex?: number;
    skipTutorial?: boolean;
  }): Promise<StoredCharacterRecord> {
    const acc = await this.getAccountById(input.accountId);
    if (!acc) throw new StoreError(404, 'Account not found.');

    const existing = await this.listCharacters(input.accountId);
    const slotIndex = pickAvailableSlot(existing, acc.maxCharacterSlots, input.slotIndex);
    const now = Date.now();
    const state = createNewPlayer(input.name, input.classId, {
      startOnTutorial: true,
      skipTutorial: Boolean(input.skipTutorial)
    });
    state.accountId = input.accountId;
    state.slotIndex = slotIndex;
    const clean = cleanStateForSave(state);

    try {
      const res = await this.pool.query<PgCharacterRow>(
        `INSERT INTO lutik_characters (id, account_id, slot_index, name, state_json, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7)
         RETURNING *`,
        [clean.id, input.accountId, slotIndex, clean.name, JSON.stringify(clean), now, now]
      );
      return this.mapCharacter(res.rows[0]);
    } catch (err: unknown) {
      const pgErr = err as { code?: string; constraint?: string };
      if (pgErr.code === '23505') {
        if (pgErr.constraint?.includes('name')) {
          throw new StoreError(409, 'That character name is already taken.');
        }
        throw new StoreError(409, 'That character slot is already occupied or name is taken.');
      }
      throw err;
    }
  }

  async saveCharacterState(player: PlayerState): Promise<void> {
    const clean = cleanStateForSave(player);
    const serialized = JSON.stringify(clean);
    const prev = this.characterWriteQueues.get(player.id) ?? Promise.resolve();
    const task = prev.catch(() => {}).then(async () => {
      await this.pool.query('UPDATE lutik_characters SET state_json = $1::jsonb, updated_at = $2 WHERE id = $3', [
        serialized,
        Date.now(),
        player.id
      ]);
    });
    this.characterWriteQueues.set(player.id, task);
    void task.finally(() => {
      if (this.characterWriteQueues.get(player.id) === task) {
        this.characterWriteQueues.delete(player.id);
      }
    });
    return task;
  }

  async deleteCharacter(accountId: string, characterId: string): Promise<boolean> {
    const res = await this.pool.query('DELETE FROM lutik_characters WHERE id = $1 AND account_id = $2', [
      characterId,
      accountId
    ]);
    return (res.rowCount ?? 0) > 0;
  }

  async resetAccount(accountId: string): Promise<{ deletedCount: number }> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const res = await client.query('DELETE FROM lutik_characters WHERE account_id = $1', [accountId]);
      await client.query('DELETE FROM lutik_shared_banks WHERE account_id = $1', [accountId]);
      await client.query('COMMIT');
      return { deletedCount: res.rowCount ?? 0 };
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  async deleteAccount(accountId: string): Promise<{ deletedCharacters: number }> {
    await this.sharedBankWriteQueues.get(accountId)?.catch(() => {});
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const charRes = await client.query('DELETE FROM lutik_characters WHERE account_id = $1', [accountId]);
      await client.query('DELETE FROM lutik_shared_banks WHERE account_id = $1', [accountId]);
      await client.query('DELETE FROM lutik_telemetry_events WHERE account_id = $1', [accountId]);
      await client.query('DELETE FROM lutik_accounts WHERE id = $1', [accountId]);
      await client.query('COMMIT');
      return { deletedCharacters: charRes.rowCount ?? 0 };
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw err;
    } finally {
      client.release();
    }
  }

  async savePlayerReport(report: PlayerReportRecord): Promise<void> {
    await this.pool.query(
      `INSERT INTO lutik_player_reports
         (id, reporter_account_id, reporter_char_id, reporter_name, target_name, target_char_id, reason, details, chat_snippet, zone_id, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       ON CONFLICT (id) DO NOTHING`,
      [
        report.id,
        report.reporterAccountId,
        report.reporterCharId,
        report.reporterName,
        report.targetName,
        report.targetCharId,
        report.reason,
        report.details,
        report.chatSnippet,
        report.zoneId,
        report.createdAt
      ]
    );
  }

  async listPlayerReports(limit = 100): Promise<PlayerReportRecord[]> {
    const capped = Math.max(1, Math.min(500, Math.floor(limit)));
    const res = await this.pool.query<PgPlayerReportRow>(
      'SELECT * FROM lutik_player_reports ORDER BY created_at DESC LIMIT $1',
      [capped]
    );
    return res.rows.map((r) => ({
      id: r.id,
      reporterAccountId: r.reporter_account_id,
      reporterCharId: r.reporter_char_id,
      reporterName: r.reporter_name,
      targetName: r.target_name,
      targetCharId: r.target_char_id,
      reason: r.reason as PlayerReportRecord['reason'],
      details: r.details,
      chatSnippet: r.chat_snippet,
      zoneId: r.zone_id,
      createdAt: Number(r.created_at)
    }));
  }

  async saveTelemetryEvent(event: TelemetryEventRecord): Promise<void> {
    await this.pool.query(
      `INSERT INTO lutik_telemetry_events
         (id, event_name, account_id, character_id, level, zone_id, meta_json, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8)
       ON CONFLICT (id) DO NOTHING`,
      [
        event.id,
        event.event,
        event.accountId,
        event.characterId,
        event.level,
        event.zoneId,
        JSON.stringify(event.meta ?? {}),
        event.createdAt
      ]
    );
  }

  async listTelemetryEvents(opts?: { sinceMs?: number; limit?: number }): Promise<TelemetryEventRecord[]> {
    const capped = Math.max(1, Math.min(50_000, Math.floor(opts?.limit ?? 20_000)));
    const sinceMs = typeof opts?.sinceMs === 'number' && Number.isFinite(opts.sinceMs) ? Math.floor(opts.sinceMs) : 0;
    const res = await this.pool.query<{
      id: string;
      event_name: string;
      account_id: string | null;
      character_id: string | null;
      level: number | null;
      zone_id: string | null;
      meta_json: Record<string, string | number | boolean> | null;
      created_at: string | number;
    }>(
      `SELECT id, event_name, account_id, character_id, level, zone_id, meta_json, created_at
       FROM lutik_telemetry_events
       WHERE created_at >= $1
       ORDER BY created_at DESC
       LIMIT $2`,
      [sinceMs, capped]
    );
    return res.rows.reverse().map((r) => ({
      id: r.id,
      event: r.event_name as TelemetryEventRecord['event'],
      accountId: r.account_id,
      characterId: r.character_id,
      level: r.level,
      zoneId: r.zone_id,
      meta: r.meta_json && Object.keys(r.meta_json).length > 0 ? r.meta_json : undefined,
      createdAt: Number(r.created_at)
    }));
  }

  async load(name: string): Promise<PlayerState | null> {
    const res = await this.pool.query<PgCharacterRow>(
      'SELECT * FROM lutik_characters WHERE LOWER(name) = LOWER($1) LIMIT 1',
      [name]
    );
    return res.rows[0] ? this.mapCharacter(res.rows[0]).state : null;
  }

  async save(player: PlayerState): Promise<void> {
    await this.saveCharacterState(player);
  }

  async loadGuilds(): Promise<GuildState[]> {
    const res = await this.pool.query<{ state_json: GuildState }>('SELECT state_json FROM lutik_guilds');
    return res.rows.map((r) => structuredClone(r.state_json));
  }

  private marketWriteQueue: Promise<void> = Promise.resolve();
  private guildWriteQueue: Promise<void> = Promise.resolve();
  private readonly characterWriteQueues = new Map<string, Promise<void>>();
  private readonly sharedBankWriteQueues = new Map<string, Promise<void>>();

  async saveGuilds(guilds: GuildState[]): Promise<void> {
    const snapshot = structuredClone(guilds);
    const task = this.guildWriteQueue.catch(() => {}).then(async () => {
      const now = Date.now();
      const keepIds = snapshot.map((g) => g.id);
      const client = await this.pool.connect();
      try {
        await client.query('BEGIN');
        if (keepIds.length === 0) {
          await client.query('DELETE FROM lutik_guilds');
        } else {
          await client.query('DELETE FROM lutik_guilds WHERE NOT (id = ANY($1::text[]))', [keepIds]);
          for (const g of snapshot) {
            await client.query(
              `INSERT INTO lutik_guilds (id, state_json, updated_at)
               VALUES ($1, $2::jsonb, $3)
               ON CONFLICT (id) DO UPDATE SET state_json = EXCLUDED.state_json, updated_at = EXCLUDED.updated_at`,
              [g.id, JSON.stringify(g), now]
            );
          }
        }
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        throw err;
      } finally {
        client.release();
      }
    });
    this.guildWriteQueue = task;
    return task;
  }

  async saveDirtyGuilds(upserts: GuildState[], deleteIds: string[]): Promise<void> {
    if (upserts.length === 0 && deleteIds.length === 0) return;
    const upsertSnap = structuredClone(upserts);
    const deleteSnap = [...deleteIds];
    const task = this.guildWriteQueue.catch(() => {}).then(async () => {
      const now = Date.now();
      const client = await this.pool.connect();
      try {
        await client.query('BEGIN');
        if (deleteSnap.length > 0) {
          await client.query('DELETE FROM lutik_guilds WHERE id = ANY($1::text[])', [deleteSnap]);
        }
        for (const g of upsertSnap) {
          await client.query(
            `INSERT INTO lutik_guilds (id, state_json, updated_at)
             VALUES ($1, $2::jsonb, $3)
             ON CONFLICT (id) DO UPDATE SET state_json = EXCLUDED.state_json, updated_at = EXCLUDED.updated_at`,
            [g.id, JSON.stringify(g), now]
          );
        }
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK').catch(() => {});
        throw err;
      } finally {
        client.release();
      }
    });
    this.guildWriteQueue = task;
    return task;
  }

  async loadMarket(): Promise<MarketPersistState> {
    const res = await this.pool.query<{ state_json: Partial<MarketPersistState> }>(
      'SELECT state_json FROM lutik_market WHERE id = $1 LIMIT 1',
      ['global']
    );
    const data = res.rows[0]?.state_json;
    return {
      listings: Array.isArray(data?.listings) ? structuredClone(data.listings) : [],
      buyOrders: Array.isArray(data?.buyOrders) ? structuredClone(data.buyOrders) : [],
      mailbox: Array.isArray(data?.mailbox) ? structuredClone(data.mailbox) : [],
      recentSales: Array.isArray(data?.recentSales) ? structuredClone(data.recentSales) : [],
      playerMail: Array.isArray(data?.playerMail) ? structuredClone(data.playerMail) : []
    };
  }

  async saveMarket(state: MarketPersistState): Promise<void> {
    const serialized = JSON.stringify(state);
    const task = this.marketWriteQueue.catch(() => {}).then(async () => {
      await this.pool.query(
        `INSERT INTO lutik_market (id, state_json, updated_at)
         VALUES ($1, $2::jsonb, $3)
         ON CONFLICT (id) DO UPDATE SET state_json = EXCLUDED.state_json, updated_at = EXCLUDED.updated_at`,
        ['global', serialized, Date.now()]
      );
    });
    this.marketWriteQueue = task;
    return task;
  }

  async loadSharedBank(accountId: string): Promise<ItemInstance[]> {
    const res = await this.pool.query<{ items_json: ItemInstance[] }>(
      'SELECT items_json FROM lutik_shared_banks WHERE account_id = $1 LIMIT 1',
      [accountId]
    );
    const items = res.rows[0]?.items_json;
    return Array.isArray(items) ? structuredClone(items) : [];
  }

  async saveSharedBank(accountId: string, items: ItemInstance[]): Promise<void> {
    const serialized = JSON.stringify(items);
    const prev = this.sharedBankWriteQueues.get(accountId) ?? Promise.resolve();
    const task = prev.catch(() => {}).then(async () => {
      await this.pool.query(
        `INSERT INTO lutik_shared_banks (account_id, items_json, updated_at)
         VALUES ($1, $2::jsonb, $3)
         ON CONFLICT (account_id) DO UPDATE SET items_json = EXCLUDED.items_json, updated_at = EXCLUDED.updated_at`,
        [accountId, serialized, Date.now()]
      );
    });
    this.sharedBankWriteQueues.set(accountId, task);
    void task.finally(() => {
      if (this.sharedBankWriteQueues.get(accountId) === task) {
        this.sharedBankWriteQueues.delete(accountId);
      }
    });
    return task;
  }

  async listAllCharacters(): Promise<PlayerState[]> {
    const res = await this.pool.query<PgCharacterRow>(
      'SELECT id, account_id, slot_index, name, state_json, created_at, updated_at FROM lutik_characters'
    );
    return res.rows.map((r) => this.mapCharacter(r).state);
  }
}
