// What the review page shows for the signed link in the after-trip email:
// the trip and the guest's first name. POST { token }.
import { getDb } from "./_lib/db.mjs";
import { json, error, requireMethod, parseBody } from "./_lib/respond.mjs";
import { decrypt } from "./_lib/crypto.mjs";
import { reviewableBooking } from "./_lib/bookings.mjs";
import { firstName } from "./_lib/emails.mjs";
import { todayYMD } from "../../shared/dates.mjs";

export const handler = async (event) => {
  const bad = requireMethod(event, "POST");
  if (bad) return bad;
  const body = parseBody(event);
  if (!body?.token) return error(400, "Missing link.");

  const db = await getDb();
  const row = await reviewableBooking(db, event, { token: body.token });
  if (!row || row.status === "cancelled") return error(404, "This review link isn't valid. Please use the link from your email.");

  const done = await db.execute({ sql: `SELECT 1 FROM reviews WHERE booking_id = ? LIMIT 1`, args: [row.id] });
  return json(200, {
    tourKey: row.tour_key,
    firstName: firstName(decrypt(row.contact_name)),
    startDate: row.start_date,
    endDate: row.end_date,
    started: row.start_date <= todayYMD(),
    hasReview: done.rows.length > 0,
  });
};
