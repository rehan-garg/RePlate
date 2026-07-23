export const APP_NAME = "RePlate";
export const APP_TAGLINE = "Rescuing Food Before It Becomes Waste.";
export const ROLES = [
  {
    value: "restaurant",
    label: "Restaurant / Donor",
    description: "Restaurants, hotels, bakeries, wedding venues",
  },
  { value: "ngo", label: "NGO", description: "Community kitchens & food banks" },
  { value: "volunteer", label: "Volunteer", description: "Deliver rescued food nearby" },
  { value: "admin", label: "Admin", description: "Network operators" },
];
export const STORAGE_METHODS = [
  { value: "hot_hold", label: "Hot hold (>60\xB0C)", multiplier: 1 },
  { value: "refrigerated", label: "Refrigerated (2\u20138\xB0C)", multiplier: 1.8 },
  { value: "frozen", label: "Frozen", multiplier: 6 },
  { value: "room_temperature", label: "Room temperature", multiplier: 0.5 },
];
export const FOOD_CATEGORIES = [
  "Cooked Curry",
  "Rice & Grains",
  "Bakery",
  "Dairy",
  "Fresh Produce",
  "Packaged",
  "Beverages",
  "Desserts",
];
export const DASHBOARD_ROUTE = {
  restaurant: "/dashboard/restaurant",
  ngo: "/dashboard/ngo",
  volunteer: "/dashboard/volunteer",
  admin: "/dashboard/admin",
};
export const CO2_PER_KG = 2.5;
export const SERVINGS_PER_KG = 2.5;
