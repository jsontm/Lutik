import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FileAccountStore, PostgresAccountStore, type AccountStore } from './accountStore.js';
import { ensureAppReviewDemoAccount, parseReviewDemoEnv } from './reviewDemoSeed.js';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const SAVE_DIR = process.env.LUTIK_SAVE_DIR ?? join(__dirname, '..', 'data', 'saves');

async function main(): Promise<void> {
  const config = parseReviewDemoEnv(process.env);
  if (!config) {
    console.error(
      'Set LUTIK_REVIEW_DEMO_EMAIL and LUTIK_REVIEW_DEMO_PASSWORD before running seed:review.'
    );
    process.exit(1);
  }

  const reset = process.argv.includes('--reset');
  const databaseUrl = process.env.DATABASE_URL;
  const store: AccountStore = databaseUrl
    ? new PostgresAccountStore(databaseUrl)
    : new FileAccountStore(SAVE_DIR);

  await store.init();
  try {
    const result = await ensureAppReviewDemoAccount(store, config, { reset });
    console.log(
      `[Lutik Review Seed] backend=${store.backend} email=${result.email} createdAccount=${result.createdAccount} seeded=[${result.seededCharacters.join(', ')}] existing=[${result.existingCharacters.join(', ')}]`
    );
  } finally {
    await store.close();
  }
}

void main().catch((err) => {
  console.error('[Lutik Review Seed] Failed:', err);
  process.exit(1);
});
