import { db } from '../database/db';
import { getPool, isPostgresEnabled } from '../database/pgAdapter';

const MONTH_CODES: Record<number, string> = {
  1: 'JA',
  2: 'FB',
  3: 'MR',
  4: 'AP',
  5: 'MY',
  6: 'JN',
  7: 'JL',
  8: 'AG',
  9: 'SP',
  10: 'OC',
  11: 'NV',
  12: 'DC',
};

const CONFIG_KEY = 'registration_code_seq';

/**
 * Formats a 1-based sequence number into the Notutorr registration code:
 * NT<YY><MM><2-letter-month><Series><001..1000>
 * Example: seq=1 in Dec 2026 -> NT2612DCA001
 * After 1000 in Series A (seq=1001) -> NT2612DCB001
 */
export function formatRegistrationCode(seq: number, date: Date = new Date()): string {
  const safeSeq = Math.max(1, Math.floor(seq));
  const yy = String(date.getFullYear()).slice(-2);
  const monthNum = date.getMonth() + 1;
  const mm = String(monthNum).padStart(2, '0');
  const monthLetters = MONTH_CODES[monthNum] || 'XX';

  const seriesIndex = Math.floor((safeSeq - 1) / 1000);
  const seriesChar = String.fromCharCode(65 + (seriesIndex % 26));
  const numInSeries = ((safeSeq - 1) % 1000) + 1;
  const numStr = String(numInSeries).padStart(3, '0');

  return `NT${yy}${mm}${monthLetters}${seriesChar}${numStr}`;
}

/**
 * Atomically allocates the next sequential Notutorr registration code.
 * First registration returns NT2612DCA001 (in Dec 2026).
 */
export async function allocateNextRegistrationCode(date: Date = new Date()): Promise<{
  code: string;
  sequence: number;
}> {
  let seq = 1;

  if (isPostgresEnabled()) {
    const p = getPool();
    await p.query(
      `CREATE TABLE IF NOT EXISTS app_configs (
         key TEXT PRIMARY KEY,
         value JSONB NOT NULL,
         updated_at TIMESTAMPTZ DEFAULT NOW()
       )`
    );

    const result = await p.query(
      `INSERT INTO app_configs (key, value, updated_at)
       VALUES ($1, jsonb_build_object('lastSeq', 1), NOW())
       ON CONFLICT (key) DO UPDATE
       SET value = jsonb_build_object(
             'lastSeq',
             COALESCE((app_configs.value->>'lastSeq')::int, 0) + 1
           ),
           updated_at = NOW()
       RETURNING (value->>'lastSeq')::int AS seq`,
      [CONFIG_KEY]
    );
    seq = Number(result.rows[0]?.seq || 1);
  } else {
    db.update((draft) => {
      const store = draft as unknown as Record<string, any>;
      const next = Number(store.registrationCodeSeq || 0) + 1;
      store.registrationCodeSeq = next;
      seq = next;
    });
  }

  return {
    code: formatRegistrationCode(seq, date),
    sequence: seq,
  };
}
