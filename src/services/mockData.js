import { urgencyLevelFromScore } from "@/utils/urgency";
const BASE_LAT = 12.9716;
const BASE_LNG = 77.5946;
function jitter(base, spread = 0.04) {
  return base + (Math.random() - 0.5) * spread;
}
export const NGOS = [
  {
    id: "ngo_1",
    name: "Annapurna Community Kitchen",
    address: "MG Road",
    lat: jitter(BASE_LAT),
    lng: jitter(BASE_LNG),
    capacity: 300,
    demandScore: 0.9,
  },
  {
    id: "ngo_2",
    name: "Robin Hood Army \u2014 South",
    address: "Koramangala",
    lat: jitter(BASE_LAT),
    lng: jitter(BASE_LNG),
    capacity: 220,
    demandScore: 0.75,
  },
  {
    id: "ngo_3",
    name: "Feeding Hands Trust",
    address: "Indiranagar",
    lat: jitter(BASE_LAT),
    lng: jitter(BASE_LNG),
    capacity: 180,
    demandScore: 0.6,
  },
  {
    id: "ngo_4",
    name: "Uday Foundation",
    address: "Whitefield",
    lat: jitter(BASE_LAT, 0.1),
    lng: jitter(BASE_LNG, 0.1),
    capacity: 400,
    demandScore: 0.85,
  },
];
export const VOLUNTEERS = [
  {
    id: "vol_1",
    name: "Aarav Sharma",
    score: 1420,
    deliveries: 87,
    lat: jitter(BASE_LAT),
    lng: jitter(BASE_LNG),
    available: true,
  },
  {
    id: "vol_2",
    name: "Priya Nair",
    score: 1310,
    deliveries: 74,
    lat: jitter(BASE_LAT),
    lng: jitter(BASE_LNG),
    available: true,
  },
  {
    id: "vol_3",
    name: "Rohan Verma",
    score: 1180,
    deliveries: 66,
    lat: jitter(BASE_LAT),
    lng: jitter(BASE_LNG),
    available: false,
  },
  {
    id: "vol_4",
    name: "Ishita Kapoor",
    score: 1090,
    deliveries: 61,
    lat: jitter(BASE_LAT),
    lng: jitter(BASE_LNG),
    available: true,
  },
  {
    id: "vol_5",
    name: "Kabir Menon",
    score: 980,
    deliveries: 55,
    lat: jitter(BASE_LAT),
    lng: jitter(BASE_LNG),
    available: true,
  },
];
function makeDonation(partial) {
  const preparedAt =
    partial.preparedAt ?? new Date(Date.now() - Math.random() * 2 * 36e5).toISOString();
  const pickupDeadline =
    partial.pickupDeadline ?? new Date(Date.now() + (1 + Math.random() * 5) * 36e5).toISOString();
  const urgencyScore = partial.ai?.urgencyScore ?? Math.round(30 + Math.random() * 60);
  return {
    id: partial.id,
    donorId: partial.donorId ?? "restaurant_demo",
    donorName: partial.donorName,
    imageUrl: partial.imageUrl,
    foodName: partial.foodName,
    category: partial.category,
    quantityServings: partial.quantityServings ?? Math.round(30 + Math.random() * 200),
    storageMethod: partial.storageMethod ?? "hot_hold",
    preparedAt,
    pickupDeadline,
    address: partial.address ?? "MG Road, Bengaluru",
    lat: partial.lat ?? jitter(BASE_LAT),
    lng: partial.lng ?? jitter(BASE_LNG),
    status: partial.status,
    ai: partial.ai ?? {
      foodName: partial.foodName,
      category: partial.category,
      confidence: 0.9 + Math.random() * 0.09,
      rescueWindowHours: Math.round((1 + Math.random() * 6) * 10) / 10,
      urgencyScore,
      urgencyLevel: urgencyLevelFromScore(urgencyScore),
      notes: "Auto-generated during seed.",
    },
    assignedNgoId: partial.assignedNgoId,
    assignedVolunteerId: partial.assignedVolunteerId,
    createdAt: partial.createdAt ?? new Date(Date.now() - Math.random() * 6 * 36e5).toISOString(),
    timeline: partial.timeline ?? [
      { at: /* @__PURE__ */ new Date().toISOString(), label: "Donation created" },
    ],
  };
}
export const SEED_DONATIONS = [
  makeDonation({
    id: "d_1",
    donorName: "Taj Palace Kitchen",
    foodName: "Paneer Butter Masala",
    category: "Cooked Curry",
    status: "pending",
    quantityServings: 120,
  }),
  makeDonation({
    id: "d_2",
    donorName: "Bakehouse 42",
    foodName: "Sourdough Loaves",
    category: "Bakery",
    status: "matched",
    assignedNgoId: "ngo_2",
    quantityServings: 60,
  }),
  makeDonation({
    id: "d_3",
    donorName: "The Grand Marriott",
    foodName: "Vegetable Biryani",
    category: "Rice & Grains",
    status: "in_transit",
    assignedNgoId: "ngo_1",
    assignedVolunteerId: "vol_1",
    quantityServings: 220,
  }),
  makeDonation({
    id: "d_4",
    donorName: "Cafe Verde",
    foodName: "Fresh Salad Mix",
    category: "Fresh Produce",
    status: "delivered",
    assignedNgoId: "ngo_3",
    assignedVolunteerId: "vol_2",
    quantityServings: 45,
  }),
  makeDonation({
    id: "d_5",
    donorName: "Sunrise Wedding Hall",
    foodName: "Chicken Curry",
    category: "Cooked Curry",
    status: "pending",
    quantityServings: 300,
  }),
  makeDonation({
    id: "d_6",
    donorName: "Le Petit Croissant",
    foodName: "Chocolate Croissants",
    category: "Bakery",
    status: "accepted",
    assignedNgoId: "ngo_4",
    quantityServings: 90,
  }),
];
export const CITY_CENTER = { lat: BASE_LAT, lng: BASE_LNG };
