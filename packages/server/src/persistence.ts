import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  normalizeLoadedPlayer,
  type CharacterStore,
  type PlayerState
} from '@lutik/shared';

export class FileCharacterStore implements CharacterStore {
  constructor(private readonly dirPath: string) {}

  private keyFor(name: string): string {
    return name.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
  }

  async load(name: string): Promise<PlayerState | null> {
    const filePath = join(this.dirPath, `${this.keyFor(name)}.json`);
    try {
      const text = await readFile(filePath, 'utf-8');
      const parsed = JSON.parse(text) as PlayerState;
      return normalizeLoadedPlayer(parsed);
    } catch {
      return null;
    }
  }

  async save(player: PlayerState): Promise<void> {
    await mkdir(this.dirPath, { recursive: true });
    const filePath = join(this.dirPath, `${this.keyFor(player.name)}.json`);
    const snapshot: PlayerState = {
      ...player,
      targetId: null,
      partyId: null,
      buffs: [],
      isAttacking: false
    };
    await writeFile(filePath, JSON.stringify(snapshot, null, 2), 'utf-8');
  }
}
