import SocialMediaIcons from "../../Nav-Logo-Footer/SocialMediaIcons/SocialMediaIcons";
import { getTour } from "../../data/tours";
import "./TourIntro.css";

// Top of a converted tour page, laid out after the user's reference
// screenshot: a full-width photo with the title centred on it (social rings
// at the bottom, as on the homepage hero), then a centred overview and
// three key facts (When / Price / How long).

// `frame`: a tall photo shown whole in the middle of the hero, over a soft,
// blurred copy of itself that fills the sides
export const TourImageHero = ({ image, position, frame, country, title, subtitle }) => (
	<section
		className={`ti-hero${frame ? " ti-hero--frame" : ""}`}
		// light walls at the top: the menu switches to its dark text
		data-tone={frame ? "light" : undefined}
		style={frame ? undefined : { backgroundImage: `url("${image}")`, backgroundPosition: position }}
	>
		{frame && (
			<>
				<div className="ti-hero-blur" style={{ backgroundImage: `url("${frame}")` }} aria-hidden="true" />
				<img className="ti-hero-frame" src={frame} alt="" aria-hidden="true" />
			</>
		)}
		<div className="ti-hero-scrim" aria-hidden="true" />
		<div className="ti-hero-text">
			{country && <p className="ti-hero-country">{country}</p>}
			<h1 className="ti-hero-title">{title}</h1>
			<p className="ti-hero-sub">{subtitle}</p>
		</div>
		<div className="ti-hero-social">
			<SocialMediaIcons only={["Facebook", "Instagram", "TikTok", "YouTube", "WhatsApp"]} />
		</div>
	</section>
);

export const TourOverview = ({ tour, information }) => {
	const t = getTour(tour);
	const tiers = t?.tiers || [];
	// lowest rate is the largest group's tier
	const from = tiers[tiers.length - 1];
	const paragraphs = Array.isArray(information.description)
		? information.description
		: [information.description];
	// "a, b, and c" — items after the first start lower-case mid-sentence
	const included = information.included || [];

	return (
		<section className="ti-overview" data-tone="light">
			<div className="ti-col">
				<h2 className="ti-title">{information.title}</h2>
				{paragraphs.map((p) => (
					<p className="ti-body" key={p}>
						{p}
					</p>
				))}
				{included.length > 0 && (
					<div className="ti-included">
						<p className="ti-included-title">Included</p>
						<ul>
							{included.map((item) => (
								<li key={item}>{item}</li>
							))}
						</ul>
					</div>
				)}
			</div>

			<hr className="ti-rule" />

			<dl className="ti-facts">
				<div>
					<dt>When</dt>
					<dd>Year-round</dd>
					<dd>On the dates you choose</dd>
				</div>
				<div>
					<dt>Price</dt>
					<dd>From {from?.pp}pp excl. flights</dd>
					<dd className="ti-note">(based on {from?.guests})</dd>
				</div>
				<div>
					<dt>How long</dt>
					<dd>{t?.days} days</dd>
					<dd>{t?.nights} nights</dd>
				</div>
			</dl>
		</section>
	);
};
