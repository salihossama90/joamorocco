// Every email JOA sends, in the design approved for the booking confirmation
// (emails/booking-confirmation.html): red stripe, logo, greeting, a white
// card of details, a green button, signature, contact strip, green stripe.
// Tables and inline styles so it holds in Gmail, Outlook and iPhone Mail.
//
// Each template returns a spec of plain text; render() escapes it and builds
// both the HTML and the plain-text part from the same spec.
import { TOUR_META } from "../../../shared/tourMeta.mjs";
import { prettyDate } from "../../../shared/dates.mjs";
import { centsToUSD } from "../../../shared/pricing.mjs";

export const SITE = "https://joamorocco.com";
const PHONE = "+1 614 601 7897";
const WHATSAPP = "https://wa.me/16146017897";
const CONTACT = "contact@joamorocco.com";

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// escaped, with the writer's line breaks kept
const escLines = (s) => esc(s).replace(/\r?\n/g, "<br>");

const SERIF = "Georgia,'Times New Roman',serif";
const LINE = "border-top:1px solid #F0E8DA;";

/* ── shared pieces ── */

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
export function guestsLine({ adults, children = 0, toddlers = 0 }) {
  return [
    plural(adults, "adult", "adults"),
    children ? plural(children, "child", "children") : "",
    toddlers ? plural(toddlers, "toddler", "toddlers") : "",
  ].filter(Boolean).join(", ");
}
export const firstName = (name) => (name || "").trim().split(/\s+/)[0]?.slice(0, 40) || "traveller";
const tourName = (key) => TOUR_META[key]?.name || key;
const datesLine = (b) => `${prettyDate(b.startDate)} – ${prettyDate(b.endDate)}`;
const findLink = (reference) => `${SITE}/find-booking?ref=${encodeURIComponent(reference)}`;

/* ── HTML ── */

function cardHtml(card) {
  const rows = card.rows.map(([k, v, opt = {}], i) => {
    const sep = i ? LINE : "";
    const val = [
      opt.strong || opt.green ? "font-weight:bold;" : "",
      opt.green ? "color:#006233;" : "",
      opt.ref ? "font-weight:bold;letter-spacing:1px;" : "",
    ].join("");
    return `<tr><td style="padding:7px 0;color:#7a7a7a;${sep}">${esc(k)}</td><td align="right" style="padding:7px 0;${sep}${val}">${esc(v)}</td></tr>`;
  }).join("\n\t\t\t\t\t");
  return `
	<tr><td style="padding:28px 32px 0;">
		<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #E8DCC4;border-radius:6px;overflow:hidden;">${card.image ? `
			<tr><td style="font-size:0;line-height:0;"><img src="${esc(card.image)}" width="534" alt="" style="display:block;width:100%;height:auto;border:0;"></td></tr>` : ""}
			<tr><td style="padding:22px 24px 6px;">
				<p style="margin:0;font-size:12px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:#C49A50;">${esc(card.label)}</p>
				<p style="margin:6px 0 0;font-family:${SERIF};font-size:22px;line-height:28px;color:#006233;">${esc(card.heading)}</p>
			</td></tr>
			<tr><td style="padding:10px 24px 20px;">
				<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px;line-height:22px;">
					${rows}
				</table>
			</td></tr>
		</table>
	</td></tr>`;
}

// five tappable stars; each opens the review page with that rating chosen
function starsHtml(href) {
  const star = (n) =>
    `<a href="${esc(href(n))}" style="display:inline-block;padding:0 4px;font-size:34px;line-height:40px;color:#C49A50;text-decoration:none;">&#9733;</a>`;
  return `
	<tr><td align="center" style="padding:24px 32px 0;">
		${[1, 2, 3, 4, 5].map(star).join("")}
		<p style="margin:6px 0 0;font-size:13px;color:#7a7a7a;">Tap a star to start your review</p>
	</td></tr>`;
}

function buttonHtml(b) {
  return `
	<tr><td align="center" style="padding:28px 32px 0;">
		<a href="${esc(b.href)}" style="display:inline-block;background:#006233;color:#ffffff;text-decoration:none;font-size:14px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;padding:14px 30px;border-radius:4px;">${esc(b.label)}</a>${b.note ? `
		<p style="margin:12px 0 0;font-size:13px;line-height:19px;color:#7a7a7a;">${esc(b.note)}</p>` : ""}
	</td></tr>`;
}

