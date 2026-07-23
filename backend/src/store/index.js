const BASE_LAT = 12.9716;
const BASE_LNG = 77.5946;

function jitter(val) {
  return val + (Math.random() - 0.5) * 0.05;
}

export const usersStore = [
  {
    id: "u_admin",
    name: "Rehan Admin",
    email: "rehangrg2007@gmail.com",
    role: "admin",
    organization: "RePlate HQ",
    passwordHash: "Rehan@7002",
    createdAt: new Date("2026-07-20T15:42:24.789Z").toISOString(),
  },
  {
    id: "u_restaurant",
    name: "Taj Palace Kitchen",
    email: "restaurant@replate.org",
    role: "restaurant",
    organization: "Taj Palace Kitchen",
    passwordHash: "password123",
    createdAt: new Date("2026-07-20T15:42:24.789Z").toISOString(),
  },
  {
    id: "u_ngo",
    name: "Feed the Hungry NGO",
    email: "ngo@replate.org",
    role: "ngo",
    organization: "Feed the Hungry Foundation",
    passwordHash: "password123",
    createdAt: new Date("2026-07-20T15:42:24.789Z").toISOString(),
  },
  {
    id: "u_volunteer",
    name: "Rahul Kumar",
    email: "volunteer@replate.org",
    role: "volunteer",
    passwordHash: "password123",
    createdAt: new Date("2026-07-20T15:42:24.789Z").toISOString(),
  },
];

export const ngosStore = [
  {
    id: "ngo_1",
    name: "Feed the Hungry Foundation",
    address: "Indiranagar, Bengaluru",
    lat: jitter(BASE_LAT),
    lng: jitter(BASE_LNG),
    capacity: 500,
    demandScore: 0.85,
  },
  {
    id: "ngo_2",
    name: "Robin Hood Army",
    address: "Koramangala, Bengaluru",
    lat: jitter(BASE_LAT),
    lng: jitter(BASE_LNG),
    capacity: 350,
    demandScore: 0.72,
  },
  {
    id: "ngo_3",
    name: "Akshaya Patra",
    address: "Rajajinagar, Bengaluru",
    lat: jitter(BASE_LAT),
    lng: jitter(BASE_LNG),
    capacity: 1000,
    demandScore: 0.95,
  },
];

export const volunteersStore = [
  {
    id: "vol_1",
    name: "Rahul Kumar",
    score: 420,
    deliveries: 12,
    lat: jitter(BASE_LAT),
    lng: jitter(BASE_LNG),
    available: true,
  },
  {
    id: "vol_2",
    name: "Priya Sharma",
    score: 280,
    deliveries: 8,
    lat: jitter(BASE_LAT),
    lng: jitter(BASE_LNG),
    available: true,
  },
  {
    id: "vol_3",
    name: "Amit Patel",
    score: 150,
    deliveries: 4,
    lat: jitter(BASE_LAT),
    lng: jitter(BASE_LNG),
    available: false,
  },
];

