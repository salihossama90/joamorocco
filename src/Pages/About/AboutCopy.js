import React from "react";

// The About JOA story, shared by the About page and the homepage so the two
// never drift. `emphasis` italicises a few words (homepage style, DESIGN.md).
const AboutCopy = ({ emphasis = false, closingClass }) => {
	const Em = emphasis ? "em" : React.Fragment;
	return (
		<>
			<p>
				JOA — <Em>Jewel of Africa</Em> — was founded by an American with Moroccan
				roots: born in the United States, raised in Morocco. Growing up
				between two cultures gave our founder a rare understanding of both
				sides of the journey — what a traveler hopes to find, and what
				Morocco truly has to give.
			</p>
			<p>
				Our journeys are built by guides, not marketers. Our guides grew up
				in the places they share with you. They know the streets, the
				people, the hidden corners, the traditions, and the stories no tour
				script contains. Their knowledge comes from <Em>living</Em> Morocco — not
				memorizing it.
			</p>
			<p>
				What sets us apart is simple — for us, this is personal. We don't
				count a journey in sights seen, but in how our guests are received.
				Hospitality isn't a service we sell; it's who we are, and our joy is
				in doing it properly: a majestic riad behind an unmarked medina door,
				a night in the ancient desert's silence, medinas alive as they've
				been for a thousand years, nature of real beauty — and a culture that
				embraces a guest like one of its own.
			</p>
			<p className={closingClass}>
				Because Morocco isn't something to simply see.
				<br />
				It's something to <Em>feel</Em>.
			</p>
		</>
	);
};

export default AboutCopy;
