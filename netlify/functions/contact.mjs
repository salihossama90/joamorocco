// The contact forms (Contact page, tour pages): the message to JOA, with
// Reply going straight to the visitor, and a branded "we've got it" reply to
// the visitor. `website` is a hidden field only bots fill in.
import { json, error, requireMethod, parseBody } from "./_lib/respond.mjs";
import { sendEmail, mailConfigured, OWNER } from "./_lib/mail.mjs";
import { contactNotice, contactReceived } from "./_lib/emails.mjs";

const clip = (v, n) => String(v ?? "").trim().slice(0, n);
const EMAIL = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

export const handler = async (event) => {
  const bad = requireMethod(event, "POST");
  if (bad) return bad;
  if (!mailConfigured()) return error(503, "Messaging isn't configured yet.");
  const body = parseBody(event);
  if (!body) return error(400, "Invalid JSON");
  if (body.website) return json(200, { ok: true }); // a bot: pretend it went

  const c = {
    name: clip(body.name, 80),
    email: clip(body.email, 160),
    subject: clip(body.subject, 120) || "Website message",
    message: clip(body.message, 5000),
    when: clip(body.when, 120),
    method: clip(body.method, 60),
    phone: clip(body.phone, 40),
    page: clip(body.page, 120),
  };
  if (!EMAIL.test(c.email)) return error(400, "Please enter a valid email address.");
  if (!c.message && !c.when) return error(400, "Please write a message.");

  const toJoa = await sendEmail(OWNER(), contactNotice(c), { replyTo: c.email, copy: false, tag: "contact" });
  if (!toJoa) return error(502, "We couldn't send your message. Please email contact@joamorocco.com.");
  // the visitor's copy can't undo a message that already reached JOA
  await sendEmail(c.email, contactReceived(c), { copy: false, tag: "contact reply" });
  return json(200, { ok: true });
};