function sectionHtml(s) {
  const paras = (s.paras || []).map((p, i) =>
    `<p style="margin:${i || s.heading ? "10px" : "0"} 0 0;font-size:15px;line-height:24px;color:#4a4a4a;">${escLines(p)}</p>`).join("\n\t\t");
  const list = s.list ? `
		<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:8px;font-size:15px;line-height:24px;color:#4a4a4a;">${s.list.map((li) => `
			<tr><td valign="top" style="padding:3px 10px 3px 0;color:#C49A50;">&#9670;</td><td style="padding:3px 0;">${esc(li)}</td></tr>`).join("")}
		</table>` : "";
  const quote = s.quote ? `
		<div style="margin-top:10px;padding:14px 18px;background:#ffffff;border-left:3px solid #C49A50;font-size:15px;line-height:24px;color:#2b2b2b;">${escLines(s.quote)}</div>` : "";
  return `
	<tr><td style="padding:32px 40px 0;">${s.heading ? `
		<p style="margin:0;font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#006233;">${esc(s.heading)}</p>` : ""}
		${paras}${list}${quote}
	</td></tr>`;
}

const SIGNOFF = `
	<tr><td style="padding:32px 40px 0;">
		<p style="margin:0;font-size:15px;line-height:24px;color:#4a4a4a;">With warm regards,</p>
		<p style="margin:4px 0 0;font-family:${SERIF};font-size:20px;color:#2b2b2b;">The JOA Morocco Team</p>
		<p style="margin:2px 0 0;font-size:13px;font-style:italic;color:#7a7a7a;">The best of Morocco — experienced the way it was meant to be</p>
	</td></tr>`;

// Same order and links as the site's icons (SocialMediaIcons.js). The
// Facebook, Instagram, TikTok and YouTube links are placeholders until the
// pages exist: update them here and there together.
const SOCIAL = [
  ["facebook", "Facebook", "https://www.facebook.com/"],
  ["instagram", "Instagram", "https://www.instagram.com/"],
  ["tiktok", "TikTok", "https://www.tiktok.com/"],
  ["youtube", "YouTube", "https://www.youtube.com/"],
  ["whatsapp", "WhatsApp", WHATSAPP],
];
const ICONS = `${SITE}/assets/email/icons`;
const contactItem = (icon, href, label, style = "color:#4a4a4a;") =>
  `<span style="display:inline-block;white-space:nowrap;padding:4px 9px;"><img src="${ICONS}/${icon}.png" width="16" height="16" alt="" style="display:inline-block;vertical-align:middle;border:0;margin-right:7px;"><a href="${href}" style="${style}text-decoration:none;vertical-align:middle;">${label}</a></span>`;

const CONTACT_STRIP = `
	<tr><td style="padding:28px 32px 32px;">
		<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #E8DCC4;">
			<tr><td align="center" style="padding:22px 0 0;font-size:0;line-height:0;">
				${SOCIAL.map(([icon, name, href]) => `<a href="${href}" style="display:inline-block;padding:0 6px;"><img src="${ICONS}/${icon}.png" width="36" height="36" alt="${name}" style="display:block;border:0;"></a>`).join("")}
			</td></tr>
			<tr><td align="center" style="padding:14px 0 0;font-size:14px;line-height:24px;">
				${contactItem("phone", "tel:+16146017897", PHONE)}
				${contactItem("email", `mailto:${CONTACT}`, CONTACT)}
				${contactItem("web", SITE, "joamorocco.com", "color:#C1272D;font-weight:bold;")}
			</td></tr>
		</table>
	</td></tr>`;

function html(spec) {
  const header = `
	<tr><td align="center" style="padding:16px 40px 0;">${spec.internal ? "" : `
		<p lang="ar" dir="rtl" style="margin:0 0 6px;font-family:'Amiri','Geeza Pro','Traditional Arabic','Arial',serif;font-size:24px;line-height:30px;color:#C49A50;">${spec.arabic || "مرحبا"}</p>`}
		<p style="margin:0;font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:${spec.eyebrowColor || "#006233"};">${esc(spec.eyebrow)}</p>
		<h1 style="margin:10px 0 0;font-family:${SERIF};font-weight:normal;font-size:28px;line-height:34px;color:#2b2b2b;">${esc(spec.title)}</h1>${(spec.intro || []).map((p) => `
		<p style="margin:16px 0 0;font-size:16px;line-height:25px;color:#4a4a4a;">${escLines(p)}</p>`).join("")}
	</td></tr>
	<tr><td align="center" style="padding:28px 0 0;"><table role="presentation" cellpadding="0" cellspacing="0"><tr>
		<td width="44" valign="middle" style="width:44px;"><div style="height:1px;background:#C49A50;font-size:1px;line-height:1px;">&nbsp;</div></td>
		<td valign="middle" style="padding:0 10px;font-size:0;line-height:0;"><img src="${SITE}/assets/email/star.png" width="18" height="18" alt="" style="display:block;width:18px;height:18px;border:0;"></td>
		<td width="44" valign="middle" style="width:44px;"><div style="height:1px;background:#C49A50;font-size:1px;line-height:1px;">&nbsp;</div></td>
	</tr></table></td></tr>`;

  const body = (spec.blocks || []).map((b) =>
    b.card ? cardHtml(b.card) : b.stars ? starsHtml(b.stars) : b.button ? buttonHtml(b.button) : sectionHtml(b.section)).join("");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(spec.subject)}</title>
</head>
<body style="margin:0;padding:0;background:#F0E4CE;">
<div style="display:none;max-height:0;overflow:hidden;">${esc(spec.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F0E4CE;">
<tr><td align="center" style="padding:28px 12px;">

<table role="presentation" width="600" cellpadding="0" cellspacing="0" background="${SITE}/assets/email/zellige-bg.jpg" style="width:100%;max-width:600px;background:#FAF6EF url(${SITE}/assets/email/zellige-bg.jpg) repeat;border-radius:6px;overflow:hidden;font-family:Helvetica,Arial,sans-serif;color:#2b2b2b;">
	<tr><td style="height:6px;background:#C1272D;font-size:0;line-height:0;">&nbsp;</td></tr>
	<tr><td align="center" style="padding:32px 32px 8px;">
		<a href="${SITE}"><img src="${SITE}/assets/logo.png" width="120" alt="JOA Morocco" style="display:block;width:120px;height:auto;border:0;"></a>
	</td></tr>
${header}${body}${spec.internal ? `
	<tr><td style="padding:0 0 32px;">&nbsp;</td></tr>` : SIGNOFF + CONTACT_STRIP}
	<tr><td style="height:6px;background:#006233;font-size:0;line-height:0;">&nbsp;</td></tr>
</table>

<p style="margin:16px 0 0;font-family:Helvetica,Arial,sans-serif;font-size:11px;color:#8a7a60;">JOA Morocco · Private guided tours of Morocco</p>
</td></tr>
</table>
</body>
</html>`;
}

