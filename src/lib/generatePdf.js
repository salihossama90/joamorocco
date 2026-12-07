import { jsPDF } from "jspdf";
import { prettyDate } from "@shared/dates.mjs";
import { centsToUSD } from "@shared/pricing.mjs";
import { getTour } from "../data/tours";
import kingdomPlan, { stops as kingdomStops } from "../Pages/Kingdom/tourPlan";
import desertPlan, { stops as desertStops } from "../Pages/Desert/tourPlan";

// The itinerary PDF guests download from their booking. Same look as the
// emails (netlify/functions/_lib/emails.mjs): cream page with a faint
// zellige pattern, red and green stripes, gold مرحبا and star dividers,
// white cards, Gelasio (a Georgia twin, OFL) for headings, Helvetica for text.
// the same day-by-day plan and places the tour pages show
const PLANS = { kingdom: kingdomPlan, desert: desertPlan };
const STOPS = { kingdom: kingdomStops, desert: desertStops };
const GAP = 14; // space between cards, the same on every page
const HERO = { kingdom: "/assets/email/kingdom.jpg", desert: "/assets/email/desert-camp.jpg" };

const C = {
	red: [193, 39, 45],
	green: [0, 98, 51],
	gold: [196, 154, 80],
	cream: [250, 246, 239],
	ink: [43, 43, 43],
	body: [74, 74, 74],
	muted: [122, 122, 122],
	border: [232, 220, 196],
	rule: [240, 232, 216],
};
const SITE_URL = "https://joamorocco.com";
const PHONE = "+1 614 601 7897";
const EMAIL = "contact@joamorocco.com";
const SOCIAL = [
	["facebook", "https://www.facebook.com/joamorocco"],
	["instagram", "https://www.instagram.com/joamorocco"],
	["tiktok", "https://www.tiktok.com/@joamorocco"],
	["youtube", "https://www.youtube.com/@joamorocco"],
	["whatsapp", "https://wa.me/16146017897"],
];

const W = 595.28; // A4 in points
const H = 841.89;
const M = 48;
const CW = W - M * 2;
const BOTTOM = H - 46; // content stops above the footer line

// ── loading ──
const loadImage = (src) =>
	new Promise((resolve, reject) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.onerror = reject;
		img.src = src;
	});

// Crops (or, for `whole`, letterboxes) a photo to the box, like CSS
// object-fit with the tour pages' focus points, and returns a JPEG.
function fitPhoto(img, w, h, { focus = "50% 50%", whole = false, fill = "#1a120b" } = {}) {
	const s = 2.4;
	const cw = Math.round(w * s);
	const ch = Math.round(h * s);
	const canvas = document.createElement("canvas");
	canvas.width = cw;
	canvas.height = ch;
	const ctx = canvas.getContext("2d");
	const r = whole ? Math.min(cw / img.width, ch / img.height) : Math.max(cw / img.width, ch / img.height);
	const dw = img.width * r;
	const dh = img.height * r;
	const [fx, fy] = focus.split(" ").map((v) => parseFloat(v) / 100);
	if (whole) {
		ctx.fillStyle = fill;
		ctx.fillRect(0, 0, cw, ch);
	}
	ctx.drawImage(img, (cw - dw) * (whole ? 0.5 : fx), (ch - dh) * (whole ? 0.5 : fy), dw, dh);
	return canvas.toDataURL("image/jpeg", 0.82);
}

// Puts an icon on solid white (it sits on the white sign-off card): images
// with transparency make Preview redraw the page as you scroll onto it.
function onWhite(img) {
	const canvas = document.createElement("canvas");
	canvas.width = img.width;
	canvas.height = img.height;
	const ctx = canvas.getContext("2d");
	ctx.fillStyle = "#ffffff";
	ctx.fillRect(0, 0, img.width, img.height);
	ctx.drawImage(img, 0, 0);
	return canvas.toDataURL("image/jpeg", 0.95);
}

async function fontBase64(src) {
	const buf = new Uint8Array(await (await fetch(src)).arrayBuffer());
	let bin = "";
	for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
	return btoa(bin);
}

// Gelasio and Helvetica have no arrow glyph: "Fes → Ifrane" becomes "Fes – Ifrane"
const plain = (str = "") => str.replace(/\s*→\s*/g, " – ");

const travellers = (bk) => {
	const b = bk.breakdown || {};
	const n = (count, one, many) => (count ? [`${count} ${count === 1 ? one : many}`] : []);
	return [
		...n(bk.adults ?? b.adults, "adult", "adults"),
		...n(bk.children ?? b.children, "child", "children"),
		...n(bk.toddlers, "toddler", "toddlers"),
	].join(", ");
};

