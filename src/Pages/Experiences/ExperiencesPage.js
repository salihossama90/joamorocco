import React from "react";
import { Link } from "react-router-dom";
import { EXPERIENCES } from "../../data/experiences";
import { TourImageHero } from "../../Components/DestinationPageConstructor/TourIntro";
import "./Experiences.css";

// Experiences: the photo hero, then the twelve experiences as cards on the
// sand band, and a call to plan a trip around them.
const ExperiencesPage = () => (
	<main className="ds-page exp-page">
		<TourImageHero
			image="/assets/desert-show-case.webp"
			country="Morocco"
			title="Experiences"
			subtitle="The moments a journey is remembered by"
		/>
		<section className="ds-section ds-section--grey" data-tone="light">
			<div className="ds-container exp-inner">
				<p className="ds-overline ds-center">Twelve ways to feel Morocco</p>
				<h2 className="ds-display ds-center">Choose what moves you</h2>
				<div className="exp-grid">
					{EXPERIENCES.map((x) => (
						<article className="exp-card" key={x.key}>
							<div
								className={`exp-photo${x.image ? "" : " exp-photo--empty"}`}
								style={x.image ? { backgroundImage: `url("${x.image}")` } : undefined}
								role={x.image ? "img" : undefined}
								aria-label={x.image ? x.title : undefined}
							>
								{!x.image && <span>Photo coming soon</span>}
							</div>
							<div className="exp-body">
								<p className="ds-label">{x.place}</p>
								<h3 className="ds-heading">{x.title}</h3>
								<p className="exp-text">{x.text}</p>
							</div>
						</article>
					))}
				</div>
				<div className="exp-cta">
					<p className="ds-body ds-center">
						Every JOA journey is private. Tell us which of these you'd love, and we'll build your trip around them.
					</p>
					<Link className="ds-btn" to="/contact?topic=custom">
						Plan my trip
					</Link>
				</div>
			</div>
		</section>
	</main>
);

export default ExperiencesPage;
