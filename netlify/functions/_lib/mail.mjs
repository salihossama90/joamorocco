// Email from contact@joamorocco.com through Google Workspace (SMTP with an
// app password). SMTP_USER / SMTP_PASS are set in Netlify; without them no
// email is sent (and the browser falls back to EmailJS where it can).
import nodemailer from "nodemailer";
import { bookingConfirmed } from "./emails.mjs";

export const mailConfigured = () => !!(process.env.SMTP_USER && process.env.SMTP_PASS);
export const OWNER = () => process.env.SMTP_USER;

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

// mail: { subject, html, text } from emails.mjs. Guests' emails carry a
// blind copy to JOA so you see everything your customers see; `copy: false`
// for the notices that already go to JOA. Never throws: returns whether it
// was sent, and a failure is only logged.
export async function sendEmail(to, mail, { replyTo = "contact@joamorocco.com", copy = true, tag = "" } = {}) {
  if (!mailConfigured() || !to) return false;
  try {
    await getTransport().sendMail({
      from: { name: "JOA Morocco", address: process.env.SMTP_USER },
      to,
      ...(copy && to !== OWNER() ? { bcc: OWNER() } : {}),
      replyTo,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    });
    return true;
  } catch (err) {
    console.error("email failed", tag, err?.message);
    return false;
  }
}

export function sendBookingEmail(b) {
  return sendEmail(b.email, bookingConfirmed(b), { tag: b.reference });
}
