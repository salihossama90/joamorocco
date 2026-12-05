import React from "react";
import "./Contact.css";
import FormHeading from "./FormHeading";
import FormInputs from "./FormInputs";
import { TourImageHero } from "../../Components/DestinationPageConstructor/TourIntro";

// Contact and Plan your trip share one page: the glowing riad door, then the
// form and "Find us" as white cards on the light grey band. The form picks
// its topic from the link ("Ask a question" by default; "Free consultation"
// from the Plan My Trip and Free consultation buttons).
const HERO = {
	// a riad door left ajar, light glowing from inside: a welcome in
	frame: "/assets/plan-door-glow.jpg",
	country: "Plan your trip",
	title: "Your Morocco, your way",
	subtitle: "Your dates, your pace, your group — a private journey built around you",
};

const ContactPage = () => (
	<main className="ds-page contact-page">
		<TourImageHero {...HERO} />
		<section className="ds-section ds-section--grey" data-tone="light">
			<div className="ds-container contact-body">
				<FormInputs />
				<FormHeading />
			</div>
		</section>
	</main>
);

export default ContactPage;
