import React from "react";
import SocialMediaIcons from "../../Nav-Logo-Footer/SocialMediaIcons/SocialMediaIcons";

const FormHeading = () => {
	return (
		<aside className="ds-card contact-info" aria-labelledby="find-us-title">
			<p className="ds-label">Reach us directly</p>
			<h2 className="ds-heading" id="find-us-title">
				Contact information
			</h2>
			<ul className="contact-info-rows">
				<li>
					<span className="contact-info-label">Email</span>
					<a href="mailto:contact@joamorocco.com">contact@joamorocco.com</a>
				</li>
				<li>
					<span className="contact-info-label">Phone</span>
					<a href="tel:+16146017897">+1 614-601-7897</a>
				</li>
				<li>
					<span className="contact-info-label">Replies</span>
					<span>Within 24 hours</span>
				</li>
			</ul>
			<SocialMediaIcons />
		</aside>
	);
};

export default FormHeading;
