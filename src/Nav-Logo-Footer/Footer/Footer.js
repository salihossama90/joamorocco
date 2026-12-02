import React from "react";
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

// Homepage footer: legal links only (everything else is in the menu bar)
const LINKS = [
	{ label: "Terms & Conditions", to: "/terms" },
	{ label: "Privacy Policy", to: "/privacy" },
];

// Homepage footer: email and phone (JOA is fully digital — no address)
const HOME_CONTACT = CONTACT;

const year = new Date().getFullYear();

// Homepage footer (DESIGN.md): social band, contact, small print, links,
// centered copyright
const HomeFooter = () => (
	<footer className="footer--home">
		<div className="fh-body">
			<ul className="fh-contact">
				{HOME_CONTACT.map(({ label, href }) => (
					<li key={label}>{href ? <a href={href}>{label}</a> : <span>{label}</span>}</li>
				))}
			</ul>
			{/* between the contact lines and the small print */}
			<div className="fh-social">
				<SocialMediaIcons only={SOCIAL} />
			</div>
			<p className="fh-small">{ABOUT}</p>
		</div>
		<div className="fh-bottom">
			<div className="fh-copyright">© JOA Morocco {year}</div>
			<nav className="fh-links" aria-label="Footer">
				{LINKS.map(({ label, to }) => (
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
