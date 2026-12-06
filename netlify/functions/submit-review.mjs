import { getDb } from "./_lib/db.mjs";
import { json, error, requireMethod, parseBody } from "./_lib/respond.mjs";
import { reviewableBooking } from "./_lib/bookings.mjs";
import { ensureSchema } from "./_lib/schema.mjs";
import { sendEmail, OWNER } from "./_lib/mail.mjs";
import { reviewNotice } from "./_lib/emails.mjs";
import { todayYMD } from "../../shared/dates.mjs";

// One review per booking, once the trip has begun. JOA is emailed each one
// and can remove it from the site at /admin.
export const handler = async (event) => {
  const bad = requireMethod(event, "POST");
  if (bad) return bad;

  const body = parseBody(event);
  if (!body) return error(400, "Invalid JSON");

  const stars = parseInt(body.stars, 10);
  const review = (body.review || "").trim();
  if (!(stars >= 1 && stars <= 5)) return error(400, "Please choose a rating from 1 to 5 stars.");
  if (!review) return error(400, "Please write a short review.");

  const db = await getDb();
  await ensureSchema(db);
  const row = await reviewableBooking(db, event, body);
  if (!row || row.status === "cancelled") {
    return error(403, "We couldn't verify a booking for this review. Check your confirmation code and email.");
  }
  if (row.start_date > todayYMD()) {
    return error(403, "You can leave a review once your trip has begun. We can't wait to hear about it!");
  }

  const existing = await db.execute({
    sql: `SELECT id FROM reviews WHERE booking_id = ? LIMIT 1`,
    args: [row.id],
  });
  if (existing.rows.length) {
    return error(409, "You've already left a review for this trip. Thank you!");
  }

  const name = ((body.name || "").trim() || "Traveler").slice(0, 60);
  const text = review.slice(0, 1000);
  await db.execute({
    sql: `INSERT INTO reviews (booking_id, tour_key, name, stars, review)
          VALUES (?, ?, ?, ?, ?)`,
    args: [row.id, row.tour_key, name, stars, text],
  });

  await sendEmail(OWNER(), reviewNotice({ name, stars, review: text, tour: row.tour_key, reference: row.reference }),
    { copy: false, tag: `review ${row.reference}` });

  return json(200, { ok: true });
};
