// The owner's review manager (/admin). Every call carries ADMIN_PASSWORD
// (set in Netlify with scripts/admin-password.sh).
//   { action: "list" }                 every review, removed ones included
//   { action: "hide" | "restore", id } take a review off the site / put it back
//   { action: "delete", id }           delete a removed review for good
import { getDb } from "./_lib/db.mjs";
import { json, error, requireMethod, parseBody } from "./_lib/respond.mjs";
import { sameSecret } from "./_lib/crypto.mjs";
import { ensureSchema } from "./_lib/schema.mjs";
import { TOUR_META } from "../../shared/tourMeta.mjs";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export const handler = async (event) => {
  const bad = requireMethod(event, "POST");
  if (bad) return bad;
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || expected.length < 12) return error(503, "The admin password isn't set up yet.");
  const body = parseBody(event);
  if (!body) return error(400, "Invalid JSON");
  if (!sameSecret(body.password, expected)) {
    await wait(800); // slows down guessing
    return error(401, "That password isn't right.");
  }

  const db = await getDb();
  await ensureSchema(db);
  const id = Number(body.id);

  if (body.action === "hide" || body.action === "restore") {
    await db.execute({
      sql: `UPDATE reviews SET hidden_at = ${body.action === "hide" ? "datetime('now')" : "NULL"} WHERE id = ?`,
      args: [id],
    });
  } else if (body.action === "delete") {
    // only once removed, so a single click can't erase a live review
    await db.execute({ sql: `DELETE FROM reviews WHERE id = ? AND hidden_at IS NOT NULL`, args: [id] });
  } else if (body.action !== "list") {
    return error(400, "Unknown action.");
  }

  const res = await db.execute(
    `SELECT r.id, r.name, r.stars, r.review, r.tour_key, r.created_at, r.hidden_at, b.reference
       FROM reviews r LEFT JOIN bookings b ON b.id = r.booking_id
      ORDER BY r.created_at DESC`
  );
  return json(200, {
    reviews: res.rows.map((r) => ({
      id: Number(r.id),
      name: r.name,
      stars: Number(r.stars),
      review: r.review,
      tour: TOUR_META[r.tour_key]?.name || r.tour_key,
      reference: r.reference,
      createdAt: r.created_at,
      hidden: !!r.hidden_at,
    })),
  });
};