/* ── plain text ── */

function text(spec) {
  const out = [spec.title, "", ...(spec.intro || []).flatMap((p) => [p, ""])];
  for (const b of spec.blocks || []) {
    if (b.card) {
      out.push(`${b.card.label.toUpperCase()}: ${b.card.heading}`);
      for (const [k, v] of b.card.rows) out.push(`${k}: ${v}`);
      out.push("");
    } else if (b.stars) {
      out.push(`Leave a review: ${b.stars(5)}`, "");
    } else if (b.button) {
      out.push(`${b.button.label}: ${b.button.href}`, ...(b.button.note ? [b.button.note] : []), "");
    } else {
      const s = b.section;
      if (s.heading) out.push(s.heading.toUpperCase());
      out.push(...(s.paras || []), ...(s.list || []).map((li) => `- ${li}`), ...(s.quote ? [s.quote] : []), "");
    }
  }
  if (!spec.internal) {
    out.push("With warm regards,", "The JOA Morocco Team", "",
      `Phone ${PHONE} · ${CONTACT} · ${SITE}`,
      SOCIAL.map(([, name, href]) => `${name}: ${href}`).join(" · "));
  }
  return out.join("\n");
}

export function render(spec) {
  return { subject: spec.subject, html: html(spec), text: text(spec) };
}

/* ── the emails ── */

