// Day photos: the Sahara Dreams and Kingdom gallery photos (Pexels)
const BASE = "?auto=compress&cs=tinysrgb&w=1200";
const px = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg${BASE}`;

const tourPlan = [
	{
		day: 1,
		images: [{ src: "/assets/days/desert-1-casablanca.jpg", focus: "50% 55%" }],
		title: "Arrival in Casablanca → Drive to Fes",
		description: "Land in Morocco, stand inside its most iconic mosque, and head for the old imperial capital.",
		activities: [
			"Airport pickup",
			"Visit the Hassan II Mosque",
			"Welcome lunch in Casablanca",
			"Drive to Fes",
			"Overnight in Fes",
		],
	},
	{
		day: 2,
		images: [{ src: "/assets/days/desert-2-fes-tannery.jpg", focus: "55% 55%" }],
		title: "Fes — Imperial City Experience",
		description: "A full day inside the world's largest living medieval medina.",
		activities: [
			"Guided Fes Old Medina tour",
			"Visit the traditional tanneries",
			"Artisan workshops",
			"Historic old city quarters",
			"Traditional Moroccan dinner",
			"Overnight in Fes",
		],
	},
	{
		day: 3,
		images: [{ src: "/assets/days/desert-3-camp-breakfast.jpg", focus: "50% 75%" }],
		title: "Fes → Ifrane → Merzouga (Sahara Gateway)",
		description: "Cross the Middle Atlas and ride a camel into the great dunes by sunset.",
		activities: [
			"Scenic drive through the Middle Atlas Mountains",
			"Stop in Ifrane",
			"Cedar forest visit",
			"Barbary macaque monkeys",
			"Continue to Merzouga",
			"Camel trek into the Sahara dunes",
			"Sunset over Erg Chebbi",
			"Luxury desert camp",
			"Overnight in the Sahara",
		],
	},
	{
		day: 4,
		images: [{ src: "/assets/days/desert-4-horse-riding.jpg", focus: "50% 45%" }],
		title: "Sahara Desert Experience — Horse Riding Day",
		description: "A full day in the dunes on horseback and by 4x4, among the nomad families.",
		activities: [
			"Sunrise over the dunes",
			"Guided horseback riding experience",
			"4x4 desert exploration",
			"Visit nomad families",
			"Optional sandboarding",
			"Second night in the luxury desert camp",
		],
	},
	{
		day: 5,
		images: [{ src: "/assets/days/desert-5-ait-ben-haddou.jpg", focus: "50% 45%" }],
		title: "Merzouga → Aït Benhaddou",
		description: "From the dunes across the desert and the Atlas foothills, to a night beside the earthen ksar of a hundred films.",
		activities: [
			"Early departure from the Sahara",
			"Scenic drive through desert landscapes and Atlas foothills",
			"Visit Aït Benhaddou, the UNESCO-listed ksar",
			"Free evening",
			"Overnight in Aït Benhaddou",
		],
	},
	{
		day: 6,
		images: ["/assets/days/kingdom-2-marrakech.jpg"],
		title: "Aït Benhaddou → Marrakech",
		description: "Over the High Atlas to the Red City, in time for Jemaa el-Fnaa at nightfall.",
		activities: [
			"Scenic drive over the High Atlas via the Tizi n'Tichka pass",
			"Arrival in Marrakech",
			"Evening at Jemaa el-Fnaa",
			"Overnight in Marrakech",
		],
	},
	{
		day: 7,
		images: [{ src: "/assets/days/desert-6-el-badi.jpg", focus: "50% 60%" }],
		title: "Marrakech — Cultural Experience",
		description: "Jemaa el-Fnaa by daylight, then palaces, madrasas and the souks of the old medina.",
		activities: [
			"Morning in Jemaa el-Fnaa with the snake charmers and street performers",
			"Visit the Koutoubia Mosque",
			"Visit Bahia Palace",
			"Visit Ben Youssef Madrasa",
			"Guided Medina & Souk tour",
			"Free evening",
			"Overnight in Marrakech",
		],
	},
	{
		day: 8,
		images: [{ src: "/assets/days/desert-7-majorelle.jpg", focus: "50% 55%" }],
		title: "Marrakech — Cultural & Leisure Experience",
		description: "Drift in a hot-air balloon as the sky turns gold, then a slower day of gardens, cooking, and a traditional hammam.",
		activities: [
			"Hot-air balloon flight at sunrise",
			"Visit the Majorelle Garden",
			"Moroccan cooking class",
			"Hammam & spa experience",
			"Free evening",
			"Overnight in Marrakech",
		],
	},
	{
		day: 9,
		images: [{ src: "/assets/days/desert-9-mint-tea.jpg", focus: "50% 55%" }],
		title: "Marrakech → Casablanca → Departure",
		description: "One last glass of mint tea, then the drive back to the coast and farewell to Morocco.",
		activities: [
			"Farewell Moroccan mint tea",
			"Drive to Casablanca",
			"Airport drop off",
			"Departure",
		],
	},
];

// The itinerary's places, in order: each groups its days under a short intro.
// `map` places it on the route map (several points for a place on the move;
// `label`: which side of the dot its name sits, right by default; "none" for
// a place already on the map, so only the route line returns to it).
export const stops = [
	{
		place: "Casablanca",
		days: [1],
		intro: "Morocco's Atlantic front door, and your first look at its grandest mosque. After a welcome lunch by the sea, the road runs inland to Fes.",
		map: [{ name: "Casablanca", lat: 33.57, lon: -7.59, label: "left" }],
	},
	{
		place: "Fes",
		days: [2],
		intro: "The oldest of the imperial cities, and the world's largest living medieval medina: tanneries, artisans and quarters little changed in centuries.",
		map: [{ name: "Fes", lat: 34.03, lon: -5.0 }],
	},
	{
		place: "The Sahara",
		days: [3, 4],
		intro: "Over the Middle Atlas, past the cedar forests of Ifrane, to the great dunes of Erg Chebbi at Merzouga. Two nights in a luxury desert camp, with camels at sunset and horses at sunrise.",
		map: [
			{ name: "Ifrane", lat: 33.53, lon: -5.11 },
			{ name: "Merzouga", lat: 31.08, lon: -4.01, label: "below" },
		],
	},
	{
		place: "Aït Benhaddou",
		days: [5],
		intro: "Out of the dunes and west across the desert to Aït Benhaddou, the earthen ksar on the old caravan route, with a night beside its red walls.",
		map: [{ name: "Ait Ben Haddou", lat: 31.05, lon: -7.13, label: "below" }],
	},
	{
		place: "Marrakech",
		days: [6, 7, 8],
		intro: "Over the High Atlas to the Red City, arriving for an evening in Jemaa el-Fnaa, then two full days of palaces, souks, a sunrise balloon flight, gardens, a cooking class and a traditional hammam.",
		map: [{ name: "Marrakech", lat: 31.63, lon: -7.99, label: "left" }],
	},
	{
		place: "Casablanca",
		days: [9],
		intro: "One last glass of mint tea, then back to the coast, and farewell to Morocco.",
		map: [{ name: "Casablanca", lat: 33.57, lon: -7.59, label: "none" }],
	},
];

export default tourPlan;
