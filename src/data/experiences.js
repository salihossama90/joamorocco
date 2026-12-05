// JOA experiences: the trip builder reads this list (the Experiences page was removed).
// `image` is optional — without one the card shows a sand panel until a
// photo is chosen. Photos are from the site's tour galleries (Pexels).
const BASE = "?auto=compress&cs=tinysrgb&w=1200";
const px = (id) => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg${BASE}`;

export const EXPERIENCES = [
	{
		key: "cooking",
		title: "Moroccan Cooking Class",
		place: "Marrakech",
		image: null,
		text: "Roll up your sleeves in a Moroccan kitchen, where saffron, preserved lemon and warm spices perfume the air. Knead the bread, stir the tagine, then sit down together to taste the meal your own hands created.",
	},
	{
		key: "balloon",
		title: "Hot-Air Balloon at Sunrise",
		place: "Marrakech",
		image: null,
		text: "Rise with the first light and drift silently above the Atlas foothills, as the sky turns gold and the villages below slowly wake. Touch down to a traditional Berber breakfast — a morning you will never forget.",
	},
	{
		key: "camel",
		title: "Camel Ride in the Sahara",
		place: "Merzouga",
		image: px(34187460),
		text: "Sway gently across the golden dunes of Erg Chebbi as the sun melts into the sand. Out here there is no noise, no hurry — only your caravan, the wind, and a silence that stays with you.",
	},
	{
		key: "horse-coast",
		title: "Horseback Riding Along the Coast",
		place: "Essaouira",
		image: null,
		text: "Feel the Atlantic wind as your horse carries you along the wild beaches near Essaouira, waves breaking beside you and seagulls overhead. Part ride, part freedom — the coast the way it was meant to be seen.",
	},
	{
		key: "quad",
		title: "Quad Biking in the Desert",
		place: "Merzouga",
		image: px(28829635),
		text: "Throttle up and carve your own trail across the desert, dust rising behind you under an endless sky. Adrenaline and wide-open space, with the mountains standing watch in the distance.",
	},
	{
		key: "ait-benhaddou",
		title: "Aït Benhaddou",
		place: "High Atlas",
		image: px(5541277),
		text: "Walk through a village made of earth and time — the great ksar of Aït Benhaddou, its clay towers glowing in the sun. Kings, caravans and film legends have all passed through these gates; now it is your turn.",
	},
	{
		key: "fes-medina",
		title: "The Old Medina of Fes",
		place: "Fes",
		image: px(30283794),
		text: "Lose yourself — happily — in Fes el-Bali, a labyrinth of more than 9,000 alleys alive with craftsmen, tanneries and madrasas. This is the world's oldest living medina, and it has been humming for twelve centuries.",
	},
	{
		key: "chefchaouen",
		title: "The Blue Streets of Chefchaouen",
		place: "Chefchaouen",
		image: px(210478),
		text: "Wander streets washed in every shade of blue, tucked into the green Rif Mountains. Chefchaouen is less a town than a dream you can walk through, one quiet, photogenic corner at a time.",
	},
	{
		key: "jemaa",
		title: "Jemaa el-Fnaa",
		place: "Marrakech",
		image: px(15360680),
		text: "As dusk falls, Marrakech's great square erupts into life — drummers, storytellers, snake charmers and a hundred grills sending up fragrant smoke. Jemaa el-Fnaa is not a place you visit; it is a performance you step inside.",
	},
	{
		key: "majorelle",
		title: "Majorelle Garden",
		place: "Marrakech",
		image: px(25791913),
		text: "Step out of the medina's rush into an oasis of cobalt blue and green, where bamboo rustles and fountains murmur. Jacques Majorelle painted his garden into existence; Yves Saint Laurent loved it enough to save it.",
	},
	{
		key: "hercules",
		title: "The Caves of Hercules",
		place: "Tangier",
		image: null,
		text: "Stand where the Atlantic crashes into legend, at the mouth of a cave shaped — as if by a sculptor — like the map of Africa. Myth says Hercules rested here; one look at the light on the water and you will understand why.",
	},
	{
		key: "nomad",
		title: "The Nomad Experience",
		place: "Sahara",
		image: px(30757368),
		text: "Beyond the dunes, in the black desert, share mint tea with a nomad family whose home moves with the seasons. No clocks, no walls — just bread baked in the sand, stories, and a way of life as old as the desert itself.",
	},
];