// b: { name, reference, tour, startDate, endDate, adults, children, toddlers,
//      totalCents, paidCents, balanceDueDate }
export function bookingConfirmed(b) {
  const balance = Math.max(0, b.totalCents - b.paidCents);
  return render({
    subject: `Your JOA Morocco booking — ${b.reference}`,
    preheader: `Your Morocco journey is booked — reference ${b.reference}.`,
    eyebrow: "Booking confirmed",
    title: `Marhaba, ${firstName(b.name)}`,
    intro: ["Thank you for choosing JOA Morocco. Your private journey is reserved, and we can't wait to show you our country."],
    blocks: [
      { card: { label: "Your journey", heading: tourName(b.tour), rows: [
        ["Reference", b.reference, { ref: true }],
        ["Dates", datesLine(b)],
        ["Travellers", guestsLine(b)],
        ["Trip total", centsToUSD(b.totalCents)],
        ["Paid today", centsToUSD(b.paidCents), { green: true }],
        ["Balance", centsToUSD(balance)],
        ["Balance due", balance ? prettyDate(b.balanceDueDate) : "Paid in full"],
      ] } },
      { button: { label: "View your booking", href: findLink(b.reference),
        note: "Sign in with your reference and email to download your itinerary, pay your balance or add guests." } },
      { section: { heading: "What happens next", paras: [
        "Within two days we'll be in touch to say hello, answer any questions and learn what you'd love from your trip. Before you travel, you'll receive your guide's details and everything you need for your arrival.",
      ] } },
    ],
  });
}

// c: { name, about, when } — `when` only for a consultation request.
// Nothing the visitor typed is repeated here except their first name, so the
// form can't be used to send someone else a message.
export function contactReceived(c) {
  const consult = !!c.when;
  return render({
    subject: consult ? "Your JOA Morocco consultation request" : "We've received your message — JOA Morocco",
    preheader: "Thank you for reaching out. We'll reply within 24 hours.",
    eyebrow: consult ? "Consultation requested" : "Message received",
    title: `Thank you, ${firstName(c.name)}`,
    intro: [consult
      ? "We've received your request for a free trip consultation. We'll confirm the time by email within 24 hours, or suggest another if that slot doesn't work."
      : "We've received your message and will reply within 24 hours. If it's urgent, WhatsApp is the fastest way to reach us."],
    blocks: [
      ...(consult ? [{ card: { label: "Your request", heading: "Free trip consultation", rows: [["Requested time", c.when]] } }] : []),
      { card: { label: "While you wait", heading: tourName("kingdom"), image: `${SITE}/assets/email/kingdom-arches.jpg`, rows: [
        ["Length", "11 days, private"], ["Route", "Casablanca to Tangier"],
      ] } },
      { button: { label: "See the tour", href: `${SITE}/kingdom-of-morocco` } },
      { card: { label: "Or into the dunes", heading: tourName("desert"), image: `${SITE}/assets/email/desert-camp.jpg`, rows: [
        ["Length", "9 days, private"], ["Route", "Casablanca, Fes, the Sahara, Marrakech"],
      ] } },
      { button: { label: "See the tour", href: `${SITE}/desert` } },
      // custom trips start with a consultation, so those who asked for one skip this
      ...(consult ? [] : [
        { card: { label: "Or design your own", heading: "A journey made for you", image: `${SITE}/assets/email/custom.jpg`, rows: [
          ["Your dates", "Whenever suits you"], ["Your route", "The places you choose"], ["Your pace", "Slow, fast or in between"],
        ] } },
        { button: { label: "Plan my trip", href: `${SITE}/contact?topic=custom` } },
      ]),
    ],
  });
}

// For JOA: a new message from the contact form. Reply goes to the visitor.
export function contactNotice(c) {
  return render({
    internal: true,
    subject: `${c.when ? "Consultation" : "Website message"}: ${c.subject}`.slice(0, 140),
    preheader: `${c.name || c.email} wrote through joamorocco.com`,
    eyebrow: "New website message",
    title: c.name || c.email,
    intro: ["Reply to this email to answer them directly."],
    blocks: [
      { card: { label: "From the contact form", heading: c.subject, rows: [
        ["Name", c.name || "—"], ["Email", c.email],
        ...(c.when ? [["Requested call", c.when]] : []),
        ...(c.method ? [["Meet by", c.method]] : []),
        ...(c.phone ? [["Phone / WhatsApp", c.phone]] : []),
        ...(c.page ? [["Sent from", c.page]] : []),
      ] } },
      { section: { heading: "Message", quote: c.message || "(no message)" } },
    ],
  });
}

