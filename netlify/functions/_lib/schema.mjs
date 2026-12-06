// Schema additions after launch, applied on first use so the live database
// needs no manual step (scripts/setup-db.mjs runs the same for a fresh one).
//   email_log         one row per email that must only ever go out once
//   reviews.hidden_at set when JOA removes a review from the site
let ready = null;

export async function migrateExtras(db) {
  await db.execute(`CREATE TABLE IF NOT EXISTS email_log (
     key TEXT PRIMARY KEY,
     sent_at TEXT NOT NULL DEFAULT (datetime('now'))
   )`);
  const cols = await db.execute(`PRAGMA table_info(reviews)`);
  if (!cols.rows.some((c) => c.name === "hidden_at")) {
    await db.execute(`ALTER TABLE reviews ADD COLUMN hidden_at TEXT`);
  }
}

export function ensureSchema(db) {
  ready ||= migrateExtras(db).catch((err) => {
    ready = null;
    throw err;
  });
  return ready;
}

// Claims an email key; true only for the first caller, so two runs (or the
// browser and Stripe's webhook) never send the same email twice.
export async function claimEmail(db, key) {
  await ensureSchema(db);
  const res = await db.execute({ sql: `INSERT OR IGNORE INTO email_log (key) VALUES (?)`, args: [key] });
  return res.rowsAffected > 0;
}

// Gives the key back when the email couldn't be sent, so the next run retries.
export async function releaseEmail(db, key) {
  await db.execute({ sql: `DELETE FROM email_log WHERE key = ?`, args: [key] });
}
