import React, { useState } from "react";
import { api } from "../../lib/api";
import { useToast } from "../../Components/Toast/ToastProvider";
import "./Account.css";

// /admin — the owner's review manager. Not linked anywhere and kept out of
// search engines; every request carries the password (ADMIN_PASSWORD).
// "Remove" takes a review off the site at once and can be undone; only a
// removed review can be deleted for good.
const KEY = "joa-admin";
const saved = () => { try { return sessionStorage.getItem(KEY) || ""; } catch { return ""; } };
const remember = (p) => { try { p ? sessionStorage.setItem(KEY, p) : sessionStorage.removeItem(KEY); } catch { /* private mode */ } };

const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n);
const day = (s) => (s ? new Date(s.replace(" ", "T") + "Z").toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "");

export default function AdminPage() {
	const toast = useToast();
	const [password, setPassword] = useState(saved);
	const [reviews, setReviews] = useState(null);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");

	const call = async (action, id, pw = password) => {
		setBusy(true);
		setError("");
		try {
			const res = await api.post("/api/admin-reviews", { password: pw, action, id });
			setReviews(res.reviews);
			remember(pw);
			return true;
		} catch (e) {
			if (e.status === 401) { remember(""); setReviews(null); }
			setError(e.message);
			return false;
		} finally {
			setBusy(false);
		}
	};

	const act = async (action, r) => {
		if (action === "delete" && !window.confirm(`Delete ${r.name}'s review for good? This can't be undone.`)) return;
		if (await call(action, r.id)) {
			toast.success({ hide: "Removed from the site.", restore: "Back on the site.", delete: "Deleted." }[action]);
		}
	};

	if (!reviews) {
		return (
			<main className="ds-page account-page" data-tone="light">
				<div className="account-shell narrow">
					<header className="account-header"><div><h1>Reviews</h1><p>JOA Morocco owner sign-in.</p></div></header>
					<form className="lookup-form" onSubmit={(e) => { e.preventDefault(); call("list"); }}>
						<label className="field">
							<span className="field-label">Admin password</span>
							<input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" autoFocus />
						</label>
						{error && <p className="form-error">{error}</p>}
						<button className="btn-primary" type="submit" disabled={busy || !password}>
							{busy ? <span className="btn-spinner" /> : "Sign in"}
						</button>
					</form>
				</div>
			</main>
		);
	}

	const live = reviews.filter((r) => !r.hidden);
	const removed = reviews.filter((r) => r.hidden);
	const list = (rows) => rows.map((r) => (
		<article key={r.id} className={`admin-review ${r.hidden ? "is-hidden" : ""}`}>
			<div className="admin-review-head">
				<span className="admin-stars" aria-label={`${r.stars} stars`}>{stars(r.stars)}</span>
				<strong>{r.name}</strong>
				<span className="admin-meta">{r.tour} · {day(r.createdAt)}{r.reference ? ` · ${r.reference}` : ""}</span>
			</div>
			<p>{r.review}</p>
			<div className="trip-actions">
				{r.hidden ? (
					<>
						<button className="btn-ghost sm" disabled={busy} onClick={() => act("restore", r)}>Put back on site</button>
						<button className="link-btn" disabled={busy} onClick={() => act("delete", r)}>Delete for good</button>
					</>
				) : (
					<button className="btn-ghost sm" disabled={busy} onClick={() => act("hide", r)}>Remove from site</button>
				)}
			</div>
		</article>
	));

	return (
		<main className="ds-page account-page" data-tone="light">
			<div className="account-shell">
				<header className="account-header">
					<div><h1>Reviews</h1><p>{live.length} on the site{removed.length ? ` · ${removed.length} removed` : ""}</p></div>
					<button className="link-btn" onClick={() => { remember(""); setPassword(""); setReviews(null); }}>Sign out</button>
				</header>
				{error && <p className="form-error">{error}</p>}
				{live.length ? list(live) : <div className="account-empty"><p>No guest reviews yet. They'll appear here as soon as they're posted, and you'll get an email for each one.</p></div>}
				{removed.length > 0 && (
					<>
						<h2 className="admin-section">Removed from the site</h2>
						{list(removed)}
					</>
				)}
				<p className="form-hint admin-note">Only reviews guests post through the site appear here. The quotes written into the tour pages are edited in the site's code. Ask Claude to change those.</p>
			</div>
		</main>
	);
}
