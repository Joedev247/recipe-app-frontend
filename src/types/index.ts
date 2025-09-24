export interface User {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName?: string;
  bio?: string;
  profileImage?: string;
  favoriteRecipes?: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Recipe {
  _id: string;
  title: string;
  description: string;
  ingredients: Ingredient[];
  instructions: Instruction[];
  cookingTime: {
    prep: number;
    cook: number;
  };
  totalTime?: number;
  servings: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  cuisine: string;
  dietType: string;
  calories?: number;
  image: string;
  author: User;
  ratings: Rating[];
  averageRating: number;
  totalRatings: number;
  isPublic: boolean;
  tags: string[];
  nutritionalInfo?: NutritionalInfo;
  createdAt: string;
  updatedAt: string;
}

export interface Ingredient {
  name: string;
  quantity: string;
  unit: string;
}

export interface Instruction {
  stepNumber: number;
  instruction: string;
}

export interface Rating {
  _id: string;
  user: User;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface NutritionalInfo {
  protein?: number;
  carbs?: number;
  fat?: number;
  fiber?: number;
  sugar?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  errors?: string[];
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalRecipes: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface RecipesResponse {
  recipes: Recipe[];
  pagination: PaginationInfo;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  bio?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface RecipeFormData {
  title: string;
  description: string;
  ingredients: Ingredient[];
  instructions: Instruction[];
  cookingTime: {
    prep: number;
    cook: number;
  };
  servings: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  cuisine: string;
  dietType: string;
  calories?: number;
  image?: File | string;
  tags: string[];
  nutritionalInfo?: NutritionalInfo;
}

export interface SearchFilters {
  search?: string;
  cuisine?: string;
  dietType?: string;
  difficulty?: string;
  minRating?: number;
  maxCalories?: number;
  maxTime?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export type CuisineType = 
  | 'Italian' 
  | 'Chinese' 
  | 'Mexican' 
  | 'Indian' 
  | 'American' 
  | 'French' 
  | 'Mediterranean' 
  | 'Asian' 
  | 'African' 
  | 'Other';

export type DietType = 
  | 'Vegetarian' 
  | 'Vegan' 
  | 'Gluten-Free' 
  | 'Keto' 
  | 'Paleo' 
  | 'Low-Carb' 
  | 'High-Protein' 
  | 'Regular';

export type DifficultyType = 'Easy' | 'Medium' | 'Hard';