// b: booking fields + { paidNowCents, paidCents, last4 }
export function balancePaid(b) {
  const balance = Math.max(0, b.totalCents - b.paidCents);
  return render({
    subject: `Payment received — ${b.reference}`,
    preheader: balance ? `We've received ${centsToUSD(b.paidNowCents)}.` : "Your trip is paid in full.",
    eyebrow: "Payment received",
    title: `Thank you, ${firstName(b.name)}`,
    intro: [balance
      ? `We've received your payment of ${centsToUSD(b.paidNowCents)}. Here's where your trip stands.`
      : "We've received your final payment, and your trip is paid in full. All that's left is to pack."],
    blocks: [
      { card: { label: "Receipt", heading: tourName(b.tour), rows: [
        ["Reference", b.reference, { ref: true }],
        ["Dates", datesLine(b)],
        ["Amount paid", centsToUSD(b.paidNowCents), { green: true }],
        ...(b.last4 ? [["Card", `ending ${b.last4}`]] : []),
        ["Paid so far", centsToUSD(b.paidCents)],
        ["Trip total", centsToUSD(b.totalCents)],
        ["Balance", balance ? centsToUSD(balance) : "Paid in full", balance ? {} : { green: true }],
      ] } },
      { button: { label: "View your booking", href: findLink(b.reference) } },
    ],
  });
}

// b: booking fields (the new party) + { addedLine, oldTotalCents, paidNowCents, paidCents }
export function guestsAdded(b) {
  const balance = Math.max(0, b.totalCents - b.paidCents);
  return render({
    subject: `Your booking is updated — ${b.reference}`,
    preheader: `${b.addedLine} added to your trip.`,
    eyebrow: "Booking updated",
    title: `More company for the road, ${firstName(b.name)}`,
    intro: [`We've added ${b.addedLine} to your journey. Here are your updated trip details.`],
    blocks: [
      { card: { label: "Your journey", heading: tourName(b.tour), rows: [
        ["Reference", b.reference, { ref: true }],
        ["Dates", datesLine(b)],
        ["Travellers now", guestsLine(b)],
        ["New trip total", centsToUSD(b.totalCents)],
        ...(b.paidNowCents ? [["Paid today", centsToUSD(b.paidNowCents), { green: true }]] : []),
        ["Paid so far", centsToUSD(b.paidCents)],
        ["Balance", balance ? centsToUSD(balance) : "Paid in full"],
        ...(balance ? [["Balance due", prettyDate(b.balanceDueDate)]] : []),
      ] } },
      { button: { label: "View your booking", href: findLink(b.reference) } },
    ],
  });
}

// b: booking fields + { paidCents, balanceDueDate }
export function balanceReminder(b) {
  const balance = Math.max(0, b.totalCents - b.paidCents);
  return render({
    subject: `Your balance is due ${prettyDate(b.balanceDueDate)} — ${b.reference}`,
    preheader: `${centsToUSD(balance)} is due by ${prettyDate(b.balanceDueDate)}.`,
    eyebrow: "A friendly reminder",
    title: `Morocco is getting closer, ${firstName(b.name)}`,
    intro: [`Your remaining balance of ${centsToUSD(balance)} is due by ${prettyDate(b.balanceDueDate)}. You can pay it online in a couple of minutes.`],
    blocks: [
      { card: { label: "Your journey", heading: tourName(b.tour), rows: [
        ["Reference", b.reference, { ref: true }],
        ["Dates", datesLine(b)],
        ["Trip total", centsToUSD(b.totalCents)],
        ["Paid so far", centsToUSD(b.paidCents)],
        ["Balance", centsToUSD(balance), { strong: true }],
        ["Due by", prettyDate(b.balanceDueDate)],
      ] } },
      { button: { label: "Pay your balance", href: findLink(b.reference),
        note: "Enter the email you booked with, then choose Pay balance." } },
      { section: { paras: ["Already paid, or need a different arrangement? Just reply to this email and we'll sort it out."] } },
    ],
  });
}

