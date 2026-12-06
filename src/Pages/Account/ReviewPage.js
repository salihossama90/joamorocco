import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { prettyDate } from "@shared/dates.mjs";
import { getTour } from "../../data/tours";
import { api } from "../../lib/api";
import "./Account.css";

// /review?t=…&stars=N — the after-trip email's link. The signed token stands
// in for the reference and email, so the guest only rates and writes.
export default function ReviewPage() {
	const [params] = useSearchParams();
	const token = params.get("t") || "";
	const starsParam = Number(params.get("stars"));
	const [trip, setTrip] = useState(null);
	const [state, setState] = useState("loading"); // loading | form | done | error
	const [message, setMessage] = useState("");
	const [stars, setStars] = useState(starsParam >= 1 && starsParam <= 5 ? starsParam : 5);
	const [hover, setHover] = useState(0);
	const [name, setName] = useState("");
	const [text, setText] = useState("");
	const [busy, setBusy] = useState(false);

	useEffect(() => {
		if (!token) {
			setMessage("This review link is incomplete. Please use the link from your email.");
			setState("error");
			return;
		}
		api.post("/api/review-link", { token })
			.then((t) => {
				setTrip(t);
				setName(t.firstName === "traveller" ? "" : t.firstName);
				if (t.hasReview) { setMessage("You've already reviewed this trip. Thank you!"); setState("done"); }
				else if (!t.started) { setMessage("You can leave a review once your trip has begun."); setState("error"); }
				else setState("form");
			})
			.catch((e) => { setMessage(e.message); setState("error"); });
	}, [token]);

	const submit = async (e) => {
		e.preventDefault();
		if (!text.trim()) return setMessage("Please write a few words about your trip.");
		setBusy(true);
		setMessage("");
		try {
			await api.post("/api/submit-review", { token, stars, name: name.trim() || undefined, review: text.trim() });
			setMessage("Your review is posted. Shukran — thank you for travelling with us!");
			setState("done");
		} catch (err) {
			setMessage(err.message);
		} finally {
			setBusy(false);
		}
	};

	const tour = trip && getTour(trip.tourKey);

	return (
		<main className="ds-page account-page" data-tone="light">
			<div className="account-shell narrow">
				<header className="account-header">
					<div>
						<h1>{trip && state === "form" ? `How was Morocco, ${trip.firstName}?` : "Your review"}</h1>
						{tour && <p>{tour.name} · {prettyDate(trip.startDate)} – {prettyDate(trip.endDate)}</p>}
					</div>
				</header>

				{state === "loading" && <div className="skeleton-card" />}

				{(state === "done" || state === "error") && (
					<div className="account-empty">
						<p>{message}</p>
						<Link className="btn-primary" to={state === "done" && tour ? (trip.tourKey === "desert" ? "/desert" : "/kingdom-of-morocco") : "/"}>
							{state === "done" && tour ? "See the tour page" : "Back to JOA Morocco"}
						</Link>
					</div>
				)}

				{state === "form" && (
					<form className="lookup-form review-page-form" onSubmit={submit}>
						<span className="field-label">Your rating</span>
						<div className="stars-input" onMouseLeave={() => setHover(0)}>
							{[1, 2, 3, 4, 5].map((n) => (
								<button key={n} type="button" aria-label={`${n} star${n > 1 ? "s" : ""}`}
									className={`star-btn ${n <= (hover || stars) ? "active" : ""}`}
									onMouseEnter={() => setHover(n)} onClick={() => setStars(n)}>
									★
								</button>
							))}
						</div>
						<label className="field">
							<span className="field-label">Name shown with your review</span>
							<input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sarah from Ohio" maxLength={60} />
						</label>
						<label className="field">
							<span className="field-label">Your review</span>
							<textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} maxLength={1000}
								placeholder="What did you love? Tell future travellers about your journey…" />
						</label>
						{message && <p className="form-error">{message}</p>}
						<button className="btn-primary" type="submit" disabled={busy}>
							{busy ? <span className="btn-spinner" /> : "Post my review"}
						</button>
					</form>
				)}
			</div>
		</main>
	);
}
