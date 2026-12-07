import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
	faFacebook,
	faInstagram,
	faTiktok,
	faYoutube,
	faWhatsapp,
} from "@fortawesome/free-brands-svg-icons";
import "./SocialMediaIcons.css";

// Links point at each platform's home until JOA's own profiles exist.
const NETWORKS = [
	{ name: "Facebook", link: "https://www.facebook.com/joamorocco", icon: faFacebook },
	{ name: "Instagram", link: "https://www.instagram.com/joamorocco", icon: faInstagram },
	{ name: "TikTok", link: "https://www.tiktok.com/@joamorocco", icon: faTiktok },
	{ name: "YouTube", link: "https://www.youtube.com/@joamorocco", icon: faYoutube },
	// the same number as the Book now bar's WhatsApp chat
	{ name: "WhatsApp", link: "https://wa.me/16146017897", icon: faWhatsapp },
];

// `only` narrows to the named networks
const SocialMediaIcons = ({ only }) => (
	<div className="media-icons">
		<ul>
			{NETWORKS.filter(({ name }) => !only || only.includes(name)).map(({ name, link, icon }) => (
				<li key={name}>
					<a href={link} target="_blank" rel="noopener noreferrer" aria-label={name}>
						<FontAwesomeIcon icon={icon} />
					</a>
				</li>
			))}
		</ul>
	</div>
);

export default SocialMediaIcons;
