import type { FoodItem } from '@/types';

export const SYSTEM_FOODS: FoodItem[] = [
  // Dairy & Protein Staples (Vegetarian-friendly)
  { id: 'paneer-raw', name: 'Paneer (Regular Full-Fat)', category: 'Protein', dietType: 'dairy', servingLabel: '100 g', servingGrams: 100, calories: 265, proteinG: 18.3, carbsG: 1.2, fatG: 20.8, fiberG: 0, estimatedCostInr: 42 },
  { id: 'paneer-lowfat', name: 'Low-Fat Paneer', category: 'Protein', dietType: 'dairy', servingLabel: '100 g', servingGrams: 100, calories: 165, proteinG: 20.0, carbsG: 3.0, fatG: 8.0, fiberG: 0, estimatedCostInr: 48 },
  { id: 'greek-yogurt', name: 'High-Protein Hung Curd / Greek Yogurt', category: 'Protein', dietType: 'dairy', servingLabel: '150 g', servingGrams: 150, calories: 110, proteinG: 14.0, carbsG: 5.5, fatG: 3.5, fiberG: 0, estimatedCostInr: 35 },
  { id: 'dahi-curd', name: 'Homemade Curd (Toned Milk)', category: 'Dairy', dietType: 'dairy', servingLabel: '200 g (1 katori)', servingGrams: 200, calories: 120, proteinG: 7.0, carbsG: 9.0, fatG: 6.0, fiberG: 0, estimatedCostInr: 18 },
  { id: 'toned-milk', name: 'Toned Milk', category: 'Dairy', dietType: 'dairy', servingLabel: '250 ml (1 glass)', servingGrams: 250, calories: 148, proteinG: 8.0, carbsG: 12.0, fatG: 7.5, fiberG: 0, estimatedCostInr: 15 },
  { id: 'full-cream-milk', name: 'Full Cream Milk', category: 'Dairy', dietType: 'dairy', servingLabel: '250 ml (1 glass)', servingGrams: 250, calories: 195, proteinG: 8.0, carbsG: 12.0, fatG: 13.0, fiberG: 0, estimatedCostInr: 18 },
  { id: 'whey-protein', name: 'Whey Protein Concentrate', category: 'Supplement', dietType: 'supplement', servingLabel: '1 scoop (30 g)', servingGrams: 30, calories: 120, proteinG: 24.0, carbsG: 2.5, fatG: 1.5, fiberG: 0, estimatedCostInr: 68 },
  { id: 'whey-isolate', name: 'Whey Protein Isolate', category: 'Supplement', dietType: 'supplement', servingLabel: '1 scoop (30 g)', servingGrams: 30, calories: 110, proteinG: 26.0, carbsG: 1.0, fatG: 0.5, fiberG: 0, estimatedCostInr: 92 },
  { id: 'creatine-mono', name: 'Creatine Monohydrate', category: 'Supplement', dietType: 'supplement', servingLabel: '5 g (1 scoop)', servingGrams: 5, calories: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: 0, estimatedCostInr: 12 },

  // Vegetarian Plant Proteins
  { id: 'soya-chunks', name: 'Soya Chunks (Dry weight)', category: 'Protein', dietType: 'veg', servingLabel: '50 g', servingGrams: 50, calories: 172, proteinG: 26.0, carbsG: 16.5, fatG: 0.3, fiberG: 6.5, estimatedCostInr: 12 },
  { id: 'tofu-firm', name: 'Tofu (Firm)', category: 'Protein', dietType: 'veg', servingLabel: '100 g', servingGrams: 100, calories: 144, proteinG: 15.5, carbsG: 3.5, fatG: 8.5, fiberG: 2.0, estimatedCostInr: 32 },
  { id: 'moong-dal-cooked', name: 'Yellow Moong Dal (Cooked)', category: 'Lentils', dietType: 'veg', servingLabel: '1 katori (200 g)', servingGrams: 200, calories: 180, proteinG: 12.0, carbsG: 30.0, fatG: 1.2, fiberG: 6.0, estimatedCostInr: 16 },
  { id: 'toor-dal-cooked', name: 'Toor / Arhar Dal (Cooked)', category: 'Lentils', dietType: 'veg', servingLabel: '1 katori (200 g)', servingGrams: 200, calories: 195, proteinG: 11.0, carbsG: 33.0, fatG: 2.0, fiberG: 5.5, estimatedCostInr: 16 },
  { id: 'masoor-dal-cooked', name: 'Masoor Dal (Cooked)', category: 'Lentils', dietType: 'veg', servingLabel: '1 katori (200 g)', servingGrams: 200, calories: 185, proteinG: 12.5, carbsG: 30.0, fatG: 1.0, fiberG: 6.5, estimatedCostInr: 15 },
  { id: 'chana-dal-cooked', name: 'Chana Dal (Cooked)', category: 'Lentils', dietType: 'veg', servingLabel: '1 katori (200 g)', servingGrams: 200, calories: 220, proteinG: 13.0, carbsG: 36.0, fatG: 3.0, fiberG: 7.0, estimatedCostInr: 16 },
  { id: 'rajma-cooked', name: 'Rajma (Cooked)', category: 'Legumes', dietType: 'veg', servingLabel: '1 katori (200 g)', servingGrams: 200, calories: 230, proteinG: 14.0, carbsG: 38.0, fatG: 1.8, fiberG: 8.5, estimatedCostInr: 22 },
  { id: 'chole-cooked', name: 'Chole / Kabuli Chana (Cooked)', category: 'Legumes', dietType: 'veg', servingLabel: '1 katori (200 g)', servingGrams: 200, calories: 255, proteinG: 13.5, carbsG: 41.0, fatG: 4.0, fiberG: 8.0, estimatedCostInr: 22 },
  { id: 'kala-chana-boiled', name: 'Boiled Kala Chana', category: 'Legumes', dietType: 'veg', servingLabel: '100 g', servingGrams: 100, calories: 164, proteinG: 8.9, carbsG: 27.4, fatG: 2.6, fiberG: 7.6, estimatedCostInr: 12 },
  { id: 'sprouted-moong', name: 'Sprouted Moong Chaat', category: 'Legumes', dietType: 'veg', servingLabel: '100 g', servingGrams: 100, calories: 105, proteinG: 8.0, carbsG: 17.5, fatG: 0.6, fiberG: 4.5, estimatedCostInr: 14 },
  { id: 'sattu', name: 'Roasted Chana Sattu', category: 'Protein', dietType: 'veg', servingLabel: '50 g', servingGrams: 50, calories: 205, proteinG: 12.5, carbsG: 31.0, fatG: 3.2, fiberG: 5.5, estimatedCostInr: 12 },
  { id: 'besan', name: 'Besan (Chickpea Flour)', category: 'Grain/Flour', dietType: 'veg', servingLabel: '50 g', servingGrams: 50, calories: 193, proteinG: 11.0, carbsG: 29.0, fatG: 3.3, fiberG: 5.4, estimatedCostInr: 8 },
  { id: 'tempeh', name: 'Soy Tempeh', category: 'Protein', dietType: 'veg', servingLabel: '100 g', servingGrams: 100, calories: 192, proteinG: 20.0, carbsG: 8.0, fatG: 11.0, fiberG: 6.0, estimatedCostInr: 55 },

  // Occasional Eggs & Non-Veg
  { id: 'whole-egg', name: 'Whole Boiled Egg', category: 'Protein', dietType: 'egg', servingLabel: '1 large (50 g)', servingGrams: 50, calories: 78, proteinG: 6.3, carbsG: 0.6, fatG: 5.3, fiberG: 0, estimatedCostInr: 8 },
  { id: 'egg-whites', name: 'Egg Whites (Boiled/Scrambled)', category: 'Protein', dietType: 'egg', servingLabel: '2 whites (66 g)', servingGrams: 66, calories: 34, proteinG: 7.2, carbsG: 0.5, fatG: 0.1, fiberG: 0, estimatedCostInr: 16 },
  { id: 'chicken-breast', name: 'Chicken Breast (Cooked)', category: 'Protein', dietType: 'non_veg', servingLabel: '100 g', servingGrams: 100, calories: 165, proteinG: 31.0, carbsG: 0, fatG: 3.6, fiberG: 0, estimatedCostInr: 36 },
  { id: 'rohu-fish', name: 'Rohu / Tilapia Fish (Cooked)', category: 'Protein', dietType: 'non_veg', servingLabel: '100 g', servingGrams: 100, calories: 130, proteinG: 24.0, carbsG: 0, fatG: 3.2, fiberG: 0, estimatedCostInr: 45 },

  // Clean Carbs (Great for 56 -> 64 -> 68 kg lean bulk)
  { id: 'oats-rolled', name: 'Rolled Oats (Dry)', category: 'Carbs', dietType: 'veg', servingLabel: '60 g', servingGrams: 60, calories: 230, proteinG: 8.0, carbsG: 40.0, fatG: 4.0, fiberG: 6.0, estimatedCostInr: 14 },
  { id: 'white-rice-cooked', name: 'Steamed White Rice', category: 'Carbs', dietType: 'veg', servingLabel: '200 g (1 plate)', servingGrams: 200, calories: 260, proteinG: 5.2, carbsG: 56.0, fatG: 0.6, fiberG: 0.8, estimatedCostInr: 12 },
  { id: 'brown-rice-cooked', name: 'Cooked Brown Rice', category: 'Carbs', dietType: 'veg', servingLabel: '200 g', servingGrams: 200, calories: 224, proteinG: 5.0, carbsG: 46.0, fatG: 1.8, fiberG: 3.5, estimatedCostInr: 18 },
  { id: 'roti-wheat', name: 'Whole Wheat Roti / Chapati', category: 'Carbs', dietType: 'veg', servingLabel: '1 medium (40 g atta)', servingGrams: 40, calories: 120, proteinG: 3.8, carbsG: 22.0, fatG: 1.8, fiberG: 3.0, estimatedCostInr: 5 },
  { id: 'paratha-plain', name: 'Plain Ghee Paratha', category: 'Carbs', dietType: 'veg', servingLabel: '1 medium', servingGrams: 80, calories: 240, proteinG: 5.5, carbsG: 32.0, fatG: 10.0, fiberG: 3.2, estimatedCostInr: 12 },
  { id: 'poha-cooked', name: 'Poha with Peanuts', category: 'Carbs', dietType: 'veg', servingLabel: '1 plate (200 g)', servingGrams: 200, calories: 270, proteinG: 6.0, carbsG: 44.0, fatG: 8.0, fiberG: 3.0, estimatedCostInr: 18 },
  { id: 'upma-cooked', name: 'Suji Upma', category: 'Carbs', dietType: 'veg', servingLabel: '1 plate (200 g)', servingGrams: 200, calories: 250, proteinG: 6.0, carbsG: 38.0, fatG: 8.0, fiberG: 2.5, estimatedCostInr: 18 },
  { id: 'idli', name: 'Steamed Idli', category: 'Carbs', dietType: 'veg', servingLabel: '3 medium idlis', servingGrams: 180, calories: 210, proteinG: 6.0, carbsG: 43.0, fatG: 1.2, fiberG: 2.0, estimatedCostInr: 20 },
  { id: 'sweet-potato', name: 'Boiled Sweet Potato (Shakarkandi)', category: 'Carbs', dietType: 'veg', servingLabel: '150 g', servingGrams: 150, calories: 135, proteinG: 2.5, carbsG: 31.0, fatG: 0.2, fiberG: 4.5, estimatedCostInr: 15 },
  { id: 'potato-boiled', name: 'Boiled Potato', category: 'Carbs', dietType: 'veg', servingLabel: '150 g', servingGrams: 150, calories: 130, proteinG: 3.0, carbsG: 30.0, fatG: 0.2, fiberG: 3.0, estimatedCostInr: 8 },
  { id: 'whole-wheat-bread', name: 'Whole Wheat / Brown Bread', category: 'Carbs', dietType: 'veg', servingLabel: '2 slices (60 g)', servingGrams: 60, calories: 156, proteinG: 6.0, carbsG: 28.0, fatG: 2.0, fiberG: 3.5, estimatedCostInr: 8 },
  { id: 'daliya-cooked', name: 'Daliya (Broken Wheat, Cooked)', category: 'Carbs', dietType: 'veg', servingLabel: '1 bowl (200 g)', servingGrams: 200, calories: 175, proteinG: 5.5, carbsG: 36.0, fatG: 1.0, fiberG: 5.0, estimatedCostInr: 14 },

  // Fruits & Quick Energy (Portable for 8:40–2:00 class!)
  { id: 'banana', name: 'Ripe Banana', category: 'Fruits', dietType: 'veg', servingLabel: '1 large (120 g)', servingGrams: 120, calories: 105, proteinG: 1.3, carbsG: 27.0, fatG: 0.4, fiberG: 3.1, estimatedCostInr: 8 },
  { id: 'apple', name: 'Apple', category: 'Fruits', dietType: 'veg', servingLabel: '1 medium (150 g)', servingGrams: 150, calories: 78, proteinG: 0.4, carbsG: 21.0, fatG: 0.3, fiberG: 3.6, estimatedCostInr: 22 },
  { id: 'dates', name: 'Khajoor (Dates)', category: 'Fruits', dietType: 'veg', servingLabel: '3 dates (30 g)', servingGrams: 30, calories: 85, proteinG: 0.7, carbsG: 22.0, fatG: 0.1, fiberG: 2.4, estimatedCostInr: 14 },
  { id: 'raisins', name: 'Kishmish (Raisins)', category: 'Fruits', dietType: 'veg', servingLabel: '30 g', servingGrams: 30, calories: 90, proteinG: 0.9, carbsG: 23.0, fatG: 0.1, fiberG: 1.1, estimatedCostInr: 10 },
  { id: 'mango', name: 'Mango', category: 'Fruits', dietType: 'veg', servingLabel: '150 g', servingGrams: 150, calories: 90, proteinG: 1.2, carbsG: 22.5, fatG: 0.6, fiberG: 2.4, estimatedCostInr: 25 },
  { id: 'papaya', name: 'Papaya', category: 'Fruits', dietType: 'veg', servingLabel: '150 g', servingGrams: 150, calories: 65, proteinG: 0.8, carbsG: 16.0, fatG: 0.4, fiberG: 2.6, estimatedCostInr: 15 },

  // Healthy Fats & Calorie Boosters
  { id: 'peanut-butter', name: 'Unsweetened Peanut Butter', category: 'Healthy Fats', dietType: 'veg', servingLabel: '2 tbsp (32 g)', servingGrams: 32, calories: 190, proteinG: 8.5, carbsG: 6.0, fatG: 16.0, fiberG: 2.5, estimatedCostInr: 16 },
  { id: 'roasted-peanuts', name: 'Roasted Peanuts', category: 'Healthy Fats', dietType: 'veg', servingLabel: '30 g (1 handful)', servingGrams: 30, calories: 176, proteinG: 7.5, carbsG: 5.5, fatG: 14.5, fiberG: 2.6, estimatedCostInr: 8 },
  { id: 'almonds', name: 'Badam (Almonds)', category: 'Healthy Fats', dietType: 'veg', servingLabel: '20 g (~16 nuts)', servingGrams: 20, calories: 116, proteinG: 4.2, carbsG: 4.0, fatG: 10.0, fiberG: 2.5, estimatedCostInr: 18 },
  { id: 'walnuts', name: 'Akhrot (Walnuts)', category: 'Healthy Fats', dietType: 'veg', servingLabel: '20 g', servingGrams: 20, calories: 131, proteinG: 3.0, carbsG: 2.7, fatG: 13.0, fiberG: 1.3, estimatedCostInr: 26 },
  { id: 'desi-ghee', name: 'Cow Desi Ghee', category: 'Healthy Fats', dietType: 'dairy', servingLabel: '1 tsp (5 g)', servingGrams: 5, calories: 45, proteinG: 0, carbsG: 0, fatG: 5.0, fiberG: 0, estimatedCostInr: 6 },
  { id: 'chia-seeds', name: 'Chia / Flax Seeds', category: 'Healthy Fats', dietType: 'veg', servingLabel: '15 g (1 tbsp)', servingGrams: 15, calories: 75, proteinG: 2.8, carbsG: 6.0, fatG: 4.8, fiberG: 5.0, estimatedCostInr: 10 },
  { id: 'pumpkin-seeds', name: 'Pumpkin Seeds', category: 'Healthy Fats', dietType: 'veg', servingLabel: '20 g', servingGrams: 20, calories: 112, proteinG: 6.0, carbsG: 2.2, fatG: 9.8, fiberG: 1.2, estimatedCostInr: 16 },
  { id: 'avocado', name: 'Avocado', category: 'Healthy Fats', dietType: 'veg', servingLabel: '100 g', servingGrams: 100, calories: 160, proteinG: 2.0, carbsG: 8.5, fatG: 14.7, fiberG: 6.7, estimatedCostInr: 55 },
  { id: 'mixed-veg-sabzi', name: 'Mixed Seasonal Veg Sabzi', category: 'Vegetables', dietType: 'veg', servingLabel: '1 katori (150 g)', servingGrams: 150, calories: 95, proteinG: 3.0, carbsG: 12.0, fatG: 4.0, fiberG: 4.5, estimatedCostInr: 20 },
  { id: 'spinach-cooked', name: 'Palak / Spinach (Cooked)', category: 'Vegetables', dietType: 'veg', servingLabel: '100 g', servingGrams: 100, calories: 35, proteinG: 3.0, carbsG: 4.0, fatG: 0.6, fiberG: 2.4, estimatedCostInr: 10 },
  { id: 'roasted-makhana', name: 'Roasted Makhana (Fox Nuts)', category: 'Snacks', dietType: 'veg', servingLabel: '30 g', servingGrams: 30, calories: 105, proteinG: 2.9, carbsG: 23.0, fatG: 0.2, fiberG: 2.2, estimatedCostInr: 25 },
  { id: 'protein-bar', name: 'Whey Protein Bar (Standard)', category: 'Snacks', dietType: 'supplement', servingLabel: '1 bar (60 g)', servingGrams: 60, calories: 220, proteinG: 20.0, carbsG: 24.0, fatG: 6.0, fiberG: 5.0, estimatedCostInr: 85 },
];
