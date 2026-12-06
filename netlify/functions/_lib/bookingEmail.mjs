// The booking confirmation email: the design approved from
// emails/booking-confirmation.html, filled in on the server. Tables and
// inline styles so it holds in Gmail, Outlook and iPhone Mail.
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// v: { to_name, reference, tour_name, start_date, end_date, guests, total,
//      paid_today, balance, balance_due } — plain text, escaped here
export function bookingEmailHtml(raw) {
  const v = Object.fromEntries(Object.entries(raw).map(([k, x]) => [k, esc(x)]));
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Your JOA Morocco booking</title>
</head>
<body style="margin:0;padding:0;background:#F0E4CE;">
<div style="display:none;max-height:0;overflow:hidden;">Your Morocco journey is booked — reference ${v.reference}.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F0E4CE;">
<tr><td align="center" style="padding:28px 12px;">

<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#FAF6EF;border-radius:6px;overflow:hidden;font-family:Helvetica,Arial,sans-serif;color:#2b2b2b;">

	<!-- flag stripe -->
	<tr><td style="height:6px;background:#C1272D;font-size:0;line-height:0;">&nbsp;</td></tr>

	<!-- logo -->
	<tr><td align="center" style="padding:32px 32px 8px;">
		<a href="https://joamorocco.com"><img src="https://joamorocco.com/assets/logo.png" width="120" alt="JOA Morocco" style="display:block;width:120px;height:auto;border:0;"></a>
	</td></tr>

	<!-- greeting -->
	<tr><td align="center" style="padding:16px 40px 0;">
		<p style="margin:0;font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#006233;">Booking confirmed</p>
		<h1 style="margin:10px 0 0;font-family:Georgia,'Times New Roman',serif;font-weight:normal;font-size:28px;line-height:34px;color:#2b2b2b;">Marhaba, ${v.to_name}</h1>
		<p style="margin:16px 0 0;font-size:16px;line-height:25px;color:#4a4a4a;">Thank you for choosing JOA Morocco. Your private journey is reserved, and we can't wait to show you our country.</p>
	</td></tr>

	<!-- gold rule -->
	<tr><td align="center" style="padding:28px 0 0;"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="width:60px;height:1px;background:#C49A50;font-size:0;line-height:0;">&nbsp;</td></tr></table></td></tr>

	<!-- booking card -->
	<tr><td style="padding:28px 32px 0;">
		<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #E8DCC4;border-radius:6px;">
			<tr><td style="padding:22px 24px 6px;">
				<p style="margin:0;font-size:12px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;color:#C49A50;">Your journey</p>
				<p style="margin:6px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:22px;line-height:28px;color:#006233;">${v.tour_name}</p>
			</td></tr>
			<tr><td style="padding:10px 24px 20px;">
				<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px;line-height:22px;">
					<tr><td style="padding:7px 0;color:#7a7a7a;">Reference</td><td align="right" style="padding:7px 0;font-weight:bold;letter-spacing:1px;">${v.reference}</td></tr>
					<tr><td style="padding:7px 0;color:#7a7a7a;border-top:1px solid #F0E8DA;">Dates</td><td align="right" style="padding:7px 0;border-top:1px solid #F0E8DA;">${v.start_date} – ${v.end_date}</td></tr>
					<tr><td style="padding:7px 0;color:#7a7a7a;border-top:1px solid #F0E8DA;">Travellers</td><td align="right" style="padding:7px 0;border-top:1px solid #F0E8DA;">${v.guests}</td></tr>
					<tr><td style="padding:7px 0;color:#7a7a7a;border-top:1px solid #F0E8DA;">Trip total</td><td align="right" style="padding:7px 0;border-top:1px solid #F0E8DA;">${v.total}</td></tr>
					<tr><td style="padding:7px 0;color:#7a7a7a;border-top:1px solid #F0E8DA;">Paid today</td><td align="right" style="padding:7px 0;border-top:1px solid #F0E8DA;color:#006233;font-weight:bold;">${v.paid_today}</td></tr>
					<tr><td style="padding:7px 0;color:#7a7a7a;border-top:1px solid #F0E8DA;">Balance</td><td align="right" style="padding:7px 0;border-top:1px solid #F0E8DA;">${v.balance}</td></tr>
					<tr><td style="padding:7px 0;color:#7a7a7a;border-top:1px solid #F0E8DA;">Balance due</td><td align="right" style="padding:7px 0;border-top:1px solid #F0E8DA;">${v.balance_due}</td></tr>
				</table>
			</td></tr>
		</table>
	</td></tr>

	<!-- button -->
	<tr><td align="center" style="padding:28px 32px 0;">
		<a href="https://joamorocco.com/find-booking" style="display:inline-block;background:#006233;color:#ffffff;text-decoration:none;font-size:14px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;padding:14px 30px;border-radius:4px;">View your booking</a>
		<p style="margin:12px 0 0;font-size:13px;line-height:19px;color:#7a7a7a;">Sign in with your reference and email to download your itinerary, pay your balance or add guests.</p>
	</td></tr>

	<!-- what's next -->
	<tr><td style="padding:32px 40px 0;">
		<p style="margin:0;font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#006233;">What happens next</p>
		<p style="margin:10px 0 0;font-size:15px;line-height:24px;color:#4a4a4a;">Within two days we'll be in touch to say hello, answer any questions and learn what you'd love from your trip. Before you travel, you'll receive your guide's details and everything you need for your arrival.</p>
	</td></tr>

	<!-- signature -->
	<tr><td style="padding:32px 40px 0;">
		<p style="margin:0;font-size:15px;line-height:24px;color:#4a4a4a;">With warm regards,</p>
		<p style="margin:4px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:20px;color:#2b2b2b;">The JOA Morocco Team</p>
		<p style="margin:2px 0 0;font-size:13px;font-style:italic;color:#7a7a7a;">The best of Morocco — experienced the way it was meant to be</p>
	</td></tr>

	<!-- contact strip -->
	<tr><td style="padding:28px 32px 32px;">
		<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #E8DCC4;">
			<tr><td align="center" style="padding:20px 0 0;font-size:14px;line-height:24px;">
				<a href="https://wa.me/16146017897" style="display:inline-block;background:#25D366;color:#ffffff;text-decoration:none;font-weight:bold;font-size:13px;padding:8px 18px;border-radius:20px;">WhatsApp us</a>
				<p style="margin:12px 0 0;color:#4a4a4a;">
					<a href="tel:+16146017897" style="color:#4a4a4a;text-decoration:none;">+1 614 601 7897</a>
					&nbsp;·&nbsp;
					<a href="mailto:contact@joamorocco.com" style="color:#4a4a4a;text-decoration:none;">contact@joamorocco.com</a>
					&nbsp;·&nbsp;
					<a href="https://joamorocco.com" style="color:#C1272D;text-decoration:none;font-weight:bold;">joamorocco.com</a>
				</p>
			</td></tr>
		</table>
	</td></tr>

	<!-- flag stripe -->
	<tr><td style="height:6px;background:#006233;font-size:0;line-height:0;">&nbsp;</td></tr>
</table>

<p style="margin:16px 0 0;font-family:Helvetica,Arial,sans-serif;font-size:11px;color:#8a7a60;">JOA Morocco · Private guided tours of Morocco</p>
</td></tr>
</table>
</body>
</html>
`;
}

export function bookingEmailText(v) {
  return [
    `Marhaba, ${v.to_name}`,
    "",
    "Thank you for choosing JOA Morocco. Your private journey is reserved, and we can't wait to show you our country.",
    "",
    `${v.tour_name}`,
    `Reference: ${v.reference}`,
    `Dates: ${v.start_date} – ${v.end_date}`,
    `Travellers: ${v.guests}`,
    `Trip total: ${v.total}`,
    `Paid today: ${v.paid_today}`,
    `Balance: ${v.balance}`,
    `Balance due: ${v.balance_due}`,
    "",
    "View your booking: https://joamorocco.com/find-booking",
    "",
    "With warm regards,",
    "The JOA Morocco Team",
    "+1 614 601 7897 · contact@joamorocco.com · joamorocco.com",
  ].join("\n");
}
