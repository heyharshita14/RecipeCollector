export const CATEGORIES = ["Breakfast", "Lunch", "Dinner", "Desserts", "Snacks", "Beverages"] as const;
export const DIFFICULTIES = ["Easy", "Medium", "Hard"] as const;

export type BuiltInCategory = (typeof CATEGORIES)[number];
export type Category = string;
export type Difficulty = (typeof DIFFICULTIES)[number];
export type ThemePreference = "light" | "dark";

export interface Ingredient {
  id: string;
  quantity: string;
  name: string;
}

export interface RecipeStep {
  id: string;
  instruction: string;
}

export interface Recipe {
  id: string;
  title: string;
  description: string;
  image: string;
  ingredients: Ingredient[];
  instructions: RecipeStep[];
  prepTime: number;
  cookTime: number;
  servings: number;
  category: Category;
  difficulty: Difficulty;
  tags: string[];
  isFavorite: boolean;
  isSample: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Collection {
  id: string;
  name: string;
  recipeIds: string[];
  createdAt: string;
}

export interface CustomCategory {
  id: string;
  name: string;
  createdAt: string;
}

export interface ApplicationSettings {
  theme: ThemePreference;
}

export interface CookbookSnapshot {
  recipes: Recipe[];
  collections: Collection[];
  settings: ApplicationSettings;
  customCategories?: CustomCategory[];
}

export interface CategoryInfo {
  name: Category;
  image: string;
  description: string;
}