// b: booking fields + { paidCents }
export function preTrip(b) {
  const balance = Math.max(0, b.totalCents - b.paidCents);
  return render({
    subject: `One week to go — your Morocco journey, ${b.reference}`,
    preheader: "Arrival, your guide and what to pack.",
    eyebrow: "One week to go",
    title: `Almost time, ${firstName(b.name)}`,
    intro: ["Your Moroccan journey begins in a week. Here's everything you need for a smooth arrival."],
    blocks: [
      { card: { label: "Your journey", heading: tourName(b.tour), image: `${SITE}/assets/email/${b.tour === "desert" ? "desert-camp" : b.tour}.jpg`, rows: [
        ["Reference", b.reference, { ref: true }],
        ["Dates", datesLine(b)],
        ["Travellers", guestsLine(b)],
        ["Balance", balance ? `${centsToUSD(balance)} still due` : "Paid in full", balance ? { strong: true } : { green: true }],
      ] } },
      { section: { heading: "Your arrival", paras: [
        `Your guide will meet you at arrivals at Casablanca Mohammed V Airport (CMN) on ${prettyDate(b.startDate)}. If you haven't sent us your flight number and landing time yet, please reply to this email with them.`,
      ] } },
      { section: { heading: "Your guide", paras: [
        "A few days before you land, we'll send your guide's name and WhatsApp number so you can say hello before you meet.",
      ] } },
      { section: { heading: "What to pack", list: [
        "Layers and a warm jacket: desert nights are cold, even when the days are hot",
        "Comfortable walking shoes for the medinas",
        "Clothes that cover shoulders and knees for mosques and villages",
        "A light scarf for sun and sand, plus sunscreen and sunglasses",
      ] } },
      { button: { label: "Download your itinerary", href: findLink(b.reference),
        note: "Your day-by-day plan is in your booking, ready to save to your phone." } },
    ],
  });
}

// b: booking fields + { reviewUrl } (a signed link; `stars` is appended)
export function reviewRequest(b) {
  const link = (n) => `${b.reviewUrl}&stars=${n}`;
  return render({
    subject: `How was Morocco, ${firstName(b.name)}?`,
    preheader: "Two minutes to tell future travellers about your journey.",
    eyebrow: "Shukran",
    arabic: "شكرا",
    title: `How was Morocco, ${firstName(b.name)}?`,
    intro: [`Thank you for travelling with us on ${tourName(b.tour)}. It was a joy to share our country with you.`,
      "Would you take two minutes to tell future travellers about your journey? A few honest words help a small company like ours more than you know."],
    blocks: [
      { stars: link },
      { button: { label: "Write your review", href: link(5) } },
      { section: { paras: ["Something we could have done better? Reply to this email. We read every message and we'd love to hear it."] } },
    ],
  });
}

// b: booking fields + { refundCents, paidCents, last4, cancelled }
export function refundIssued(b) {
  return render({
    subject: b.cancelled ? `Your booking is cancelled — ${b.reference}` : `Refund issued — ${b.reference}`,
    preheader: `${centsToUSD(b.refundCents)} is on its way back to you.`,
    eyebrow: b.cancelled ? "Booking cancelled" : "Refund issued",
    eyebrowColor: "#C1272D",
    title: `Your refund is on its way, ${firstName(b.name)}`,
    intro: [b.cancelled
      ? `Your booking has been cancelled and ${centsToUSD(b.refundCents)} has been refunded.`
      : `We've refunded ${centsToUSD(b.refundCents)} on your booking.`,
      "Refunds usually appear on your statement within 5 to 10 business days, depending on your bank."],
    blocks: [
      { card: { label: "Refund", heading: tourName(b.tour), rows: [
        ["Reference", b.reference, { ref: true }],
        ["Dates", datesLine(b)],
        ["Refunded", centsToUSD(b.refundCents), { green: true }],
        ...(b.last4 ? [["To card", `ending ${b.last4}`]] : []),
        ...(b.cancelled ? [["Status", "Cancelled"]] : [["Paid after refund", centsToUSD(b.paidCents)]]),
      ] } },
      { section: { paras: [b.cancelled
        ? "We're sorry we won't be showing you Morocco this time. Whenever you're ready to plan again, we'd love to hear from you."
        : "Questions about this refund? Just reply to this email."] } },
    ],
  });
}

// For JOA: a guest posted a review.
export function reviewNotice(r) {
  return render({
    internal: true,
    subject: `New ${r.stars}-star review — ${tourName(r.tour)}`,
    preheader: `${r.name} left a ${r.stars}-star review.`,
    eyebrow: "New review",
    title: `${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}`,
    intro: [`${r.name} reviewed ${tourName(r.tour)}. It's live on the site now.`],
    blocks: [
      { section: { heading: "Their review", quote: r.review } },
      { card: { label: "Booking", heading: tourName(r.tour), rows: [["Reference", r.reference, { ref: true }], ["Name shown", r.name]] } },
      { button: { label: "Manage reviews", href: `${SITE}/admin`, note: "Remove a review there if it's unfair. You can restore it later." } },
    ],
  });
}
