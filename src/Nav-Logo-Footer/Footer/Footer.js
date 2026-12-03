import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import SocialMediaIcons from "../SocialMediaIcons/SocialMediaIcons";
import "./Footer.css";

const ABOUT =
	"Private Morocco tours, led by local guides. The best of Morocco — experienced the way it was meant to be.";

const CONTACT = [
	{ label: "joamorocco@gmail.com", href: "mailto:joamorocco@gmail.com" },
	{ label: "+1 614-601-7897", href: "tel:+16146017897" },
	// fully digital business: no street address
];

const SOCIAL = ["Facebook", "Instagram", "TikTok", "YouTube"];

// Homepage footer: ways to reach us
const REACH = [
	...CONTACT,
	{ label: "WhatsApp", href: "https://wa.me/16146017897", external: true },
	{ label: "Free consultation", to: "/contact?topic=consultation" },
];
const LEGAL = [
	{ label: "Terms & Conditions", to: "/terms" },
	{ label: "Privacy Policy", to: "/privacy" },
];

const year = new Date().getFullYear();

// The waving flag behind the footer (public/assets/flag.mp4, the user's clip,
// compressed to 960×540). It only loads and plays while the footer is near
// the screen, and stays on its still frame for reduced-motion visitors.
function FlagVideo() {
	const ref = useRef(null);
	useEffect(() => {
		const video = ref.current;
		if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const io = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) video.play().catch(() => {});
				else video.pause();
			},
			{ rootMargin: "200px 0px" }
		);
		io.observe(video);
		return () => io.disconnect();
	}, []);
	return (
		<video
			ref={ref}
			className="fh-video"
			src="/assets/flag.mp4"
			poster="/assets/flag-poster.jpg"
			muted
			loop
			playsInline
			preload="none"
			aria-hidden="true"
			tabIndex={-1}
		/>
	);
}

// Homepage footer: a waving Moroccan flag (its green star in the middle)
// with the brand on the left and contact on the right; copyright and legal
// on one line
const HomeFooter = () => (
	<footer className="footer--home" data-tone="red">
		<FlagVideo />
		<div className="fh-body">
			<div className="fh-brand">
				<p className="fh-name">JOA Morocco</p>
				<p className="fh-small">{ABOUT}</p>
				<div className="fh-social">
					<SocialMediaIcons only={SOCIAL} />
				</div>
			</div>
			{/* keeps the middle free for the flag's star */}
			<div className="fh-flag" aria-hidden="true" />
			<div className="fh-col fh-col--reach">
				<p className="fh-head">Get in touch</p>
				<ul>
					{REACH.map(({ label, href, to, external }) => (
						<li key={label}>
							{to ? (
								<Link to={to}>{label}</Link>
							) : (
								<a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
									{label}
								</a>
							)}
						</li>
					))}
				</ul>
			</div>
		</div>
		<div className="fh-bottom">
			<div className="fh-copyright">© JOA Morocco {year}</div>
			<nav className="fh-links" aria-label="Legal">
				{LEGAL.map(({ label, to }) => (
					<Link key={label} to={to}>
						{label}
					</Link>
				))}
			</nav>
		</div>
	</footer>
);

const Footer = ({ variant }) => {
	if (variant === "home") return <HomeFooter />;
	return (
		<footer>
			<div className="footer-container">
				<div className="footer-about-container">
					<article>
						<h2>JOA Morocco</h2>
						<p>{ABOUT}</p>
					</article>
					<div className="footer-contact">
					<ul>
						{CONTACT.map(({ label, href }) => (
							<li key={label}>{href ? <a href={href}>{label}</a> : <span>{label}</span>}</li>
						))}
					</ul>
					<div className="footer-social">
						<SocialMediaIcons only={SOCIAL} />
					</div>
					</div>
				</div>
				<nav className="footer-legal">
					<Link to="/terms">Terms &amp; Conditions</Link>
					<Link to="/privacy">Privacy Policy</Link>
				</nav>
				<div className="bottom-declaration">
					© {year} JOA Morocco. All rights reserved.
				</div>
			</div>
		</footer>
	);
};

export default Footer;