export async function buildBookingPdf(booking) {
	const tour = getTour(booking.tourKey) || { name: booking.tourKey, days: "" };
	const plan = PLANS[booking.tourKey] || [];
	const stops = STOPS[booking.tourKey] || [];
	// a day photo is either a path or { src, focus, whole, fill }
	const photoOf = (d) => (d.images?.[0] ? (typeof d.images[0] === "string" ? { src: d.images[0] } : d.images[0]) : null);
	const pay = booking.payment || null;

	// fonts, artwork and photos, all from the site itself
	const [regular, italic, pattern, logo, marhaba, star, hero, ...rest] = await Promise.all([
		fontBase64("/assets/pdf/Gelasio-Regular.ttf"),
		fontBase64("/assets/pdf/Gelasio-Italic.ttf"),
		loadImage("/assets/email/zellige-bg.jpg"),
		loadImage("/assets/logo.png"),
		loadImage("/assets/pdf/marhaba.png"),
		loadImage("/assets/email/star.png"),
		loadImage(HERO[booking.tourKey] || HERO.kingdom).catch(() => null),
		...["phone", "email", "web", ...SOCIAL.map(([k]) => k)].map((k) => loadImage(`/assets/email/icons/${k}.png`)),
		...plan.map((d) => (photoOf(d) ? loadImage(photoOf(d).src).catch(() => null) : Promise.resolve(null))),
	]);
	const icons = Object.fromEntries(
		["phone", "email", "web", ...SOCIAL.map(([k]) => k)].map((k, i) => [k, onWhite(rest[i])])
	);
	const dayPhotos = rest.slice(3 + SOCIAL.length);

	const doc = new jsPDF({ unit: "pt", format: "a4", compress: true });
	doc.addFileToVFS("Gelasio-Regular.ttf", regular);
	doc.addFont("Gelasio-Regular.ttf", "Gelasio", "normal");
	doc.addFileToVFS("Gelasio-Italic.ttf", italic);
	doc.addFont("Gelasio-Italic.ttf", "Gelasio", "italic");

	const font = (family, style, size, color) => {
		doc.setFont(family, style);
		doc.setFontSize(size);
		doc.setTextColor(...color);
	};
	// letter-spaced capitals, like the emails' green and gold labels
	const caps = (str, x, y, { size = 8, color = C.green, align = "left", space = 1.6 } = {}) => {
		font("helvetica", "bold", size, color);
		const s = str.toUpperCase();
		const w = doc.getTextWidth(s) + space * (s.length - 1);
		const left = align === "center" ? x - w / 2 : align === "right" ? x - w : x;
		doc.text(s, left, y, { charSpace: space });
		return w;
	};
	const centered = (str, y) => doc.text(str, W / 2, y, { align: "center" });

	const paintPage = () => {
		doc.setFillColor(...C.cream);
		doc.rect(0, 0, W, H, "F");
		const tw = 190;
		const th = (tw * pattern.height) / pattern.width;
		for (let ty = 0; ty < H; ty += th) {
			for (let tx = 0; tx < W; tx += tw) doc.addImage(pattern, "JPEG", tx, ty, tw, th, "zellige");
		}
		doc.setFillColor(...C.red);
		doc.rect(0, 0, W, 5, "F");
		doc.setFillColor(...C.green);
		doc.rect(0, H - 5, W, 5, "F");
	};
	const newPage = () => {
		doc.addPage();
		paintPage();
		return 44;
	};

	const divider = (y) => {
		doc.setDrawColor(...C.gold);
		doc.setLineWidth(0.6);
		doc.line(W / 2 - 52, y, W / 2 - 12, y);
		doc.line(W / 2 + 12, y, W / 2 + 52, y);
		doc.addImage(star, "PNG", W / 2 - 6.5, y - 6.5, 13, 13, "star");
	};
	const card = (x, y, w, h) => {
		doc.setFillColor(255, 255, 255);
		doc.setDrawColor(...C.border);
		doc.setLineWidth(0.8);
		doc.roundedRect(x, y, w, h, 4, 4, "FD");
	};
	const sectionHead = (y, eyebrow, title) => {
		caps(eyebrow, W / 2, y, { align: "center" });
		font("Gelasio", "normal", 22, C.ink);
		centered(title, y + 28);
		divider(y + 50);
		return y + 76;
	};

	// ── Page 1: welcome and journey summary ──
	paintPage();
	let y = 40;
	const logoW = 92;
	doc.addImage(logo, "PNG", (W - logoW) / 2, y, logoW, (logoW * logo.height) / logo.width, "logo");
	y += (logoW * logo.height) / logo.width + 16;
	const arH = 36;
	const arW = (arH * marhaba.width) / marhaba.height;
	doc.addImage(marhaba, "PNG", (W - arW) / 2, y, arW, arH, "marhaba");
	y += arH + 14;
	caps("Your itinerary", W / 2, y, { align: "center" });
	y += 30;
	font("Gelasio", "normal", 28, C.ink);
	centered(tour.name, y);
	y += 22;
	font("helvetica", "normal", 11, C.body);
	centered(
		booking.status === "cancelled"
			? "This booking has been cancelled."
			: "Your private journey through Morocco, planned day by day.",
		y
	);
	y += 26;
	divider(y);
	y += 24;

	// journey card
	const rows = [
		["Reference", booking.reference, { ref: true }],
		["Dates", `${prettyDate(booking.startDate)} – ${prettyDate(booking.endDate)}`],
		["Length", `${tour.days} days, private`],
		["Travellers", travellers(booking)],
		["Trip total", centsToUSD(booking.totalCents || 0)],
	];
	if (booking.status === "cancelled") rows.push(["Status", "Cancelled", { color: C.red, bold: true }]);
	else if (pay) {
		rows.push(["Paid so far", centsToUSD(pay.paidCents || 0)]);
		if (pay.balanceCents > 0) {
			rows.push(["Balance", centsToUSD(pay.balanceCents), { bold: true }]);
			if (pay.balanceDueDate) rows.push(["Balance due", prettyDate(pay.balanceDueDate)]);
		} else rows.push(["Balance", "Paid in full", { color: C.green, bold: true }]);
	}
	const rowH = 25;
	const summaryH = 62 + rows.length * rowH + 8;

	// special requests: under the summary when they fit, otherwise after the days
	const requestLines = () => {
		font("helvetica", "normal", 10, C.body);
		return doc.splitTextToSize(booking.specialRequests || "", CW - 44);
	};
	const requestsH = booking.specialRequests ? 50 + requestLines().length * 14 : 0;
	const drawRequests = (top) => {
		const lines = requestLines();
		card(M, top, CW, requestsH);
		caps("Your special requests", M + 22, top + 26, { color: C.gold });
		font("helvetica", "normal", 10, C.body);
		doc.text(lines, M + 22, top + 44);
	};

	// the cover photo takes whatever height brings the page to the bottom margin
	let requestsOnCover = !!requestsH;
	let heroH = BOTTOM - y - summaryH - (requestsH ? GAP + requestsH : 0);
	if (heroH < 150) {
		requestsOnCover = false;
		heroH = BOTTOM - y - summaryH;
	}
	if (!hero) heroH = 0;
	heroH = Math.min(heroH, 330);
	const cardH = heroH + summaryH;
	card(M, y, CW, cardH);
	let cy = y;
	if (hero) {
		doc.addImage(fitPhoto(hero, CW - 1.6, heroH), "JPEG", M + 0.8, y + 0.8, CW - 1.6, heroH);
		cy += heroH;
	}
	caps("Your journey", M + 22, cy + 26, { color: C.gold });
	font("Gelasio", "normal", 18, C.green);
	doc.text(tour.name, M + 22, cy + 49);
	cy += 62;
	rows.forEach(([label, value, opt = {}], i) => {
		if (i) {
			doc.setDrawColor(...C.rule);
			doc.setLineWidth(0.6);
			doc.line(M + 22, cy, M + CW - 22, cy);
		}
		font("helvetica", "normal", 10, C.muted);
		doc.text(label, M + 22, cy + 16);
		if (opt.ref) caps(value, M + CW - 22, cy + 16, { size: 10, color: C.ink, align: "right", space: 1.2 });
		else {
			font("helvetica", opt.bold ? "bold" : "normal", 10, opt.color || C.ink);
			doc.text(value, M + CW - 22, cy + 16, { align: "right" });
		}
		cy += rowH;
	});
	y += cardH;
	if (requestsOnCover) drawRequests(y + GAP);

	// ── Day by day ──
	// Each day is a card (photo left, text right), and the first day of each
	// place carries that place's name and intro above it, as on the tour page.
	const photoW = 158;
	const pad = 20;
	const MIN_CARD = 150;
	const placeOf = (dayNo) => stops.find((st) => st.days?.[0] === dayNo);
	const MAX_PHOTO = Math.round(CW * 0.6);
	const MAX_SCALE = 1.4;
	// the text column's lines and height for a photo width and a text size
	// (sc 1 = the standard sizes; larger to fill a tall card)
	const measure = (day, pw, sc = 1) => {
		const textW = CW - pw - pad * 2;
		font("Gelasio", "normal", 14 * sc, C.green);
		const title = doc.splitTextToSize(plain(day.title), textW);
		font("helvetica", "normal", 9.5 * sc, C.body);
		const desc = day.description ? doc.splitTextToSize(plain(day.description), textW) : [];
		const acts = (day.activities || []).map((a) => doc.splitTextToSize(plain(a), textW - 14 * sc));
		const textH =
			sc * (10 + 18 + title.length * 17 + (desc.length ? desc.length * 13 + 8 : 0) +
			acts.reduce((n, a) => n + a.length * 13.5 + 2, 0) - 6);
		return { pw, sc, title, desc, acts, textH };
	};
	const units = plan.map((day, i) => {
		const photo = dayPhotos[i];
		const base = measure(day, photo ? photoW : 0);
		const place = placeOf(day.day);
		font("Gelasio", "italic", 10, C.muted);
		const intro = place?.intro ? doc.splitTextToSize(plain(place.intro), CW) : [];
		const headH = place ? 20 + intro.length * 13 + 8 : 0;
		return { day, photo, base, place, intro, headH,
			minH: Math.max(photo ? MIN_CARD : 0, base.textH + pad * 2) };
	});
	// Fill the card with no white gap: like the tour page the photo grows
	// (the narrower text column runs longer), and when the photo is already
	// at its widest the text itself grows, until the text reaches top to bottom.
	const layoutFor = (u, h) => {
		const fits = (m) => m.textH + pad * 2 <= h;
		let best = u.base;
		for (let sc = 1; sc <= MAX_SCALE + 1e-9; sc += 0.02) {
			let m = measure(u.day, u.photo ? photoW : 0, sc);
			if (!fits(m)) break;
			if (u.photo) {
				for (let pw = photoW + 4; pw <= MAX_PHOTO; pw += 4) {
					const w = measure(u.day, pw, sc);
					if (!fits(w)) break;
					m = w;
				}
			}
			best = m;
			if (h - pad * 2 - m.textH < 10) break; // full enough
		}
		return best;
	};

	const closeH = 156; // the sign-off card
	const tailH = (requestsOnCover ? 0 : requestsH ? requestsH + GAP : 0) + closeH;
	const firstTop = 44 + 76; // below the "Day by day" heading
	const room = (pageIdx) => BOTTOM - (pageIdx === 0 ? firstTop : 44);
	const need = (from, to, last) =>
		units.slice(from, to).reduce((h, u) => h + u.headH + u.minH, 0) +
		GAP * (to - from - 1) + (last ? GAP + tailH : 0);

	// Split the days into pages so every page is about equally full: the
	// fewest pages that fit, then the split with the most even leftover space.
	const n = units.length;
	let split = null;
	for (let k = 1; k <= n && !split; k++) {
		const best = (i, p) => {
			if (p === k) return i === n ? { cost: 0, cuts: [] } : null;
			let out = null;
			for (let j = i + 1; j <= n - (k - p - 1); j++) {
				const left = room(p) - need(i, j, p === k - 1);
				if (left < 0) break;
				const rest = best(j, p + 1);
				if (!rest) continue;
				const cost = rest.cost + (left / room(p)) ** 2;
				if (!out || cost < out.cost) out = { cost, cuts: [j, ...rest.cuts] };
			}
			return out;
		};
		split = best(0, 0);
	}
	const cuts = split ? split.cuts : [n];

	const drawDay = (u, top, h) => {
		const L = layoutFor(u, h);
		const right = u.day.day % 2 === 0; // photos alternate sides, as on the tour page
		card(M, top, CW, h);
		if (u.photo) {
			const px = right ? M + CW - L.pw - 0.8 : M + 0.8;
			doc.addImage(fitPhoto(u.photo, L.pw, h - 1.6, photoOf(u.day)), "JPEG", px, top + 0.8, L.pw, h - 1.6);
		}
		const textX = M + (u.photo && !right ? L.pw : 0) + pad;
		const k = L.sc;
		let ty = top + (h - L.textH) / 2 + 10 * k; // text centred in the card
		caps(`Day ${u.day.day}`, textX, ty, { color: C.gold, size: 8 * k, space: 1.6 * k });
		ty += 18 * k;
		font("Gelasio", "normal", 14 * k, C.green);
		doc.text(L.title, textX, ty, { lineHeightFactor: 17 / 14 });
		ty += (L.title.length * 17 + 1) * k;
		if (L.desc.length) {
			font("helvetica", "normal", 9.5 * k, C.body);
			doc.text(L.desc, textX, ty, { lineHeightFactor: 13 / 9.5 });
			ty += (L.desc.length * 13 + 8) * k;
		}
		font("helvetica", "normal", 9.5 * k, C.ink);
		L.acts.forEach((lines) => {
			doc.addImage(star, "PNG", textX, ty - 7 * k, 8 * k, 8 * k, "star");
			doc.text(lines, textX + 14 * k, ty, { lineHeightFactor: 13.5 / 9.5 });
			ty += (lines.length * 13.5 + 2) * k;
		});
	};
	const drawPlace = (u, top) => {
		doc.addImage(star, "PNG", M, top + 2, 9, 9, "star");
		caps(u.place.place, M + 15, top + 10, { size: 9, color: C.green, space: 1.8 });
		font("Gelasio", "italic", 10, C.muted);
		doc.text(u.intro, M, top + 26);
	};

	let from = 0;
	cuts.forEach((to, p) => {
		const last = p === cuts.length - 1;
		y = p === 0 ? sectionHead(newPage(), "Day by day", "Your journey through Morocco") : newPage();
		const page = units.slice(from, to);
		// share the spare space out between the cards, so the page ends at the margin
		const extra = Math.max(0, room(p) - need(from, to, last)) / page.length;
		page.forEach((u, i) => {
			if (i) y += GAP;
			if (u.place) {
				drawPlace(u, y);
				y += u.headH;
			}
			drawDay(u, y, u.minH + extra);
			y += u.minH + extra;
		});
		from = to;
	});

	if (!requestsOnCover && requestsH) {
		y += GAP;
		drawRequests(y);
		y += requestsH;
	}

	// ── Sign-off and contact: a card ending at the same margin as every page ──
	y = BOTTOM - closeH;
	card(M, y, CW, closeH);
	y += 30;
	font("helvetica", "normal", 10.5, C.body);
	centered("With warm regards,", y);
	font("Gelasio", "normal", 17, C.ink);
	centered("The JOA Morocco Team", y + 21);
	font("Gelasio", "italic", 9.5, C.muted);
	centered("The best of Morocco — experienced the way it was meant to be", y + 36);
	y += 50;
	doc.setDrawColor(...C.rule);
	doc.setLineWidth(0.6);
	doc.line(M + 60, y, W - M - 60, y);
	y += 12;
	const iconS = 24;
	const gap = 10;
	let ix = (W - (SOCIAL.length * iconS + (SOCIAL.length - 1) * gap)) / 2;
	SOCIAL.forEach(([k, href]) => {
		doc.addImage(icons[k], "JPEG", ix, y, iconS, iconS, `icon-${k}`);
		doc.link(ix, y, iconS, iconS, { url: href });
		ix += iconS + gap;
	});
	y += iconS + 20;
	const items = [
		["phone", PHONE, "tel:+16146017897", C.body, "normal"],
		["email", EMAIL, `mailto:${EMAIL}`, C.body, "normal"],
		["web", "joamorocco.com", SITE_URL, C.red, "bold"],
	];
	const widths = items.map(([, label, , , style]) => {
		font("helvetica", style, 10, C.body);
		return 12 + 6 + doc.getTextWidth(label);
	});
	let cx = (W - (widths.reduce((a, b) => a + b, 0) + 22 * (items.length - 1))) / 2;
	items.forEach(([k, label, href, color, style], i) => {
		doc.addImage(icons[k], "JPEG", cx, y - 9.5, 12, 12, `icon-${k}`);
		font("helvetica", style, 10, color);
		doc.textWithLink(label, cx + 18, y, { url: href });
		cx += widths[i] + 22;
	});

	// ── Footer on every page ──
	const pages = doc.internal.getNumberOfPages();
	for (let p = 1; p <= pages; p++) {
		doc.setPage(p);
		doc.setDrawColor(...C.border);
		doc.setLineWidth(0.6);
		doc.line(M, H - 36, W - M, H - 36);
		font("helvetica", "normal", 8, C.muted);
		doc.text(`JOA Morocco  ·  ${tour.name}  ·  ${booking.reference}`, M, H - 22);
		doc.text(`Page ${p} of ${pages}`, W - M, H - 22, { align: "right" });
	}
	return doc;
}

// Builds the PDF and starts the download.
export async function downloadBookingPdf(booking) {
	const doc = await buildBookingPdf(booking);
	doc.save(`JOA-Morocco-${booking.reference}.pdf`);
}