export const donationsStore = [
  {
    id: "d_1",
    donorId: "u_restaurant",
    donorName: "Taj Palace Kitchen",
    foodName: "Paneer Butter Masala",
    category: "Cooked Curry",
    status: "pending",
    quantityServings: 120,
    storageMethod: "hot_hold",
    preparedAt: new Date(Date.now() - 36e5).toISOString(),
    pickupDeadline: new Date(Date.now() + 3 * 36e5).toISOString(),
    address: "Taj Palace, MG Road, Bengaluru",
    lat: jitter(BASE_LAT),
    lng: jitter(BASE_LNG),
    createdAt: new Date(Date.now() - 36e5).toISOString(),
    timeline: [
      {
        at: new Date(Date.now() - 36e5).toISOString(),
        label: "Donation created",
        by: "u_restaurant",
      },
    ],
    ai: {
      foodName: "Paneer Butter Masala",
      category: "Cooked Curry",
      confidence: 0.94,
      rescueWindowHours: 3.5,
      urgencyScore: 78,
      urgencyLevel: "high",
      notes: "Dispatch immediately — pair with nearest available volunteer.",
    },
  },
  {
    id: "d_2",
    donorId: "u_restaurant",
    donorName: "Bakehouse 42",
    foodName: "Sourdough Loaves",
    category: "Bakery",
    status: "matched",
    assignedNgoId: "ngo_2",
    quantityServings: 60,
    storageMethod: "room_temperature",
    preparedAt: new Date(Date.now() - 2 * 36e5).toISOString(),
    pickupDeadline: new Date(Date.now() + 18 * 36e5).toISOString(),
    address: "Koramangala 4th Block, Bengaluru",
    lat: jitter(BASE_LAT),
    lng: jitter(BASE_LNG),
    createdAt: new Date(Date.now() - 2 * 36e5).toISOString(),
    timeline: [
      {
        at: new Date(Date.now() - 2 * 36e5).toISOString(),
        label: "Donation created",
        by: "u_restaurant",
      },
      {
        at: new Date(Date.now() - 1.5 * 36e5).toISOString(),
        label: "NGO accepted donation",
        by: "ngo_2",
      },
    ],
    ai: {
      foodName: "Sourdough Loaves",
      category: "Bakery",
      confidence: 0.91,
      rescueWindowHours: 12.0,
      urgencyScore: 45,
      urgencyLevel: "medium",
      notes: "Schedule pickup within the next hour to stay ahead of the window.",
    },
  },
  {
    id: "d_3",
    donorId: "u_restaurant",
    donorName: "The Grand Marriott",
    foodName: "Vegetable Biryani",
    category: "Rice & Grains",
    status: "in_transit",
    assignedNgoId: "ngo_1",
    assignedVolunteerId: "vol_1",
    quantityServings: 220,
    storageMethod: "hot_hold",
    preparedAt: new Date(Date.now() - 3 * 36e5).toISOString(),
    pickupDeadline: new Date(Date.now() + 2 * 36e5).toISOString(),
    address: "Outer Ring Road, Bengaluru",
    lat: jitter(BASE_LAT),
    lng: jitter(BASE_LNG),
    createdAt: new Date(Date.now() - 3 * 36e5).toISOString(),
    timeline: [
      {
        at: new Date(Date.now() - 3 * 36e5).toISOString(),
        label: "Donation created",
        by: "u_restaurant",
      },
      {
        at: new Date(Date.now() - 2 * 36e5).toISOString(),
        label: "NGO accepted donation",
        by: "ngo_1",
      },
      {
        at: new Date(Date.now() - 1 * 36e5).toISOString(),
        label: "Volunteer assigned",
        by: "vol_1",
      },
    ],
    ai: {
      foodName: "Vegetable Biryani",
      category: "Rice & Grains",
      confidence: 0.95,
      rescueWindowHours: 2.0,
      urgencyScore: 88,
      urgencyLevel: "high",
      notes: "Dispatch immediately — pair with nearest available volunteer.",
    },
  },
  {
    id: "d_4",
    donorId: "u_restaurant",
    donorName: "Cafe Verde",
    foodName: "Fresh Salad Mix",
    category: "Fresh Produce",
    status: "delivered",
    assignedNgoId: "ngo_3",
    assignedVolunteerId: "vol_2",
    quantityServings: 45,
    storageMethod: "refrigerated",
    preparedAt: new Date(Date.now() - 6 * 36e5).toISOString(),
    pickupDeadline: new Date(Date.now() + 12 * 36e5).toISOString(),
    address: "Indiranagar 100 Feet Road, Bengaluru",
    lat: jitter(BASE_LAT),
    lng: jitter(BASE_LNG),
    createdAt: new Date(Date.now() - 6 * 36e5).toISOString(),
    timeline: [
      {
        at: new Date(Date.now() - 6 * 36e5).toISOString(),
        label: "Donation created",
        by: "u_restaurant",
      },
      {
        at: new Date(Date.now() - 5 * 36e5).toISOString(),
        label: "NGO accepted donation",
        by: "ngo_3",
      },
      {
        at: new Date(Date.now() - 4 * 36e5).toISOString(),
        label: "Volunteer assigned",
        by: "vol_2",
      },
      {
        at: new Date(Date.now() - 2 * 36e5).toISOString(),
        label: "Delivery confirmed",
        by: "vol_2",
      },
    ],
    ai: {
      foodName: "Fresh Salad Mix",
      category: "Fresh Produce",
      confidence: 0.89,
      rescueWindowHours: 18.0,
      urgencyScore: 32,
      urgencyLevel: "low",
      notes: "Standard rescue window — batch with other pickups if efficient.",
    },
  },
];

export const notificationsStore = [
  {
    id: "n_1",
    userId: "u_ngo",
    title: "New Surplus Available",
    message: "Taj Palace Kitchen listed 120 servings of Paneer Butter Masala nearby.",
    type: "new_donation",
    read: false,
    createdAt: new Date().toISOString(),
  },
];

export function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function suggestMatches(lat, lng) {
  const scoredNgos = ngosStore
    .map((ngo) => ({
      id: ngo.id,
      name: ngo.name,
      distanceKm: Number(haversineKm(lat, lng, ngo.lat, ngo.lng).toFixed(1)),
      demandScore: ngo.demandScore,
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm || b.demandScore - a.demandScore)
    .slice(0, 3);

  const scoredVols = volunteersStore
    .filter((v) => v.available)
    .map((v) => ({
      id: v.id,
      name: v.name,
      distanceKm: Number(haversineKm(lat, lng, v.lat, v.lng).toFixed(1)),
      score: v.score,
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 3);

  return { ngos: scoredNgos, volunteers: scoredVols };
}
