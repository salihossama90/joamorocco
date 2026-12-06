// Stripe's own notice that a payment succeeded — the safety net if a guest
// closes the page between paying and the booking being recorded. Signed with
// STRIPE_WEBHOOK_SECRET; the same idempotent code as the browser path runs.
// Also hears about refunds made in the Stripe dashboard (charge.refunded):
// the refund is recorded on the booking and the guest is emailed.
import { getDb } from "./_lib/db.mjs";
import { verifyWebhook, getPaymentIntent } from "./_lib/stripe.mjs";
import { finalizeBooking, finalizeExtra, paidCents } from "./_lib/finalize.mjs";
import { notifyRefund } from "./_lib/notify.mjs";

const ok = (msg = "ok") => ({ statusCode: 200, body: msg });

export const handler = async (event) => {
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "Method Not Allowed" };
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return ok("webhook not configured");

  const raw = event.isBase64Encoded ? Buffer.from(event.body || "", "base64").toString("utf8") : event.body || "";
  const sig = event.headers?.["stripe-signature"] || event.headers?.["Stripe-Signature"];
  if (!verifyWebhook(raw, sig, secret)) return { statusCode: 400, body: "Bad signature" };

  let evt;
  try {
    evt = JSON.parse(raw);
  } catch {
    return { statusCode: 400, body: "Bad payload" };
  }
  if (evt.type === "charge.refunded") {
    try {
      await recordRefund(await getDb(), evt);
    } catch (err) {
      console.error("refund handling failed", err?.message);
      return { statusCode: 500, body: "retry" };
    }
    return ok();
  }
  if (evt.type !== "payment_intent.succeeded") return ok("ignored");

  try {
    const pi = await getPaymentIntent(evt.data.object.id);
    const db = await getDb();
    const purpose = pi.metadata?.purpose;
    if (purpose === "booking") await finalizeBooking(db, pi);
    else if (purpose === "balance" || purpose === "add_seats") await finalizeExtra(db, pi);
  } catch {
    // Already handled, refunded or not ours — nothing for Stripe to retry.
  }
  return ok();
};

// A refund on a payment that paid for a booking: a negative transaction keeps
// the balance right; refunding everything cancels the booking (freeing its
// dates). Refunds of payments that never became bookings are skipped.
async function recordRefund(db, evt) {
  const charge = evt.data.object;
  const before = Number(evt.data.previous_attributes?.amount_refunded ?? 0);
  const refundCents = Number(charge.amount_refunded) - before;
  if (!charge.payment_intent || refundCents <= 0) return;

  const paid = await db.execute({
    sql: `SELECT booking_id FROM transactions WHERE provider_ref = ? LIMIT 1`,
    args: [charge.payment_intent],
  });
  const bookingId = paid.rows[0]?.booking_id;
  if (!bookingId) return;

  try {
    await db.execute({
      sql: `INSERT INTO transactions
              (booking_id, amount_cents, method, status, provider, provider_ref, card_last4, kind)
            VALUES (?, ?, 'card', 'paid', 'stripe', ?, ?, 'refund')`,
      args: [bookingId, -refundCents, `${charge.id}:refunded:${charge.amount_refunded}`,
        charge.payment_method_details?.card?.last4 || null],
    });
  } catch {
    return; // recorded already (Stripe sent this event twice)
  }

  let row = (await db.execute({ sql: `SELECT * FROM bookings WHERE id = ?`, args: [bookingId] })).rows[0];
  const cancelled = (await paidCents(db, bookingId)) <= 0;
  if (cancelled && row.status !== "cancelled") {
    await db.execute({ sql: `UPDATE bookings SET status = 'cancelled' WHERE id = ?`, args: [bookingId] });
    row = { ...row, status: "cancelled" };
  }
  await notifyRefund(db, row, charge, refundCents, cancelled);
}
