import React from "react";
import HeroSection from "./HeroSection";
import { TourImageHero, TourOverview } from "./TourIntro";
import { getTour } from "../../data/tours";
import ContentSection from "./Content/ContentSection";

import "./DestinationPageConstructor.css";
import "./TourDesign.css";

// One continuous page: photo gallery on top, then information, tour plan and
// reviews stacked in order — no tabs.
// `design`: use the homepage design system (DESIGN.md), scoped under `.ds-page`
// so tours that haven't been converted keep their current look.
// `heroImage` (design pages): a full-width photo with the title on it, then a
// centred overview with When / Price / How long, instead of the gallery.
const DestinationPage = ({ reviews, information, tourPlan, stops, gallery, theme, tour, design, heroImage, country }) => (
	<div className={`destination-page-container${theme ? ` theme-${theme}` : ""}${design ? " ds-page" : ""}`}>
		{heroImage ? (
			<>
				<TourImageHero
					image={heroImage}
					country={country}
					title={information.title}
					subtitle={getTour(tour)?.tagline}
				/>
				<TourOverview tour={tour} information={information} country={country} />
			</>
		) : (
			<HeroSection gallery={gallery} />
		)}
		<ContentSection
			hideIntro={Boolean(heroImage)}
			information={information}
			tourPlan={tourPlan}
			stops={stops}
			reviews={reviews}
			tour={tour}
			design={design}
		/>
	</div>
);

export default DestinationPage;
