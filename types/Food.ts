// types/Food.ts - Fixed version with default values to prevent popups
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface NutritionalInfo {
  calories: number;
  protein: number; // grams
  carbs: number; // grams
  fat: number; // grams
  fiber: number; // grams
  sugar: number; // grams
  sodium: number; // mg
  calcium: number; // mg
  iron: number; // mg
  vitaminC: number; // mg
  vitaminA: number; // IU
}

export interface Food {
  id: string;
  name: string;
  urduName?: string;
  hindiName?: string;
  category: 'rice' | 'bread' | 'curry' | 'meat' | 'vegetable' | 'snack' | 'sweet' | 'drink' | 'dal' | 'seafood';
  region: 'pakistani' | 'indian' | 'bangladeshi' | 'general';
  servingSize: string; // e.g., "1 plate (300g)", "1 cup (150ml)"
  nutritionPer100g: NutritionalInfo; // NOW TRULY per 100g
  ingredients: string[];
  cookingTime: number; // minutes
  difficulty: 'easy' | 'medium' | 'hard';
  description: string;
}

// User profile for personalized nutrition targets
export interface UserProfile {
  id: string;
  name?: string;
  age?: number;
  weight?: number; // kg
  height?: number; // cm
  gender?: 'male' | 'female' | 'other';
  activityLevel?: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  goal?: 'maintain' | 'lose' | 'gain';
  customCalories?: number;
  customProtein?: number;
}

// Customizable daily nutrition targets
export interface DailyTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  sodium: number;
  calcium: number;
  iron: number;
  vitaminC: number;
  vitaminA: number;
}

// Enhanced meal item
export interface MealItem {
  food: Food;
  quantity: number;
  measurementType: 'serving' | 'teaspoon' | 'tablespoon';
  id: string;
}

export interface MealPlan {
  id: string;
  date: string;
  breakfast: MealItem[];
  lunch: MealItem[];
  dinner: MealItem[];
  snacks: MealItem[];
}

// Default daily targets
export const DEFAULT_DAILY_TARGETS: DailyTargets = {
  calories: 2000,
  protein: 50,
  carbs: 300,
  fat: 65,
  fiber: 25,
  sugar: 50,
  sodium: 2300,
  calcium: 1000,
  iron: 18,
  vitaminC: 90,
  vitaminA: 900,
};

// Default profile values to prevent popups
export const DEFAULT_PROFILE_VALUES = {
  weight: 65, // kg
  height: 170, // cm
  age: 25,
  gender: 'male' as const,
  activityLevel: 'moderate' as const,
  goal: 'maintain' as const,
};

// FIXED: Proper per 100g calculation
export const calculateNutritionForQuantity = (food: Food, quantity: number, measurementType: 'serving' | 'teaspoon' | 'tablespoon'): NutritionalInfo => {
  const nutritionPer100g = food.nutritionPer100g;
  let gramsConsumed: number;

  if (measurementType === 'serving') {
    // Extract grams from serving size string (e.g., "1 plate (300g)" -> 300)
    const servingSizeMatch = food.servingSize.match(/\((\d+)g\)/);
    const servingGrams = servingSizeMatch ? parseInt(servingSizeMatch[1]) : 100; // fallback to 100g
    gramsConsumed = quantity * servingGrams;
  } else if (measurementType === 'teaspoon') {
    // 1 teaspoon ≈ 5g for most foods
    gramsConsumed = quantity * 5;
  } else if (measurementType === 'tablespoon') {
    // 1 tablespoon ≈ 15g for most foods
    gramsConsumed = quantity * 15;
  } else {
    gramsConsumed = quantity * 100; // fallback
  }

  // Calculate multiplier based on grams consumed
  const multiplier = gramsConsumed / 100;

  return {
    calories: nutritionPer100g.calories * multiplier,
    protein: nutritionPer100g.protein * multiplier,
    carbs: nutritionPer100g.carbs * multiplier,
    fat: nutritionPer100g.fat * multiplier,
    fiber: nutritionPer100g.fiber * multiplier,
    sugar: nutritionPer100g.sugar * multiplier,
    sodium: nutritionPer100g.sodium * multiplier,
    calcium: nutritionPer100g.calcium * multiplier,
    iron: nutritionPer100g.iron * multiplier,
    vitaminC: nutritionPer100g.vitaminC * multiplier,
    vitaminA: nutritionPer100g.vitaminA * multiplier,
  };
};

