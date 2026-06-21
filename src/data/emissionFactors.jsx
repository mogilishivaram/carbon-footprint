/**
 * Emission Factors Database — EcoTrack India
 * India-specific CO₂e emission factors from CEA, IPCC AR6, MoEFCC BUR-3.
 * All factors are in kg CO₂e per unit (km, kWh, meals, kg waste).
 *
 * Sources:
 *   - Central Electricity Authority (CEA), India — Grid emission factor 2023
 *   - IPCC AR6, WG3 — Transport & diet emission factors
 *   - India GHG Program — Scope 2 guidance
 *   - MoEFCC BUR-3 — India's national GHG inventory
 *
 * Disclaimer: These are representative averages. Actual values vary by
 * region, season, vehicle model, fuel quality, and cooking practices.
 */

/** Category metadata */
export const CATEGORIES = {
  transport: { label: 'Transport', icon: '🚗', color: '#818cf8' },
  energy:    { label: 'Energy',    icon: '⚡', color: '#fbbf24' },
  diet:      { label: 'Diet',      icon: '🍽️', color: '#34d399' },
  waste:     { label: 'Waste',     icon: '♻️', color: '#f87171' },
};

/**
 * Emission factors by category and subcategory.
 * factor = kg CO₂e per unit
 */
export const EMISSION_FACTORS = {
  transport: {
    petrol_car:         { label: 'Petrol Car',         icon: '🚗', unit: 'km',    factor: 0.192 },
    diesel_car:         { label: 'Diesel Car',         icon: '🚙', unit: 'km',    factor: 0.171 },
    cng_car:            { label: 'CNG Car',            icon: '🚕', unit: 'km',    factor: 0.128 },
    two_wheeler_petrol: { label: 'Petrol Two-Wheeler', icon: '🏍️', unit: 'km',    factor: 0.052 },
    ev_two_wheeler:     { label: 'Electric Scooter',   icon: '🛵', unit: 'km',    factor: 0.017 },
    ev_car:             { label: 'Electric Car',       icon: '🔌', unit: 'km',    factor: 0.053 },
    auto_rickshaw:      { label: 'Auto Rickshaw',      icon: '🛺', unit: 'km',    factor: 0.072 },
    cng_auto:           { label: 'CNG Auto',           icon: '🛺', unit: 'km',    factor: 0.058 },
    bus_public:         { label: 'Public Bus',         icon: '🚌', unit: 'km',    factor: 0.027 },
    metro_rail:         { label: 'Metro Rail',         icon: '🚇', unit: 'km',    factor: 0.018 },
    local_train:        { label: 'Local Train',        icon: '🚆', unit: 'km',    factor: 0.014 },
    domestic_flight:    { label: 'Domestic Flight',    icon: '✈️', unit: 'km',    factor: 0.255 },
    bicycle:            { label: 'Bicycle',            icon: '🚲', unit: 'km',    factor: 0 },
    walking:            { label: 'Walking',            icon: '🚶', unit: 'km',    factor: 0 },
  },
  energy: {
    grid_electricity: { label: 'Grid Electricity',   icon: '💡', unit: 'kWh',   factor: 0.82 },
    solar_rooftop:    { label: 'Solar Rooftop',      icon: '☀️', unit: 'kWh',   factor: 0.05 },
    lpg_cylinder:     { label: 'LPG Cylinder',       icon: '🔥', unit: 'kg',    factor: 2.98 },
    png_gas:          { label: 'Piped Natural Gas',   icon: '🔵', unit: 'SCM',   factor: 2.07 },
    induction_cooker: { label: 'Induction Cooking',  icon: '🍳', unit: 'kWh',   factor: 0.82 },
    diesel_generator: { label: 'Diesel Generator',   icon: '⛽', unit: 'litres', factor: 2.68 },
    inverter_battery: { label: 'Inverter/Battery',   icon: '🔋', unit: 'kWh',   factor: 0.82 },
  },
  diet: {
    vegetarian_meal:  { label: 'Vegetarian Meal',    icon: '🥗', unit: 'meals',  factor: 0.7 },
    vegan_meal:       { label: 'Vegan Meal',         icon: '🌱', unit: 'meals',  factor: 0.5 },
    non_veg_chicken:  { label: 'Chicken Meal',       icon: '🍗', unit: 'meals',  factor: 1.8 },
    non_veg_mutton:   { label: 'Mutton Meal',        icon: '🍖', unit: 'meals',  factor: 5.2 },
    non_veg_fish:     { label: 'Fish Meal',          icon: '🐟', unit: 'meals',  factor: 1.3 },
    eggs:             { label: 'Eggs',               icon: '🥚', unit: 'pieces', factor: 0.2 },
    dairy_milk:       { label: 'Dairy Milk',         icon: '🥛', unit: 'litres', factor: 1.29 },
    paneer:           { label: 'Paneer',             icon: '🧀', unit: 'kg',     factor: 5.4 },
    rice_meal:        { label: 'Rice Meal (paddy)',   icon: '🍚', unit: 'meals',  factor: 1.2 },
    millet_meal:      { label: 'Millet Meal',        icon: '🌾', unit: 'meals',  factor: 0.3 },
  },
  waste: {
    landfill_mixed:    { label: 'Mixed Waste',       icon: '🗑️', unit: 'kg',    factor: 0.58 },
    wet_waste_compost: { label: 'Composted Waste',   icon: '🌿', unit: 'kg',    factor: 0.1 },
    dry_waste_recycle: { label: 'Recycled Waste',    icon: '♻️', unit: 'kg',    factor: 0.05 },
    plastic_burn:      { label: 'Plastic Burning',   icon: '🔥', unit: 'kg',    factor: 2.9 },
    e_waste:           { label: 'E-Waste',           icon: '📱', unit: 'kg',    factor: 1.5 },
    paper_waste:       { label: 'Paper Waste',       icon: '📄', unit: 'kg',    factor: 0.46 },
  },
};

/**
 * India monthly per-capita averages (kg CO₂e).
 * Source: India GHG Program + MoEFCC BUR-3 (adjusted per capita).
 */
export const INDIA_AVERAGES = {
  transport: 65,
  energy: 70,
  diet: 32,
  waste: 10,
  total: 177,
};

/**
 * Equivalence factors for making emissions tangible.
 */
export const EQUIVALENCES = {
  treesPerKg: 1 / 22,         // 1 tree absorbs ~22 kg CO₂ per year
  drivingKmPerKg: 1 / 0.192,  // 1 kg CO₂ ≈ km in a petrol car
  phoneChargesPerKg: 1 / 0.008, // 1 kg CO₂ ≈ phone charges
};

// ---- Helpers ----

/**
 * Get subcategories for a given category.
 * @param {string} category
 * @returns {Object} Subcategory map
 */
export function getSubcategories(category) {
  return EMISSION_FACTORS[category] || {};
}

/**
 * Get the emission factor for a category + subcategory.
 * @param {string} category
 * @param {string} subcategory
 * @returns {number} Factor in kg CO₂e per unit
 */
export function getEmissionFactor(category, subcategory) {
  return EMISSION_FACTORS[category]?.[subcategory]?.factor ?? 0;
}

/**
 * Get the unit label for a subcategory.
 * @param {string} category
 * @param {string} subcategory
 * @returns {string} Unit (km, kWh, meals, kg, etc.)
 */
export function getUnit(category, subcategory) {
  return EMISSION_FACTORS[category]?.[subcategory]?.unit ?? '';
}
