import emailjs from "emailjs-com";
import { api } from "./api";

// The contact forms send through the site's server, which emails JOA and
// sends the visitor the branded "we've got your message" reply. If the
// server has no email set up (503), the old EmailJS template still works.
const SERVICE = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TEMPLATE = import.meta.env.VITE_EMAILJS_TEMPLATE_CONTACT;
const PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const configured = (v) => v && !/^YOUR/i.test(v);
const emailjsReady = configured(SERVICE) && configured(TEMPLATE) && configured(PUBLIC_KEY);

// msg: { name, email, subject, message, when?, method?, phone?, website? }
// Throws an Error with a message fit to show.
export async function sendContact(msg) {
	try {
		await api.post("/api/contact", { ...msg, page: window.location.pathname });
	} catch (err) {
		if (err.status !== 503 || !emailjsReady) throw err;
		const lines = [msg.when && `Requested call: ${msg.when}`, msg.method && `Meet by: ${msg.method}`,
			msg.phone && `Phone / WhatsApp: ${msg.phone}`].filter(Boolean);
		await emailjs.send(SERVICE, TEMPLATE, {
			name: msg.name, email: msg.email, subject: msg.subject,
			message: [...lines, lines.length ? "" : null, msg.message].filter((l) => l !== null).join("\n"),
		}, PUBLIC_KEY);
	}
}
