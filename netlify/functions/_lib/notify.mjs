// Sending the guest emails for things that happen to a booking. Each one is
// keyed in email_log so it goes out once, however many paths reach it.
import { decrypt, reviewToken } from "./crypto.mjs";
import { balanceDueDate } from "../../../shared/payments.mjs";
import { sendEmail } from "./mail.mjs";
import { claimEmail, releaseEmail } from "./schema.mjs";
import { SITE, balancePaid, guestsAdded, balanceReminder, preTrip, reviewRequest, refundIssued } from "./emails.mjs";

async function paidSoFar(db, bookingId) {
  const res = await db.execute({
    sql: `SELECT COALESCE(SUM(amount_cents), 0) AS paid FROM transactions
           WHERE booking_id = ? AND status IN ('paid', 'test')`,
    args: [bookingId],
  });
  return Number(res.rows[0]?.paid || 0);
}

// Everything the templates need about a booking row.
export async function bookingFacts(db, row) {
  return {
    name: decrypt(row.contact_name),
    email: decrypt(row.contact_email),
    reference: row.reference,
    tour: row.tour_key,
    startDate: row.start_date,
    endDate: row.end_date,
    adults: Number(row.adults),
    children: Number(row.children),
    toddlers: Number(row.toddlers),
    totalCents: Number(row.total_cents),
    paidCents: await paidSoFar(db, row.id),
    balanceDueDate: balanceDueDate(row.start_date),
  };
}

// Sends once per key; a failed send frees the key so it can be retried.
async function sendOnce(db, key, to, mail) {
  if (!(await claimEmail(db, key))) return false;
  const sent = await sendEmail(to, mail, { tag: key });
  if (!sent) await releaseEmail(db, key);
  return sent;
}

const count = (n, one, many) => (n > 0 ? `${n} ${n === 1 ? one : many}` : "");
function addedLine(before, after) {
  const parts = [
    count(after.adults - Number(before.adults), "adult", "adults"),
    count(after.children - Number(before.children), "child", "children"),
    count(after.toddlers - Number(before.toddlers), "toddler", "toddlers"),
  ].filter(Boolean);
  return parts.length > 1 ? `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}` : parts[0] || "guests";
}

// A balance payment recorded (pi: the Stripe payment).
export async function notifyBalancePaid(db, row, pi, last4) {
  const b = await bookingFacts(db, row);
  return sendOnce(db, `paid:${pi.id}`, b.email, balancePaid({ ...b, paidNowCents: pi.amount_received, last4 }));
}

// Guests added; `before` is the row as it was. pi is null when nothing was due.
export async function notifyGuestsAdded(db, before, after, pi) {
  const b = await bookingFacts(db, after);
  const key = pi ? `seats:${pi.id}` : `seats:${after.reference}:${b.adults}-${b.children}-${b.toddlers}`;
  return sendOnce(db, key, b.email, guestsAdded({
    ...b, addedLine: addedLine(before, b), paidNowCents: pi ? pi.amount_received : 0,
  }));
}

// A refund made in Stripe (charge: the refunded charge, refundCents: this refund).
export async function notifyRefund(db, row, charge, refundCents, cancelled) {
  const b = await bookingFacts(db, row);
  return sendOnce(db, `refund:${charge.id}:${charge.amount_refunded}`, b.email, refundIssued({
    ...b, refundCents, cancelled, last4: charge.payment_method_details?.card?.last4 || "",
  }));
}

/* ── the daily emails ── */

export async function sendBalanceReminder(db, row) {
  const b = await bookingFacts(db, row);
  if (b.totalCents - b.paidCents <= 0) return false;
  return sendOnce(db, `reminder:${row.reference}`, b.email, balanceReminder(b));
}

export async function sendPreTrip(db, row) {
  const b = await bookingFacts(db, row);
  return sendOnce(db, `pretrip:${row.reference}`, b.email, preTrip(b));
}

export async function sendReviewRequest(db, row) {
  const b = await bookingFacts(db, row);
  const reviewUrl = `${SITE}/review?t=${encodeURIComponent(reviewToken(row.reference))}`;
  return sendOnce(db, `review:${row.reference}`, b.email, reviewRequest({ ...b, reviewUrl }));
}