// Helper function to extract grams from serving size
export const getServingSizeInGrams = (servingSize: string): number => {
  const match = servingSize.match(/\((\d+)g\)/);
  return match ? parseInt(match[1]) : 100;
};

// FIXED: Calculate personalized targets with default fallbacks
export const calculatePersonalizedTargets = (profile: UserProfile): DailyTargets => {
  const targets = { ...DEFAULT_DAILY_TARGETS };

  if (profile.customCalories) {
    targets.calories = profile.customCalories;
  } else {
    // Use profile values or defaults
    const weight = profile.weight || DEFAULT_PROFILE_VALUES.weight;
    const height = profile.height || DEFAULT_PROFILE_VALUES.height;
    const age = profile.age || DEFAULT_PROFILE_VALUES.age;
    const gender = profile.gender || DEFAULT_PROFILE_VALUES.gender;

    let bmr: number;
    if (gender === 'male') {
      bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else if (gender === 'female') {
      bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    } else {
      // For 'other' gender, use average of male and female formulas
      const maleBmr = 10 * weight + 6.25 * height - 5 * age + 5;
      const femaleBmr = 10 * weight + 6.25 * height - 5 * age - 161;
      bmr = (maleBmr + femaleBmr) / 2;
    }

    const activityMultipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      very_active: 1.9
    };
    
    const activityLevel = profile.activityLevel || DEFAULT_PROFILE_VALUES.activityLevel;
    const activityMultiplier = activityMultipliers[activityLevel];
    let tdee = bmr * activityMultiplier;

    const goal = profile.goal || DEFAULT_PROFILE_VALUES.goal;
    if (goal === 'lose') {
      tdee -= 500;
    } else if (goal === 'gain') {
      tdee += 500;
    }

    targets.calories = Math.round(tdee);
  }

  if (profile.customProtein) {
    targets.protein = profile.customProtein;
  } else {
    const weight = profile.weight || DEFAULT_PROFILE_VALUES.weight;
    const activityLevel = profile.activityLevel || DEFAULT_PROFILE_VALUES.activityLevel;
    const proteinMultiplier = activityLevel === 'active' || activityLevel === 'very_active' ? 1.6 : 1.0;
    targets.protein = Math.round(weight * proteinMultiplier);
  }

  const calorieRatio = targets.calories / DEFAULT_DAILY_TARGETS.calories;
  targets.carbs = Math.round(DEFAULT_DAILY_TARGETS.carbs * calorieRatio);
  targets.fat = Math.round(DEFAULT_DAILY_TARGETS.fat * calorieRatio);
  targets.fiber = Math.round(DEFAULT_DAILY_TARGETS.fiber * calorieRatio);

  return targets;
};

export const formatQuantityWithMeasurement = (quantity: number, measurementType: 'serving' | 'teaspoon' | 'tablespoon'): string => {
  const formatNumber = (num: number): string => {
    if (num === 1) return '1';
    if (num === 0.5) return '½';
    if (num === 0.25) return '¼';
    if (num === 0.75) return '¾';
    if (num === 1.5) return '1½';
    if (num === 2) return '2';
    if (num % 1 === 0) return `${num}`;
    return `${num}`;
  };

  const formattedNumber = formatNumber(quantity);

  switch (measurementType) {
    case 'teaspoon':
      return `${formattedNumber} tsp`;
    case 'tablespoon':
      return `${formattedNumber} tbsp`;
    case 'serving':
    default:
      return quantity === 1 ? '1 serving' : `${formattedNumber} servings`;
  }
};

export const SPOON_QUANTITIES = [0.25, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4, 5];
export const SERVING_QUANTITIES = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 2.5, 3];

