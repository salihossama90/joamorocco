import React from "react";
import "./About.css";

// About JOA: the title, the line under it, and Avatar's story — nothing else.
const STORY = [
	"My name is Avatar. I'm an American with Moroccan roots — born in the United States, raised in Morocco. I grew up between two worlds, experiencing the best of what each has to offer. I know what a visitor hopes to find when they come here. And I know what Morocco truly has to give.",
	"I created JOA because I love Morocco. I believe it is the most beautiful country in the world, and I want to share its beauty with as many people as possible.",
	"JOA's tours are built by guides, not marketers. Our guides grew up on the same streets they will walk with you. They do not recite scripts — they share the places, the people, and the stories they grew up with.",
	"I also know what can go wrong for a visitor here. When people see you as a foreigner, some will try to take advantage of it — prices that are suddenly higher than what a Moroccan would pay, and tour companies steering you toward the shops and stops that pay them a commission instead of what is actually best for you. It always bothered me to see it, because this is my home they are misrepresenting. So I built JOA to be the opposite: fair prices, honest recommendations, and every choice made for you — never for a kickback.",
	"And we do not send you anywhere we have not been ourselves. We have driven the roads, stayed in the riads and camps, and done the activities — countless times — before putting any of them in a journey.",
	"No two customers are alike. That is why every journey begins with a simple conversation: what moves you, how you like to travel, and, above all, how you want to feel when you return home. Then we shape everything around that.",
];

const AboutPage = () => (
	<main className="ds-page about-page">
		<section className="ds-section ds-section--top about-story" data-tone="light">
			<div className="ds-narrow about-col">
				<h1 className="about-title">About JOA</h1>
				<p className="about-sub">The best of Morocco — experienced the way it was meant to be</p>
				<hr className="ds-rule" />
				{STORY.map((p) => (
					<p className="about-p" key={p.slice(0, 24)}>
						{p}
					</p>
				))}
				<p className="about-closing">
					Because Morocco isn't something you simply see.
					<br />
					It's something you feel.
				</p>
				<p className="about-p about-sign">And my job is to make sure you feel it the way it's meant to be felt.</p>
			</div>
		</section>
	</main>
);

export default AboutPage;
