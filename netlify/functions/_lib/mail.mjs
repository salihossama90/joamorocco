// Email from contact@joamorocco.com through Google Workspace (SMTP with an
// app password). SMTP_USER / SMTP_PASS are set in Netlify; without them no
// email is sent and the browser falls back to EmailJS.
import nodemailer from "nodemailer";
import { TOUR_META } from "../../../shared/tourMeta.mjs";
import { prettyDate } from "../../../shared/dates.mjs";
import { centsToUSD } from "../../../shared/pricing.mjs";
import { bookingEmailHtml, bookingEmailText } from "./bookingEmail.mjs";

export const mailConfigured = () => !!(process.env.SMTP_USER && process.env.SMTP_PASS);

let transport;
function getTransport() {
  transport ||= nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transport;
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
function guestsLine(adults, children, toddlers) {
  return [
    plural(adults, "adult", "adults"),
    children ? plural(children, "child", "children") : "",
    toddlers ? plural(toddlers, "toddler", "toddlers") : "",
  ].filter(Boolean).join(", ");
}

// Never throws: the booking is already made, so a failed email is only logged.
export async function sendBookingEmail({ name, email, reference, tour, startDate, endDate,
  adults, children, toddlers, totalCents, paidCents, balanceDueDate }) {
  if (!mailConfigured() || !email) return false;
  const balance = Math.max(0, totalCents - paidCents);
  const v = {
    to_name: (name || "").split(" ")[0] || "traveller",
    reference,
    tour_name: TOUR_META[tour]?.name || tour,
    start_date: prettyDate(startDate),
    end_date: prettyDate(endDate),
    guests: guestsLine(adults, children, toddlers),
    total: centsToUSD(totalCents),
    paid_today: centsToUSD(paidCents),
    balance: centsToUSD(balance),
    balance_due: balance ? prettyDate(balanceDueDate) : "Paid in full",
  };
  try {
    await getTransport().sendMail({
      from: { name: "JOA Morocco", address: process.env.SMTP_USER },
      to: email,
      bcc: process.env.SMTP_USER, // a copy of every confirmation for JOA
      replyTo: "contact@joamorocco.com",
      subject: `Your JOA Morocco booking — ${reference}`,
      html: bookingEmailHtml(v),
      text: bookingEmailText(v),
    });
    return true;
  } catch (err) {
    console.error("booking email failed", reference, err?.message);
    return false;
  }
}