export const SPOON_FRIENDLY_FOODS = [
  'sugar', 'salt', 'oil', 'ghee', 'butter', 'honey', 'jam', 'chutney', 
  'pickle', 'yogurt', 'cream', 'milk', 'tea', 'coffee', 'spices', 'masala',
  'sauce', 'ketchup', 'mayo', 'dressing', 'syrup'
];

export const isSpoonFriendly = (food: Food): boolean => {
  const foodName = food.name.toLowerCase();
  return SPOON_FRIENDLY_FOODS.some(item => foodName.includes(item)) ||
         food.category === 'drink' ||
         ['condiment', 'sauce', 'spread'].some(cat => foodName.includes(cat));
};

// User profile management - FIXED with proper error handling
export const saveUserProfile = async (profile: UserProfile): Promise<boolean> => {
  try {
    const profileData = JSON.stringify(profile);
    console.log('Saving user profile:', profileData);
    await AsyncStorage.setItem('userProfile', profileData);
    console.log('User profile saved successfully');
    return true;
  } catch (error) {
    console.error('Error saving user profile:', error);
    return false;
  }
};

export const loadUserProfile = async (): Promise<UserProfile | null> => {
  try {
    const saved = await AsyncStorage.getItem('userProfile');
    console.log('Loaded user profile data:', saved);
    
    if (saved) {
      const profile = JSON.parse(saved);
      console.log('Parsed user profile:', profile);
      return profile;
    }
    
    console.log('No user profile found');
    return null;
  } catch (error) {
    console.error('Error loading user profile:', error);
    return null;
  }
};

// Function to check if user profile has minimum required data
export const isUserProfileComplete = (profile: UserProfile | null): boolean => {
  if (!profile) {
    console.log('No profile provided to check');
    return false;
  }
  
  // Consider profile complete if user has set any custom targets OR basic info
  const hasCustomTargets = Boolean(
    typeof profile.customCalories === 'number' || 
    typeof profile.customProtein === 'number'
  );
  const hasBasicInfo = (
    typeof profile.age === 'number' && 
    typeof profile.weight === 'number' && 
    typeof profile.height === 'number' && 
    profile.gender !== undefined
  );
  const isComplete: boolean = hasCustomTargets || hasBasicInfo;
  console.log('Profile completeness check:', { hasCustomTargets, hasBasicInfo, isComplete });
  
  return isComplete;
};

export const getCurrentTargets = (profile: UserProfile | null): DailyTargets => {
  if (profile && isUserProfileComplete(profile)) {
    return calculatePersonalizedTargets(profile);
  }
  return DEFAULT_DAILY_TARGETS;
};

// FIXED: Use default values to prevent any popups
export const getRecommendedCalories = (
  weight: number = DEFAULT_PROFILE_VALUES.weight, 
  height: number = DEFAULT_PROFILE_VALUES.height, 
  age: number = DEFAULT_PROFILE_VALUES.age, 
  gender: 'male' | 'female' | 'other' = DEFAULT_PROFILE_VALUES.gender, 
  activityLevel: string = DEFAULT_PROFILE_VALUES.activityLevel
): number => {
  let bmr: number;
  if (gender === 'male') {
    bmr = 10 * weight + 6.25 * height - 5 * age + 5;
  } else if (gender === 'female') {
    bmr = 10 * weight + 6.25 * height - 5 * age - 161;
  } else {
    // For 'other' gender, use average of male and female formulas
    const maleBmr = 10 * weight + 6.25 * height - 5 * age + 5;
    const femaleBmr = 10 * weight + 6.25 * height - 5 * age - 161;
    bmr = (maleBmr + femaleBmr) / 2;
  }

  const activityMultipliers: { [key: string]: number } = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    active: 1.725,
    very_active: 1.9
  };

  return Math.round(bmr * (activityMultipliers[activityLevel] || 1.55));
};

// FIXED: Use default values to prevent any popups
export const getRecommendedProtein = (
  weight: number = DEFAULT_PROFILE_VALUES.weight, 
  activityLevel: string = DEFAULT_PROFILE_VALUES.activityLevel
): number => {
  const isActive = activityLevel === 'active' || activityLevel === 'very_active';
  const multiplier = isActive ? 1.6 : 1.0;
  return Math.round(weight * multiplier);
};