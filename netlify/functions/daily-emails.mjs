// Runs once a day (schedule in netlify.toml) and sends the emails that
// depend on the calendar. Each is logged in email_log, so a booking gets each
// one once, and a day the job misses is caught up on the next run.
//   balance reminder  from 7 days before the balance is due, while unpaid
//   pre-trip          from 7 days before the trip starts
//   review request    2 days after the trip ends (up to 30 days after)
import { getDb } from "./_lib/db.mjs";
import { ensureSchema } from "./_lib/schema.mjs";
import { mailConfigured } from "./_lib/mail.mjs";
import { sendBalanceReminder, sendPreTrip, sendReviewRequest } from "./_lib/notify.mjs";
import { BALANCE_DUE_DAYS } from "../../shared/payments.mjs";
import { addDays, todayYMD } from "../../shared/dates.mjs";

// Confirmed bookings in a start/end window that haven't had `kind` yet.
async function due(db, kind, column, from, to, extra = "") {
  const res = await db.execute({
    sql: `SELECT b.* FROM bookings b
            LEFT JOIN email_log l ON l.key = '${kind}:' || b.reference
           WHERE b.status = 'confirmed' AND l.key IS NULL
             AND b.${column} >= ? AND b.${column} <= ? ${extra}`,
    args: [from, to],
  });
  return res.rows;
}

export const handler = async () => {
  if (!mailConfigured()) return { statusCode: 200, body: "email not configured" };
  const db = await getDb();
  await ensureSchema(db);
  const today = todayYMD();
  const sent = { reminder: 0, pretrip: 0, review: 0 };
  const each = async (rows, send, kind) => {
    for (const row of rows) {
      try {
        if (await send(db, row)) sent[kind]++;
      } catch (err) {
        console.error(kind, row.reference, err?.message);
      }
    }
  };

  // the balance falls due within a week (start date within 45 + 7 days)
  await each(await due(db, "reminder", "start_date", addDays(today, 1), addDays(today, BALANCE_DUE_DAYS + 7)),
    sendBalanceReminder, "reminder");
  await each(await due(db, "pretrip", "start_date", addDays(today, 1), addDays(today, 7)), sendPreTrip, "pretrip");
  await each(await due(db, "review", "end_date", addDays(today, -30), addDays(today, -2),
    "AND NOT EXISTS (SELECT 1 FROM reviews r WHERE r.booking_id = b.id)"), sendReviewRequest, "review");

  console.log("daily emails", today, JSON.stringify(sent));
  return { statusCode: 200, body: JSON.stringify(sent) };
};
