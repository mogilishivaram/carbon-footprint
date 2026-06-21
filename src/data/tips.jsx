/**
 * Fallback Tips Database
 * Pre-written reduction tips used when Gemini API is unavailable.
 * India-specific, category-organized.
 */

export const FALLBACK_TIPS = {
  transport: [
    {
      title: 'Switch to Metro or Local Train',
      description: 'Indian metro systems emit just 0.018 kg CO₂e per km compared to 0.192 for a petrol car. If your city has metro, use it for your daily commute and save up to 85% on transport emissions.',
      potentialSavingKg: 25,
      difficulty: 'easy',
      indianContext: 'Delhi Metro, Bengaluru Metro, Mumbai Local — all excellent options',
    },
    {
      title: 'Carpool with Colleagues',
      description: 'Share rides with 2-3 colleagues using apps like Quick Ride or BlaBlaCar. Splitting a car ride by 3 cuts your per-person emissions by 66%.',
      potentialSavingKg: 15,
      difficulty: 'easy',
      indianContext: 'Many IT parks and offices have carpool coordination groups',
    },
    {
      title: 'Try an Electric Two-Wheeler',
      description: 'E-scooters like Ola S1, Ather 450X, or TVS iQube emit only 0.017 kg CO₂e/km vs 0.052 for petrol scooters — a 67% reduction. Running costs are also ₹0.15/km vs ₹2.5/km.',
      potentialSavingKg: 8,
      difficulty: 'medium',
      indianContext: 'FAME-II subsidies make EVs significantly cheaper in India',
    },
    {
      title: 'Cycle for Short Distances',
      description: 'For trips under 5 km, cycling is faster than driving in Indian city traffic and emits zero CO₂. Consider a gear-cycle or e-cycle for slightly longer commutes.',
      potentialSavingKg: 5,
      difficulty: 'easy',
      indianContext: 'Many Indian cities are adding dedicated cycling lanes',
    },
  ],
  energy: [
    {
      title: 'Switch to LED Lighting',
      description: 'Replace all CFL/incandescent bulbs with LEDs under the UJALA scheme. LEDs use 75% less electricity. A typical household can save 300-500 kWh per year.',
      potentialSavingKg: 20,
      difficulty: 'easy',
      indianContext: 'UJALA scheme provides LEDs at subsidized rates across India',
    },
    {
      title: 'Use a 5-Star Rated AC',
      description: 'A 5-star inverter AC uses 30-40% less electricity than a 3-star model. Set thermostat to 24°C (not 18°C) — each degree below 24 increases energy use by 6%.',
      potentialSavingKg: 15,
      difficulty: 'medium',
      indianContext: 'BEE star rating is mandatory for ACs sold in India',
    },
    {
      title: 'Install Solar Rooftop Panels',
      description: 'A 3 kW rooftop system can offset 80-90% of a typical Indian household\'s electricity. Government subsidies under PM Surya Ghar cover up to 60% of installation cost.',
      potentialSavingKg: 40,
      difficulty: 'hard',
      indianContext: 'PM Surya Ghar Yojana provides ₹30,000-₹78,000 subsidy per household',
    },
    {
      title: 'Switch from LPG to Induction Cooking',
      description: 'Induction cooktops are 85-90% efficient vs 40% for LPG gas stoves. One induction cooker replacing an LPG cylinder can save 12 kg CO₂e per month.',
      potentialSavingKg: 12,
      difficulty: 'medium',
      indianContext: 'Induction-compatible cookware is widely available in Indian markets',
    },
  ],
  diet: [
    {
      title: 'Add More Millet Meals (Shree Anna)',
      description: 'Millets like ragi, jowar, and bajra emit only 0.3 kg CO₂e per meal vs 1.2 for rice (due to paddy methane). They also use 70% less water to grow.',
      potentialSavingKg: 8,
      difficulty: 'easy',
      indianContext: 'India declared 2023 the International Year of Millets — "Shree Anna"',
    },
    {
      title: 'Buy Local from Sabzi Mandis',
      description: 'Locally grown vegetables from weekly mandis have 10-15x lower transport emissions than imported produce from supermarkets.',
      potentialSavingKg: 3,
      difficulty: 'easy',
      indianContext: 'Support local sabzi mandis and cut food-miles dramatically',
    },
    {
      title: 'Reduce Red Meat (Mutton) Days',
      description: 'Mutton emits 5.2 kg CO₂e per meal — 7x more than a vegetarian meal. Reducing from 3 to 1 mutton meal per week saves 35 kg CO₂e per month.',
      potentialSavingKg: 12,
      difficulty: 'medium',
      indianContext: 'Indian cuisine has an incredible variety of vegetarian protein alternatives (dal, paneer, chole)',
    },
    {
      title: 'Reduce Food Waste',
      description: 'India wastes ~67 million tonnes of food annually. Plan meals, use leftover dal for paratha stuffing, and compost wet waste instead of sending it to landfill.',
      potentialSavingKg: 5,
      difficulty: 'easy',
      indianContext: 'Traditional Indian practices like pickling and sun-drying naturally reduce food waste',
    },
  ],
  waste: [
    {
      title: 'Segregate Wet and Dry Waste',
      description: 'Composting wet waste (via khamba composter or community composting) reduces methane from landfills by 90%. Recycling dry waste saves ~0.5 kg CO₂e per kg.',
      potentialSavingKg: 8,
      difficulty: 'easy',
      indianContext: 'Many Indian cities mandate waste segregation — follow the two-bin system',
    },
    {
      title: 'Give Recyclables to the Kabadiwala',
      description: 'India\'s informal recycling network (kabadiwalas) achieves higher recycling rates than most Western countries. Selling paper, plastic, and metal to kabadiwalas keeps them out of landfill.',
      potentialSavingKg: 4,
      difficulty: 'easy',
      indianContext: 'The kabadiwala system is one of India\'s most effective recycling mechanisms',
    },
    {
      title: 'Avoid Single-Use Plastics',
      description: 'Carry your own cloth bags, steel bottles, and tiffin boxes. Burning 1 kg of plastic releases 2.9 kg CO₂e — and toxic fumes that cause respiratory issues.',
      potentialSavingKg: 3,
      difficulty: 'easy',
      indianContext: 'India banned many single-use plastics in 2022 — support the transition',
    },
    {
      title: 'Compost Kitchen Waste at Home',
      description: 'A simple terracotta khamba composter or Daily Dump bin can process all your kitchen waste into nutrient-rich compost for plants. Cuts methane emissions by 90%.',
      potentialSavingKg: 6,
      difficulty: 'medium',
      indianContext: 'Khamba composters and Daily Dump bins are popular in Indian cities',
    },
  ],
};

/**
 * Get all tips across all categories as a flat array.
 * Each tip includes its category for filtering.
 * @returns {Array}
 */
export function getAllFallbackTips() {
  const all = [];
  Object.entries(FALLBACK_TIPS).forEach(([category, tips]) => {
    tips.forEach(tip => all.push({ ...tip, category }));
  });
  return all;
}

/**
 * Get a random selection of tips using Fisher-Yates shuffle.
 * @param {number} count
 * @returns {Array}
 */
export function getRandomTips(count = 3) {
  const all = getAllFallbackTips();
  // Fisher-Yates shuffle — uniform distribution
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.slice(0, count);
}
