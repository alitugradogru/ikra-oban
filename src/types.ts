export type DietaryGoal = 'kilo_verme' | 'kilo_alimi' | 'kas_kazanimi' | 'fit_kalma' | 'saglikli_yasam';

export type MealCategory = 'kahvalti' | 'kusluk' | 'ogle' | 'ikindi' | 'aksam' | 'gece';

export interface ClientProfile {
  id: string;
  name: string;
  avatar: string;
  age: number;
  height: number; // cm
  weight: number; // kg
  targetWeight: number; // kg
  goal: DietaryGoal;
  dailyCalorieTarget: number;
  proteinTarget: number; // grams
  carbTarget: number; // grams
  fatTarget: number; // grams
  waterTarget: number; // Liters e.g. 2.5
  allergies: string[];
  dietaryPreferences: string[]; // e.g. 'Glütensiz', 'Vejetaryen'
  joinedDate: string;
  nextAppointmentDate: string;
}

export interface MealItem {
  id: string;
  category: MealCategory;
  time: string; // e.g. "08:30"
  title: string;
  description: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  completed: boolean;
  dietitianNote?: string;
  alternatives?: string[];
  photoUrl?: string;
}

export interface LoggedFood {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  portion: string;
  category: MealCategory;
  loggedAt: string;
}

export interface NutrientLog {
  date: string;
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
  waterIntake: number; // Liters
  loggedFoods: LoggedFood[];
}

export interface Message {
  id: string;
  sender: 'client' | 'dietitian' | 'system';
  text: string;
  timestamp: string;
  imageUrl?: string;
  read: boolean;
  isAiResponse?: boolean;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  prepTime: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  ingredients: string[];
  instructions: string[];
  category: string;
  dietitianTip: string;
  imageKeyword?: string;
}

export interface HealthInsight {
  id: string;
  date: string;
  title: string;
  summary: string;
  recommendations: string[];
  type: 'positive' | 'warning' | 'tip';
  macroFeedback: string;
}
