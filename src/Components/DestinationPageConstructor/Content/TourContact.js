import { useState } from "react";
import { useToast } from "../../Toast/ToastProvider";
import { getTour } from "../../../data/tours";
import { sendContact } from "../../../lib/sendContact";

// "Contact us" beside the booking box on converted tour pages: a short form
// that sends like the Contact page's, with the tour in the subject.
const EMPTY = { name: "", email: "", message: "", website: "" };

const TourContact = ({ tour }) => {
	const toast = useToast();
	const name = getTour(tour)?.name || "a tour";
	const [form, setForm] = useState(EMPTY);
	const [busy, setBusy] = useState(false);

	const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

	const handleSubmit = async (e) => {
		e.preventDefault();
		setBusy(true);
		try {
			await sendContact({ ...form, subject: `Question about ${name}` });
			toast.success("Message sent. Check your inbox for our reply!");
			setForm(EMPTY);
		} catch (err) {
			toast.error(err.message || "Failed to send message. Please try again.");
		} finally {
			setBusy(false);
		}
	};

	return (
		<div className="tour-contact">
			<p className="ds-eyebrow">Get in touch</p>
			<h3 className="tour-contact-title">Contact us</h3>
			<p className="tour-contact-sub">Questions about {name}? Send us a message.</p>
			<form className="tour-contact-form" onSubmit={handleSubmit}>
				<div className="tour-contact-row">
					<label className="tour-contact-field">
						<span>Name</span>
						<input type="text" name="name" placeholder="Your name" autoComplete="name"
							value={form.name} onChange={handleChange} />
					</label>
					<label className="tour-contact-field">
						<span>Email *</span>
						<input type="email" name="email" placeholder="your@email.com" autoComplete="email" required
							value={form.email} onChange={handleChange} />
					</label>
				</div>
				<label className="tour-contact-field">
					<span>Message *</span>
					<textarea name="message" rows={5} placeholder="Your message" required
						value={form.message} onChange={handleChange} />
				</label>
				{/* left empty by people; bots fill it in */}
				<input type="text" name="website" value={form.website} onChange={handleChange}
					tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />
				<button type="submit" className="tour-contact-btn" disabled={busy}>
					{busy ? "Sending…" : "Send message"}
				</button>
			</form>
		</div>
	);
};

export default TourContact;
