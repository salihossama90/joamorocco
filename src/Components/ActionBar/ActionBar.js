import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCalendarCheck, faCommentDots, faXmark, faCommentSms, faEnvelope } from "@fortawesome/free-solid-svg-icons";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { TOUR_LIST } from "../../data/tours";
import "./ActionBar.css";

// Phones and tablets: a wide "Book now" button across the bottom of the
// screen, with a round chat button beside it that opens three ways to reach
// us. On a tour page it books that tour. Hidden on the booking and lookup
// pages, which have their own buttons at the bottom.

// Contact details for the chat panel (update when the business number changes)
const PHONE = "+16146017897";
const WHATSAPP_TEXT = "Hi JOA Morocco! I have a question about your tours.";

const HIDE_ON = ["/book", "/find-booking", "/review", "/admin"];

export default function ActionBar() {
	const { pathname } = useLocation();
	const [open, setOpen] = useState(false);
	const panelRef = useRef(null);
	const tour = TOUR_LIST.find((t) => t.route === pathname);

	// close on navigation, Escape, or a tap outside
	useEffect(() => setOpen(false), [pathname]);
	useEffect(() => {
		if (!open) return;
		const onKey = (e) => e.key === "Escape" && setOpen(false);
		const onDown = (e) => {
			if (!panelRef.current?.contains(e.target) && !e.target.closest(".abar-chat")) setOpen(false);
		};
		document.addEventListener("keydown", onKey);
		document.addEventListener("pointerdown", onDown);
		return () => {
			document.removeEventListener("keydown", onKey);
			document.removeEventListener("pointerdown", onDown);
		};
	}, [open]);

	// Homepage and tour pages: the bar waits below the video / photo and slides
	// up once the first white section ("Jewel Of Africa", the tour overview) is
	// in view (phones and tablets; see the CSS).
	// Every page: over the red footer the Book now button turns green
	const heroPage = pathname === "/" || !!tour;
	const [belowHero, setBelowHero] = useState(!heroPage);
	const [overFooter, setOverFooter] = useState(false);
	useEffect(() => {
		let frame = 0;
		const check = () => {
			frame = 0;
			if (heroPage) {
				// tour photos stop short of the screen's foot, so their overview
				// counts as reached once it's well up the screen
				const first = document.querySelector(pathname === "/" ? ".home-about" : ".ti-overview");
				const line = pathname === "/" ? window.innerHeight - 120 : window.innerHeight * 0.6;
				setBelowHero(!!first && first.getBoundingClientRect().top < line);
			} else setBelowHero(true);
			const footer = document.querySelector(".footer--home");
			setOverFooter(!!footer && footer.getBoundingClientRect().top < window.innerHeight - 45);
		};
		const onScroll = () => frame || (frame = requestAnimationFrame(check));
		check();
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onScroll);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onScroll);
		};
	}, [pathname, heroPage]);
	useEffect(() => {
		if (!belowHero) setOpen(false);
	}, [belowHero]);

	if (HIDE_ON.includes(pathname)) return null;

	return (
		<div className={`abar${belowHero ? "" : " abar--wait"}${overFooter ? " abar--on-red" : ""}`} role="region" aria-label="Book or chat">
			{open && (
				<div className="abar-panel" ref={panelRef} role="dialog" aria-label="Chat with us">
					<p className="abar-panel-title">Chat with us</p>
					<p className="abar-panel-sub">Questions about a tour? We usually reply within a few hours.</p>
					<a
						className="abar-option"
						href={`https://wa.me/${PHONE.replace(/\D/g, "")}?text=${encodeURIComponent(WHATSAPP_TEXT)}`}
						target="_blank"
						rel="noopener noreferrer"
					>
						<FontAwesomeIcon icon={faWhatsapp} className="abar-option-icon abar-wa" />
						<span>WhatsApp</span>
					</a>
					<a className="abar-option" href={`sms:${PHONE}`}>
						<FontAwesomeIcon icon={faCommentSms} className="abar-option-icon" />
						<span>Text message</span>
					</a>
					<Link className="abar-option" to="/contact">
						<FontAwesomeIcon icon={faEnvelope} className="abar-option-icon" />
						<span>Send a message</span>
					</Link>
				</div>
			)}
			<div className="abar-row">
				<Link className="abar-book" to={tour ? `/book?tour=${tour.key}` : "/book"}>
					<FontAwesomeIcon icon={faCalendarCheck} />
					<span>{tour ? "Book this tour" : "Book now"}</span>
				</Link>
				<button
					type="button"
					className={`abar-chat${open ? " is-open" : ""}`}
					aria-label={open ? "Close chat options" : "Chat with us"}
					aria-expanded={open}
					onClick={() => setOpen((o) => !o)}
				>
					<FontAwesomeIcon icon={open ? faXmark : faCommentDots} />
				</button>
			</div>
		</div>
	);
}
